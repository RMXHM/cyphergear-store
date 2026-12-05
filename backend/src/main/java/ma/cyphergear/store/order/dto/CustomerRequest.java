package ma.cyphergear.store.order.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
        @NotBlank(message = "Enter your full name.")
        @Size(min = 3, max = 100, message = "Enter your full name (at least 3 characters).")
        String name,

        @NotBlank(message = "Enter your phone number.")
        @Pattern(
                regexp = "^(?:\\+212|0)[5-7](?:[\\s.-]?\\d){8}$",
                message = "Enter a Moroccan number, for example 0612345678 or +212612345678."
        )
        String phone,

        @NotBlank(message = "Enter your city.")
        @Size(min = 2, max = 80, message = "Enter your city.")
        String city,

        @NotBlank(message = "Enter your delivery address.")
        @Size(min = 10, max = 255, message = "Enter a full delivery address (street, building, area).")
        String address,

        @Size(max = 500, message = "Order notes must be 500 characters or fewer.")
        String notes
) {
}
