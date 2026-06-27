import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import { createServer } from "http";
import { connectDB } from "./config/db.js";
import { initSocket } from "./config/socket.js";
import { globalLimiter } from "./middleware/rateLimiter.js";
import healthRoutes from "./routes/health.js";
import alertRoutes from "./routes/alerts.js";
import authRoutes from "./routes/auth.js";
import notificationRoutes from "./routes/notifications.js";
import triageRoutes from "./routes/triage.js";
import reportRoutes from "./routes/reports.js";
import emergencyRoutes from "./routes/emergency.js";
import webhookRoutes from "./routes/webhook.js";

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const httpServer = createServer(app);

// Initialize WebSockets
initSocket(httpServer);

const PORT = process.env.PORT || 5000;

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// Middleware — allow web + mobile origins
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    const allowed = [
      process.env.FRONTEND_URL || "http://localhost:3000",
      "http://10.0.2.2:5000",   // Android emulator
      "http://localhost:19006",   // Expo web
    ];
    if (allowed.includes(origin) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    callback(new Error('CORS not allowed'));
  },
  credentials: true,
}));
app.use(express.json());

// Global rate limiter — 100 req/min per IP
app.use(globalLimiter);

// Routes
app.use("/api/health", healthRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/triage", triageRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/webhooks", webhookRoutes);

// Root
app.get("/api", (req, res) => {
  res.json({
    message: "Medipot API",
    version: "0.2.0",
    endpoints: {
      health: "/api/health",
      alerts: "/api/alerts",
      auth: "/api/auth",
      notifications: "/api/notifications",
      triage: "/api/triage",
      forecast: "/api/health/vitals/forecast",
      webhooks: "/api/webhooks/vitals-alert",
    },
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

const HOST = process.env.HOST || "0.0.0.0";

httpServer.listen(PORT, HOST, () => {
  console.log(`Medipot API running on http://${HOST}:${PORT}`);
  console.log(`WebSocket server attached`);
  console.log(`Security: Helmet ✅ | Rate Limiting ✅ | Validation ✅`);
});
