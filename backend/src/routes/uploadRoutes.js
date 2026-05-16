import express from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import upload from '../middleware/upload.js';
import { protect, admin } from '../middleware/auth.js';
import { requireCloudinary } from '../middleware/cloudinaryGuard.js';

const router = express.Router();

router.post(
  '/',
  protect,
  admin,
  requireCloudinary,
  upload.single('image'),
  uploadImage
);

export default router;
