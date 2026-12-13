-- CYPHERGEAR initial schema.
--
-- Generated from the JPA entity model with Hibernate's MySQLDialect against a
-- disposable MySQL 8.4 instance, then verified with ddl-auto=validate.
-- Written for both MySQL 8.4 and TiDB Cloud Starter (MySQL-compatible).
--
-- Notes:
--   * ENGINE=InnoDB is accepted (and ignored) by TiDB.
--   * utf8mb4_general_ci is supported by MySQL 8.4 and all TiDB versions.
--   * ENUM/BIT/JSON/DATETIME(6) are supported by TiDB; only SPATIAL is not.
--   * Foreign keys are declared explicitly. Verify TiDB foreign-key support
--     in staging before relying on cascade/restrict behavior.

CREATE TABLE category_groups (
    id BIGINT NOT NULL AUTO_INCREMENT,
    slug VARCHAR(80) NOT NULL,
    name VARCHAR(100) NOT NULL,
    blurb VARCHAR(255) DEFAULT NULL,
    sort_order INT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_category_groups_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE brands (
    id BIGINT NOT NULL AUTO_INCREMENT,
    slug VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_brands_slug (slug),
    UNIQUE KEY uk_brands_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE categories (
    id BIGINT NOT NULL AUTO_INCREMENT,
    slug VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    sort_order INT NOT NULL,
    group_id BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_categories_slug (slug),
    UNIQUE KEY uk_categories_name (name),
    KEY idx_categories_group_id (group_id),
    CONSTRAINT fk_categories_group
        FOREIGN KEY (group_id) REFERENCES category_groups (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(80) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(30) DEFAULT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role ENUM('ADMIN','CUSTOMER') NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE products (
    id BIGINT NOT NULL AUTO_INCREMENT,
    slug VARCHAR(160) NOT NULL,
    name VARCHAR(160) NOT NULL,
    brand_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    old_price DECIMAL(10,2) DEFAULT NULL,
    stock INT NOT NULL,
    rating DECIMAL(2,1) DEFAULT NULL,
    reviews INT NOT NULL,
    badge VARCHAR(60) DEFAULT NULL,
    featured BIT(1) NOT NULL,
    available BIT(1) NOT NULL,
    image_path VARCHAR(255) DEFAULT NULL,
    short_description VARCHAR(255) NOT NULL,
    description TEXT,
    builder_category ENUM('CASE','COOLER','CPU','GPU','MOTHERBOARD','PSU','RAM','STORAGE') DEFAULT NULL,
    specs_json JSON NOT NULL,
    compat_json JSON NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_products_slug (slug),
    KEY idx_products_brand_id (brand_id),
    KEY idx_products_category_id (category_id),
    CONSTRAINT fk_products_brand
        FOREIGN KEY (brand_id) REFERENCES brands (id),
    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE orders (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reference VARCHAR(30) NOT NULL,
    user_id BIGINT DEFAULT NULL,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL,
    customer_city VARCHAR(80) NOT NULL,
    customer_address VARCHAR(255) NOT NULL,
    notes VARCHAR(500) DEFAULT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('CANCELLED','CONFIRMED','DELIVERED','PLACED','PREPARING','SHIPPED') NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_orders_reference (reference),
    KEY idx_orders_user_id (user_id),
    KEY idx_orders_created_at (created_at),
    CONSTRAINT fk_orders_user
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE order_items (
    id BIGINT NOT NULL AUTO_INCREMENT,
    order_id BIGINT NOT NULL,
    product_id BIGINT DEFAULT NULL,
    item_type ENUM('BUILD','PRODUCT') NOT NULL,
    product_name VARCHAR(160) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    line_total DECIMAL(10,2) NOT NULL,
    details_json JSON NOT NULL,
    PRIMARY KEY (id),
    KEY idx_order_items_order_id (order_id),
    KEY idx_order_items_product_id (product_id),
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders (id),
    CONSTRAINT fk_order_items_product
        FOREIGN KEY (product_id) REFERENCES products (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
