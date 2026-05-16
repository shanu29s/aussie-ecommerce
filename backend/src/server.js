import './config/env.js';

import app from './app.js';
import connectDB from './config/db.js';
import env from './config/env.js';

const PORT = env.port;

const startServer = () => {
  const server = app.listen(PORT, () => {
    console.log(`[server] API running at http://localhost:${PORT}`);
    console.log(`[server] Products: http://localhost:${PORT}/api/products`);
    console.log(`[server] Health:   http://localhost:${PORT}/api/health`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[server] Port ${PORT} is already in use.\n` +
          `  On macOS, port 5000 is often used by AirPlay Receiver.\n` +
          `  Set PORT=5001 in backend/.env and restart.`
      );
    } else {
      console.error('[server] Failed to start:', err.message);
    }
    process.exit(1);
  });
};

connectDB()
  .then(startServer)
  .catch((err) => {
    console.error('[mongodb] Connection failed:', err.message);
    process.exit(1);
  });
