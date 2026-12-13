-- خودروها و جدول سازگاری
CREATE TABLE IF NOT EXISTS vehicle_brands (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    logo VARCHAR(255) DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY vehicle_brands_slug_unique (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vehicle_models (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    vehicle_brand_id INT UNSIGNED NOT NULL,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    year_start SMALLINT UNSIGNED NOT NULL DEFAULT 1390,
    year_end SMALLINT UNSIGNED NOT NULL DEFAULT 1403,
    trims JSON DEFAULT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY vehicle_models_brand_index (vehicle_brand_id),
    CONSTRAINT vehicle_models_brand_fk FOREIGN KEY (vehicle_brand_id) REFERENCES vehicle_brands (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vehicle_compatibilities (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id INT UNSIGNED NOT NULL,
    vehicle_model_id INT UNSIGNED NOT NULL,
    year SMALLINT UNSIGNED NOT NULL,
    trim VARCHAR(60) DEFAULT NULL,
    notes VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY compat_unique (product_id, vehicle_model_id, year, trim),
    KEY compat_model_index (vehicle_model_id, year),
    CONSTRAINT compat_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT compat_model_fk FOREIGN KEY (vehicle_model_id) REFERENCES vehicle_models (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
