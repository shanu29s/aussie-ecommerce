import { isStripeEnabled } from '../config/stripe.js';

export const requireStripe = (req, res, next) => {
  if (!isStripeEnabled()) {
    return res.status(503).json({
      success: false,
      message:
        'Payments are not configured. Set a valid STRIPE_SECRET_KEY in backend/.env to enable Stripe checkout.',
      code: 'STRIPE_NOT_CONFIGURED',
    });
  }
  next();
};
