import asyncHandler from 'express-async-handler';
import cloudinary, { isCloudinaryEnabled } from '../config/cloudinary.js';

// @desc    Upload image to Cloudinary
// @route   POST /api/upload
export const uploadImage = asyncHandler(async (req, res) => {
  if (!isCloudinaryEnabled()) {
    res.status(503);
    throw new Error('Cloudinary is not configured');
  }

  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'aussie-ecommerce', resource_type: 'image' },
      (error, uploadResult) => (error ? reject(error) : resolve(uploadResult))
    );
    stream.end(req.file.buffer);
  });

  res.json({
    success: true,
    url: result.secure_url,
    publicId: result.public_id,
  });
});
