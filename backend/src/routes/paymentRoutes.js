import express from 'express';
import { createCheckoutSession } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
import { requireStripe } from '../middleware/stripeGuard.js';

const router = express.Router();

router.post(
  '/create-checkout-session',
  protect,
  requireStripe,
  createCheckoutSession
);

export default router;
