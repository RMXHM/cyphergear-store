package ma.cyphergear.store.catalog;

import ma.cyphergear.store.catalog.dto.CatalogResponse;
import ma.cyphergear.store.catalog.dto.HomeResponse;
import ma.cyphergear.store.catalog.dto.ProductDetail;
import ma.cyphergear.store.catalog.dto.ProductSummary;
import ma.cyphergear.store.common.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final CategoryGroupRepository groupRepository;
    private final CatalogMapper mapper;

    public CatalogService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            CategoryGroupRepository groupRepository,
            CatalogMapper mapper
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.groupRepository = groupRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public CatalogResponse getCatalog() {
        List<Product> products = productRepository.findByAvailableTrueOrderByFeaturedDescNameAsc();
        return new CatalogResponse(
                groups(products),
                categoryRepository.findAllByOrderBySortOrderAscNameAsc().stream().map(mapper::toCategory).toList(),
                brandRepository.findAllByOrderByNameAsc().stream().map(mapper::toBrand).toList(),
                priceCeiling(products)
        );
    }

    @Transactional(readOnly = true)
    public HomeResponse getHome() {
        List<Product> products = productRepository.findByAvailableTrueOrderByFeaturedDescNameAsc();
        List<ProductSummary> summaries = products.stream().map(mapper::toSummary).toList();
        List<ProductSummary> featured = summaries.stream()
                .filter(ProductSummary::featured)
                .limit(4)
                .toList();
        ProductSummary spotlight = productRepository.findBySlug("forge-rtx-4070-super")
                .filter(Product::isAvailable)
                .map(mapper::toSummary)
                .orElse(featured.isEmpty() ? null : featured.getFirst());
        return new HomeResponse(featured, spotlight, groups(products), summaries, summaries.size());
    }

    @Transactional(readOnly = true)
    public List<ProductSummary> getProducts(
            String q,
            String group,
            String category,
            String brand,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean inStock,
            Boolean featured,
            String builderCategory,
            String sort
    ) {
        Stream<Product> stream = productRepository.findByAvailableTrueOrderByFeaturedDescNameAsc().stream();

        if (q != null && !q.isBlank()) {
            String term = q.trim().toLowerCase(Locale.ROOT);
            stream = stream.filter(product -> haystack(product).contains(term));
        }
        if (group != null && !group.isBlank()) {
            stream = stream.filter(product -> product.getCategory().getGroup().getSlug().equals(group));
        }
        if (category != null && !category.isBlank()) {
            stream = stream.filter(product -> product.getCategory().getSlug().equals(category));
        }
        if (brand != null && !brand.isBlank()) {
            stream = stream.filter(product -> product.getBrand().getSlug().equals(brand));
        }
        if (minPrice != null) {
            stream = stream.filter(product -> product.getPrice().compareTo(minPrice) >= 0);
        }
        if (maxPrice != null) {
            stream = stream.filter(product -> product.getPrice().compareTo(maxPrice) <= 0);
        }
        if (Boolean.TRUE.equals(inStock)) {
            stream = stream.filter(product -> product.getStock() > 0);
        }
        if (featured != null) {
            stream = stream.filter(product -> product.isFeatured() == featured);
        }
        if (builderCategory != null && !builderCategory.isBlank()) {
            stream = stream.filter(product -> product.getBuilderCategory() != null
                    && product.getBuilderCategory().name().equalsIgnoreCase(builderCategory));
        }

        List<Product> products = stream.toList();
        Comparator<Product> comparator = comparator(sort);
        return products.stream().sorted(comparator).map(mapper::toSummary).toList();
    }

    @Transactional(readOnly = true)
    public ProductDetail getProduct(String slug) {
        Product product = productRepository.findBySlug(slug)
                .filter(Product::isAvailable)
                .orElseThrow(() -> ApiException.notFound("That product does not exist."));

        List<Product> all = productRepository.findByAvailableTrueOrderByFeaturedDescNameAsc();
        Long groupId = product.getCategory().getGroup().getId();
        Long categoryId = product.getCategory().getId();

        List<ProductSummary> related = all.stream()
                .filter(item -> !item.getId().equals(product.getId()))
                .map(item -> {
                    int rank = 2;
                    if (item.getCategory().getId().equals(categoryId)) {
                        rank = 0;
                    } else if (item.getCategory().getGroup().getId().equals(groupId)) {
                        rank = 1;
                    }
                    return new RankedProduct(item, rank);
                })
                .sorted(Comparator.comparingInt(RankedProduct::rank)
                        .thenComparing(ranked -> !ranked.product().isFeatured()))
                .limit(4)
                .map(ranked -> mapper.toSummary(ranked.product()))
                .toList();

        return mapper.toDetail(product, related);
    }

    @Transactional(readOnly = true)
    public List<ProductSummary> getBuilderParts() {
        return productRepository.findByBuilderCategoryNotNullOrderByBuilderCategoryAscPriceAsc()
                .stream()
                .map(mapper::toSummary)
                .toList();
    }

    private List<ma.cyphergear.store.catalog.dto.GroupDto> groups(List<Product> products) {
        List<Category> categories = categoryRepository.findAllByOrderBySortOrderAscNameAsc();
        return groupRepository.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(group -> mapper.toGroup(group, categories, products))
                .toList();
    }

    private BigDecimal priceCeiling(List<Product> products) {
        BigDecimal highest = products.stream()
                .map(Product::getPrice)
                .max(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);
        double rounded = Math.ceil(highest.doubleValue() / 500.0) * 500.0;
        return BigDecimal.valueOf(rounded);
    }

    private Comparator<Product> comparator(String sort) {
        if (sort == null) {
            return Comparator.comparing(Product::isFeatured).reversed()
                    .thenComparing(Product::getName);
        }
        return switch (sort) {
            case "price-asc" -> Comparator.comparing(Product::getPrice);
            case "price-desc" -> Comparator.comparing(Product::getPrice).reversed();
            case "name-asc" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER);
            case "name-desc" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER).reversed();
            default -> Comparator.comparing(Product::isFeatured).reversed()
                    .thenComparing(Product::getName);
        };
    }

    private String haystack(Product product) {
        StringBuilder builder = new StringBuilder()
                .append(product.getName()).append(' ')
                .append(product.getBrand().getName()).append(' ')
                .append(product.getCategory().getName()).append(' ')
                .append(product.getShortDescription()).append(' ');
        product.getSpecs().values().forEach(value -> builder.append(value).append(' '));
        return builder.toString().toLowerCase(Locale.ROOT);
    }

    private record RankedProduct(Product product, int rank) {
    }
}
