import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  usuario?: { id: string; rol: string };
}

// Revisa que venga un token valido en el header Authorization: Bearer <token>
export function verificarToken(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ mensaje: "Tenes que iniciar sesion" });
  }
  try {
    const token = header.split(" ")[1];
    const datos = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string; rol: string };
    req.usuario = { id: datos.id, rol: datos.rol };
    next();
  } catch {
    return res.status(401).json({ mensaje: "Token invalido o vencido" });
  }
}

export function soloAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.usuario?.rol !== "admin") {
    return res.status(403).json({ mensaje: "Solo para administradores" });
  }
  next();
}
