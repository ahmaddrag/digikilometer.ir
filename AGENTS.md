# Digi Kilometer — development notes

Persian (RTL) automotive e-commerce store for instrument clusters and digital dashboards.

## Stack

- `client/` — React 18 + Vite 6 + Tailwind 3 + React Router. Persian RTL UI, Vazirmatn font (self-hosted at `client/public/fonts/Vazirmatn.woff2`).
- `server/` — Express 4 API on port 4000, PostgreSQL 16 via `pg`, cookie-based JWT auth (`bcryptjs`).
- Images live in `client/public/images/` (AI-generated demo product/cluster photography).

## Run (sandbox)

```sh
docker compose -f docker-compose.base44.yml up -d --build
```

- `db` — Postgres, data in the `db_data` volume.
- `setup` — one-shot: creates the schema and seeds demo data only when `products` is empty.
- `api` — Express (`node --watch`), health at `/api/health`.
- `web` — Vite dev server, published on host port **3000** (container 5173) and proxying `/api` + `/uploads` to `api`.

To re-apply schema changes or re-seed questions without dropping data:

```sh
docker compose -f docker-compose.base44.yml exec -T api node src/db/setup.js
```

`server/src/db/setup.js` is idempotent (`CREATE TABLE IF NOT EXISTS`); seeding of products only runs on an empty catalog.

## Demo accounts (seeded)

- Admin: `admin@digikilometer.ir` / `Admin@1234`
- Customer: `demo@digikilometer.ir` / `Demo@1234`

Change these before any real deployment.

## Important behaviour

- **Payments are test mode only.** No Iranian gateway (e.g. Zarinpal) is connected. `POST /api/orders/:code/test-pay` marks an order paid and decrements stock; the UI labels it «پرداخت آزمایشی». Replace this with a real gateway callback flow in production.
- **Uploads**: admin image uploads are base64 POSTs to `/api/admin/upload`, written to the `uploads` volume (`/data/uploads`) and served at `/uploads/...`. Vite proxies `/uploads` to the API.
- **Cart**: guest cart lives in `localStorage` (`dk_cart_v1`); on login it is merged into the server cart. Checkout re-validates prices and stock server-side.
- **Settings** are cached client-side (`client/src/lib/settings.js`) so the header/footer don't re-fetch on every navigation; the admin settings page updates the cache after saving.
- **Vite host allowlist**: `client/vite.config.js` appends `.${BASE44_SANDBOX_HOST_DOMAIN}` so the preview proxy host is accepted. Compose passes that variable to `web`.
- **Database credentials** in compose are local development values only. `JWT_SECRET` comes from `.env.base44-defaults` (dev placeholder) overridden by `/run/base44/app.env`.

## Verify

```sh
curl -s localhost:3000/api/health
curl -s localhost:3000/api/home | head -c 200
```

Check the storefront at `/`, catalog at `/shop`, compatibility search at `/compatibility`, admin panel at `/admin` (admin account required).
