import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { q } from './db.js';

const SECRET = process.env.JWT_SECRET || 'digikilometer-development-secret';
const COOKIE = 'dk_token';

export const hashPassword = (pw) => bcrypt.hashSync(pw, 10);
export const checkPassword = (pw, hash) => bcrypt.compareSync(pw, hash);

export function setAuthCookie(res, user) {
  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, {
    expiresIn: '30d',
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

export async function loadUser(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, SECRET);
    const { rows } = await q(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [payload.id],
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

export async function requireAuth(req, res, next) {
  const user = await loadUser(req);
  if (!user) {
    return res
      .status(401)
      .json({ error: 'برای انجام این عملیات ابتدا وارد حساب کاربری شوید.' });
  }
  req.user = user;
  next();
}

export async function requireAdmin(req, res, next) {
  const user = await loadUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'دسترسی به این بخش مجاز نیست.' });
  }
  req.user = user;
  next();
}
