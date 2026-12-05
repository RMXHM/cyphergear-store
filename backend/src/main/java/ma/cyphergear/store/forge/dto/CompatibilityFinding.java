package ma.cyphergear.store.forge.dto;

import java.util.List;

public record CompatibilityFinding(
        String code,
        String severity,
        String title,
        String advice,
        String message
) {
}
