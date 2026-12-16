import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { clearAuthCookie, setAuthCookie } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const publicUser = (u: { id: string; name: string; email: string; role: string }) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});

// POST /api/auth/register: create a shopper account (always role USER) and log in.
authRouter.post("/register", async (req, res) => {
  const body = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) throw new HttpError(409, "An account with this email already exists. Try logging in.");
  const user = await prisma.user.create({
    data: { name: body.name, email: body.email, passwordHash: await bcrypt.hash(body.password, 10) },
  });
  setAuthCookie(res, { id: user.id, role: user.role });
  res.status(201).json({ user: publicUser(user) });
});

// POST /api/auth/login
authRouter.post("/login", async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: body.email } });
  const ok = user && (await bcrypt.compare(body.password, user.passwordHash));
  if (!user || !ok) throw new HttpError(401, "Wrong email or password.");
  setAuthCookie(res, { id: user.id, role: user.role });
  res.json({ user: publicUser(user) });
});

authRouter.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

// GET /api/auth/me: who is logged in (role is read from the database, not trusted from the token alone).
// Logged-out visitors get { user: null } rather than an error.
authRouter.get("/me", async (req, res) => {
  const user = req.user ? await prisma.user.findUnique({ where: { id: req.user.id } }) : null;
  if (!user) {
    if (req.user) clearAuthCookie(res);
    return res.json({ user: null, cartCount: 0 });
  }
  const cartCount = await prisma.cartItem.aggregate({ where: { userId: user.id }, _sum: { quantity: true } });
  res.json({ user: publicUser(user), cartCount: cartCount._sum.quantity ?? 0 });
});
