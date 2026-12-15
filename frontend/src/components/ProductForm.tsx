"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Product, Room } from "@/lib/types";
import { ROOMS } from "@/lib/format";
import { useAuth } from "./AuthProvider";
import { ProductCard } from "./ProductCard";
import { Alert, Button, Card, Field, Input, Select } from "./ui";

type FormState = {
  name: string; description: string; room: Room; category: string;
  lengthCm: string; widthCm: string; heightCm: string; material: string; finish: string;
  price: string; stock: string; imageUrl: string; isActive: boolean;
};

const empty: FormState = {
  name: "", description: "", room: "LIVING", category: "", lengthCm: "", widthCm: "", heightCm: "",
  material: "", finish: "", price: "", stock: "10", imageUrl: "", isActive: true,
};

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { toast } = useAuth();
  const [f, setF] = useState<FormState>(
    product
      ? {
          name: product.name, description: product.description, room: product.room, category: product.category,
          lengthCm: String(product.lengthCm), widthCm: String(product.widthCm), heightCm: String(product.heightCm),
          material: product.material, finish: product.finish, price: String(product.price), stock: String(product.stock),
          imageUrl: product.imageUrl ?? "", isActive: product.isActive,
        }
      : empty,
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const body = {
      ...f,
      lengthCm: Number(f.lengthCm), widthCm: Number(f.widthCm), heightCm: Number(f.heightCm),
      price: Number(f.price), stock: Number(f.stock), imageUrl: f.imageUrl.trim(),
    };
    try {
      const r = product
        ? await api<{ product: Product }>(`/admin/products/${product.id}`, { method: "PATCH", body })
        : await api<{ product: Product }>("/admin/products", { method: "POST", body });
      toast(product ? "Product saved" : "Product added. It's live in the store now.");
      router.push(product ? "/admin/products" : `/products/${r.product.slug}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const preview: Product = {
    id: "preview", slug: "#", name: f.name || "Product name", description: f.description, room: f.room,
    category: f.category || "Category", lengthCm: Number(f.lengthCm) || 0, widthCm: Number(f.widthCm) || 0,
    heightCm: Number(f.heightCm) || 0, material: f.material || "Material", finish: f.finish || "Finish",
    price: Number(f.price) || 0, stock: Number(f.stock) || 0, imageUrl: f.imageUrl || null, isActive: f.isActive,
    createdAt: "", updatedAt: "",
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <Card className="p-6">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Name"><Input required value={f.name} onChange={set("name")} /></Field></div>
          <Field label="Room">
            <Select value={f.room} onChange={set("room")}>{ROOMS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</Select>
          </Field>
          <Field label="Category" hint="e.g. Sofa, Bed, Study Desk"><Input required value={f.category} onChange={set("category")} /></Field>
          <div className="grid grid-cols-3 gap-3 sm:col-span-2">
            <Field label="Length (cm)"><Input type="number" min={1} required value={f.lengthCm} onChange={set("lengthCm")} /></Field>
            <Field label="Width (cm)"><Input type="number" min={1} required value={f.widthCm} onChange={set("widthCm")} /></Field>
            <Field label="Height (cm)"><Input type="number" min={1} required value={f.heightCm} onChange={set("heightCm")} /></Field>
          </div>
          <Field label="Material"><Input required value={f.material} onChange={set("material")} /></Field>
          <Field label="Finish"><Input required value={f.finish} onChange={set("finish")} /></Field>
          <Field label="Price (₹, whole rupees)"><Input type="number" min={1} required value={f.price} onChange={set("price")} /></Field>
          <Field label="Stock"><Input type="number" min={0} required value={f.stock} onChange={set("stock")} /></Field>
          <div className="sm:col-span-2"><Field label="Image URL (optional)" hint="Leave empty to use the drawn illustration"><Input type="url" value={f.imageUrl} onChange={set("imageUrl")} /></Field></div>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea required rows={4} value={f.description} onChange={set("description")} className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none" />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} className="h-4 w-4 accent-[--primary]" />
            Show in the store
          </label>
          {error && <div className="sm:col-span-2"><Alert tone="danger">{error}</Alert></div>}
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" loading={saving}>{product ? "Save changes" : "Add product"}</Button>
            <Button type="button" variant="ghost" onClick={() => router.push("/admin/products")}>Cancel</Button>
          </div>
        </form>
      </Card>
      <div>
        <p className="mb-2 text-xs uppercase tracking-wide text-muted">Preview</p>
        <div className="pointer-events-none"><ProductCard product={preview} /></div>
      </div>
    </div>
  );
}
