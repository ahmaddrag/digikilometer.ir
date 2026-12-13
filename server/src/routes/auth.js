import { Router } from 'express';
import { q } from '../db.js';
import {
  hashPassword,
  checkPassword,
  setAuthCookie,
  clearAuthCookie,
  loadUser,
  requireAuth,
} from '../auth.js';
import { wrap } from './catalog.js';

export const router = Router();

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role });

router.get(
  '/me',
  wrap(async (req, res) => {
    const user = await loadUser(req);
    res.json({ user: user ? publicUser(user) : null });
  }),
);

router.post(
  '/register',
  wrap(async (req, res) => {
    const { name, email, phone, password } = req.body || {};
    if (!name || String(name).trim().length < 3)
      return res.status(400).json({ error: 'نام و نام خانوادگی را کامل وارد کنید.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '')))
      return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    if (!/^09\d{9}$/.test(String(phone || '').trim()))
      return res.status(400).json({ error: 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.' });
    if (!password || String(password).length < 8)
      return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });

    const exists = await q('SELECT id FROM users WHERE lower(email) = lower($1)', [email]);
    if (exists.rows[0]) return res.status(409).json({ error: 'این ایمیل قبلاً ثبت شده است.' });

    const { rows } = await q(
      `INSERT INTO users (name, email, phone, password_hash)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [String(name).trim(), String(email).trim(), String(phone).trim(), hashPassword(password)],
    );
    setAuthCookie(res, rows[0]);
    res.status(201).json({ user: publicUser(rows[0]) });
  }),
);

router.post(
  '/login',
  wrap(async (req, res) => {
    const { email, password } = req.body || {};
    const { rows } = await q('SELECT * FROM users WHERE lower(email) = lower($1)', [
      String(email || '').trim(),
    ]);
    if (!rows[0] || !checkPassword(String(password || ''), rows[0].password_hash)) {
      return res.status(401).json({ error: 'ایمیل یا رمز عبور اشتباه است.' });
    }
    setAuthCookie(res, rows[0]);
    res.json({ user: publicUser(rows[0]) });
  }),
);

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.post(
  '/forgot-password',
  wrap(async (req, res) => {
    // No email provider is connected yet. Respond generically so the flow is
    // integration-ready without leaking whether the address exists.
    res.json({
      message:
        'در صورت وجود حساب با این ایمیل، لینک بازیابی ارسال خواهد شد. سرویس ایمیل هنوز متصل نشده است.',
    });
  }),
);

router.patch(
  '/me',
  requireAuth,
  wrap(async (req, res) => {
    const { name, phone, password } = req.body || {};
    if (name !== undefined && String(name).trim().length < 3)
      return res.status(400).json({ error: 'نام و نام خانوادگی را کامل وارد کنید.' });
    if (phone !== undefined && phone !== '' && !/^09\d{9}$/.test(String(phone).trim()))
      return res.status(400).json({ error: 'شماره موبایل معتبر نیست.' });
    if (password !== undefined && password !== '' && String(password).length < 8)
      return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });

    const { rows } = await q(
      `UPDATE users SET
         name = COALESCE($2, name),
         phone = COALESCE($3, phone),
         password_hash = COALESCE($4, password_hash)
       WHERE id = $1 RETURNING *`,
      [
        req.user.id,
        name !== undefined ? String(name).trim() : null,
        phone !== undefined ? String(phone).trim() : null,
        password ? hashPassword(password) : null,
      ],
    );
    res.json({ user: publicUser(rows[0]) });
  }),
);
