import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import { PrismaClient } from "@prisma/client";

// Importar rutas
import authRoutes from "./routes/auth.js";
import matchesRoutes from "./routes/matches.js";
import predictionsRoutes from "./routes/predictions.js";
import scoresRoutes from "./routes/scores.js";
import adminRoutes from "./routes/admin.js";
import leaguesRoutes from "./routes/leagues.js";

// Cargar variables de entorno
dotenv.config();

const app: Express = express();
const prisma = new PrismaClient();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// ============================================================================
// MIDDLEWARE DE SEGURIDAD
// ============================================================================

// 1. CORS - Restringir origen
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 2. Body parser con límite de tamaño
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// 3. Rate Limiting (15 requests / minuto por IP)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 15,
  message: "Demasiadas peticiones desde esta IP, intenta más tarde.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => NODE_ENV === "development", // No limitar en desarrollo
});
app.use(limiter);

// Rate límite más estricto para auth (5 intentos / 15 minutos)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  message: "Demasiados intentos fallidos. Intenta en 15 minutos.",
});

// 4. Logging de requests (en producción usar Morgan)
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`
    );
  });
  next();
});

// 5. Headers de seguridad
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  next();
});

// ============================================================================
// RUTAS
// ============================================================================

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/matches", matchesRoutes);
app.use("/api/predictions", predictionsRoutes);
app.use("/api/scores", scoresRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/leagues", leaguesRoutes);

// Health check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Error handler global
app.use(
  (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("Error:", err);

    const statusCode = err.statusCode || 500;
    const message = err.message || "Error interno del servidor";

    res.status(statusCode).json({
      error: message,
      ...(NODE_ENV === "development" && { details: err.stack }),
    });
  }
);

// ============================================================================
// STARTUP
// ============================================================================

const startServer = async () => {
  try {
    // Verificar conexión a BD
    await prisma.$queryRaw`SELECT 1`;
    console.log("✓ Conexión a BD exitosa");

    app.listen(PORT, () => {
      console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📊 Ambiente: ${NODE_ENV}`);
      console.log(`🔐 CORS origen: ${process.env.CORS_ORIGIN}\n`);
    });
  } catch (error) {
    console.error("❌ Error al conectar BD:", error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n⏹️  Apagando servidor...");
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export { app, prisma };
