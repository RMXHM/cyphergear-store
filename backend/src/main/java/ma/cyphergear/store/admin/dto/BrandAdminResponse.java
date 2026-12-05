package ma.cyphergear.store.admin.dto;

public record BrandAdminResponse(
        Long id,
        String slug,
        String name,
        long productCount
) {
}
