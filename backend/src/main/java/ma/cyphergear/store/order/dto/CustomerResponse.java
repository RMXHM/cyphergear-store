package ma.cyphergear.store.order.dto;

public record CustomerResponse(
        String name,
        String phone,
        String city,
        String address,
        String notes
) {
}
