package ma.cyphergear.store.catalog.dto;

import java.math.BigDecimal;
import java.util.Map;

public record ProductSummary(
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
        String builderCategory,
        Map<String, Object> compat
) {
}
