import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Redis from 'ioredis';
import fs from 'fs';
import path from 'path';

// Load env files with preference for repo-local development values.
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../../.env')
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true });
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/replyiq';
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
  }
};

// Redis connection (optional - queue jobs won't work without it)
let redis: Redis | null = null;
let redisWarningShown = false;
try {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null
  });
  redis.on('connect', () => {
    console.log('✅ Redis connected');
  });
  redis.on('error', (err) => {
    if (!redisWarningShown) {
      redisWarningShown = true;
      console.warn('⚠️ Redis not available (queue jobs disabled):', err.message);
    }
  });
  redis.connect().catch((err) => {
    if (!redisWarningShown) {
      redisWarningShown = true;
      console.warn('⚠️ Redis not available (queue jobs disabled):', err.message);
    }
  });
} catch (err) {
  console.warn('⚠️ Redis initialization failed, queue jobs disabled');
}

export { redis };

// Routes
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';
import reviewRoutes from './routes/reviews.js';
import notificationRoutes from './routes/notifications.js';
import analyticsRoutes from './routes/analytics.js';
import settingsRoutes from './routes/settings.js';
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);
;

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root health endpoint for hosting control panels
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'ReplyIQ Backend',
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});


// Start server
const startServer = async () => {
  await connectDB();
  app.listen(Number(PORT), () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();

// export default app;