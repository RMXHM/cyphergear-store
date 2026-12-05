package ma.cyphergear.store.forge;

import ma.cyphergear.store.catalog.BuilderCategory;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.forge.dto.CompatibilityFinding;
import ma.cyphergear.store.forge.dto.CompatibilityResult;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
public class CompatibilityEngine {

    private static final int BASE_SYSTEM_DRAW = 100;
    private static final double PSU_HEADROOM = 1.35;

    private static final List<BuilderCategory> REQUIRED = List.of(
            BuilderCategory.CPU,
            BuilderCategory.MOTHERBOARD,
            BuilderCategory.RAM,
            BuilderCategory.PSU,
            BuilderCategory.CASE
    );

    public CompatibilityResult check(Map<BuilderCategory, Product> parts) {
        Map<BuilderCategory, Product> selected = parts == null ? Map.of() : new EnumMap<>(parts);
        List<String> issues = new ArrayList<>();
        List<String> warnings = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        List<CompatibilityFinding> details = new ArrayList<>();

        Product cpu = selected.get(BuilderCategory.CPU);
        Product motherboard = selected.get(BuilderCategory.MOTHERBOARD);
        Product gpu = selected.get(BuilderCategory.GPU);
        Product ram = selected.get(BuilderCategory.RAM);
        Product psu = selected.get(BuilderCategory.PSU);
        Product pcCase = selected.get(BuilderCategory.CASE);
        Product cooler = selected.get(BuilderCategory.COOLER);

        for (BuilderCategory category : REQUIRED) {
            if (!selected.containsKey(category)) {
                missing.add(category.name().toLowerCase(Locale.ROOT));
            }
        }

        if (cpu != null && motherboard != null) {
            String cpuSocket = text(cpu, "socket");
            String boardSocket = text(motherboard, "socket");
            if (!cpuSocket.isEmpty() && !boardSocket.isEmpty() && !cpuSocket.equals(boardSocket)) {
                addIssue(issues, details, "socket",
                        "CPU socket " + cpuSocket + " does not match motherboard socket " + boardSocket + ".",
                        "The processor will not fit this motherboard",
                        "Pick a " + boardSocket + " processor, or swap the motherboard for an " + cpuSocket
                                + " board. The socket is the grid of pins where the CPU sits, so it has to match exactly.");
            }
        }

        if (ram != null && motherboard != null) {
            String ramType = text(ram, "ramType");
            String boardRam = text(motherboard, "ramType");
            if (!ramType.isEmpty() && !boardRam.isEmpty() && !ramType.equals(boardRam)) {
                addIssue(issues, details, "ram-type",
                        "Memory type " + ramType + " does not match motherboard memory " + boardRam + ".",
                        "The memory type does not match the motherboard",
                        "This board takes " + boardRam + " memory, but the selected kit is " + ramType
                                + ". Choose a " + boardRam + " kit; DDR4 and DDR5 sticks are keyed differently and cannot be mixed.");
            }
        }

        if (cooler != null && cpu != null) {
            List<String> sockets = list(cooler, "sockets");
            String cpuSocket = text(cpu, "socket");
            if (!sockets.isEmpty() && !cpuSocket.isEmpty() && !sockets.contains(cpuSocket)) {
                addIssue(issues, details, "cooler-socket",
                        "Cooler does not list support for the " + cpuSocket + " socket.",
                        "The cooler does not support this processor socket",
                        "Choose a cooler that lists " + cpuSocket + " support, or change the processor. Mounting brackets are specific to each socket.");
            }
        }

        if (motherboard != null && pcCase != null) {
            String formFactor = text(motherboard, "formFactor");
            List<String> supported = list(pcCase, "formFactors");
            if (!formFactor.isEmpty() && !supported.isEmpty() && !supported.contains(formFactor)) {
                addIssue(issues, details, "case-form-factor",
                        formFactor + " motherboard does not fit the " + pcCase.getName() + ".",
                        "The motherboard is too large for this case",
                        "The " + pcCase.getName() + " accepts " + String.join(", ", supported)
                                + " boards. Pick a smaller motherboard or a larger case.");
            }
        }

        if (gpu != null && pcCase != null) {
            int length = number(gpu, "length");
            int maxLength = number(pcCase, "maxGpuLength");
            if (length > 0 && maxLength > 0 && length > maxLength) {
                addIssue(issues, details, "gpu-length",
                        "Graphics card is " + length + " mm long, but the case clears " + maxLength + " mm.",
                        "The graphics card is too long for this case",
                        "This card is " + length + " mm long and the case has " + maxLength
                                + " mm of clearance. Choose a shorter card or a roomier case.");
            }
        }

        if (cooler != null && pcCase != null) {
            int height = number(cooler, "height");
            int maxHeight = number(pcCase, "maxCoolerHeight");
            if (height > 0 && maxHeight > 0 && height > maxHeight) {
                addIssue(issues, details, "cooler-height",
                        "CPU cooler is " + height + " mm tall, but the case clears " + maxHeight + " mm.",
                        "The CPU cooler is too tall for this case",
                        "The cooler is " + height + " mm tall and the case side panel allows " + maxHeight
                                + " mm. Use a shorter cooler or a wider case.");
            }
        }

        int estimatedWattage = estimatePowerDraw(selected);
        int recommendedPsuWatts = recommendPsuWattage(estimatedWattage);

        int psuWattage = psu == null ? 0 : number(psu, "wattage");
        if (psuWattage > 0) {
            if (psuWattage < estimatedWattage) {
                addIssue(issues, details, "psu-underpower",
                        "Power supply is " + psuWattage + " W, below the estimated " + estimatedWattage + " W draw.",
                        "The power supply is not strong enough",
                        "This build is estimated to draw about " + estimatedWattage + " W, but the unit provides "
                                + psuWattage + " W. Choose a unit of at least " + recommendedPsuWatts
                                + " W so it runs efficiently and safely.");
            } else if (psuWattage < recommendedPsuWatts) {
                addWarning(warnings, details, "psu-headroom",
                        "A " + recommendedPsuWatts + " W unit is recommended for extra headroom.",
                        "The power supply works, but has little spare room",
                        "It will run this build, but " + recommendedPsuWatts
                                + " W is recommended for stable peaks and future upgrades.");
            }
        }

        String status = "ok";
        if (!issues.isEmpty()) {
            status = "error";
        } else if (!missing.isEmpty()) {
            status = "incomplete";
        } else if (!warnings.isEmpty()) {
            status = "warning";
        }

        return new CompatibilityResult(status, issues, warnings, missing, details, estimatedWattage, recommendedPsuWatts);
    }

    public int estimatePowerDraw(Map<BuilderCategory, Product> parts) {
        int cpuDraw = parts.get(BuilderCategory.CPU) == null ? 0 : number(parts.get(BuilderCategory.CPU), "tdp");
        int gpuDraw = parts.get(BuilderCategory.GPU) == null ? 0 : number(parts.get(BuilderCategory.GPU), "tdp");
        int storageDraw = parts.get(BuilderCategory.STORAGE) == null ? 0 : 10;
        return BASE_SYSTEM_DRAW + cpuDraw + gpuDraw + storageDraw;
    }

    public int recommendPsuWattage(int estimatedWattage) {
        return (int) (Math.ceil((estimatedWattage * PSU_HEADROOM) / 50.0) * 50);
    }

    private void addIssue(
            List<String> issues,
            List<CompatibilityFinding> details,
            String code,
            String message,
            String title,
            String advice
    ) {
        issues.add(message);
        details.add(new CompatibilityFinding(code, "error", title, advice, message));
    }

    private void addWarning(
            List<String> warnings,
            List<CompatibilityFinding> details,
            String code,
            String message,
            String title,
            String advice
    ) {
        warnings.add(message);
        details.add(new CompatibilityFinding(code, "warning", title, advice, message));
    }

    private String text(Product product, String key) {
        Object value = product.getCompat().get(key);
        return value == null ? "" : String.valueOf(value);
    }

    private int number(Product product, String key) {
        Object value = product.getCompat().get(key);
        if (value instanceof Number number) {
            return number.intValue();
        }
        if (value instanceof String string) {
            try {
                return Integer.parseInt(string);
            } catch (NumberFormatException ignored) {
                return 0;
            }
        }
        return 0;
    }

    @SuppressWarnings("unchecked")
    private List<String> list(Product product, String key) {
        Object value = product.getCompat().get(key);
        if (value instanceof List<?> list) {
            return list.stream().map(String::valueOf).toList();
        }
        return List.of();
    }
}
