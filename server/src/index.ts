import './config/env'; // validate env vars first
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { env } from './config/env';
import { logger } from './utils/logger';
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { webhookRouter } from './routes/billing.routes';
import apiRouter from './routes/index';
import { registerWidgetHandlers } from './socket/handlers/widgetChat.handler';
import { registerDashboardHandlers } from './socket/handlers/dashboardLive.handler';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);

// Socket.IO setup
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow server-to-server
      // Dashboard namespace: restrict to frontend URL
      // Widget namespace: allow all origins (handled per-namespace)
      callback(null, true);
    },
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Register socket namespaces
registerWidgetHandlers(io);
registerDashboardHandlers(io);

// Attach io to app for use in routes
app.set('io', io);

// Security
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS — widget routes need all origins
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow mobile apps, server-to-server
    if (
      origin === env.FRONTEND_URL ||
      origin.includes('localhost') ||
      origin.includes('127.0.0.1')
    ) {
      return callback(null, true);
    }
    // Allow all origins for widget API routes
    callback(null, true);
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'stripe-signature'],
  credentials: true,
}));

// Webhook routes (must use raw body — before express.json())
app.use('/api/v1', webhookRouter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request ID
app.use((req, res, next) => {
  req.headers['x-request-id'] = req.headers['x-request-id'] || uuidv4();
  next();
});

// Rate limiting
app.use(globalRateLimiter);

// Serve widget bundle
app.use('/widget', express.static(path.join(__dirname, '../public/widget'), {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
  },
}));

// API routes
app.use('/api/v1', apiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', code: 'NOT_FOUND' });
});

// Global error handler
app.use(errorHandler);

// Start server
const PORT = env.PORT;
httpServer.listen(PORT, () => {
  logger.info(`🚀 SupportAI API running at http://localhost:${PORT}`);
  logger.info(`📡 Socket.IO listening`);
  logger.info(`🌍 Environment: ${env.NODE_ENV}`);
});

export { io };
export default app;
