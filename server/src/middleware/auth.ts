import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

// Extender el tipo de Request para incluir el usuario
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: { id: string; email: string };
    }
  }
}

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Obtener token del header Authorization
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"

    if (!token) {
      return res.status(401).json({ error: "Token no proporcionado" });
    }

    // Verificar y decodificar el token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "tu-secret"
    ) as JwtPayload;

    req.userId = decoded.userId;
    req.user = { id: decoded.userId, email: decoded.email };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: "Token expirado" });
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(403).json({ error: "Token inválido" });
    }
    return res.status(500).json({ error: "Error de autenticación" });
  }
};

// Helper para generar tokens
export const generateTokens = (userId: string, email: string) => {
  const accessToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET || "tu-secret",
    { expiresIn: (process.env.JWT_EXPIRES_IN || "24h") } as SignOptions
  );

  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET || "tu-secret",
    { expiresIn: "7d" } as SignOptions
  );

  return { accessToken, refreshToken };
};

// Verificar que el usuario intente acceder solo a sus datos
export const authorizeUser = (paramName: string = "userId") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const paramUserId = req.params[paramName];
    const requestingUserId = req.userId;

    if (paramUserId !== requestingUserId) {
      return res
        .status(403)
        .json({ error: "No autorizado para acceder a estos datos" });
    }

    next();
  };
};
