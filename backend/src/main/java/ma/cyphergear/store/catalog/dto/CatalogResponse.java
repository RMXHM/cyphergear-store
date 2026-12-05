package ma.cyphergear.store.catalog.dto;

import java.math.BigDecimal;
import java.util.List;

public record CatalogResponse(
        List<GroupDto> groups,
        List<CategoryDto> categories,
        List<BrandDto> brands,
        BigDecimal priceCeiling
) {
}
