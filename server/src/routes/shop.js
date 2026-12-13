import { Router } from 'express';
import { q, orderCode } from '../db.js';
import { requireAuth, loadUser } from '../auth.js';
import { wrap, getSettings } from './catalog.js';

export const router = Router();

const CART_SELECT = `
  SELECT ci.product_id, ci.quantity, p.slug, p.name, p.price, p.discount_price, p.stock,
         COALESCE(p.discount_price, p.price) AS final_price,
         (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) AS image
  FROM cart_items ci JOIN products p ON p.id = ci.product_id
  WHERE ci.user_id = $1 ORDER BY ci.id
`;

async function cartResponse(userId) {
  const { rows } = await q(CART_SELECT, [userId]);
  return rows;
}

router.get(
  '/cart',
  requireAuth,
  wrap(async (req, res) => {
    res.json({ items: await cartResponse(req.user.id) });
  }),
);

router.post(
  '/cart',
  requireAuth,
  wrap(async (req, res) => {
    const productId = Number(req.body?.product_id);
    const quantity = Math.min(Math.max(Number(req.body?.quantity) || 1, 1), 10);
    if (!productId) return res.status(400).json({ error: 'محصول نامعتبر است.' });
    const { rows } = await q('SELECT stock FROM products WHERE id = $1', [productId]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    await q(
      `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 10)`,
      [req.user.id, productId, quantity],
    );
    res.json({ items: await cartResponse(req.user.id) });
  }),
);

router.patch(
  '/cart/:productId',
  requireAuth,
  wrap(async (req, res) => {
    const quantity = Number(req.body?.quantity);
    if (quantity <= 0) {
      await q('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [
        req.user.id,
        req.params.productId,
      ]);
    } else {
      await q(
        'UPDATE cart_items SET quantity = $3 WHERE user_id = $1 AND product_id = $2',
        [req.user.id, req.params.productId, Math.min(quantity, 10)],
      );
    }
    res.json({ items: await cartResponse(req.user.id) });
  }),
);

router.delete(
  '/cart/:productId',
  requireAuth,
  wrap(async (req, res) => {
    await q('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [
      req.user.id,
      req.params.productId,
    ]);
    res.json({ items: await cartResponse(req.user.id) });
  }),
);

router.delete(
  '/cart',
  requireAuth,
  wrap(async (req, res) => {
    await q('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    res.json({ items: [] });
  }),
);

router.post(
  '/cart/merge',
  requireAuth,
  wrap(async (req, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Math.min(Math.max(Number(item.quantity) || 1, 1), 10);
      if (!productId) continue;
      await q(
        `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1,$2,$3)
         ON CONFLICT (user_id, product_id)
         DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 10)`,
        [req.user.id, productId, quantity],
      );
    }
    res.json({ items: await cartResponse(req.user.id) });
  }),
);

const PROVINCES = new Set([
  'تهران', 'البرز', 'اصفهان', 'فارس', 'خراسان رضوی', 'آذربایجان شرقی', 'آذربایجان غربی',
  'خوزستان', 'مازندران', 'گیلان', 'کرمان', 'قم', 'یزد', 'کرمانشاه', 'هرمزگان', 'مرکزی',
  'همدان', 'گلستان', 'سیستان و بلوچستان', 'اردبیل', 'قزوین', 'زنجان', 'بوشهر',
  'کردستان', 'لرستان', 'چهارمحال و بختیاری', 'خراسان شمالی', 'خراسان جنوبی',
  'سمنان', 'ایلام', 'کهگیلویه و بویراحمد',
]);

function validateCustomer(c = {}) {
  const errors = {};
  if (!c.name || String(c.name).trim().length < 3) errors.name = 'نام و نام خانوادگی را کامل وارد کنید.';
  if (!/^09\d{9}$/.test(String(c.phone || '').trim())) errors.phone = 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.';
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email).trim()))
    errors.email = 'ایمیل وارد شده معتبر نیست.';
  if (!c.province || !PROVINCES.has(c.province)) errors.province = 'استان را انتخاب کنید.';
  if (!c.city || String(c.city).trim().length < 2) errors.city = 'شهر را وارد کنید.';
  if (!c.address || String(c.address).trim().length < 10) errors.address = 'نشانی را کامل وارد کنید.';
  if (!/^\d{10}$/.test(String(c.postal_code || '').replace(/[^\d]/g, '')))
    errors.postal_code = 'کد پستی باید ۱۰ رقم باشد.';
  return errors;
}

router.post(
  '/checkout',
  wrap(async (req, res) => {
    const user = await loadUser(req);
    const customer = req.body?.customer || {};
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const errors = validateCustomer(customer);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    if (!items.length) return res.status(400).json({ error: 'سبد خرید شما خالی است.' });

    const settings = await getSettings();
    const ids = items.map((i) => Number(i.product_id)).filter(Boolean);
    const { rows: products } = await q(
      'SELECT id, name, price, discount_price, stock, is_published FROM products WHERE id = ANY($1)',
      [ids],
    );
    const byId = new Map(products.map((p) => [p.id, p]));

    const lines = [];
    let subtotal = 0;
    let discountTotal = 0;
    for (const item of items) {
      const product = byId.get(Number(item.product_id));
      const quantity = Math.min(Math.max(Number(item.quantity) || 1, 1), 10);
      if (!product || !product.is_published) {
        return res.status(400).json({ error: 'یکی از محصولات سبد خرید در دسترس نیست.' });
      }
      if (product.stock < quantity) {
        return res.status(400).json({
          error: `موجودی «${product.name}» کافی نیست.`,
        });
      }
      const finalPrice = product.discount_price || product.price;
      subtotal += product.price * quantity;
      discountTotal += (product.price - finalPrice) * quantity;
      const image = await q(
        'SELECT url FROM product_images WHERE product_id = $1 ORDER BY sort_order LIMIT 1',
        [product.id],
      );
      lines.push({
        product_id: product.id,
        name: product.name,
        price: finalPrice,
        quantity,
        image_url: image.rows[0]?.url || null,
      });
    }

    const payable = subtotal - discountTotal;
    const threshold = Number(settings.freeShippingThreshold || 0);
    const shippingCost =
      threshold && payable >= threshold ? 0 : Number(settings.shippingCost || 0);
    const total = payable + shippingCost;

    const code = orderCode();
    const { rows: orderRows } = await q(
      `INSERT INTO orders (code, user_id, status, customer_name, phone, email, province, city,
                           address, postal_code, note, subtotal, discount_total, shipping_cost, total)
       VALUES ($1,$2,'awaiting_payment',$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [
        code,
        user?.id || null,
        String(customer.name).trim(),
        String(customer.phone).trim(),
        customer.email ? String(customer.email).trim() : null,
        customer.province,
        String(customer.city).trim(),
        String(customer.address).trim(),
        String(customer.postal_code || '').replace(/[^\d]/g, ''),
        customer.note ? String(customer.note).trim() : null,
        subtotal,
        discountTotal,
        shippingCost,
        total,
      ],
    );
    const order = orderRows[0];

    for (const line of lines) {
      await q(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity, image_url)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [order.id, line.product_id, line.name, line.price, line.quantity, line.image_url],
      );
    }
    if (user) await q('DELETE FROM cart_items WHERE user_id = $1', [user.id]);

    res.status(201).json({ order: { ...order, items: lines } });
  }),
);

async function findOrder(code) {
  const { rows } = await q('SELECT * FROM orders WHERE code = $1', [code]);
  if (!rows[0]) return null;
  const items = await q(
    'SELECT product_id, name, price, quantity, image_url FROM order_items WHERE order_id = $1',
    [rows[0].id],
  );
  return { ...rows[0], items: items.rows };
}

router.get(
  '/orders/:code',
  wrap(async (req, res) => {
    const user = await loadUser(req);
    const order = await findOrder(req.params.code);
    if (!order) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    if (!user || (user.role !== 'admin' && order.user_id && order.user_id !== user.id)) {
      return res.status(403).json({ error: 'دسترسی به این سفارش مجاز نیست.' });
    }
    res.json(order);
  }),
);

// Test-mode payment. No real gateway is connected, so this only marks the order as paid
// inside this demo environment. Replace with a real gateway (e.g. Zarinpal) in production.
router.post(
  '/orders/:code/test-pay',
  wrap(async (req, res) => {
    const order = await findOrder(req.params.code);
    if (!order) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    if (order.payment_status === 'paid') return res.json(order);
    if (order.status === 'cancelled')
      return res.status(400).json({ error: 'این سفارش لغو شده است.' });

    const client = await (await import('../db.js')).pool.connect();
    try {
      await client.query('BEGIN');
      const items = await client.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = $1',
        [order.id],
      );
      for (const item of items.rows) {
        const upd = await client.query(
          'UPDATE products SET stock = stock - $2, sold_count = sold_count + $2 WHERE id = $1 AND stock >= $2 RETURNING stock',
          [item.product_id, item.quantity],
        );
        if (!upd.rows[0]) throw Object.assign(new Error('موجودی یکی از محصولات کافی نیست.'), { status: 400 });
      }
      await client.query(
        `UPDATE orders SET payment_status = 'paid', status = 'paid' WHERE id = $1`,
        [order.id],
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    res.json(await findOrder(req.params.code));
  }),
);

router.get('/provinces', (req, res) => res.json([...PROVINCES]));
