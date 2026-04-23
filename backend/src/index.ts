import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { mockDatabaseService as databaseService } from './services/mockDatabaseService';
import firebase from './config/firebase';
import artistsRouter from './routes/artists';
import songsRouter from './routes/songs';
import playRouter from './routes/play';
import { errorHandler, notFoundHandler, apiLimiter, sanitizeResponse, sanitizeErrors } from './middleware';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware - helmet for security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://gaana.com", "https://api.gaana.com"],
    },
  },
  crossOriginEmbedderPolicy: false,
  // Additional security headers for API
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: "same-origin" }
}));

// CORS configuration for Flutter app development
const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true);
    }

    // Get allowed origins from environment variable or use defaults for Flutter development
    const allowedOrigins = process.env.CORS_ORIGIN 
      ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
      : [
          'http://localhost:3000',   // Backend dev server
          'http://localhost:8080',   // Flutter web dev
          'http://localhost:8081',   // Flutter web alternative
          'http://10.0.2.2:3000',   // Android emulator localhost
          'http://127.0.0.1:3000',  // iOS simulator localhost
        ];

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS: Blocked request from origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(cors(corsOptions));
app.use(express.json());

// Apply response sanitization middleware to prevent credential exposure
app.use(sanitizeResponse);

// Apply rate limiting to all routes
app.use(apiLimiter);

// Routes
app.use('/artists', artistsRouter);
app.use('/songs', songsRouter);
app.use('/play', playRouter);

// Root route - API information
app.get('/', (req, res) => {
  res.json({
    name: 'Music Streaming API',
    version: '1.0.0',
    description: 'Backend API for Music Streaming Application',
    endpoints: {
      health: '/health',
      database_health: '/health/db',
      artists: '/artists',
      songs: '/songs/:artistId',
      play: '/play/:songId'
    },
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Database health check endpoint
app.get('/health/db', async (req, res) => {
  try {
    const isConnected = await databaseService.testConnection();
    if (isConnected) {
      res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
    } else {
      res.status(503).json({ status: 'error', database: 'disconnected', timestamp: new Date().toISOString() });
    }
  } catch (error) {
    res.status(503).json({ 
      status: 'error', 
      database: 'error', 
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString() 
    });
  }
});

// Start server
const startServer = async () => {
  try {
    // Skip Firebase initialization for now
    console.log('Skipping Firebase Admin SDK initialization (not configured)...');
    
    // Test database connection on startup
    console.log('Testing database connection...');
    const isConnected = await databaseService.testConnection();
    
    if (!isConnected) {
      console.warn('Warning: Database connection failed. Server will start but database operations may fail.');
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`Database health check: http://localhost:${PORT}/health/db`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// 404 handler for undefined routes (must be after all route definitions)
app.use(notFoundHandler);

// Sanitize errors before error handling
app.use(sanitizeErrors);

// Error handling middleware (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});
