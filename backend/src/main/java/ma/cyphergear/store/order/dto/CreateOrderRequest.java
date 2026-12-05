package ma.cyphergear.store.order.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CreateOrderRequest(
        @NotNull(message = "Delivery details are required.")
        @Valid
        CustomerRequest customer,

        @NotEmpty(message = "Your cart is empty.")
        @Valid
        List<OrderItemRequest> items
) {
}
