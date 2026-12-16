import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { MIN_REVIEWS_FOR_SUMMARY, refreshReviewSummary } from "../lib/reviewSummary.js";

export const reviewsRouter = Router({ mergeParams: true });

async function productBySlug(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.isActive) throw new HttpError(404, "Product not found.");
  return product;
}

async function hasBought(userId: string, productId: string) {
  const n = await prisma.orderItem.count({
    where: { productId, order: { userId, paymentStatus: "PAID", status: { in: ["PLACED", "SHIPPED", "DELIVERED"] } } },
  });
  return n > 0;
}

// GET /api/products/:slug/reviews: average, count, reviews, AI summary, and whether you can review.
reviewsRouter.get("/", async (req, res) => {
  const product = await productBySlug((req.params as { slug: string }).slug);
  const [reviews, agg, summary] = await Promise.all([
    prisma.review.findMany({ where: { productId: product.id }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.review.aggregate({ where: { productId: product.id }, _avg: { rating: true }, _count: true }),
    prisma.reviewSummary.findUnique({ where: { productId: product.id } }),
  ]);
  const count = agg._count;
  // A summary is built when there are 3+ reviews. If one is missing or out of date, rebuild it in the background.
  if (count >= MIN_REVIEWS_FOR_SUMMARY && (!summary || summary.reviewCount !== count)) void refreshReviewSummary(product.id);
  let canReview = false;
  let myReview = null;
  if (req.user) {
    canReview = await hasBought(req.user.id, product.id);
    myReview = reviews.find((r) => r.userId === req.user!.id) ?? null;
  }
  res.json({
    average: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : null,
    count,
    reviews: reviews.map((r) => ({ id: r.id, rating: r.rating, text: r.text, name: r.user.name.split(" ")[0], createdAt: r.createdAt, mine: r.userId === req.user?.id })),
    summary: summary && count >= MIN_REVIEWS_FOR_SUMMARY ? { text: summary.summary, tags: summary.tags, reviewCount: summary.reviewCount, updatedAt: summary.updatedAt } : null,
    canReview,
    hasReviewed: Boolean(myReview),
  });
});

const reviewSchema = z.object({
  rating: z.number().int().min(1, "Pick 1 to 5 stars").max(5),
  text: z.string().trim().min(10, "Write at least a sentence").max(1000),
});

// POST /api/products/:slug/reviews: buyers only, one review per product (posting again updates it).
reviewsRouter.post("/", requireAuth, async (req, res) => {
  const body = reviewSchema.parse(req.body);
  const product = await productBySlug((req.params as { slug: string }).slug);
  if (!(await hasBought(req.user!.id, product.id))) {
    throw new HttpError(403, "Only customers who bought this product can review it.", "NOT_A_BUYER");
  }
  await prisma.review.upsert({
    where: { userId_productId: { userId: req.user!.id, productId: product.id } },
    update: body,
    create: { ...body, userId: req.user!.id, productId: product.id },
  });
  // Update the AI summary now, so the shopper sees it change after posting (fails quietly without a key).
  await refreshReviewSummary(product.id, true);
  res.status(201).json({ ok: true });
});
