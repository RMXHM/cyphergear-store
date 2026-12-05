package ma.cyphergear.store.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import ma.cyphergear.store.catalog.Brand;
import ma.cyphergear.store.catalog.BrandRepository;
import ma.cyphergear.store.catalog.BuilderCategory;
import ma.cyphergear.store.catalog.Category;
import ma.cyphergear.store.catalog.CategoryGroup;
import ma.cyphergear.store.catalog.CategoryGroupRepository;
import ma.cyphergear.store.catalog.CategoryRepository;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.user.Role;
import ma.cyphergear.store.user.User;
import ma.cyphergear.store.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
public class DemoDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
    private static final char[] PASSWORD_ALPHABET =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789".toCharArray();

    private final ObjectMapper objectMapper;
    private final CategoryGroupRepository groupRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.demo-customer.email}")
    private String demoCustomerEmail;

    @Value("${app.demo-customer.password:}")
    private String demoCustomerPassword;

    public DemoDataSeeder(
            ObjectMapper objectMapper,
            CategoryGroupRepository groupRepository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.objectMapper = objectMapper;
        this.groupRepository = groupRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (productRepository.count() == 0) {
            seedCatalog();
        } else {
            log.info("Catalogue already contains {} products; skipping product seed.", productRepository.count());
        }

        ensureUser(adminEmail, adminPassword, "CYPHERGEAR Admin", Role.ADMIN, "admin");
        ensureUser(demoCustomerEmail, demoCustomerPassword, "Demo Customer", Role.CUSTOMER, "customer");
    }

    private void seedCatalog() throws Exception {
        SeedData data = objectMapper.readValue(
                new ClassPathResource("seed/catalog.json").getInputStream(),
                SeedData.class
        );

        Map<String, CategoryGroup> groups = new HashMap<>();
        for (GroupSeed seed : data.groups()) {
            CategoryGroup group = new CategoryGroup();
            group.setSlug(seed.slug());
            group.setName(seed.name());
            group.setBlurb(seed.blurb());
            group.setSortOrder(seed.sortOrder());
            groups.put(seed.slug(), groupRepository.save(group));
        }

        Map<String, Category> categories = new HashMap<>();
        for (CategorySeed seed : data.categories()) {
            Category category = new Category();
            category.setSlug(seed.slug());
            category.setName(seed.name());
            category.setGroup(require(groups, seed.group(), "category group"));
            category.setSortOrder(seed.sortOrder());
            categories.put(seed.slug(), categoryRepository.save(category));
        }

        Map<String, Brand> brands = new HashMap<>();
        for (BrandSeed seed : data.brands()) {
            Brand brand = new Brand();
            brand.setSlug(seed.slug());
            brand.setName(seed.name());
            brands.put(seed.slug(), brandRepository.save(brand));
        }

        for (ProductSeed seed : data.products()) {
            Product product = new Product();
            product.setSlug(seed.slug());
            product.setName(seed.name());
            product.setBrand(require(brands, seed.brand(), "brand"));
            product.setCategory(require(categories, seed.category(), "category"));
            product.setPrice(seed.price());
            product.setOldPrice(seed.oldPrice());
            product.setStock(seed.stock() == null ? 0 : seed.stock());
            product.setRating(seed.rating());
            product.setReviews(seed.reviews() == null ? 0 : seed.reviews());
            product.setBadge(seed.badge());
            product.setFeatured(Boolean.TRUE.equals(seed.featured()));
            product.setAvailable(true);
            product.setImagePath(seed.image());
            product.setShortDescription(seed.shortDescription());
            product.setDescription(seed.description());
            product.setBuilderCategory(seed.builderCategory() == null || seed.builderCategory().isBlank()
                    ? null
                    : BuilderCategory.valueOf(seed.builderCategory().toUpperCase(Locale.ROOT)));
            product.setSpecs(seed.specs() == null ? Map.of() : seed.specs());
            product.setCompat(seed.compat() == null ? Map.of() : seed.compat());
            productRepository.save(product);
        }

        log.info("Seeded {} groups, {} categories, {} brands and {} products from seed/catalog.json.",
                data.groups().size(), data.categories().size(), data.brands().size(), data.products().size());
    }

    private void ensureUser(String email, String configuredPassword, String name, Role role, String kind) {
        if (email == null || email.isBlank() || userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        String password = configuredPassword == null || configuredPassword.isBlank()
                ? generatePassword()
                : configuredPassword;

        User user = new User();
        user.setName(name);
        user.setEmail(email.trim().toLowerCase(Locale.ROOT));
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        userRepository.save(user);

        log.warn("Created demo {} account: {} / {}", kind, email, password);
        log.warn("Change this password or set ADMIN_PASSWORD / DEMO_CUSTOMER_PASSWORD before a real deployment.");
    }

    private String generatePassword() {
        SecureRandom random = new SecureRandom();
        StringBuilder builder = new StringBuilder(14);
        for (int index = 0; index < 14; index++) {
            builder.append(PASSWORD_ALPHABET[random.nextInt(PASSWORD_ALPHABET.length)]);
        }
        return builder.toString();
    }

    private <T> T require(Map<String, T> values, String key, String label) {
        T value = values.get(key);
        if (value == null) {
            throw new IllegalStateException("Seed data references an unknown " + label + ": " + key);
        }
        return value;
    }

    private record SeedData(
            List<GroupSeed> groups,
            List<CategorySeed> categories,
            List<BrandSeed> brands,
            List<ProductSeed> products
    ) {
    }

    private record GroupSeed(String slug, String name, String blurb, int sortOrder) {
    }

    private record CategorySeed(String slug, String name, String group, int sortOrder) {
    }

    private record BrandSeed(String slug, String name) {
    }

    private record ProductSeed(
            String slug,
            String name,
            String brand,
            String category,
            BigDecimal price,
            BigDecimal oldPrice,
            BigDecimal rating,
            Integer reviews,
            Integer stock,
            String badge,
            Boolean featured,
            String image,
            String shortDescription,
            String description,
            String builderCategory,
            Map<String, String> specs,
            Map<String, Object> compat
    ) {
    }
}
