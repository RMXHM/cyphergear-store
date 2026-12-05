package ma.cyphergear.store.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BrandRequest(
        @NotBlank(message = "Enter a brand name.")
        @Size(max = 100, message = "Brand name must be 100 characters or fewer.")
        String name
) {
}
