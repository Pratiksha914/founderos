import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "founderos_secure_jwt_token_key_2026";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    full_name: string;
  };
}

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Access denied. No session token provided." });
    return;
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET) as {
      id: string;
      email: string;
      full_name: string;
    };
    req.user = verified;
    next();
  } catch (err) {
    res.status(403).json({ error: "Session expired or invalid. Please log in again." });
  }
}

export function generateToken(user: { id: string; email: string; full_name: string }): string {
  return jwt.sign(
    { id: user.id, email: user.email, full_name: user.full_name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}
