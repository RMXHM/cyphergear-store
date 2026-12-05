package ma.cyphergear.store.admin;

import ma.cyphergear.store.admin.dto.BrandAdminResponse;
import ma.cyphergear.store.admin.dto.BrandRequest;
import ma.cyphergear.store.catalog.Brand;
import ma.cyphergear.store.catalog.BrandRepository;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.common.ApiException;
import ma.cyphergear.store.common.SlugUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminBrandService {

    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;

    public AdminBrandService(BrandRepository brandRepository, ProductRepository productRepository) {
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<BrandAdminResponse> list() {
        return brandRepository.findAllByOrderByNameAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public BrandAdminResponse create(BrandRequest request) {
        String name = request.name().trim();
        if (brandRepository.findByNameIgnoreCase(name).isPresent()) {
            throw ApiException.conflict("BRAND_EXISTS", "A brand with that name already exists.");
        }
        Brand brand = new Brand();
        brand.setName(name);
        brand.setSlug(SlugUtils.slugify(name));
        return toResponse(brandRepository.save(brand));
    }

    @Transactional
    public BrandAdminResponse update(Long id, BrandRequest request) {
        Brand brand = find(id);
        String name = request.name().trim();
        brandRepository.findByNameIgnoreCase(name)
                .filter(other -> !other.getId().equals(brand.getId()))
                .ifPresent(other -> {
                    throw ApiException.conflict("BRAND_EXISTS", "A brand with that name already exists.");
                });
        brand.setName(name);
        return toResponse(brand);
    }

    @Transactional
    public void delete(Long id) {
        Brand brand = find(id);
        if (productRepository.countByBrandId(brand.getId()) > 0) {
            throw ApiException.conflict("BRAND_IN_USE", "Move or delete the products from this brand first.");
        }
        brandRepository.delete(brand);
    }

    private Brand find(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("That brand does not exist."));
    }

    private BrandAdminResponse toResponse(Brand brand) {
        return new BrandAdminResponse(
                brand.getId(),
                brand.getSlug(),
                brand.getName(),
                productRepository.countByBrandId(brand.getId())
        );
    }
}
