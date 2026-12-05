package ma.cyphergear.store.forge.dto;

import java.math.BigDecimal;
import java.util.Map;

public record BuilderPartDto(
        String id,
        String name,
        String brand,
        BigDecimal price,
        int stock,
        boolean available,
        String image,
        String builderCategory,
        Map<String, String> specs,
        Map<String, Object> compat
) {
}
