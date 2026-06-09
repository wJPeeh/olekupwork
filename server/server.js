import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import shiftRoutes from './routes/shiftRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Behind a proxy (Railway) so rate-limit / IP detection work correctly.
app.set('trust proxy', 1);

// Security headers. CSP is disabled because we serve the bundled SPA + PWA
// service worker from the same origin and don't want it blocking our own assets.
app.use(helmet({ contentSecurityPolicy: false }));

// CORS — only allow the configured frontend origin.
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

// Body parsing with a sane size limit.
app.use(express.json({ limit: '100kb' }));

// Health check.
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// API routes.
app.use('/api/auth', authRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/admin', adminRoutes);

// Serve the built frontend (Vite output) and let the SPA handle client-side
// routing. Any non-API GET falls back to index.html.
const clientDist = path.resolve(__dirname, '../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next(); // let the API 404 below handle it
  res.sendFile(path.join(clientDist, 'index.html'));
});

// 404 + error handling (must be last).
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to the database, then start listening.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
});

export default app;
