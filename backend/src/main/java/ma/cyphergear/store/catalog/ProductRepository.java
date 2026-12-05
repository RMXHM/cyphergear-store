package ma.cyphergear.store.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<Product> findByAvailableTrueOrderByFeaturedDescNameAsc();

    List<Product> findByAvailableTrueAndBuilderCategoryNotNullOrderByBuilderCategoryAscPriceAsc();

    List<Product> findByBuilderCategoryNotNullOrderByBuilderCategoryAscPriceAsc();

    List<Product> findAllByOrderByUpdatedAtDesc();

    long countByCategoryId(Long categoryId);

    long countByBrandId(Long brandId);

    long countByStockLessThanEqual(int stock);
}
