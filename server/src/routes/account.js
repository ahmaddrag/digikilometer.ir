import { Router } from 'express';
import { q } from '../db.js';
import { requireAuth } from '../auth.js';
import { wrap } from './catalog.js';

export const router = Router();
router.use(requireAuth);

router.get(
  '/orders',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT o.*, (SELECT count(*)::int FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
      [req.user.id],
    );
    res.json(rows);
  }),
);

router.get(
  '/wishlist',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT p.id, p.slug, p.name, p.price, p.discount_price, p.stock,
              p.rating::float AS rating, p.review_count,
              COALESCE(p.discount_price, p.price) AS final_price,
              CASE WHEN p.discount_price IS NOT NULL AND p.discount_price < p.price
                   THEN ROUND((p.price - p.discount_price) * 100.0 / p.price)::int ELSE 0 END AS discount_percent,
              (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) AS image
       FROM wishlist w JOIN products p ON p.id = w.product_id
       WHERE w.user_id = $1 ORDER BY w.id DESC`,
      [req.user.id],
    );
    res.json(rows);
  }),
);

router.post(
  '/wishlist/:productId',
  wrap(async (req, res) => {
    await q(
      'INSERT INTO wishlist (user_id, product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
      [req.user.id, Number(req.params.productId)],
    );
    res.json({ ok: true });
  }),
);

router.delete(
  '/wishlist/:productId',
  wrap(async (req, res) => {
    await q('DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2', [
      req.user.id,
      Number(req.params.productId),
    ]);
    res.json({ ok: true });
  }),
);

router.get(
  '/addresses',
  wrap(async (req, res) => {
    const { rows } = await q(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id',
      [req.user.id],
    );
    res.json(rows);
  }),
);

function addressValues(body) {
  return [
    String(body.title || 'آدرس اصلی').trim(),
    String(body.receiver || '').trim(),
    String(body.phone || '').trim(),
    String(body.province || '').trim(),
    String(body.city || '').trim(),
    String(body.address || '').trim(),
    String(body.postal_code || '').replace(/[^\d]/g, ''),
  ];
}

router.post(
  '/addresses',
  wrap(async (req, res) => {
    const v = addressValues(req.body || {});
    if (v[1].length < 3 || !/^09\d{9}$/.test(v[2]) || !v[3] || v[4].length < 2 || v[5].length < 10) {
      return res.status(400).json({ error: 'اطلاعات آدرس کامل نیست.' });
    }
    const count = await q('SELECT count(*)::int AS c FROM addresses WHERE user_id = $1', [req.user.id]);
    const { rows } = await q(
      `INSERT INTO addresses (user_id, title, receiver, phone, province, city, address, postal_code, is_default)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [req.user.id, ...v, count.rows[0].c === 0],
    );
    res.status(201).json(rows[0]);
  }),
);

router.patch(
  '/addresses/:id',
  wrap(async (req, res) => {
    const v = addressValues(req.body || {});
    const { rows } = await q(
      `UPDATE addresses SET title=$3, receiver=$4, phone=$5, province=$6, city=$7, address=$8, postal_code=$9
       WHERE id=$1 AND user_id=$2 RETURNING *`,
      [Number(req.params.id), req.user.id, ...v],
    );
    if (!rows[0]) return res.status(404).json({ error: 'آدرس یافت نشد.' });
    res.json(rows[0]);
  }),
);

router.post(
  '/addresses/:id/default',
  wrap(async (req, res) => {
    await q('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    await q('UPDATE addresses SET is_default = true WHERE id = $1 AND user_id = $2', [
      Number(req.params.id),
      req.user.id,
    ]);
    res.json({ ok: true });
  }),
);

router.delete(
  '/addresses/:id',
  wrap(async (req, res) => {
    await q('DELETE FROM addresses WHERE id = $1 AND user_id = $2', [
      Number(req.params.id),
      req.user.id,
    ]);
    res.json({ ok: true });
  }),
);
