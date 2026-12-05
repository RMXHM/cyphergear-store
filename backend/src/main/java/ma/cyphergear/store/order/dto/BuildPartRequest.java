package ma.cyphergear.store.order.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record BuildPartRequest(
        @NotBlank(message = "Each build part needs a product id.")
        String productId,

        @Min(value = 1, message = "Part quantity must be at least 1.")
        Integer quantity
) {
}
