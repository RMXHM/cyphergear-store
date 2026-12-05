package ma.cyphergear.store.order;

import ma.cyphergear.store.catalog.BuilderCategory;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.common.ApiException;
import ma.cyphergear.store.forge.CompatibilityEngine;
import ma.cyphergear.store.forge.dto.CompatibilityResult;
import ma.cyphergear.store.order.dto.BuildPartRequest;
import ma.cyphergear.store.order.dto.CreateOrderRequest;
import ma.cyphergear.store.order.dto.CustomerResponse;
import ma.cyphergear.store.order.dto.OrderItemRequest;
import ma.cyphergear.store.order.dto.OrderItemResponse;
import ma.cyphergear.store.order.dto.OrderResponse;
import ma.cyphergear.store.user.User;
import ma.cyphergear.store.user.UserRepository;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = BigDecimal.valueOf(1500);
    private static final BigDecimal DELIVERY_FEE = BigDecimal.valueOf(49);
    private static final DateTimeFormatter REFERENCE_DATE = DateTimeFormatter.BASIC_ISO_DATE;
    private static final String REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private static final Map<OrderStatus, Set<OrderStatus>> TRANSITIONS = Map.of(
            OrderStatus.PLACED, EnumSet.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, EnumSet.of(OrderStatus.PREPARING, OrderStatus.CANCELLED),
            OrderStatus.PREPARING, EnumSet.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, EnumSet.of(OrderStatus.DELIVERED),
            OrderStatus.DELIVERED, EnumSet.noneOf(OrderStatus.class),
            OrderStatus.CANCELLED, EnumSet.noneOf(OrderStatus.class)
    );

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CompatibilityEngine compatibilityEngine;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CompatibilityEngine compatibilityEngine
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.compatibilityEngine = compatibilityEngine;
    }

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request, Authentication authentication) {
        User user = currentUser(authentication);
        Map<Long, Integer> requiredStock = new HashMap<>();
        Map<Long, Product> stockProducts = new HashMap<>();
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : request.items()) {
            if (itemRequest.type() == ItemType.PRODUCT) {
                Product product = requireProduct(itemRequest.productId());
                int quantity = itemRequest.quantity() == null ? 1 : itemRequest.quantity();
                reserve(requiredStock, stockProducts, product, quantity);

                BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));
                subtotal = subtotal.add(lineTotal);

                Map<String, Object> details = new LinkedHashMap<>();
                details.put("productId", product.getSlug());
                details.put("brand", product.getBrand().getName());
                details.put("category", product.getCategory().getName());
                details.put("image", product.getImagePath());
                details.put("specs", product.getSpecs());

                OrderItem item = new OrderItem();
                item.setProduct(product);
                item.setItemType(ItemType.PRODUCT);
                item.setProductName(product.getName());
                item.setUnitPrice(product.getPrice());
                item.setQuantity(quantity);
                item.setLineTotal(lineTotal);
                item.setDetails(details);
                orderItems.add(item);
            } else {
                BuildResult build = priceBuild(itemRequest);
                build.parts().forEach(part -> reserve(requiredStock, stockProducts, part.product(), part.quantity()));
                subtotal = subtotal.add(build.total());

                OrderItem item = new OrderItem();
                item.setItemType(ItemType.BUILD);
                item.setProductName("Forge Lab Custom Build");
                item.setUnitPrice(build.total());
                item.setQuantity(1);
                item.setLineTotal(build.total());
                item.setDetails(build.details());
                orderItems.add(item);
            }
        }

        validateStock(requiredStock, stockProducts);
        requiredStock.forEach((productId, quantity) -> {
            Product product = stockProducts.get(productId);
            product.setStock(product.getStock() - quantity);
        });

        BigDecimal deliveryFee = subtotal.compareTo(FREE_DELIVERY_THRESHOLD) >= 0 ? BigDecimal.ZERO : DELIVERY_FEE;
        BigDecimal total = subtotal.add(deliveryFee);

        Order order = new Order();
        order.setReference(nextReference());
        order.setUser(user);
        order.setCustomerName(request.customer().name().trim());
        order.setCustomerPhone(normalizePhone(request.customer().phone()));
        order.setCustomerCity(request.customer().city().trim());
        order.setCustomerAddress(request.customer().address().trim());
        order.setNotes(request.customer().notes() == null || request.customer().notes().isBlank()
                ? null
                : request.customer().notes().trim());
        order.setSubtotal(subtotal);
        order.setDeliveryFee(deliveryFee);
        order.setTotal(total);
        order.setStatus(OrderStatus.PLACED);
        order.setPaymentMethod("COD");
        orderItems.forEach(order::addItem);

        return toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAccountOrders(Authentication authentication) {
        User user = requireUser(authentication);
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getAccountOrder(String reference, Authentication authentication) {
        User user = requireUser(authentication);
        Order order = orderRepository.findByReference(reference)
                .filter(candidate -> candidate.getUser() != null && candidate.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> ApiException.notFound("That order does not exist."));
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAdminOrders(String status, String query) {
        OrderStatus filter = null;
        if (status != null && !status.isBlank()) {
            try {
                filter = OrderStatus.valueOf(status.toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException exception) {
                throw ApiException.badRequest("INVALID_STATUS", "Unknown order status.");
            }
        }
        String term = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        OrderStatus finalFilter = filter;
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(order -> finalFilter == null || order.getStatus() == finalFilter)
                .filter(order -> term.isEmpty()
                        || order.getReference().toLowerCase(Locale.ROOT).contains(term)
                        || order.getCustomerName().toLowerCase(Locale.ROOT).contains(term)
                        || order.getCustomerPhone().contains(term))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getAdminOrder(Long id) {
        return toResponse(orderRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("That order does not exist.")));
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("That order does not exist."));

        if (order.getStatus() == status) {
            return toResponse(order);
        }

        Set<OrderStatus> allowed = TRANSITIONS.getOrDefault(order.getStatus(), Set.of());
        if (!allowed.contains(status)) {
            throw ApiException.conflict(
                    "INVALID_STATUS_TRANSITION",
                    "An order that is " + order.getStatus().name().toLowerCase(Locale.ROOT)
                            + " cannot move to " + status.name().toLowerCase(Locale.ROOT) + "."
            );
        }

        if (status == OrderStatus.CANCELLED) {
            restock(order);
        }
        order.setStatus(status);
        return toResponse(order);
    }

    private BuildResult priceBuild(OrderItemRequest request) {
        if (request.parts() == null || request.parts().isEmpty()) {
            throw ApiException.badRequest("INVALID_BUILD", "A Forge Lab build needs at least one part.");
        }

        Map<BuilderCategory, Product> parts = new EnumMap<>(BuilderCategory.class);
        List<Map<String, Object>> partDetails = new ArrayList<>();
        List<PartSelection> selections = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (BuildPartRequest partRequest : request.parts()) {
            Product product = requireProduct(partRequest.productId());
            if (product.getBuilderCategory() == null) {
                throw ApiException.badRequest("INVALID_BUILD", product.getName() + " is not a Forge Lab component.");
            }
            if (parts.containsKey(product.getBuilderCategory())) {
                throw ApiException.badRequest("INVALID_BUILD", "Choose only one part for each build category.");
            }
            int quantity = partRequest.quantity() == null ? 1 : partRequest.quantity();
            parts.put(product.getBuilderCategory(), product);
            selections.add(new PartSelection(product, quantity));
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(quantity)));

            Map<String, Object> part = new LinkedHashMap<>();
            part.put("productId", product.getSlug());
            part.put("name", product.getName());
            part.put("brand", product.getBrand().getName());
            part.put("category", product.getBuilderCategory().name().toLowerCase(Locale.ROOT));
            part.put("price", product.getPrice());
            part.put("quantity", quantity);
            partDetails.add(part);
        }

        CompatibilityResult compatibility = compatibilityEngine.check(parts);
        if (!compatibility.missing().isEmpty()) {
            throw ApiException.conflict(
                    "BUILD_INCOMPLETE",
                    "This build is missing: " + String.join(", ", compatibility.missing()) + "."
            );
        }
        if ("error".equals(compatibility.status())) {
            throw ApiException.conflict(
                    "BUILD_INCOMPATIBLE",
                    compatibility.issues().isEmpty()
                            ? "This build is not compatible."
                            : compatibility.issues().getFirst()
            );
        }

        Map<String, Object> details = new LinkedHashMap<>();
        details.put("parts", partDetails);
        details.put("estimatedWattage", compatibility.estimatedWattage());
        details.put("recommendedPsuWatts", compatibility.recommendedPsuWatts());
        details.put("compatibilityStatus", compatibility.status());

        return new BuildResult(total, selections, details);
    }

    private Product requireProduct(String slug) {
        if (slug == null || slug.isBlank()) {
            throw ApiException.badRequest("INVALID_ITEM", "Each cart line needs a product.");
        }
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> ApiException.conflict("PRODUCT_NOT_FOUND", "A product in your cart is no longer available."));
        if (!product.isAvailable()) {
            throw ApiException.conflict("PRODUCT_UNAVAILABLE", product.getName() + " is no longer available.");
        }
        return product;
    }

    private void reserve(Map<Long, Integer> required, Map<Long, Product> products, Product product, int quantity) {
        required.merge(product.getId(), quantity, Integer::sum);
        products.put(product.getId(), product);
    }

    private void validateStock(Map<Long, Integer> required, Map<Long, Product> products) {
        for (Map.Entry<Long, Integer> entry : required.entrySet()) {
            Product product = products.get(entry.getKey());
            if (product.getStock() < entry.getValue()) {
                throw ApiException.conflict(
                        "OUT_OF_STOCK",
                        "Only " + product.getStock() + " × " + product.getName() + " left in stock."
                );
            }
        }
    }

    private void restock(Order order) {
        for (OrderItem item : order.getItems()) {
            if (item.getItemType() == ItemType.PRODUCT) {
                if (item.getProduct() != null) {
                    Product product = item.getProduct();
                    product.setStock(product.getStock() + item.getQuantity());
                }
                continue;
            }

            Object parts = item.getDetails().get("parts");
            if (parts instanceof List<?> list) {
                for (Object entry : list) {
                    if (entry instanceof Map<?, ?> part) {
                        String slug = String.valueOf(part.get("productId"));
                        int quantity = part.get("quantity") instanceof Number number ? number.intValue() : 1;
                        productRepository.findBySlug(slug)
                                .ifPresent(product -> product.setStock(product.getStock() + quantity));
                    }
                }
            }
        }
    }

    private String nextReference() {
        for (int attempt = 0; attempt < 8; attempt++) {
            StringBuilder suffix = new StringBuilder();
            for (int index = 0; index < 6; index++) {
                suffix.append(REFERENCE_ALPHABET.charAt(ThreadLocalRandom.current().nextInt(REFERENCE_ALPHABET.length())));
            }
            String reference = "CG-" + LocalDate.now().format(REFERENCE_DATE) + "-" + suffix;
            if (!orderRepository.existsByReference(reference)) {
                return reference;
            }
        }
        throw new ApiException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR,
                "REFERENCE_ERROR", "Could not generate an order reference. Please try again.");
    }

    private User currentUser(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return null;
        }
        return userRepository.findByEmailIgnoreCase(authentication.getName()).orElse(null);
    }

    private User requireUser(Authentication authentication) {
        User user = currentUser(authentication);
        if (user == null) {
            throw ApiException.unauthorized("Please sign in to view your orders.");
        }
        return user;
    }

    private String normalizePhone(String phone) {
        return phone.replaceAll("[\\s.-]", "");
    }

    public OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getItemType().name(),
                        item.getProduct() == null
                                ? stringValue(item.getDetails().get("productId"))
                                : item.getProduct().getSlug(),
                        item.getProductName(),
                        item.getUnitPrice(),
                        item.getQuantity(),
                        item.getLineTotal(),
                        item.getDetails()
                ))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getReference(),
                order.getStatus().name(),
                order.getPaymentMethod(),
                new CustomerResponse(
                        order.getCustomerName(),
                        order.getCustomerPhone(),
                        order.getCustomerCity(),
                        order.getCustomerAddress(),
                        order.getNotes()
                ),
                order.getSubtotal(),
                order.getDeliveryFee(),
                order.getTotal(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                items,
                order.getUser() == null ? null : order.getUser().getId()
        );
    }

    private String stringValue(Object value) {
        return value == null ? null : String.valueOf(value);
    }

    private record PartSelection(Product product, int quantity) {
    }

    private record BuildResult(BigDecimal total, List<PartSelection> parts, Map<String, Object> details) {
    }
}
