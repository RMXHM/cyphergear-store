package ma.cyphergear.store.config;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.ConfigurableEnvironment;

import java.util.Arrays;
import java.util.Locale;

/**
 * Fails fast when the {@code prod} profile is active without a TLS-verified
 * MySQL/TiDB connection.
 *
 * <p>This is registered in {@code META-INF/spring.factories}, so it runs before
 * the application context refreshes and therefore before Flyway or any JDBC
 * connection is created. The URL is never logged because it can contain the
 * database user and host.</p>
 */
public class ProductionSafetyValidator
        implements ApplicationContextInitializer<ConfigurableApplicationContext> {

    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        ConfigurableEnvironment environment = applicationContext.getEnvironment();

        if (Arrays.stream(environment.getActiveProfiles()).noneMatch("prod"::equals)) {
            return;
        }

        String url;
        try {
            url = environment.getRequiredProperty("spring.datasource.url");
        } catch (IllegalArgumentException | IllegalStateException ex) {
            throw new IllegalStateException(
                    "The prod profile requires spring.datasource.url (DB_URL) to be set.", ex
            );
        }

        String normalized = url.toLowerCase(Locale.ROOT);

        if (!normalized.startsWith("jdbc:mysql://")) {
            throw new IllegalStateException("Production DB_URL must be a MySQL JDBC URL.");
        }
        if (!normalized.contains("sslmode=verify_identity")) {
            throw new IllegalStateException(
                    "Production DB_URL must include sslMode=VERIFY_IDENTITY so the TiDB certificate is verified."
            );
        }
        if (normalized.contains("usessl=false")) {
            throw new IllegalStateException("Production DB_URL must not disable TLS with useSSL=false.");
        }
        if (normalized.contains("allowpublickeyretrieval=true")) {
            throw new IllegalStateException(
                    "Production DB_URL must not use allowPublicKeyRetrieval=true; TLS is required."
            );
        }
    }
}
