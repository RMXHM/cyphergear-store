package ma.cyphergear.store.catalog.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record ProductDetail(
        String id,
        String name,
        String brand,
        String brandSlug,
        String category,
        String categorySlug,
        GroupDto group,
        BigDecimal price,
        BigDecimal oldPrice,
        int stock,
        boolean available,
        boolean featured,
        String badge,
        BigDecimal rating,
        int reviews,
        String image,
        String shortDescription,
        String description,
        Map<String, String> specs,
        String builderCategory,
        Map<String, Object> compat,
        List<ProductSummary> related
) {
}
