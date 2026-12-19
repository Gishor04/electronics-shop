import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import productsRouter from './routes/products.js';
import ordersRouter from './routes/orders.js';
import inquiriesRouter from './routes/inquiries.js';
import authRouter from './routes/auth.js';
import { connectDB, isDbConnected } from './db.js';
import { getPaymentGatewayStatus } from './services/paymentGateway.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Ensure MongoDB connection (or local catalog fallback) before API routes
app.use('/api', async (req, res, next) => {
  await connectDB();
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'YK Plaza Electronics API',
    dbConnected: isDbConnected(),
    storageMode: isDbConnected() ? 'mongodb_atlas' : 'local_fallback',
    paymentGateway: getPaymentGatewayStatus(),
  });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/inquiries', inquiriesRouter);

export default app;
