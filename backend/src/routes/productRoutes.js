import express from 'express';
import {
  getProducts,
  getCategories,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// ——— Public routes (no auth) ———
router.get('/', getProducts);
router.get('/categories/list', getCategories);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id', getProductById);

// ——— Authenticated routes ———
router.post('/:id/reviews', protect, createReview);

// ——— Admin routes ———
router.post('/', protect, admin, createProduct);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
