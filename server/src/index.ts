import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import passport from "passport";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";

// Cargar variables de entorno primero
dotenv.config();

import { prisma } from "./lib/prisma.js";
import "./config/passport.js";

// Importar rutas
import authRoutes from "./routes/auth.js";
import matchesRoutes from "./routes/matches.js";
import predictionsRoutes from "./routes/predictions.js";
import scoresRoutes from "./routes/scores.js";
import adminRoutes from "./routes/admin.js";
import leaguesRoutes from "./routes/leagues.js";

const app: Express = express();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// ============================================================================
// MIDDLEWARE DE SEGURIDAD
// ============================================================================

// 1. CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 2. Body parser + cookie parser + passport
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// 3. Rate Limiting (200 requests / minuto por IP — suficiente para uso normal)
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  message: "Demasiadas peticiones desde esta IP, intenta mas tarde.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => NODE_ENV === "development",
});
app.use(limiter);

// Rate limite para auth (5 intentos fallidos / 15 minutos)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  message: "Demasiados intentos fallidos. Intenta en 15 minutos.",
});

// 4. Logging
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

app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", err);
  const statusCode = err.statusCode || 500;
  const message = err.message || "Error interno del servidor";
  res.status(statusCode).json({
    error: message,
    ...(NODE_ENV === "development" && { details: err.stack }),
  });
});

// ============================================================================
// STARTUP
// ============================================================================

const startServer = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("Conexion a BD exitosa");

    app.listen(PORT, () => {
      console.log(`\nServidor corriendo en http://localhost:${PORT}`);
      console.log(`Ambiente: ${NODE_ENV}`);
      console.log(`CORS origen: ${process.env.CORS_ORIGIN}\n`);
    });
  } catch (error) {
    console.error("Error al conectar BD:", error);
    process.exit(1);
  }
};

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export { app, prisma };
