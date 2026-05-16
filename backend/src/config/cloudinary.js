import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';

let configured = false;

export const initCloudinary = () => {
  if (!env.isCloudinaryConfigured) {
    console.log('[cloudinary] Skipped — credentials not configured (upload route disabled)');
    return false;
  }

  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });

  configured = true;
  console.log('[cloudinary] Configured');
  return true;
};

export const isCloudinaryEnabled = () => configured;

export default cloudinary;
