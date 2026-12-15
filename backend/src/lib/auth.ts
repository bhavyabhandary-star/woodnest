import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "./errors.js";

export const COOKIE_NAME = "wn_token";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export type AuthUser = { id: string; role: "USER" | "ADMIN" };

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

function secret(): string {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return s;
}

export function setAuthCookie(res: Response, user: AuthUser) {
  const token = jwt.sign({ sub: user.id, role: user.role }, secret(), { expiresIn: "7d" });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // JavaScript in the browser cannot read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SEVEN_DAYS_MS,
    path: "/",
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

// Reads the cookie if present. Never blocks the request.
export function loadUser(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      const payload = jwt.verify(token, secret()) as { sub: string; role: AuthUser["role"] };
      req.user = { id: payload.sub, role: payload.role };
    } catch {
      // expired or tampered token: treat as logged out
    }
  }
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, "Please log in to continue.", "UNAUTHENTICATED"));
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, "Please log in to continue.", "UNAUTHENTICATED"));
  if (req.user.role !== "ADMIN") return next(new HttpError(403, "Admins only.", "FORBIDDEN"));
  next();
}
