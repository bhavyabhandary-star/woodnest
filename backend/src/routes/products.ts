import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../lib/errors.js";
import { matchesSearch, searchWhere } from "../lib/search.js";
import { COLLECTIONS, collectionKeys, collectionsOf } from "../lib/collections.js";

export const productsRouter = Router();

const ROOMS = ["LIVING", "BEDROOM", "DINING", "STUDY"] as const;

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  room: z.enum(ROOMS).optional(),
  category: z.string().trim().max(50).optional(),
  material: z.string().trim().max(50).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  collection: z.string().trim().max(40).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "name"]).optional(),
});

// GET /api/products: catalogue from PostgreSQL, with search and filters.
productsRouter.get("/", async (req, res) => {
  const q = listQuery.parse(req.query);
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (q.q) {
    // Each word must match some field (see lib/search.ts), so "study table" works.
    const words = searchWhere(q.q);
    if (words.length) where.AND = words;
  }
  if (q.collection) where.slug = { in: COLLECTIONS[q.collection]?.slugs ?? [] };
  if (q.room) where.room = q.room;
  if (q.category) where.category = { equals: q.category, mode: "insensitive" };
  if (q.material) where.material = { contains: q.material, mode: "insensitive" };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    where.price = { gte: q.minPrice, lte: q.maxPrice };
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    q.sort === "price_asc"
      ? { price: "asc" }
      : q.sort === "price_desc"
        ? { price: "desc" }
        : q.sort === "name"
          ? { name: "asc" }
          : { createdAt: "desc" };

  const found = await prisma.product.findMany({ where, orderBy });
  const products = q.q ? found.filter((p) => matchesSearch(p, q.q!)) : found;
  res.json({ products });
});

// GET /api/products/facets: values for the filter dropdowns, taken from the data.
productsRouter.get("/facets", async (_req, res) => {
  const [categories, materials, price] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, distinct: ["category"], select: { category: true }, orderBy: { category: "asc" } }),
    prisma.product.findMany({ where: { isActive: true }, distinct: ["material"], select: { material: true }, orderBy: { material: "asc" } }),
    prisma.product.aggregate({ where: { isActive: true }, _min: { price: true }, _max: { price: true } }),
  ]);
  res.json({
    rooms: ROOMS,
    categories: categories.map((c) => c.category),
    materials: materials.map((m) => m.material),
    minPrice: price._min.price ?? 0,
    maxPrice: price._max.price ?? 0,
  });
});

// GET /api/products/collections: each themed collection with how many pieces are on sale.
productsRouter.get("/collections", async (_req, res) => {
  const out = await Promise.all(
    collectionKeys.map(async (key) => {
      const products = await prisma.product.findMany({ where: { isActive: true, slug: { in: COLLECTIONS[key].slugs } }, select: { slug: true, price: true } });
      return { key, name: COLLECTIONS[key].name, count: products.length, fromPrice: products.length ? Math.min(...products.map((p) => p.price)) : null, slugs: products.map((p) => p.slug) };
    }),
  );
  res.json({ collections: out });
});

// GET /api/products/:slug
productsRouter.get("/:slug", async (req, res) => {
  const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
  if (!product || !product.isActive) throw new HttpError(404, "Product not found.");
  const related = await prisma.product.findMany({
    where: { room: product.room, isActive: true, id: { not: product.id } },
    take: 4,
    orderBy: { createdAt: "desc" },
  });
  res.json({ product, related, collections: collectionsOf(product.slug) });
});
