package ma.cyphergear.store.admin.dto;

public record CategoryAdminResponse(
        Long id,
        String slug,
        String name,
        Long groupId,
        String groupName,
        int sortOrder,
        long productCount
) {
}
