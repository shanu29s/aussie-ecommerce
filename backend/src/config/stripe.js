import Stripe from 'stripe';
import env from './env.js';

let stripeClient = null;

/**
 * Lazy Stripe client — never throws at import time.
 * Returns null when Stripe is not configured with a real secret key.
 */
export const getStripe = () => {
  if (!env.isStripeConfigured) {
    return null;
  }

  if (!stripeClient) {
    stripeClient = new Stripe(env.stripeSecretKey);
    console.log('[stripe] Client initialized');
  }

  return stripeClient;
};

export const isStripeEnabled = () => env.isStripeConfigured;

export default getStripe;
