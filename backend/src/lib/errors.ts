import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

// An error with an HTTP status and a message that is safe to show to the shopper.
export class HttpError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const field = first?.path.join(".");
    return res.status(400).json({ error: field ? `${field}: ${first.message}` : "Invalid input" });
  }
  console.error(err);
  return res.status(500).json({ error: "Something went wrong on our side. Please try again." });
}
