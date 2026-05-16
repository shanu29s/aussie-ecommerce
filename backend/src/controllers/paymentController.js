import asyncHandler from 'express-async-handler';
import { getStripe } from '../config/stripe.js';
import env from '../config/env.js';
import Order from '../models/Order.js';
import { markOrderPaid } from './orderController.js';

// @desc    Create Stripe checkout session
// @route   POST /api/payments/create-checkout-session
export const createCheckoutSession = asyncHandler(async (req, res) => {
  const stripe = getStripe();
  if (!stripe) {
    res.status(503);
    throw new Error('Stripe is not configured');
  }

  const order = await Order.findById(req.body.orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  const lineItems = order.orderItems.map((item) => ({
    price_data: {
      currency: 'aud',
      product_data: {
        name: item.name,
        images: item.image ? [item.image] : [],
      },
      unit_amount: Math.round(item.price * 100),
    },
    quantity: item.qty,
  }));

  if (order.shippingPrice > 0) {
    lineItems.push({
      price_data: {
        currency: 'aud',
        product_data: { name: 'Shipping (Australia)' },
        unit_amount: Math.round(order.shippingPrice * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: req.user.email,
    line_items: lineItems,
    metadata: { orderId: order._id.toString() },
    success_url: `${env.clientUrl}/orders/${order._id}?paid=true`,
    cancel_url: `${env.clientUrl}/checkout?cancelled=true`,
  });

  order.stripeSessionId = session.id;
  await order.save();

  res.json({ success: true, url: session.url, sessionId: session.id });
});

// @desc    Stripe webhook
// @route   POST /api/payments/webhook
export const stripeWebhook = async (req, res) => {
  const stripe = getStripe();
  if (!stripe) {
    return res.status(503).json({
      success: false,
      message: 'Stripe webhooks are not configured',
    });
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, env.stripeWebhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      await markOrderPaid(orderId, {
        id: session.payment_intent,
        status: session.payment_status,
        email: session.customer_details?.email,
      });
    }
  }

  res.json({ received: true });
};
