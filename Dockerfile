FROM php:8.2-cli

RUN docker-php-ext-install pdo_mysql \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

EXPOSE 8000

# سرور توسعه PHP با روتینگ به public/index.php — سورس از طریق bind mount خوانده می‌شود
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public", "public/index.php"]
