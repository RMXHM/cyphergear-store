package ma.cyphergear.store.admin;

import jakarta.validation.Valid;
import ma.cyphergear.store.admin.dto.BrandAdminResponse;
import ma.cyphergear.store.admin.dto.BrandRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/brands")
public class AdminBrandController {

    private final AdminBrandService brandService;

    public AdminBrandController(AdminBrandService brandService) {
        this.brandService = brandService;
    }

    @GetMapping
    public List<BrandAdminResponse> list() {
        return brandService.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BrandAdminResponse create(@Valid @RequestBody BrandRequest request) {
        return brandService.create(request);
    }

    @PutMapping("/{id}")
    public BrandAdminResponse update(@PathVariable Long id, @Valid @RequestBody BrandRequest request) {
        return brandService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        brandService.delete(id);
    }
}
