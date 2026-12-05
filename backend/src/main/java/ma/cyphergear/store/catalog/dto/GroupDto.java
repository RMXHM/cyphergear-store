package ma.cyphergear.store.catalog.dto;

import java.util.List;

public record GroupDto(
        String id,
        String name,
        String blurb,
        List<String> categories,
        long count
) {
}
