package ma.cyphergear.store.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryGroupRepository extends JpaRepository<CategoryGroup, Long> {

    Optional<CategoryGroup> findBySlug(String slug);

    List<CategoryGroup> findAllByOrderBySortOrderAscNameAsc();
}
