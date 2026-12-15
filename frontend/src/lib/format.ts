import type { Room } from "./types";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatPrice = (rupees: number) => inr.format(rupees);

export const formatDate = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const formatShortDate = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const ROOMS: { value: Room; label: string; slug: string; blurb: string }[] = [
  { value: "LIVING", label: "Living room", slug: "living", blurb: "Sofas, coffee tables, TV units" },
  { value: "BEDROOM", label: "Bedroom", slug: "bedroom", blurb: "Beds, wardrobes, bedside tables" },
  { value: "DINING", label: "Dining", slug: "dining", blurb: "Tables, chairs, crockery units" },
  { value: "STUDY", label: "Study", slug: "study", blurb: "Desks, chairs, bookcases" },
];

export const roomLabel = (r: Room) => ROOMS.find((x) => x.value === r)?.label ?? r;

export const dims = (p: { lengthCm: number; widthCm: number; heightCm: number }) =>
  `${p.lengthCm} × ${p.widthCm} × ${p.heightCm} cm`;

export const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PLACED: "Placed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};
