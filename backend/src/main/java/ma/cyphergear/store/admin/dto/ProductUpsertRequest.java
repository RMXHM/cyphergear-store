package ma.cyphergear.store.admin.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.Map;

public record ProductUpsertRequest(
        @NotBlank(message = "Enter a product name.")
        @Size(max = 160, message = "Product name must be 160 characters or fewer.")
        String name,

        @Size(max = 160, message = "Slug must be 160 characters or fewer.")
        String slug,

        @NotNull(message = "Choose a brand.")
        Long brandId,

        @NotNull(message = "Choose a category.")
        Long categoryId,

        @NotNull(message = "Enter a price.")
        @DecimalMin(value = "0.0", message = "Price cannot be negative.")
        BigDecimal price,

        @DecimalMin(value = "0.0", message = "Old price cannot be negative.")
        BigDecimal oldPrice,

        @NotNull(message = "Enter a stock quantity.")
        @Min(value = 0, message = "Stock cannot be negative.")
        Integer stock,

        BigDecimal rating,

        @Min(value = 0, message = "Review count cannot be negative.")
        Integer reviews,

        @Size(max = 60, message = "Badge must be 60 characters or fewer.")
        String badge,

        boolean featured,

        boolean available,

        @NotBlank(message = "Enter a short description.")
        @Size(max = 255, message = "Short description must be 255 characters or fewer.")
        String shortDescription,

        String description,

        String builderCategory,

        Map<String, String> specs,

        Map<String, Object> compat
) {
}
