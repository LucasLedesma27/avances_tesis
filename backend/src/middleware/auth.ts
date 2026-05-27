import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type AuthPayload = { sub: string; email: string; role: string };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ error: "JWT_SECRET no configurado" });
    return;
  }

  try {
    const token = header.slice(7);
    req.user = jwt.verify(token, secret) as AuthPayload;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
}

export function requireN8nKey(req: Request, res: Response, next: NextFunction) {
  const key = req.headers["x-n8n-api-key"];
  if (!process.env.N8N_API_KEY || key !== process.env.N8N_API_KEY) {
    res.status(403).json({ error: "API key inválida" });
    return;
  }
  next();
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}


export function requireRole(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: "Sin permisos suficientes" });
      return;
    }
    next();
  };
}
