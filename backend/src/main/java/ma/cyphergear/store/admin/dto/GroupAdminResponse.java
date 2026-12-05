package ma.cyphergear.store.admin.dto;

public record GroupAdminResponse(
        Long id,
        String slug,
        String name,
        String blurb,
        int sortOrder
) {
}
