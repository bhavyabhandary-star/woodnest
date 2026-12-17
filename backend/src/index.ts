import "./env.js";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { loadUser } from "./lib/auth.js";
import { errorHandler } from "./lib/errors.js";
import { activeProvider } from "./lib/payments.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { pincodesRouter } from "./routes/pincodes.js";
import { cartRouter } from "./routes/cart.js";
import { ordersRouter } from "./routes/orders.js";
import { adminRouter } from "./routes/admin.js";
import { wishlistRouter } from "./routes/wishlist.js";
import { reviewsRouter } from "./routes/reviews.js";
import { assistantRouter } from "./routes/assistant.js";
import { roomHelperRouter } from "./routes/roomHelper.js";
import { aiStatus, voyageConfigured } from "./lib/ai.js";
import { prisma } from "./lib/prisma.js";

const app = express();
app.set("trust proxy", 1); // Render and Vercel sit in front of us
app.disable("x-powered-by");

// The browser normally reaches us through the Next.js /api rewrite (same origin),
// so CORS only matters when someone calls the Render URL directly.
app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(loadUser);

const health = async (_req: express.Request, res: express.Response) => {
  let database = "ok";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = "unreachable";
  }
  res.json({ status: "ok", time: new Date().toISOString(), database, payments: activeProvider(), ai: aiStatus(), embeddings: voyageConfigured() });
};
app.get("/health", health);
app.get("/api/health", health);

app.get("/api/config", (_req, res) => res.json({ paymentProvider: activeProvider() }));
app.use("/api/auth", authRouter);
app.use("/api/products/:slug/reviews", reviewsRouter);
app.use("/api/products", productsRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/room-helper", roomHelperRouter);
app.use("/api/assistant", assistantRouter);
app.use("/api/pincodes", pincodesRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/admin", adminRouter);

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorHandler);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`WoodNest API listening on port ${port} (payments: ${activeProvider()})`);
});
