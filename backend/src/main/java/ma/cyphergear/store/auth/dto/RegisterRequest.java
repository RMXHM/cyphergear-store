package ma.cyphergear.store.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Enter your full name.")
        @Size(min = 2, max = 80, message = "Your name must be 2 to 80 characters.")
        String name,

        @NotBlank(message = "Enter your email address.")
        @Email(message = "Enter a valid email address.")
        String email,

        @Size(max = 30, message = "Your phone number is too long.")
        String phone,

        @NotBlank(message = "Choose a password.")
        @Size(min = 8, max = 72, message = "Your password must be 8 to 72 characters.")
        String password
) {
}
