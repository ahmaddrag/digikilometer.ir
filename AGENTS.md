# Digi Kilometer — development notes

Persian (RTL) automotive e-commerce store for instrument clusters and digital dashboards.

## Stack

- **PHP 8.2 (no framework)** with a small MVC layer: `public/index.php` → `app/Router.php` → controllers.
- **MySQL 8** via PDO (`app/Database.php`), prepared statements only.
- **Server-rendered templates** in `views/` (layouts + partials + components; `view()` / `partial()` / `component()` helpers in `app/helpers.php`). No React, no SPA, no build step.
- **CSS**: hand-written with design tokens (`public/assets/css/app.css`, brand `#E51B2B`, night `#11151D`).
- **JS**: vanilla (`public/assets/js/app.js`) — hero slider, search autocomplete, cart AJAX, shop filters, tabs, gallery, dependent vehicle selects, admin chart.
- Font: Vazirmatn self-hosted at `public/fonts/Vazirmatn.woff2`. Demo imagery in `public/images/`.

## Run (sandbox)

```sh
docker compose -f docker-compose.base44.yml up -d --build
```

- `db` — MySQL 8, data in `db_data` volume, utf8mb4.
- `setup` — one-shot `php database/install.php` (migrations + demo seed, idempotent).
- `web` — PHP built-in server on host port **3000**, source bind-mounted from `${BASE44_PROJECT_ROOT}`, uploads in `uploads_data` volume.
- Health: `GET /health` → `ok`.

Re-run schema/seed without dropping data:

```sh
docker compose -f docker-compose.base44.yml exec -T web php database/migrate.php
docker compose -f docker-compose.base44.yml exec -T web php database/seed.php   # seeds only when tables are empty
```

> The previous stack used Postgres; its volume was removed when the app moved to MySQL. Do not reuse a Postgres data volume with the MySQL service.

## Demo accounts (seeded)

- Admin: `admin@digikilometer.ir` / `Admin@1234`
- Customer: `demo@digikilometer.ir` / `Demo@1234`

Change these before any real deployment.

## Important behaviour

- **Payments are test mode only.** `app/Services/PaymentService.php` marks orders paid with a `TEST-…` reference; `app/Services/Payment/ZarinpalDriver.php` is a stub and never fakes a successful real payment. UI labels it «پرداخت آزمایشی». Cash on delivery is a separate method.
- **Prices/stock are recomputed server-side** inside a transaction with `SELECT … FOR UPDATE`; the client total is never trusted. Cancelling an order in admin restores stock.
- **CSRF** is enforced by the router for every non-GET route; all forms include `csrf_field()`, and `app.js` sends the token from `<meta name="csrf-token">` for AJAX calls.
- **Cart**: guests use `$_SESSION['cart']`; logged-in users use `carts`/`cart_items`. Guest cart merges on login (`CartService::mergeGuestCart`).
- **Uploads**: admin image uploads validate real MIME (JPG/PNG/WEBP/GIF, ≤5MB) and land in `public/uploads/<folder>/` (Docker volume). Seed images stay in `public/images/`.
- **Settings** are read through `App\Models\Setting` with a static per-request cache; admin saves invalidate it.
- **Templates**: `views/layouts/account.php` wraps content in the storefront layout; admin uses `views/layouts/admin.php` with its own sidebar.
- **Dates** use `jdate()` (Jalali + Persian digits); money uses `toman()`; plain numbers `fa_number()`.

## Verify

```sh
curl -s localhost:3000/health
curl -s localhost:3000/ | head -c 200
curl -s "localhost:3000/search/suggest?q=دنا"
curl -s "localhost:3000/shop/filter?category=digital-cluster"
```

Walk: `/` (slider, categories, product cards), `/shop` (filters/sort AJAX), `/product/dena-plus-digital-cluster` (tabs, reviews), `/compatibility`, `/cart`, `/checkout` (login as demo), `/account`, `/admin` (login as admin: dashboard, products, orders, reviews, settings).

PHP lint all sources inside the container:

```sh
docker compose -f docker-compose.base44.yml exec -T web sh -c \
  'find app config routes views database public/index.php -name "*.php" -print0 | xargs -0 -n1 php -l'
```
