# Digi Kilometer — static storefront

Persian (RTL) automotive catalog site for instrument clusters and digital dashboards.
Plain HTML5 + hand-written CSS + vanilla JavaScript. **No build step, no framework, no
backend, no database, no PHP/Node runtime.** All catalog data lives in `assets/js/data.js`.

## Run

```sh
docker compose -f docker-compose.base44.yml up -d
```

- `web` — `nginx:alpine`, serves the repository read-only at host port **3000**.
- No build, no migrations, no services to wait for.
- The compose service rewrites nginx's config at startup: workers run as `root` (the
  sandbox project directory is mode 0700, so the default `nginx` user gets 403) and
  responses carry `Cache-Control: no-cache` so edits appear on reload. This override is
  sandbox-only — a normal deployment just serves this folder with any static server.
- Health: `curl -s localhost:3000/ | head -c 200`.
- Every page also works by opening the `.html` file directly from disk (`file://`).

## Pages

| File | Purpose | Query params |
| --- | --- | --- |
| `index.html` | Home: hero slider, categories, best sellers, promo, benefits | — |
| `shop.html` | Catalog with client-side filters, sorting, load more | `q`, `category`, `brand`, `model`, `type`, `min`, `max`, `stock=1`, `onSale=1`, `sort` |
| `product.html` | Product detail rendered from data | `id` or `slug` |
| `category.html` | One category's products | `slug` |
| `compatibility.html` | Dependent brand → model → year → trim search | `brand`, `model`, `year`, `trim` |
| `cart.html` | localStorage cart summary, checkout disabled | — |
| `wishlist.html` | localStorage wishlist | — |
| `contact.html` | Static contact info + demo form (no server) | — |
| `about.html` | Static about page | — |

## Conventions

- Every page starts with `<html lang="fa" dir="rtl">` and loads CSS in order:
  `tokens.css`, `base.css`, `layout.css`, `components.css`, `pages.css`.
- Scripts are **classic** (no `type="module"`, no `fetch`) so pages work over `file://`.
  Load order: `data.js`, `utils.js`, `cart.js`, `wishlist.js`, `components.js`,
  then `slider.js` / `search.js`, then the page script.
- Globals from `data.js`: `SITE`, `CATEGORIES`, `PRODUCTS`, `VEHICLES`, `COMPATIBILITY`,
  `REVIEWS`, `HERO_SLIDES`, `BENEFITS`.
- Header, mobile drawer and footer are rendered once by `components.js` into
  `#site-header`, `#site-drawer`, `#site-footer`. Product/category cards are built by
  `productCard()` / `categoryCard()`.
- Prices are formatted only through `toman()` / `faNumber()` (Persian digits + `٬`).
  Never hardcode formatted prices.
- Cart and wishlist persist in `localStorage` keys `digikilometer_cart_v1` and
  `digikilometer_wishlist_v1`. There is no checkout, no auth, no order.
- Vehicle years are stored as Jalali numbers (`1399`, `1400`, …) and formatted with
  `faDigits()` at render time.

## Verify

```sh
curl -s localhost:3000/ | head -c 200
for p in index shop product category compatibility cart wishlist contact about; do
  curl -s -o /dev/null -w "$p %{http_code}\n" "localhost:3000/$p.html"
done
curl -s -o /dev/null -w "%{http_code}\n" localhost:3000/assets/js/data.js
```

JS syntax check without a local runtime:

```sh
docker run --rm -v "$PWD:/app" -w /app node:22-alpine sh -c \
  'for f in assets/js/*.js; do node --check "$f" || exit 1; done'
```

Behaviour to walk in the preview: home slider arrows/dots, header search suggestions,
shop filter + sort + load more, product gallery/tabs/add-to-cart, compatibility
dropdown chain, cart quantity/remove, wishlist heart toggle.

## Notes

- Demo imagery lives in `assets/images/demo/` (product photos, hero/promo shots and
  three SVG detail views). Replace files in place or point `data.js` at new paths.
- `assets/fonts/Vazirmatn.woff2` is self-hosted via `@font-face` in `tokens.css`.
- This is a showcase site: no backend, no admin panel, no payment. See `README.md` for
  the Persian editing guide.
