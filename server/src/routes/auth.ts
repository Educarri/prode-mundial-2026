import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../index.js";
import { generateTokens } from "../middleware/auth.js";

const router = Router();

// ============================================================================
// SCHEMAS DE VALIDACIÓN (Zod)
// ============================================================================

const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  username: z
    .string()
    .min(3, "Username debe tener al menos 3 caracteres")
    .max(20, "Username máximo 20 caracteres")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username solo puede contener letras, números, _ y -"),
  password: z
    .string()
    .min(8, "Contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "Contraseña debe contener mayúscula")
    .regex(/[0-9]/, "Contraseña debe contener número"),
});

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
});

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;

// ============================================================================
// ENDPOINTS
// ============================================================================

/**
 * POST /api/auth/register
 * Registrar nuevo usuario
 */
router.post("/register", async (req: Request, res: Response) => {
  try {
    // Validar input
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.flatten();
      return res.status(400).json({ errors });
    }

    const { email, username, password } = parsed.data;

    // Verificar si ya existe el usuario
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      const field = existingUser.email === email ? "email" : "username";
      return res.status(409).json({ error: `El ${field} ya está registrado` });
    }

    // Hash password (bcrypt con 10 rounds)
    const passwordHash = await bcrypt.hash(password, 10);

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
      },
    });

    // Crear registro de puntuación vacío
    await prisma.score.create({
      data: {
        userId: user.id,
        totalPoints: 0,
        matchesPredicted: 0,
        correctResults: 0,
      },
    });

    // Generar tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Guardar refresh token (opcional: en BD o cookie)
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
    });

    res.status(201).json({
      message: "Usuario registrado exitosamente",
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isAdmin: user.isAdmin,
      },
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: "Error al registrar usuario" });
  }
});

/**
 * POST /api/auth/login
 * Iniciar sesión
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    // Validar input
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.flatten();
      return res.status(400).json({ errors });
    }

    const { email, password } = parsed.data;

    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Email o contraseña inválidos" });
    }

    // Verificar contraseña
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Email o contraseña inválidos" });
    }

    // Actualizar last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generar tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    // Guardar refresh token en cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: "Login exitoso",
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isAdmin: user.isAdmin,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
});

/**
 * POST /api/auth/refresh
 * Refrescar token de acceso usando refresh token
 */
router.post("/refresh", (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ error: "Refresh token no proporcionado" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_SECRET || "tu-secret"
    ) as any;

    const { accessToken: newAccessToken } = generateTokens(
      decoded.userId,
      decoded.email
    );

    res.json({
      accessToken: newAccessToken,
    });
  } catch (error) {
    res.status(401).json({ error: "Refresh token inválido o expirado" });
  }
});

/**
 * POST /api/auth/logout
 * Cerrar sesión
 */
router.post("/logout", (req: Request, res: Response) => {
  // Limpiar cookie de refresh token
  res.clearCookie("refreshToken");

  // En el frontend, eliminar accessToken del localStorage
  res.json({ message: "Logout exitoso" });
});

export default router;
