import cors from 'cors';
import env from '../config/env.js';

const devOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];

const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow REST clients (curl, Postman) and same-origin requests with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    if (env.nodeEnv === 'development') {
      if (devOrigins.includes(origin) || /^https?:\/\/localhost(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
    }

    const allowed = [env.clientUrl, env.adminUrl, ...devOrigins].filter(Boolean);
    if (allowed.includes(origin)) {
      return callback(null, true);
    }

    callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

export default corsMiddleware;
