package ma.cyphergear.store.admin;

import ma.cyphergear.store.admin.dto.AdminProductResponse;
import ma.cyphergear.store.admin.dto.ImageUploadResponse;
import ma.cyphergear.store.admin.dto.ProductUpsertRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final AdminProductService productService;

    public AdminProductController(AdminProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<AdminProductResponse> list() {
        return productService.list();
    }

    @GetMapping("/{slug}")
    public AdminProductResponse get(@PathVariable String slug) {
        return productService.get(slug);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminProductResponse create(@Valid @RequestBody ProductUpsertRequest request) {
        return productService.create(request);
    }

    @PutMapping("/{slug}")
    public AdminProductResponse update(
            @PathVariable String slug,
            @Valid @RequestBody ProductUpsertRequest request
    ) {
        return productService.update(slug, request);
    }

    @DeleteMapping("/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String slug) {
        productService.delete(slug);
    }

    @PostMapping("/{slug}/image")
    public ImageUploadResponse upload(
            @PathVariable String slug,
            @RequestParam("file") MultipartFile file
    ) {
        return new ImageUploadResponse(productService.uploadImage(slug, file).image());
    }
}
