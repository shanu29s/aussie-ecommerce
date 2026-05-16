import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import { calcOrderPrices } from '../utils/calcPrices.js';

// @desc    Create order
// @route   POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart?.items.length) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images[0],
    price: item.product.price,
    qty: item.qty,
  }));

  const prices = calcOrderPrices(orderItems);

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress: req.body.shippingAddress,
    ...prices,
  });

  res.status(201).json({ success: true, order });
});

// @desc    Get my orders
// @route   GET /api/orders/my
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.json({ success: true, orders });
});

// @desc    Get order by id
// @route   GET /api/orders/:id
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  res.json({ success: true, order });
});

// @desc    Track order
// @route   GET /api/orders/track/:id
export const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).select(
    'status trackingNumber createdAt isPaid isDelivered deliveredAt orderItems shippingAddress'
  );
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  res.json({ success: true, order });
});

// @desc    Get all orders (admin)
// @route   GET /api/orders
export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate('user', 'name email')
    .sort('-createdAt');
  res.json({ success: true, orders });
});

// @desc    Update order status (admin)
// @route   PUT /api/orders/:id
export const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = req.body.status || order.status;
  order.trackingNumber = req.body.trackingNumber ?? order.trackingNumber;

  if (req.body.status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }

  const updated = await order.save();
  res.json({ success: true, order: updated });
});

// @desc    Mark order paid (webhook/internal)
export const markOrderPaid = async (orderId, paymentResult) => {
  const order = await Order.findById(orderId);
  if (!order) return null;

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = paymentResult;
  order.status = 'processing';
  await order.save();

  const cart = await Cart.findOne({ user: order.user });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  return order;
};
