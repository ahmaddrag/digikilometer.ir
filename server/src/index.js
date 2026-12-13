import express from 'express';
import cookieParser from 'cookie-parser';
import { router as catalogRouter } from './routes/catalog.js';
import { router as shopRouter } from './routes/shop.js';
import { router as authRouter } from './routes/auth.js';
import { router as accountRouter } from './routes/account.js';
import { router as adminRouter } from './routes/admin.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(process.env.UPLOAD_DIR || '/data/uploads', { maxAge: '7d' }));

app.use('/api/auth', authRouter);
app.use('/api/account', accountRouter);
app.use('/api/admin', adminRouter);
app.use('/api', shopRouter);
app.use('/api', catalogRouter);

app.use((req, res) => res.status(404).json({ error: 'مسیر مورد نظر یافت نشد.' }));

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    error: err.message || 'خطای غیرمنتظره در سرور رخ داد.',
  });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Digi Kilometer API listening on ${port}`);
});
