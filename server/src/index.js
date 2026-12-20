import 'dotenv/config';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import orderRoutes from './routes/orders.js';
import userRoutes from './routes/users.js';
import promotionRoutes from './routes/promotions.js';
import { startTelegramBot, stopTelegramBot } from './telegram/bot.js';
if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(',').map((server) => server.trim()).filter(Boolean));
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/promotions', promotionRoutes);
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (err) => { if (err) next(err); });
});
app.use((err, _req, res, _next) => {
  console.error(err.message);
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: 'Please check the submitted values.' });
  if (err.code === 11000) return res.status(409).json({ message: 'That value is already in use.' });
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error. Please try again.' });
});
const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI).then(() => {
  const server = app.listen(port, () => console.log('API running on port ' + port));
  startTelegramBot().catch((err) => console.error('Telegram bot startup failed:', err.message));
  const shutdown = async () => { server.close(); await stopTelegramBot(); await mongoose.disconnect(); process.exit(0); };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}).catch((err) => { console.error('MongoDB connection failed:', err.message); process.exit(1); });

