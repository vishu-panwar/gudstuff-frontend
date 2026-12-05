import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import crypto from "crypto";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import productRoutes from "./routes/product.routes.js";
import uploadRoutes from "./routes/upload.routes.js";

import notFoundMiddleware from "./middleware/notFound.middleware.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

// ==============================
// SECURITY MIDDLEWARE
// ==============================
// SECURITY: Enhanced Helmet configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },
  frameguard: {
    action: 'deny'
  },
  referrerPolicy: {
    policy: 'strict-origin-when-cross-origin'
  }
}));

// SECURITY: Support multiple CORS origins for different environments
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.CLIENT_URL_STAGING,
  process.env.CLIENT_URL_PREVIEW,
  'http://localhost:8443', // Development fallback
].filter(Boolean); // Remove undefined values

console.log('CORS Allowed Origins:', allowedOrigins);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        console.warn(`CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Request-ID'], // For request tracing
    maxAge: 600 // Cache preflight for 10 minutes
  })
);

// ==============================
// BODY PARSERS
// ==============================
app.use(express.json({ limit: "10mb" })); // Increased for base64 images
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Request ID and logging middleware
app.use((req, res, next) => {
  // Generate unique request ID for tracing
  req.id = crypto.randomUUID();
  res.setHeader('X-Request-ID', req.id);
  
  const start = Date.now();
  
  // Log request with ID
  console.log(`[${req.id}] ${req.method} ${req.path}`);
  
  // Log response time on finish
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.id}] ${res.statusCode} ${duration}ms`);
  });
  
  next();
});

// ==============================
// HEALTH CHECK
// ==============================
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "GUD STUFF API is running",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ==============================
// API ROUTES
// ==============================
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/upload", uploadRoutes);

// ==============================
// 404 HANDLER
// ==============================
app.use(notFoundMiddleware);

// ==============================
// GLOBAL ERROR HANDLER
// ==============================
app.use(errorMiddleware);

export default app;