package ma.cyphergear.store.forge;

import ma.cyphergear.store.catalog.BuilderCategory;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.forge.dto.CompatibilityResult;
import org.junit.jupiter.api.Test;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class CompatibilityEngineTest {

    private final CompatibilityEngine engine = new CompatibilityEngine();

    @Test
    void completeCompatibleBuildIsOk() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Ryzen 7 7800X3D", Map.of("socket", "AM5", "tdp", 120)),
                part(BuilderCategory.MOTHERBOARD, "TUF B650", Map.of("socket", "AM5", "ramType", "DDR5", "formFactor", "ATX")),
                part(BuilderCategory.GPU, "RTX 4070 Super", Map.of("tdp", 220, "length", 305)),
                part(BuilderCategory.RAM, "Vengeance DDR5", Map.of("ramType", "DDR5")),
                part(BuilderCategory.PSU, "RM850e", Map.of("wattage", 850)),
                part(BuilderCategory.CASE, "North", Map.of(
                        "formFactors", List.of("ATX", "Micro-ATX", "Mini-ITX"),
                        "maxGpuLength", 355,
                        "maxCoolerHeight", 170
                )),
                part(BuilderCategory.STORAGE, "990 PRO", Map.of())
        ));

        assertThat(result.status()).isEqualTo("ok");
        assertThat(result.missing()).isEmpty();
        assertThat(result.issues()).isEmpty();
        assertThat(result.estimatedWattage()).isEqualTo(450);
        assertThat(result.recommendedPsuWatts()).isEqualTo(650);
    }

    @Test
    void missingRequiredPartsReportIncomplete() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Ryzen 7 7800X3D", Map.of("socket", "AM5", "tdp", 120))
        ));

        assertThat(result.status()).isEqualTo("incomplete");
        assertThat(result.missing()).containsExactly("motherboard", "ram", "psu", "case");
    }

    @Test
    void socketMismatchIsAnError() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Ryzen 7 7800X3D", Map.of("socket", "AM5", "tdp", 120)),
                part(BuilderCategory.MOTHERBOARD, "PRO B760M-A", Map.of("socket", "LGA1700", "ramType", "DDR5", "formFactor", "Micro-ATX")),
                part(BuilderCategory.RAM, "Vengeance DDR5", Map.of("ramType", "DDR5")),
                part(BuilderCategory.PSU, "RM850e", Map.of("wattage", 850)),
                part(BuilderCategory.CASE, "A3", Map.of("formFactors", List.of("Micro-ATX"), "maxGpuLength", 330, "maxCoolerHeight", 155))
        ));

        assertThat(result.status()).isEqualTo("error");
        assertThat(result.issues()).anyMatch(issue -> issue.contains("does not match motherboard socket"));
        assertThat(result.details()).anyMatch(detail -> detail.code().equals("socket"));
    }

    @Test
    void ramTypeMismatchIsAnError() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Ryzen 7 7800X3D", Map.of("socket", "AM5", "tdp", 120)),
                part(BuilderCategory.MOTHERBOARD, "TUF B650", Map.of("socket", "AM5", "ramType", "DDR5", "formFactor", "ATX")),
                part(BuilderCategory.RAM, "Fury DDR4", Map.of("ramType", "DDR4")),
                part(BuilderCategory.PSU, "RM850e", Map.of("wattage", 850)),
                part(BuilderCategory.CASE, "North", Map.of("formFactors", List.of("ATX"), "maxGpuLength", 355, "maxCoolerHeight", 170))
        ));

        assertThat(result.status()).isEqualTo("error");
        assertThat(result.details()).anyMatch(detail -> detail.code().equals("ram-type"));
    }

    @Test
    void caseFormFactorGpuAndCoolerClearanceAreChecked() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Ryzen 7 7800X3D", Map.of("socket", "AM5", "tdp", 120)),
                part(BuilderCategory.MOTHERBOARD, "TUF B650", Map.of("socket", "AM5", "ramType", "DDR5", "formFactor", "ATX")),
                part(BuilderCategory.GPU, "Radeon RX 7800 XT", Map.of("tdp", 263, "length", 320)),
                part(BuilderCategory.RAM, "Vengeance DDR5", Map.of("ramType", "DDR5")),
                part(BuilderCategory.PSU, "RM850e", Map.of("wattage", 850)),
                part(BuilderCategory.CASE, "A3", Map.of("formFactors", List.of("Micro-ATX"), "maxGpuLength", 300, "maxCoolerHeight", 150)),
                part(BuilderCategory.COOLER, "Peerless Assassin", Map.of("sockets", List.of("AM5"), "height", 155))
        ));

        assertThat(result.status()).isEqualTo("error");
        assertThat(result.details()).extracting(ma.cyphergear.store.forge.dto.CompatibilityFinding::code)
                .contains("case-form-factor", "gpu-length", "cooler-height");
    }

    @Test
    void underpoweredPsuIsAnError() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Core i5-14600K", Map.of("socket", "LGA1700", "tdp", 181)),
                part(BuilderCategory.MOTHERBOARD, "PRO B760M-A", Map.of("socket", "LGA1700", "ramType", "DDR5", "formFactor", "Micro-ATX")),
                part(BuilderCategory.GPU, "Radeon RX 7800 XT", Map.of("tdp", 263, "length", 320)),
                part(BuilderCategory.RAM, "Vengeance DDR5", Map.of("ramType", "DDR5")),
                part(BuilderCategory.PSU, "Focus 450", Map.of("wattage", 450)),
                part(BuilderCategory.CASE, "North", Map.of("formFactors", List.of("ATX", "Micro-ATX"), "maxGpuLength", 355, "maxCoolerHeight", 170))
        ));

        assertThat(result.status()).isEqualTo("error");
        assertThat(result.details()).anyMatch(detail -> detail.code().equals("psu-underpower"));
    }

    @Test
    void psuWithLittleHeadroomIsAWarning() {
        CompatibilityResult result = engine.check(build(
                part(BuilderCategory.CPU, "Ryzen 7 7800X3D", Map.of("socket", "AM5", "tdp", 120)),
                part(BuilderCategory.MOTHERBOARD, "TUF B650", Map.of("socket", "AM5", "ramType", "DDR5", "formFactor", "ATX")),
                part(BuilderCategory.GPU, "RTX 4070 Super", Map.of("tdp", 220, "length", 305)),
                part(BuilderCategory.RAM, "Vengeance DDR5", Map.of("ramType", "DDR5")),
                part(BuilderCategory.PSU, "RM500", Map.of("wattage", 550)),
                part(BuilderCategory.CASE, "North", Map.of("formFactors", List.of("ATX"), "maxGpuLength", 355, "maxCoolerHeight", 170))
        ));

        assertThat(result.status()).isEqualTo("warning");
        assertThat(result.details()).anyMatch(detail -> detail.code().equals("psu-headroom"));
    }

    private Map<BuilderCategory, Product> build(Product... products) {
        Map<BuilderCategory, Product> parts = new EnumMap<>(BuilderCategory.class);
        for (Product product : products) {
            parts.put(product.getBuilderCategory(), product);
        }
        return parts;
    }

    private Product part(BuilderCategory category, String name, Map<String, Object> compat) {
        Product product = new Product();
        product.setName(name);
        product.setBuilderCategory(category);
        product.setCompat(compat);
        return product;
    }
}
