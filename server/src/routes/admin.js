import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { pool, q } from '../db.js';
import { requireAdmin } from '../auth.js';
import { wrap, getSettings } from './catalog.js';

export const router = Router();
router.use(requireAdmin);

router.post(
  '/upload',
  wrap(async (req, res) => {
    const match = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/.exec(
      String(req.body?.data || ''),
    );
    if (!match) return res.status(400).json({ error: 'فایل تصویر معتبر نیست.' });
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      return res.status(400).json({ error: 'حجم تصویر باید کمتر از ۴ مگابایت باشد.' });
    }
    const dir = process.env.UPLOAD_DIR || '/data/uploads';
    await fs.mkdir(dir, { recursive: true });
    const ext = match[1] === 'jpeg' || match[1] === 'jpg' ? 'jpg' : match[1];
    const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    await fs.writeFile(path.join(dir, name), buffer);
    res.status(201).json({ url: `/uploads/${name}` });
  }),
);

router.get(
  '/stats',
  wrap(async (req, res) => {
    const stats = await q(`
      SELECT
        (SELECT COALESCE(SUM(total),0)::int FROM orders WHERE payment_status = 'paid') AS total_sales,
        (SELECT count(*)::int FROM orders) AS total_orders,
        (SELECT count(*)::int FROM products) AS total_products,
        (SELECT count(*)::int FROM users WHERE role = 'customer') AS total_customers,
        (SELECT count(*)::int FROM orders WHERE status = 'awaiting_payment') AS pending_orders,
        (SELECT count(*)::int FROM products WHERE stock <= 3) AS low_stock,
        (SELECT count(*)::int FROM reviews WHERE status = 'pending') AS pending_reviews
    `);
    const recent = await q(
      `SELECT id, code, customer_name, total, status, payment_status, created_at
       FROM orders ORDER BY created_at DESC LIMIT 6`,
    );
    const lowStock = await q(
      `SELECT id, name, stock, slug FROM products WHERE stock <= 3 ORDER BY stock LIMIT 6`,
    );
    const topProducts = await q(
      `SELECT id, name, sold_count FROM products ORDER BY sold_count DESC LIMIT 5`,
    );
    const monthly = await q(
      `SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS month, SUM(total)::int AS total
       FROM orders WHERE payment_status = 'paid' GROUP BY 1 ORDER BY 1`,
    );
    res.json({
      ...stats.rows[0],
      recentOrders: recent.rows,
      lowStockProducts: lowStock.rows,
      topProducts: topProducts.rows,
      monthlySales: monthly.rows,
    });
  }),
);

const PRODUCTS_ADMIN = `
  SELECT p.*, p.rating::float AS rating, c.name AS category_name,
         COALESCE(json_agg(DISTINCT pi.url) FILTER (WHERE pi.url IS NOT NULL), '[]') AS images
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN product_images pi ON pi.product_id = p.id
`;

router.get(
  '/products',
  wrap(async (req, res) => {
    const { q: search } = req.query;
    const params = [];
    let where = '';
    if (search) {
      params.push(`%${search}%`);
      where = `WHERE p.name ILIKE $1 OR p.sku ILIKE $1`;
    }
    const { rows } = await q(
      `${PRODUCTS_ADMIN} ${where} GROUP BY p.id, c.name ORDER BY p.created_at DESC`,
      params,
    );
    res.json(rows);
  }),
);

router.get(
  '/products/:id',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT p.*, p.rating::float AS rating FROM products p WHERE p.id = $1`,
      [Number(req.params.id)],
    );
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    const [images, compatibility] = await Promise.all([
      q('SELECT url FROM product_images WHERE product_id = $1 ORDER BY sort_order', [rows[0].id]),
      q('SELECT * FROM product_compatibility WHERE product_id = $1', [rows[0].id]),
    ]);
    res.json({
      ...rows[0],
      images: images.rows.map((r) => r.url),
      compatibility: compatibility.rows,
    });
  }),
);

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function saveProduct(id, body) {
  const name = String(body.name || '').trim();
  if (name.length < 3) throw Object.assign(new Error('نام محصول را وارد کنید.'), { status: 400 });
  const price = Number(body.price);
  if (!price || price <= 0) throw Object.assign(new Error('قیمت محصول معتبر نیست.'), { status: 400 });
  const discount = body.discount_price ? Number(body.discount_price) : null;
  if (discount && discount >= price)
    throw Object.assign(new Error('قیمت با تخفیف باید کمتر از قیمت اصلی باشد.'), { status: 400 });

  const slug = slugify(body.slug || name) || `product-${Date.now()}`;
  const specs = Array.isArray(body.specs) ? body.specs : [];
  const features = Array.isArray(body.features) ? body.features : [];
  const values = [
    slug,
    name,
    body.category_id ? Number(body.category_id) : null,
    String(body.sku || '').trim() || null,
    price,
    discount,
    Math.max(Number(body.stock) || 0, 0),
    String(body.short_description || '').trim() || null,
    String(body.description || '').trim() || null,
    JSON.stringify(specs),
    JSON.stringify(features),
    String(body.cluster_type || '').trim() || null,
    Boolean(body.is_featured),
    Boolean(body.is_bestseller),
    body.is_published !== false,
  ];

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let productId = Number(id) || null;
    if (productId) {
      await client.query(
        `UPDATE products SET slug=$2, name=$3, category_id=$4, sku=$5, price=$6, discount_price=$7,
           stock=$8, short_description=$9, description=$10, specs=$11, features=$12,
           cluster_type=$13, is_featured=$14, is_bestseller=$15, is_published=$16
         WHERE id=$1`,
        [productId, ...values],
      );
      await client.query('DELETE FROM product_images WHERE product_id = $1', [productId]);
      await client.query('DELETE FROM product_compatibility WHERE product_id = $1', [productId]);
    } else {
      const ins = await client.query(
        `INSERT INTO products (slug, name, category_id, sku, price, discount_price, stock,
           short_description, description, specs, features, cluster_type,
           is_featured, is_bestseller, is_published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`,
        values,
      );
      productId = ins.rows[0].id;
    }

    const images = (Array.isArray(body.images) ? body.images : []).filter(Boolean);
    for (let i = 0; i < images.length; i += 1) {
      await client.query(
        'INSERT INTO product_images (product_id, url, sort_order) VALUES ($1,$2,$3)',
        [productId, images[i], i],
      );
    }
    const compat = Array.isArray(body.compatibility) ? body.compatibility : [];
    for (const c of compat) {
      if (!c.model_id) continue;
      await client.query(
        `INSERT INTO product_compatibility (product_id, model_id, year_from, year_to, trim, notes)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          productId,
          Number(c.model_id),
          c.year_from ? Number(c.year_from) : null,
          c.year_to ? Number(c.year_to) : null,
          c.trim || null,
          c.notes || null,
        ],
      );
    }
    await client.query('COMMIT');
    return productId;
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw Object.assign(new Error('این نامک (slug) قبلاً استفاده شده است.'), { status: 409 });
    throw err;
  } finally {
    client.release();
  }
}

router.post(
  '/products',
  wrap(async (req, res) => {
    const id = await saveProduct(null, req.body || {});
    res.status(201).json({ id });
  }),
);

router.put(
  '/products/:id',
  wrap(async (req, res) => {
    const id = await saveProduct(req.params.id, req.body || {});
    res.json({ id });
  }),
);

router.delete(
  '/products/:id',
  wrap(async (req, res) => {
    await q('DELETE FROM products WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

router.get(
  '/categories',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT c.*, (SELECT count(*)::int FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c ORDER BY sort_order`,
    );
    res.json(rows);
  }),
);

router.post(
  '/categories',
  wrap(async (req, res) => {
    const { name, slug, description, image_url, sort_order } = req.body || {};
    if (!name || String(name).trim().length < 2)
      return res.status(400).json({ error: 'نام دسته‌بندی را وارد کنید.' });
    const { rows } = await q(
      `INSERT INTO categories (name, slug, description, image_url, sort_order)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [
        String(name).trim(),
        slugify(slug || name) || `cat-${Date.now()}`,
        description || null,
        image_url || null,
        Number(sort_order) || 0,
      ],
    );
    res.status(201).json(rows[0]);
  }),
);

router.put(
  '/categories/:id',
  wrap(async (req, res) => {
    const { name, slug, description, image_url, sort_order } = req.body || {};
    const { rows } = await q(
      `UPDATE categories SET name=$2, slug=$3, description=$4, image_url=$5, sort_order=$6
       WHERE id=$1 RETURNING *`,
      [
        Number(req.params.id),
        String(name || '').trim(),
        slugify(slug || name) || `cat-${Date.now()}`,
        description || null,
        image_url || null,
        Number(sort_order) || 0,
      ],
    );
    if (!rows[0]) return res.status(404).json({ error: 'دسته‌بندی یافت نشد.' });
    res.json(rows[0]);
  }),
);

router.delete(
  '/categories/:id',
  wrap(async (req, res) => {
    await q('DELETE FROM categories WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

router.get(
  '/orders',
  wrap(async (req, res) => {
    const { status, q: search } = req.query;
    const params = [];
    const where = [];
    if (status) {
      params.push(status);
      where.push(`o.status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      where.push(`(o.code ILIKE $${params.length} OR o.customer_name ILIKE $${params.length} OR o.phone ILIKE $${params.length})`);
    }
    const { rows } = await q(
      `SELECT o.*, (SELECT count(*)::int FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY o.created_at DESC LIMIT 200`,
      params,
    );
    res.json(rows);
  }),
);

router.get(
  '/orders/:id',
  wrap(async (req, res) => {
    const { rows } = await q('SELECT * FROM orders WHERE id = $1', [Number(req.params.id)]);
    if (!rows[0]) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    const items = await q('SELECT * FROM order_items WHERE order_id = $1', [rows[0].id]);
    res.json({ ...rows[0], items: items.rows });
  }),
);

router.patch(
  '/orders/:id',
  wrap(async (req, res) => {
    const { status, tracking_code, admin_note, payment_status } = req.body || {};
    const { rows: current } = await q('SELECT * FROM orders WHERE id = $1', [Number(req.params.id)]);
    const order = current[0];
    if (!order) return res.status(404).json({ error: 'سفارش یافت نشد.' });

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      if (status === 'cancelled' && order.payment_status === 'paid' && order.status !== 'cancelled') {
        const items = await client.query(
          'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
          [order.id],
        );
        for (const item of items.rows) {
          await client.query(
            'UPDATE products SET stock = stock + $2, sold_count = GREATEST(sold_count - $2, 0) WHERE id = $1',
            [item.product_id, item.quantity],
          );
        }
      }
      await client.query(
        `UPDATE orders SET
           status = COALESCE($2, status),
           tracking_code = COALESCE($3, tracking_code),
           admin_note = COALESCE($4, admin_note),
           payment_status = COALESCE($5, payment_status)
         WHERE id = $1`,
        [
          order.id,
          status || null,
          tracking_code !== undefined ? tracking_code : null,
          admin_note !== undefined ? admin_note : null,
          payment_status || null,
        ],
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    const { rows } = await q('SELECT * FROM orders WHERE id = $1', [order.id]);
    res.json(rows[0]);
  }),
);

router.get(
  '/customers',
  wrap(async (req, res) => {
    const { q: search } = req.query;
    const params = [];
    let where = `WHERE u.role = 'customer'`;
    if (search) {
      params.push(`%${search}%`);
      where += ` AND (u.name ILIKE $1 OR u.email ILIKE $1 OR u.phone ILIKE $1)`;
    }
    const { rows } = await q(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              (SELECT count(*)::int FROM orders o WHERE o.user_id = u.id) AS order_count,
              (SELECT COALESCE(SUM(o.total),0)::int FROM orders o WHERE o.user_id = u.id AND o.payment_status = 'paid') AS total_spent
       FROM users u ${where} ORDER BY u.created_at DESC`,
      params,
    );
    res.json(rows);
  }),
);

router.get(
  '/customers/:id',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT id, name, email, phone, created_at FROM users WHERE id = $1`,
      [Number(req.params.id)],
    );
    if (!rows[0]) return res.status(404).json({ error: 'مشتری یافت نشد.' });
    const orders = await q(
      'SELECT id, code, total, status, payment_status, created_at FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [rows[0].id],
    );
    res.json({ ...rows[0], orders: orders.rows });
  }),
);

router.get(
  '/reviews',
  wrap(async (req, res) => {
    const { status } = req.query;
    const params = [];
    let where = '';
    if (status) {
      params.push(status);
      where = 'WHERE r.status = $1';
    }
    const { rows } = await q(
      `SELECT r.*, p.name AS product_name, p.slug AS product_slug
       FROM reviews r JOIN products p ON p.id = r.product_id
       ${where} ORDER BY r.created_at DESC`,
      params,
    );
    res.json(rows);
  }),
);

router.patch(
  '/reviews/:id',
  wrap(async (req, res) => {
    const status = req.body?.status;
    if (!['approved', 'rejected', 'pending'].includes(status))
      return res.status(400).json({ error: 'وضعیت نامعتبر است.' });
    const { rows } = await q(
      'UPDATE reviews SET status = $2 WHERE id = $1 RETURNING *',
      [Number(req.params.id), status],
    );
    if (!rows[0]) return res.status(404).json({ error: 'نظر یافت نشد.' });
    if (status === 'approved') {
      const agg = await q(
        `SELECT COALESCE(AVG(rating),5)::float AS avg, count(*)::int AS c FROM reviews
         WHERE product_id = $1 AND status = 'approved'`,
        [rows[0].product_id],
      );
      await q('UPDATE products SET rating = $2, review_count = $3 WHERE id = $1', [
        rows[0].product_id,
        Math.round(agg.rows[0].avg * 10) / 10,
        agg.rows[0].c,
      ]);
    }
    res.json(rows[0]);
  }),
);

router.delete(
  '/reviews/:id',
  wrap(async (req, res) => {
    await q('DELETE FROM reviews WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

const CONTENT_TABLES = { slides: 'hero_slides', banners: 'promotional_banners' };

router.get(
  '/content/:kind',
  wrap(async (req, res) => {
    const table = CONTENT_TABLES[req.params.kind];
    if (!table) return res.status(400).json({ error: 'نوع محتوا نامعتبر است.' });
    const { rows } = await q(`SELECT * FROM ${table} ORDER BY sort_order, id`);
    res.json(rows);
  }),
);

router.post(
  '/content/:kind',
  wrap(async (req, res) => {
    const table = CONTENT_TABLES[req.params.kind];
    if (!table) return res.status(400).json({ error: 'نوع محتوا نامعتبر است.' });
    const b = req.body || {};
    if (!b.title) return res.status(400).json({ error: 'عنوان را وارد کنید.' });
    const { rows } = await q(
      `INSERT INTO ${table} (eyebrow, title, title_accent, description, cta_text, cta_link,
                             image_url, badge_text, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        b.eyebrow || null,
        b.title,
        b.title_accent || null,
        b.description || null,
        b.cta_text || null,
        b.cta_link || null,
        b.image_url || null,
        b.badge_text || null,
        Number(b.sort_order) || 0,
        b.is_active !== false,
      ],
    );
    res.status(201).json(rows[0]);
  }),
);

router.put(
  '/content/:kind/:id',
  wrap(async (req, res) => {
    const table = CONTENT_TABLES[req.params.kind];
    if (!table) return res.status(400).json({ error: 'نوع محتوا نامعتبر است.' });
    const b = req.body || {};
    const { rows } = await q(
      `UPDATE ${table} SET eyebrow=$2, title=$3, title_accent=$4, description=$5, cta_text=$6,
         cta_link=$7, image_url=$8, badge_text=$9, sort_order=$10, is_active=$11
       WHERE id=$1 RETURNING *`,
      [
        Number(req.params.id),
        b.eyebrow || null,
        b.title,
        b.title_accent || null,
        b.description || null,
        b.cta_text || null,
        b.cta_link || null,
        b.image_url || null,
        b.badge_text || null,
        Number(b.sort_order) || 0,
        b.is_active !== false,
      ],
    );
    if (!rows[0]) return res.status(404).json({ error: 'محتوا یافت نشد.' });
    res.json(rows[0]);
  }),
);

router.delete(
  '/content/:kind/:id',
  wrap(async (req, res) => {
    const table = CONTENT_TABLES[req.params.kind];
    if (!table) return res.status(400).json({ error: 'نوع محتوا نامعتبر است.' });
    await q(`DELETE FROM ${table} WHERE id = $1`, [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

router.get(
  '/newsletter',
  wrap(async (req, res) => {
    const { rows } = await q('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC');
    res.json(rows);
  }),
);

router.delete(
  '/newsletter/:id',
  wrap(async (req, res) => {
    await q('DELETE FROM newsletter_subscribers WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  }),
);

router.get(
  '/settings',
  wrap(async (req, res) => {
    res.json(await getSettings());
  }),
);

router.put(
  '/settings',
  wrap(async (req, res) => {
    const current = await getSettings();
    const next = { ...current, ...(req.body || {}) };
    await q(
      `INSERT INTO settings (key, value) VALUES ('store', $1)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [JSON.stringify(next)],
    );
    res.json(next);
  }),
);
