
package ma.cyphergear.store.config;

import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.ConfigurableEnvironment;

import java.util.Arrays;
import java.util.Locale;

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

        if (normalized.startsWith("jdbc:postgresql://")) {
            if (!normalized.contains("sslmode=require")
                    && !normalized.contains("sslmode=verify-full")) {
                throw new IllegalStateException(
                        "Production PostgreSQL DB_URL must require SSL."
                );
            }
        } else if (normalized.startsWith("jdbc:mysql://")) {
            if (!normalized.contains("sslmode=verify_identity")) {
                throw new IllegalStateException(
                        "Production MySQL DB_URL must include sslMode=VERIFY_IDENTITY."
                );
            }
            if (normalized.contains("usessl=false")) {
                throw new IllegalStateException(
                        "Production DB_URL must not disable TLS."
                );
            }
            if (normalized.contains("allowpublickeyretrieval=true")) {
                throw new IllegalStateException(
                        "Production DB_URL must not use allowPublicKeyRetrieval=true."
                );
            }
        } else {
            throw new IllegalStateException(
                    "Production DB_URL must be a PostgreSQL or MySQL JDBC URL."
            );
        }
    }
}
