import { isCloudinaryEnabled } from '../config/cloudinary.js';

export const requireCloudinary = (req, res, next) => {
  if (!isCloudinaryEnabled()) {
    return res.status(503).json({
      success: false,
      message:
        'Image uploads are not configured. Set CLOUDINARY_* credentials in backend/.env to enable uploads.',
      code: 'CLOUDINARY_NOT_CONFIGURED',
    });
  }
  next();
};
