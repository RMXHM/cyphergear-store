package ma.cyphergear.store.forge.dto;

import java.util.List;

public record CompatibilityResult(
        String status,
        List<String> issues,
        List<String> warnings,
        List<String> missing,
        List<CompatibilityFinding> details,
        int estimatedWattage,
        int recommendedPsuWatts
) {
}
