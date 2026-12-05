package ma.cyphergear.store.order.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import ma.cyphergear.store.order.ItemType;

import java.util.List;

public record OrderItemRequest(
        @NotNull(message = "Choose an item type.")
        ItemType type,

        String productId,

        @Min(value = 1, message = "Quantity must be at least 1.")
        Integer quantity,

        List<BuildPartRequest> parts
) {
}
