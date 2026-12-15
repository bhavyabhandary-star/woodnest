"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductForm } from "@/components/ProductForm";
import { PageTitle } from "@/components/ui";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ product: Product }>(`/admin/products/${id}`).then((d) => setProduct(d.product)).catch((e) => setError(e.message));
  }, [id]);
  if (error) return <p className="text-danger">{error}</p>;
  if (!product) return <div className="h-64 animate-pulse rounded-xl bg-surface-alt" />;
  return (
    <>
      <PageTitle>Edit {product.name}</PageTitle>
      <ProductForm product={product} />
    </>
  );
}
