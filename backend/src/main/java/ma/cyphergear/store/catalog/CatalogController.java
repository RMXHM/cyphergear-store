package ma.cyphergear.store.catalog;

import ma.cyphergear.store.catalog.dto.CatalogResponse;
import ma.cyphergear.store.catalog.dto.HomeResponse;
import ma.cyphergear.store.catalog.dto.ProductDetail;
import ma.cyphergear.store.catalog.dto.ProductSummary;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;
    private final ProductRepository productRepository;

    public CatalogController(CatalogService catalogService, ProductRepository productRepository) {
        this.catalogService = catalogService;
        this.productRepository = productRepository;
    }

    @GetMapping("/health")
    public java.util.Map<String, Object> health() {
        return java.util.Map.of(
                "status", "ok",
                "database", productRepository.count() >= 0 ? "connected" : "unknown"
        );
    }

    @GetMapping("/home")
    public HomeResponse home() {
        return catalogService.getHome();
    }

    @GetMapping("/catalog")
    public CatalogResponse catalog() {
        return catalogService.getCatalog();
    }

    @GetMapping("/products")
    public List<ProductSummary> products(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String group,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(required = false) String builderCategory,
            @RequestParam(required = false) String sort
    ) {
        return catalogService.getProducts(q, group, category, brand, minPrice, maxPrice, inStock, featured, builderCategory, sort);
    }

    @GetMapping("/products/{slug}")
    public ProductDetail product(@PathVariable String slug) {
        return catalogService.getProduct(slug);
    }
}
