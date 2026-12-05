package ma.cyphergear.store.forge.dto;

import java.util.List;

public record ForgeLabResponse(
        List<BuilderCategoryDto> categories,
        List<BuilderPartDto> parts
) {
}
