"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ReviewsResponse } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { useAuth } from "./AuthProvider";
import { Alert, Badge, Button, Card } from "./ui";

function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  const full = Math.round(value);
  return (
    <span className={`${size} tracking-tight text-accent`} aria-label={`${value} out of 5 stars`}>
      {"★".repeat(full)}
      <span className="text-line">{"★".repeat(5 - full)}</span>
    </span>
  );
}

export function Reviews({ slug }: { slug: string }) {
  const { user, toast } = useAuth();
  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<ReviewsResponse>(`/products/${slug}/reviews`).then(setData).catch(() => setData(null));
  }, [slug]);

  useEffect(() => {
    load();
  }, [load, user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (rating < 1) return setError("Pick 1 to 5 stars.");
    setSaving(true);
    try {
      await api(`/products/${slug}/reviews`, { method: "POST", body: { rating, text } });
      toast("Thanks, your review is posted");
      setText("");
      setRating(0);
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!data) return null;

  return (
    <section className="space-y-5" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end gap-3">
        <h2 id="reviews-heading" className="font-display text-2xl">Customer reviews</h2>
        {data.count > 0 && data.average !== null && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Stars value={data.average} /> {data.average.toFixed(1)} out of 5 · {data.count} review{data.count === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {data.summary && (
        <Card className="space-y-3 border-sage/40 bg-sage/5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">Customers say</p>
            <Badge tone="sage">AI-generated from {data.summary.reviewCount} customer reviews</Badge>
          </div>
          <p className="text-sm leading-relaxed">{data.summary.text}</p>
          {data.summary.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {data.summary.tags.map((t) => (
                <li key={t.aspect}>
                  <Badge tone="neutral">{t.aspect}: {t.verdict}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {data.count === 0 && <p className="text-sm text-muted">No reviews yet.</p>}

      {data.reviews.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {data.reviews.map((r) => (
            <li key={r.id} className="space-y-1 p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Stars value={r.rating} size="text-sm" />
                <span className="font-medium">{r.name}{r.mine ? " (you)" : ""}</span>
                <span className="text-xs text-muted">Verified buyer · {formatDate(r.createdAt)}</span>
              </div>
              <p className="text-sm leading-relaxed text-ink">{r.text}</p>
            </li>
          ))}
        </ul>
      )}

      {data.canReview ? (
        <Card className="p-5">
          <form onSubmit={submit} className="space-y-3">
            <p className="font-medium">{data.hasReviewed ? "Update your review" : "Write a review"}</p>
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  onClick={() => setRating(n)}
                  className={`text-2xl ${n <= rating ? "text-accent" : "text-line"} hover:text-accent`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="How is the quality, size and comfort? How was delivery and assembly?"
              className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
            {error && <Alert tone="danger">{error}</Alert>}
            <Button type="submit" loading={saving}>Post review</Button>
          </form>
        </Card>
      ) : user ? (
        <p className="text-xs text-muted">Only customers who bought this piece can review it.</p>
      ) : null}
    </section>
  );
}
