package ma.cyphergear.store.order;

import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import ma.cyphergear.store.catalog.Product;
import ma.cyphergear.store.catalog.ProductRepository;
import ma.cyphergear.store.user.Role;
import ma.cyphergear.store.user.User;
import ma.cyphergear.store.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Integration coverage for order placement against the real JPA/MySQL stack.
 * Each test rolls back, so the development catalogue is left untouched.
 * Requires the MySQL container from compose.yaml to be running.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OrderFlowIntegrationTest {

    private static final String CUSTOMER_EMAIL = "integration.customer@cyphergear.test";
    private static final String ADMIN_EMAIL = "integration.admin@cyphergear.test";
    private static final String CUSTOMER_BODY = """
            {"customer":{"name":"Integration Customer","phone":"0612345678","city":"Casablanca",
            "address":"22 Rue des Tests, Maarif"},"items":[{"type":"PRODUCT","productId":"%s","quantity":%d}]}
            """;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EntityManager entityManager;

    @BeforeEach
    void createAccounts() {
        ensureUser(CUSTOMER_EMAIL, "Integration Customer", Role.CUSTOMER);
        ensureUser(ADMIN_EMAIL, "Integration Admin", Role.ADMIN);
    }

    @Test
    void createsAndPersistsOrderAndDecrementsStock() throws Exception {
        Product product = availableProduct(2);
        int stockBefore = product.getStock();
        BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(2));
        BigDecimal deliveryFee = subtotal.compareTo(BigDecimal.valueOf(1500)) >= 0
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(49);

        MvcResult result = mockMvc.perform(post("/api/orders")
                        .with(user(CUSTOMER_EMAIL).roles("CUSTOMER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER_BODY.formatted(product.getSlug(), 2)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.paymentMethod").value("COD"))
                .andExpect(jsonPath("$.reference", matchesPattern("CG-\\d{8}-[A-Z0-9]{6}")))
                .andExpect(jsonPath("$.items[0].productId").value(product.getSlug()))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andReturn();

        String reference = JsonPath.read(result.getResponse().getContentAsString(), "$.reference");
        entityManager.flush();
        entityManager.clear();

        Order saved = orderRepository.findByReference(reference).orElseThrow();
        assertThat(saved.getStatus()).isEqualTo(OrderStatus.PLACED);
        assertThat(saved.getSubtotal()).isEqualByComparingTo(subtotal);
        assertThat(saved.getDeliveryFee()).isEqualByComparingTo(deliveryFee);
        assertThat(saved.getTotal()).isEqualByComparingTo(subtotal.add(deliveryFee));
        assertThat(saved.getItems()).hasSize(1);
        assertThat(saved.getItems().getFirst().getQuantity()).isEqualTo(2);
        assertThat(saved.getItems().getFirst().getLineTotal()).isEqualByComparingTo(subtotal);
        assertThat(saved.getCustomerName()).isEqualTo("Integration Customer");
        assertThat(saved.getUser()).isNotNull();

        Product reloaded = productRepository.findBySlug(product.getSlug()).orElseThrow();
        assertThat(reloaded.getStock()).isEqualTo(stockBefore - 2);

        mockMvc.perform(get("/api/account/orders")
                        .with(user(CUSTOMER_EMAIL).roles("CUSTOMER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].reference").value(reference));
    }

    @Test
    void rejectsOrderWhenStockIsInsufficientAndPersistsNothing() throws Exception {
        Product product = availableProduct(1);
        product.setStock(1);
        productRepository.saveAndFlush(product);
        long ordersBefore = orderRepository.count();

        mockMvc.perform(post("/api/orders")
                        .with(user(CUSTOMER_EMAIL).roles("CUSTOMER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER_BODY.formatted(product.getSlug(), 2)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OUT_OF_STOCK"));

        assertThat(orderRepository.count()).isEqualTo(ordersBefore);
    }

    @Test
    void rejectsInvalidOrderData() throws Exception {
        String invalidBody = """
                {"customer":{"name":"X","phone":"123","city":"","address":"short"},
                "items":[{"type":"PRODUCT","productId":"cooler-peerless-assassin","quantity":1}]}
                """;

        mockMvc.perform(post("/api/orders")
                        .with(user(CUSTOMER_EMAIL).roles("CUSTOMER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors['customer.phone']").exists());
    }

    @Test
    void cancellationPersistsStatusAndRestocksProduct() throws Exception {
        Product product = availableProduct(2);
        int stockBefore = product.getStock();

        MvcResult result = mockMvc.perform(post("/api/orders")
                        .with(user(CUSTOMER_EMAIL).roles("CUSTOMER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CUSTOMER_BODY.formatted(product.getSlug(), 2)))
                .andExpect(status().isCreated())
                .andReturn();

        int orderId = JsonPath.read(result.getResponse().getContentAsString(), "$.id");
        entityManager.flush();

        mockMvc.perform(patch("/api/admin/orders/{id}/status", orderId)
                        .with(user(ADMIN_EMAIL).roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CANCELLED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        entityManager.flush();
        entityManager.clear();

        assertThat(orderRepository.findById((long) orderId).orElseThrow().getStatus())
                .isEqualTo(OrderStatus.CANCELLED);
        assertThat(productRepository.findBySlug(product.getSlug()).orElseThrow().getStock())
                .isEqualTo(stockBefore);
    }

    @Test
    void customerCannotUseAdminApi() throws Exception {
        mockMvc.perform(get("/api/admin/summary")
                        .with(user(CUSTOMER_EMAIL).roles("CUSTOMER")))
                .andExpect(status().isForbidden());
    }

    private Product availableProduct(int minimumStock) {
        List<Product> products = productRepository.findAll().stream()
                .filter(Product::isAvailable)
                .filter(product -> product.getStock() >= minimumStock)
                .toList();
        assertThat(products).as("seeded catalogue with enough stock").isNotEmpty();
        return products.getFirst();
    }

    private void ensureUser(String email, String name, Role role) {
        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            return;
        }
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode("Integration2026!"));
        user.setRole(role);
        userRepository.save(user);
    }
}
