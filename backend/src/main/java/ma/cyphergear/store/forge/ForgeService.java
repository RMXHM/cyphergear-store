package ma.cyphergear.store.forge;

import ma.cyphergear.store.catalog.BuilderCategory;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.forge.dto.BuilderCategoryDto;
import ma.cyphergear.store.forge.dto.BuilderPartDto;
import ma.cyphergear.store.forge.dto.ForgeLabResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class ForgeService {

    private static final Set<BuilderCategory> REQUIRED = Set.of(
            BuilderCategory.CPU,
            BuilderCategory.MOTHERBOARD,
            BuilderCategory.RAM,
            BuilderCategory.PSU,
            BuilderCategory.CASE
    );

    private final ProductRepository productRepository;

    public ForgeService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public ForgeLabResponse getForgeLab() {
        List<BuilderCategoryDto> categories = Arrays.stream(BuilderCategory.values())
                .map(category -> new BuilderCategoryDto(
                        category.name().toLowerCase(Locale.ROOT),
                        label(category),
                        REQUIRED.contains(category)
                ))
                .toList();

        List<BuilderPartDto> parts = productRepository.findByBuilderCategoryNotNullOrderByBuilderCategoryAscPriceAsc()
                .stream()
                .map(this::toPart)
                .toList();

        return new ForgeLabResponse(categories, parts);
    }

    private BuilderPartDto toPart(Product product) {
        return new BuilderPartDto(
                product.getSlug(),
                product.getName(),
                product.getBrand().getName(),
                product.getPrice(),
                product.getStock(),
                product.isAvailable(),
                product.getImagePath(),
                product.getBuilderCategory().name().toLowerCase(Locale.ROOT),
                product.getSpecs(),
                product.getCompat()
        );
    }

    private String label(BuilderCategory category) {
        return switch (category) {
            case CPU -> "Processor";
            case MOTHERBOARD -> "Motherboard";
            case GPU -> "Graphics card";
            case RAM -> "Memory";
            case STORAGE -> "Storage";
            case PSU -> "Power supply";
            case CASE -> "Case";
            case COOLER -> "CPU cooler";
        };
    }
}
