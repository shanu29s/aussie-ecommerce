import './config/env.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import corsMiddleware from './middleware/cors.js';
import { initCloudinary } from './config/cloudinary.js';
import { isStripeEnabled } from './config/stripe.js';
import { stripeWebhook } from './controllers/paymentController.js';
import errorHandler from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

initCloudinary();

const app = express();

app.use(corsMiddleware);

if (isStripeEnabled()) {
  app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook);
} else {
  app.post('/api/payments/webhook', (req, res) => {
    res.status(503).json({
      success: false,
      message: 'Stripe webhooks are not configured',
      code: 'STRIPE_NOT_CONFIGURED',
    });
  });
}

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Aussie Ecommerce API is running',
    services: {
      stripe: isStripeEnabled(),
      cloudinary: env.isCloudinaryConfigured,
      mongodb: Boolean(process.env.MONGODB_URI),
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

export default app;
