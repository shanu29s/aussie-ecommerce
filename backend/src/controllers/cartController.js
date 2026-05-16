import asyncHandler from 'express-async-handler';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate('items.product');
  }
  return cart;
};

// @desc    Get cart
// @route   GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ success: true, cart });
});

// @desc    Add to cart
// @route   POST /api/cart
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((item) => item.product._id.toString() === productId);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ product: productId, qty });
  }

  await cart.save();
  const updated = await Cart.findById(cart._id).populate('items.product');
  res.json({ success: true, cart: updated });
});

// @desc    Update cart item
// @route   PUT /api/cart/:productId
export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => i.product._id.toString() === req.params.productId);

  if (!item) {
    res.status(404);
    throw new Error('Item not in cart');
  }

  if (req.body.qty <= 0) {
    cart.items = cart.items.filter((i) => i.product._id.toString() !== req.params.productId);
  } else {
    item.qty = req.body.qty;
  }

  await cart.save();
  const updated = await Cart.findById(cart._id).populate('items.product');
  res.json({ success: true, cart: updated });
});

// @desc    Remove from cart
// @route   DELETE /api/cart/:productId
export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i.product._id.toString() !== req.params.productId);
  await cart.save();
  const updated = await Cart.findById(cart._id).populate('items.product');
  res.json({ success: true, cart: updated });
});

// @desc    Clear cart
// @route   DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json({ success: true, cart });
});
