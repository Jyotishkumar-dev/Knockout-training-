import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import planRoutes from './routes/planRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import membershipRoutes from './routes/membershipRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import { startEmailWorker } from './services/email/emailWorker.js';
import { startExpiryScheduler } from './jobs/emailScheduler.js';

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '127.0.0.1';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
].filter(Boolean);

// Security and request parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl) or allowed origins
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(
  express.json({
    verify: (req, res, buf) => {
      // Preserve raw body buffer for cryptographically verifying Razorpay webhook signature
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CSRF Defense-in-Depth Middleware for Cookie-Authenticated Requests
app.use((req, res, next) => {
  // Safe HTTP methods do not mutate state
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Webhooks are machine-to-machine and verified via HMAC signature in paymentController
  if (req.path === '/api/payments/webhook') {
    return next();
  }

  // Validate Origin header when present in production
  const origin = req.headers.origin;
  if (origin && !allowedOrigins.includes(origin) && process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      message: 'Cross-origin request blocked by CSRF policy',
    });
  }

  // Defend cookie-authenticated state mutations against HTML form-based CSRF
  // Modern browsers require CORS preflights for custom headers or application/json
  const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
  const isJson = req.is('application/json');

  if (req.cookies?.token && !hasCustomHeader && !isJson) {
    return res.status(403).json({
      success: false,
      message: 'State-changing requests must include application/json or X-Requested-With header',
    });
  }

  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/memberships', membershipRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/emails', emailRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api', mediaRoutes);

// Healthcheck route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Knockout Training API server is up and running',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});

// 404 Not Found handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Centralized error handling
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

/**
 * Start Express application after establishing database connection.
 */
export const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, HOST, () => {
      console.log(`[Knockout Training API] Server running on http://${HOST}:${PORT}`);
      // Start background email processing and expiry schedulers
      startEmailWorker();
      startExpiryScheduler();
    });
    return server;
  } catch (error) {
    console.error(`[Server Fatal Error] Unable to start server: ${error.message}`);
    process.exit(1);
  }
};

// Auto-start when executed directly
if (process.argv[1]?.endsWith('server.js')) {
  startServer();
}

export default app;
