package ma.cyphergear.store.admin.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "Enter a category name.")
        @Size(max = 100, message = "Category name must be 100 characters or fewer.")
        String name,

        @NotNull(message = "Choose a category group.")
        Long groupId,

        @Min(value = 0, message = "Sort order cannot be negative.")
        Integer sortOrder
) {
}
