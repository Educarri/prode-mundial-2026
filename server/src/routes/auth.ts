import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import passport from "../config/passport.js";
import { prisma } from "../lib/prisma.js";
import { generateTokens, authenticateToken } from "../middleware/auth.js";

const router = Router();

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

// ============================================================================
// GOOGLE OAUTH
// ============================================================================

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${FRONTEND_URL}/auth?error=google`,
  }),
  (req: Request, res: Response) => {
    const user = req.user as any;
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.redirect(`${FRONTEND_URL}/auth/callback?token=${accessToken}`);
  }
);

// ============================================================================
// ME
// ============================================================================

router.get("/me", authenticateToken, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, email: true, username: true, isAdmin: true },
    });

    if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener usuario" });
  }
});

// ============================================================================
// REFRESH / LOGOUT
// ============================================================================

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

    const { accessToken: newAccessToken } = generateTokens(decoded.userId, decoded.email);

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    res.status(401).json({ error: "Refresh token invalido o expirado" });
  }
});

router.post("/logout", (req: Request, res: Response) => {
  res.clearCookie("refreshToken");
  res.json({ message: "Logout exitoso" });
});

export default router;
