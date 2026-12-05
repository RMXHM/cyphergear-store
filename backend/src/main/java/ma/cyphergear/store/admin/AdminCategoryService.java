package ma.cyphergear.store.admin;

import ma.cyphergear.store.admin.dto.CategoryAdminResponse;
import ma.cyphergear.store.admin.dto.CategoryRequest;
import ma.cyphergear.store.admin.dto.GroupAdminResponse;
import ma.cyphergear.store.catalog.Category;
import ma.cyphergear.store.catalog.CategoryGroup;
import ma.cyphergear.store.catalog.CategoryGroupRepository;
import ma.cyphergear.store.catalog.CategoryRepository;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.common.ApiException;
import ma.cyphergear.store.common.SlugUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryGroupRepository groupRepository;
    private final ProductRepository productRepository;

    public AdminCategoryService(
            CategoryRepository categoryRepository,
            CategoryGroupRepository groupRepository,
            ProductRepository productRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.groupRepository = groupRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryAdminResponse> list() {
        return categoryRepository.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GroupAdminResponse> groups() {
        return groupRepository.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(group -> new GroupAdminResponse(
                        group.getId(),
                        group.getSlug(),
                        group.getName(),
                        group.getBlurb(),
                        group.getSortOrder()
                ))
                .toList();
    }

    @Transactional
    public CategoryAdminResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.findByNameIgnoreCase(name).isPresent()) {
            throw ApiException.conflict("CATEGORY_EXISTS", "A category with that name already exists.");
        }
        CategoryGroup group = group(request.groupId());
        Category category = new Category();
        category.setName(name);
        category.setSlug(SlugUtils.slugify(name));
        category.setGroup(group);
        category.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryAdminResponse update(Long id, CategoryRequest request) {
        Category category = find(id);
        String name = request.name().trim();
        categoryRepository.findByNameIgnoreCase(name)
                .filter(other -> !other.getId().equals(category.getId()))
                .ifPresent(other -> {
                    throw ApiException.conflict("CATEGORY_EXISTS", "A category with that name already exists.");
                });
        category.setName(name);
        category.setGroup(group(request.groupId()));
        category.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        return toResponse(category);
    }

    @Transactional
    public void delete(Long id) {
        Category category = find(id);
        if (productRepository.countByCategoryId(category.getId()) > 0) {
            throw ApiException.conflict("CATEGORY_IN_USE", "Move or delete the products in this category first.");
        }
        categoryRepository.delete(category);
    }

    private Category find(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("That category does not exist."));
    }

    private CategoryGroup group(Long id) {
        return groupRepository.findById(id)
                .orElseThrow(() -> ApiException.badRequest("GROUP_NOT_FOUND", "That category group does not exist."));
    }

    private CategoryAdminResponse toResponse(Category category) {
        return new CategoryAdminResponse(
                category.getId(),
                category.getSlug(),
                category.getName(),
                category.getGroup().getId(),
                category.getGroup().getName(),
                category.getSortOrder(),
                productRepository.countByCategoryId(category.getId())
        );
    }
}
