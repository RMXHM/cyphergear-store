package ma.cyphergear.store.catalog.dto;

import java.util.List;

public record HomeResponse(
        List<ProductSummary> featured,
        ProductSummary spotlight,
        List<GroupDto> groups,
        List<ProductSummary> products,
        int productCount
) {
}
