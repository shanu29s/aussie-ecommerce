import env from '../config/env.js';

const errorHandler = (err, req, res, next) => {
  if (err.message?.startsWith('CORS blocked')) {
    return res.status(403).json({
      success: false,
      message: err.message,
    });
  }

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server Error',
    stack: env.isProduction ? undefined : err.stack,
  });
};

export default errorHandler;
