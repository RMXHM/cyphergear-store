package ma.cyphergear.store.admin.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;

public record AdminProductResponse(
        Long id,
        String slug,
        String name,
        Long brandId,
        String brandName,
        Long categoryId,
        String categoryName,
        String groupId,
        String groupName,
        BigDecimal price,
        BigDecimal oldPrice,
        int stock,
        BigDecimal rating,
        int reviews,
        String badge,
        boolean featured,
        boolean available,
        String image,
        String shortDescription,
        String description,
        String builderCategory,
        Map<String, String> specs,
        Map<String, Object> compat,
        Instant createdAt,
        Instant updatedAt
) {
}
