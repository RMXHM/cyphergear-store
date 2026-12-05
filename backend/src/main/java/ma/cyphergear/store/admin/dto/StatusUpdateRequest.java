package ma.cyphergear.store.admin.dto;

import jakarta.validation.constraints.NotNull;
import ma.cyphergear.store.order.OrderStatus;

public record StatusUpdateRequest(
        @NotNull(message = "Choose a status.")
        OrderStatus status
) {
}
