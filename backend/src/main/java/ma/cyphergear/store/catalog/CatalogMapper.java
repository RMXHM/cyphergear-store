package ma.cyphergear.store.catalog;

import ma.cyphergear.store.catalog.dto.BrandDto;
import ma.cyphergear.store.catalog.dto.CategoryDto;
import ma.cyphergear.store.catalog.dto.GroupDto;
import ma.cyphergear.store.catalog.dto.ProductDetail;
import ma.cyphergear.store.catalog.dto.ProductSummary;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class CatalogMapper {

    public GroupDto toGroup(CategoryGroup group, List<Category> categories, List<Product> products) {
        List<String> names = categories.stream()
                .filter(category -> category.getGroup().getId().equals(group.getId()))
                .map(Category::getName)
                .toList();
        long count = products.stream()
                .filter(product -> product.getCategory().getGroup().getId().equals(group.getId()))
                .count();
        return new GroupDto(group.getSlug(), group.getName(), group.getBlurb(), names, count);
    }

    public CategoryDto toCategory(Category category) {
        return new CategoryDto(
                category.getSlug(),
                category.getName(),
                category.getGroup().getSlug(),
                category.getGroup().getName()
        );
    }

    public BrandDto toBrand(Brand brand) {
        return new BrandDto(brand.getSlug(), brand.getName());
    }

    public ProductSummary toSummary(Product product) {
        Category category = product.getCategory();
        CategoryGroup group = category.getGroup();
        GroupDto groupDto = new GroupDto(group.getSlug(), group.getName(), group.getBlurb(), List.of(), 0);
        return new ProductSummary(
                product.getSlug(),
                product.getName(),
                product.getBrand().getName(),
                product.getBrand().getSlug(),
                category.getName(),
                category.getSlug(),
                groupDto,
                product.getPrice(),
                product.getOldPrice(),
                product.getStock(),
                product.isAvailable(),
                product.isFeatured(),
                product.getBadge(),
                product.getRating(),
                product.getReviews(),
                product.getImagePath(),
                product.getShortDescription(),
                builderCategory(product),
                product.getCompat() == null ? Map.of() : product.getCompat()
        );
    }

    public ProductDetail toDetail(Product product, List<ProductSummary> related) {
        Category category = product.getCategory();
        CategoryGroup group = category.getGroup();
        GroupDto groupDto = new GroupDto(group.getSlug(), group.getName(), group.getBlurb(), List.of(), 0);
        return new ProductDetail(

                product.getSlug(),
                product.getName(),
                product.getBrand().getName(),
                product.getBrand().getSlug(),
                category.getName(),
                category.getSlug(),
                groupDto,
                product.getPrice(),
                product.getOldPrice(),
                product.getStock(),
                product.isAvailable(),
                product.isFeatured(),
                product.getBadge(),
                product.getRating(),
                product.getReviews(),
                product.getImagePath(),
                product.getShortDescription(),
                product.getDescription(),
                product.getSpecs() == null ? Map.of() : product.getSpecs(),
                builderCategory(product),
                product.getCompat() == null ? Map.of() : product.getCompat(),
                related
        );
    }

    public String builderCategory(Product product) {
        return product.getBuilderCategory() == null
                ? null
                : product.getBuilderCategory().name().toLowerCase();
    }
}
