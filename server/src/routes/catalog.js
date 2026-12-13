import { Router } from 'express';
import { q } from '../db.js';
import { requireAuth, loadUser } from '../auth.js';

export const router = Router();

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const PRODUCT_SELECT = `
  SELECT p.id, p.slug, p.name, p.sku, p.price, p.discount_price, p.stock,
         p.rating::float AS rating, p.review_count, p.sold_count, p.short_description,
         p.cluster_type, p.is_featured, p.is_bestseller, p.is_published, p.created_at,
         p.specs, p.features, p.description,
         c.name AS category_name, c.slug AS category_slug,
         (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) AS image,
         COALESCE(p.discount_price, p.price) AS final_price,
         CASE WHEN p.discount_price IS NOT NULL AND p.discount_price < p.price
              THEN ROUND((p.price - p.discount_price) * 100.0 / p.price)::int ELSE 0 END AS discount_percent
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
`;

const SORTS = {
  newest: 'p.created_at DESC',
  bestselling: 'p.sold_count DESC',
  price_asc: 'final_price ASC',
  price_desc: 'final_price DESC',
  popular: 'p.rating DESC, p.review_count DESC',
};

export async function getSettings() {
  const { rows } = await q(`SELECT value FROM settings WHERE key = 'store'`);
  return rows[0]?.value || {};
}

router.get(
  '/home',
  wrap(async (req, res) => {
    const [slides, banners, categories, bestsellers, featured, settings] = await Promise.all([
      q('SELECT * FROM hero_slides WHERE is_active = true ORDER BY sort_order'),
      q('SELECT * FROM promotional_banners WHERE is_active = true ORDER BY id'),
      q('SELECT * FROM categories ORDER BY sort_order'),
      q(`${PRODUCT_SELECT} WHERE p.is_published = true ORDER BY p.sold_count DESC LIMIT 8`),
      q(`${PRODUCT_SELECT} WHERE p.is_published = true AND p.is_featured = true ORDER BY p.id LIMIT 4`),
      getSettings(),
    ]);
    res.json({
      slides: slides.rows,
      banners: banners.rows,
      categories: categories.rows,
      bestsellers: bestsellers.rows,
      featured: featured.rows,
      settings,
    });
  }),
);

router.get(
  '/products',
  wrap(async (req, res) => {
    const {
      category,
      brand,
      model,
      min,
      max,
      inStock,
      discounted,
      clusterType,
      q: search,
      sort = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const where = ['p.is_published = true'];
    const params = [];
    const add = (sql, value) => {
      params.push(value);
      where.push(sql.replace('?', `$${params.length}`));
    };

    if (category) add('c.slug = ?', category);
    if (brand || model) {
      const conds = ['pc.product_id = p.id'];
      if (brand) {
        params.push(brand);
        conds.push(`vb.slug = $${params.length}`);
      }
      if (model) {
        params.push(Number(model));
        conds.push(`vm.id = $${params.length}`);
      }
      where.push(
        `EXISTS (SELECT 1 FROM product_compatibility pc
                 JOIN vehicle_models vm ON vm.id = pc.model_id
                 JOIN vehicle_brands vb ON vb.id = vm.brand_id
                 WHERE ${conds.join(' AND ')})`,
      );
    }
    if (min) add('COALESCE(p.discount_price, p.price) >= ?', Number(min));
    if (max) add('COALESCE(p.discount_price, p.price) <= ?', Number(max));
    if (inStock === '1') where.push('p.stock > 0');
    if (discounted === '1') where.push('p.discount_price IS NOT NULL AND p.discount_price < p.price');
    if (clusterType) add('p.cluster_type = ?', clusterType);
    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      where.push(`(p.name ILIKE $${idx} OR p.sku ILIKE $${idx} OR p.short_description ILIKE $${idx}
        OR EXISTS (SELECT 1 FROM product_compatibility pcq
                   JOIN vehicle_models vmq ON vmq.id = pcq.model_id
                   JOIN vehicle_brands vbq ON vbq.id = vmq.brand_id
                   WHERE pcq.product_id = p.id
                     AND (vmq.name ILIKE $${idx} OR vbq.name ILIKE $${idx})))`);
    }

    const whereSql = `WHERE ${where.join(' AND ')}`;
    const orderBy = SORTS[sort] || SORTS.newest;
    const perPage = Math.min(Math.max(Number(limit) || 12, 1), 48);
    const current = Math.max(Number(page) || 1, 1);

    const countSql = `
      SELECT count(DISTINCT p.id)::int AS total FROM products p
      LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`;
    const total = (await q(countSql, params)).rows[0].total;

    const listParams = [...params, perPage, (current - 1) * perPage];
    const { rows } = await q(
      `${PRODUCT_SELECT} ${whereSql} ORDER BY ${orderBy}
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams,
    );

    res.json({
      items: rows,
      total,
      page: current,
      pages: Math.max(Math.ceil(total / perPage), 1),
      perPage,
    });
  }),
);

router.get(
  '/products/facets',
  wrap(async (req, res) => {
    const [brands, range, clusterTypes] = await Promise.all([
      q(`SELECT vb.id, vb.slug, vb.name,
                COALESCE(json_agg(json_build_object('id', vm.id, 'name', vm.name)
                         ORDER BY vm.id) FILTER (WHERE vm.id IS NOT NULL), '[]') AS models
         FROM vehicle_brands vb
         LEFT JOIN vehicle_models vm ON vm.brand_id = vb.id
         GROUP BY vb.id ORDER BY vb.id`),
      q(`SELECT COALESCE(MIN(COALESCE(discount_price, price)),0)::int AS min,
                COALESCE(MAX(COALESCE(discount_price, price)),0)::int AS max
         FROM products WHERE is_published = true`),
      q(`SELECT DISTINCT cluster_type FROM products
         WHERE is_published = true AND cluster_type IS NOT NULL ORDER BY cluster_type`),
    ]);
    res.json({
      brands: brands.rows,
      priceMin: range.rows[0].min,
      priceMax: range.rows[0].max,
      clusterTypes: clusterTypes.rows.map((r) => r.cluster_type),
    });
  }),
);

router.get(
  '/search',
  wrap(async (req, res) => {
    const term = String(req.query.q || '').trim();
    if (term.length < 2) return res.json({ products: [], categories: [] });
    const like = `%${term}%`;
    const [products, categories] = await Promise.all([
      q(
        `${PRODUCT_SELECT} WHERE p.is_published = true
         AND (p.name ILIKE $1 OR p.sku ILIKE $1 OR p.short_description ILIKE $1
              OR EXISTS (SELECT 1 FROM product_compatibility pc
                         JOIN vehicle_models vm ON vm.id = pc.model_id
                         JOIN vehicle_brands vb ON vb.id = vm.brand_id
                         WHERE pc.product_id = p.id AND (vm.name ILIKE $1 OR vb.name ILIKE $1)))
         ORDER BY p.sold_count DESC LIMIT 6`,
        [like],
      ),
      q('SELECT id, slug, name FROM categories WHERE name ILIKE $1 LIMIT 4', [like]),
    ]);
    res.json({ products: products.rows, categories: categories.rows });
  }),
);

router.get(
  '/products/:slug',
  wrap(async (req, res) => {
    const { rows } = await q(`${PRODUCT_SELECT} WHERE p.slug = $1`, [req.params.slug]);
    const product = rows[0];
    if (!product) return res.status(404).json({ error: 'محصول یافت نشد.' });

    const [images, compatibility, reviews, related, questions] = await Promise.all([
      q('SELECT url FROM product_images WHERE product_id = $1 ORDER BY sort_order', [product.id]),
      q(
        `SELECT pc.id, pc.year_from, pc.year_to, pc.trim, pc.notes,
                vm.id AS model_id, vm.name AS model_name, vb.name AS brand_name
         FROM product_compatibility pc
         JOIN vehicle_models vm ON vm.id = pc.model_id
         JOIN vehicle_brands vb ON vb.id = vm.brand_id
         WHERE pc.product_id = $1 ORDER BY vb.name, vm.name`,
        [product.id],
      ),
      q(
        `SELECT id, author_name, rating, comment, created_at FROM reviews
         WHERE product_id = $1 AND status = 'approved' ORDER BY created_at DESC`,
        [product.id],
      ),
      q(
        `${PRODUCT_SELECT} WHERE p.is_published = true AND p.id <> $1
         AND (p.category_id = (SELECT category_id FROM products WHERE id = $1)
              OR p.is_bestseller = true)
         ORDER BY p.sold_count DESC LIMIT 4`,
        [product.id],
      ),
      q(
        `SELECT id, author_name, question, answer, created_at FROM product_questions
         WHERE product_id = $1 ORDER BY created_at DESC`,
        [product.id],
      ),
    ]);

    res.json({
      ...product,
      images: images.rows.map((r) => r.url),
      compatibility: compatibility.rows,
      reviews: reviews.rows,
      related: related.rows,
      questions: questions.rows,
    });
  }),
);

router.post(
  '/products/:slug/reviews',
  requireAuth,
  wrap(async (req, res) => {
    const { rating, comment } = req.body || {};
    const score = Math.min(Math.max(Number(rating) || 5, 1), 5);
    if (!comment || String(comment).trim().length < 5) {
      return res.status(400).json({ error: 'متن نظر باید حداقل ۵ کاراکتر باشد.' });
    }
    const { rows } = await q('SELECT id FROM products WHERE slug = $1', [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    await q(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, comment, status)
       VALUES ($1,$2,$3,$4,$5,'pending')`,
      [rows[0].id, req.user.id, req.user.name, score, String(comment).trim()],
    );
    res.status(201).json({ message: 'نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود.' });
  }),
);

router.post(
  '/products/:slug/questions',
  requireAuth,
  wrap(async (req, res) => {
    const question = String(req.body?.question || '').trim();
    if (question.length < 5) {
      return res.status(400).json({ error: 'متن پرسش باید حداقل ۵ کاراکتر باشد.' });
    }
    const { rows } = await q('SELECT id FROM products WHERE slug = $1', [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    const inserted = await q(
      `INSERT INTO product_questions (product_id, user_id, author_name, question)
       VALUES ($1,$2,$3,$4) RETURNING id, author_name, question, answer, created_at`,
      [rows[0].id, req.user.id, req.user.name, question],
    );
    res.status(201).json({
      question: inserted.rows[0],
      message: 'پرسش شما ثبت شد و در اسرع وقت پاسخ داده می‌شود.',
    });
  }),
);

router.get(
  '/categories',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT c.*, (SELECT count(*)::int FROM products p
                    WHERE p.category_id = c.id AND p.is_published = true) AS product_count
       FROM categories c ORDER BY sort_order`,
    );
    res.json(rows);
  }),
);

router.get(
  '/vehicles',
  wrap(async (req, res) => {
    const { rows } = await q(
      `SELECT vb.id, vb.slug, vb.name,
              COALESCE(json_agg(json_build_object(
                'id', vm.id, 'name', vm.name, 'years', vm.years, 'trims', vm.trims
              ) ORDER BY vm.id) FILTER (WHERE vm.id IS NOT NULL), '[]') AS models
       FROM vehicle_brands vb
       LEFT JOIN vehicle_models vm ON vm.brand_id = vb.id
       GROUP BY vb.id ORDER BY vb.id`,
    );
    res.json(rows);
  }),
);

router.get(
  '/compatibility',
  wrap(async (req, res) => {
    const { brand, model, year, trim } = req.query;
    const params = [];
    const conds = [];
    if (brand) {
      params.push(brand);
      conds.push(`vb.slug = $${params.length}`);
    }
    if (model) {
      params.push(Number(model));
      conds.push(`vm.id = $${params.length}`);
    }
    if (year) {
      params.push(Number(year));
      conds.push(`(pc.year_from IS NULL OR pc.year_from <= $${params.length})`);
      conds.push(`(pc.year_to IS NULL OR pc.year_to >= $${params.length})`);
    }
    if (trim) {
      params.push(`%${trim}%`);
      conds.push(`pc.trim ILIKE $${params.length}`);
    }

    const { rows } = await q(
      `${PRODUCT_SELECT}
       WHERE p.is_published = true
         AND EXISTS (
           SELECT 1 FROM product_compatibility pc
           JOIN vehicle_models vm ON vm.id = pc.model_id
           JOIN vehicle_brands vb ON vb.id = vm.brand_id
           WHERE pc.product_id = p.id ${conds.length ? `AND ${conds.join(' AND ')}` : ''}
         )
       ORDER BY p.sold_count DESC LIMIT 24`,
      params,
    );
    res.json({ items: rows });
  }),
);

router.get(
  '/settings',
  wrap(async (req, res) => {
    res.json(await getSettings());
  }),
);

router.post(
  '/newsletter',
  wrap(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    }
    await q(
      'INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING',
      [email],
    );
    res.json({ message: 'عضویت شما در خبرنامه با موفقیت ثبت شد.' });
  }),
);

router.get(
  '/health',
  wrap(async (req, res) => {
    await q('SELECT 1');
    res.json({ status: 'ok' });
  }),
);
