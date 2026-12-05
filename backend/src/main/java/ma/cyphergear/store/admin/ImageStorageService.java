package ma.cyphergear.store.admin;

import ma.cyphergear.store.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ImageStorageService {

    private static final long MAX_BYTES = 2L * 1024L * 1024L;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final Path root;

    public ImageStorageService(@Value("${app.upload-dir:uploads/products}") String uploadDir) {
        this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("IMAGE_REQUIRED", "Choose an image to upload.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw ApiException.badRequest("IMAGE_TOO_LARGE", "Images must be 2 MB or smaller.");
        }
        String contentType = file.getContentType() == null
                ? ""
                : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ALLOWED_TYPES.contains(contentType)) {
            throw ApiException.badRequest("IMAGE_TYPE", "Upload a JPEG, PNG or WebP image.");
        }

        try (InputStream input = file.getInputStream()) {
            BufferedImage image = ImageIO.read(input);
            if (image == null) {
                throw ApiException.badRequest("IMAGE_INVALID", "That file is not a readable image.");
            }
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "IMAGE_INVALID", "That image could not be read.");
        }

        String extension = switch (contentType) {
            case "image/png" -> "png";
            case "image/webp" -> "webp";
            default -> "jpg";
        };
        String filename = UUID.randomUUID() + "." + extension;

        try {
            Files.createDirectories(root);
            Path target = root.resolve(filename).normalize();
            if (!target.startsWith(root)) {
                throw ApiException.badRequest("IMAGE_INVALID", "Invalid image path.");
            }
            file.transferTo(target);
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "IMAGE_STORAGE", "The image could not be saved.");
        }

        return "/uploads/products/" + filename;
    }

    public void delete(String imagePath) {
        if (imagePath == null || !imagePath.startsWith("/uploads/products/")) {
            return;
        }
        String filename = imagePath.substring("/uploads/products/".length());
        Path target = root.resolve(filename).normalize();
        if (!target.startsWith(root)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // A leftover file is harmless; the database no longer references it.
        }
    }
}
