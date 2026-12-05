package ma.cyphergear.store.admin;

import ma.cyphergear.store.admin.dto.AdminProductResponse;
import ma.cyphergear.store.admin.dto.ProductUpsertRequest;
import ma.cyphergear.store.catalog.Brand;
import ma.cyphergear.store.catalog.BrandRepository;
import ma.cyphergear.store.catalog.BuilderCategory;
import ma.cyphergear.store.catalog.Category;
import ma.cyphergear.store.catalog.CategoryRepository;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.common.ApiException;
import ma.cyphergear.store.order.OrderItem;
import ma.cyphergear.store.order.OrderItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class AdminProductService {

    private final ProductRepository productRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final OrderItemRepository orderItemRepository;
    private final ImageStorageService imageStorageService;

    public AdminProductService(
            ProductRepository productRepository,
            BrandRepository brandRepository,
            CategoryRepository categoryRepository,
            OrderItemRepository orderItemRepository,
            ImageStorageService imageStorageService
    ) {
        this.productRepository = productRepository;
        this.brandRepository = brandRepository;
        this.categoryRepository = categoryRepository;
        this.orderItemRepository = orderItemRepository;
        this.imageStorageService = imageStorageService;
    }

    @Transactional(readOnly = true)
    public List<AdminProductResponse> list() {
        return productRepository.findAllByOrderByUpdatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminProductResponse get(String slug) {
        return toResponse(find(slug));
    }

    @Transactional
    public AdminProductResponse create(ProductUpsertRequest request) {
        Product product = new Product();
        String slug = request.slug() == null || request.slug().isBlank()
                ? slugify(request.name())
                : slugify(request.slug());
        if (productRepository.existsBySlug(slug)) {
            throw ApiException.conflict("SLUG_IN_USE", "A product already uses that slug.");
        }
        product.setSlug(slug);
        apply(product, request);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public AdminProductResponse update(String slug, ProductUpsertRequest request) {
        Product product = find(slug);
        if (request.slug() != null && !request.slug().isBlank()) {
            String nextSlug = slugify(request.slug());
            if (!nextSlug.equals(product.getSlug())) {
                if (productRepository.existsBySlug(nextSlug)) {
                    throw ApiException.conflict("SLUG_IN_USE", "A product already uses that slug.");
                }
                product.setSlug(nextSlug);
            }
        }
        apply(product, request);
        return toResponse(product);
    }

    @Transactional
    public void delete(String slug) {
        Product product = find(slug);
        for (OrderItem item : orderItemRepository.findByProductId(product.getId())) {
            item.setProduct(null);
        }
        imageStorageService.delete(product.getImagePath());
        productRepository.delete(product);
    }

    @Transactional
    public AdminProductResponse uploadImage(String slug, MultipartFile file) {
        Product product = find(slug);
        String image = imageStorageService.store(file);
        imageStorageService.delete(product.getImagePath());
        product.setImagePath(image);
        return toResponse(product);
    }

    private void apply(Product product, ProductUpsertRequest request) {
        Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> ApiException.badRequest("BRAND_NOT_FOUND", "That brand does not exist."));
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> ApiException.badRequest("CATEGORY_NOT_FOUND", "That category does not exist."));

        product.setName(request.name().trim());
        product.setBrand(brand);
        product.setCategory(category);
        product.setPrice(request.price());
        product.setOldPrice(request.oldPrice());
        product.setStock(request.stock());
        product.setRating(request.rating());
        product.setReviews(request.reviews() == null ? 0 : request.reviews());
        product.setBadge(request.badge() == null || request.badge().isBlank() ? null : request.badge().trim());
        product.setFeatured(request.featured());
        product.setAvailable(request.available());
        product.setShortDescription(request.shortDescription().trim());
        product.setDescription(request.description());
        product.setBuilderCategory(parseBuilderCategory(request.builderCategory()));
        product.setSpecs(request.specs() == null ? new LinkedHashMap<>() : request.specs());
        product.setCompat(request.compat() == null ? new LinkedHashMap<>() : request.compat());
    }

    private BuilderCategory parseBuilderCategory(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return BuilderCategory.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw ApiException.badRequest("INVALID_BUILDER_CATEGORY", "Unknown Forge Lab category.");
        }
    }

    private Product find(String slug) {
        return productRepository.findBySlug(slug)
                .orElseThrow(() -> ApiException.notFound("That product does not exist."));
    }

    private String slugify(String value) {
        String slug = value.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        return slug.isBlank() ? "item-" + UUID.randomUUID().toString().substring(0, 8) : slug;
    }

    private AdminProductResponse toResponse(Product product) {
        return new AdminProductResponse(
                product.getId(),
                product.getSlug(),
                product.getName(),
                product.getBrand().getId(),
                product.getBrand().getName(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getCategory().getGroup().getSlug(),
                product.getCategory().getGroup().getName(),
                product.getPrice(),
                product.getOldPrice(),
                product.getStock(),
                product.getRating(),
                product.getReviews(),
                product.getBadge(),
                product.isFeatured(),
                product.isAvailable(),
                product.getImagePath(),
                product.getShortDescription(),
                product.getDescription(),
                product.getBuilderCategory() == null
                        ? null
                        : product.getBuilderCategory().name().toLowerCase(Locale.ROOT),
                product.getSpecs(),
                product.getCompat(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }

    public Map<String, String> specTemplate() {
        return Map.of("Socket", "AM5", "Power draw", "120 W");
    }
}
