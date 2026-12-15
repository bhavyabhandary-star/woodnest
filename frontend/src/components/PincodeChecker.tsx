"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatShortDate } from "@/lib/format";
import type { PincodeResult } from "@/lib/types";
import { Button, Input } from "./ui";

const KEY = "wn_pincode";

export function PincodeChecker({ onResult }: { onResult?: (r: PincodeResult | null) => void }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<PincodeResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function check(value = code) {
    const v = value.trim();
    if (!/^\d{6}$/.test(v)) {
      const r = { serviceable: false, code: v, message: "Enter a valid 6-digit pincode." };
      setResult(r);
      onResult?.(r);
      return;
    }
    setLoading(true);
    try {
      const r = await api<PincodeResult>(`/pincodes/${v}/check`);
      setResult(r);
      onResult?.(r);
      localStorage.setItem(KEY, v);
    } catch (e) {
      setResult({ serviceable: false, code: v, message: (e as Error).message });
    } finally {
      setLoading(false);
    }
  }

  // Remember the last pincode so the shopper doesn't retype it on every product.
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      setCode(saved);
      check(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Check delivery</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <Input
          inputMode="numeric"
          maxLength={6}
          placeholder="Enter pincode"
          aria-label="Pincode"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="max-w-40"
        />
        <Button type="submit" variant="secondary" loading={loading}>
          Check
        </Button>
      </form>
      {result && (
        <p className={`mt-2 text-sm ${result.serviceable ? "text-success" : "text-danger"}`} role="status">
          {result.serviceable ? (
            <>
              ✓ Delivers to {result.city}, {result.code}. Expected between{" "}
              <strong>
                {formatShortDate(result.deliveryFrom!)} and {formatShortDate(result.deliveryTo!)}
              </strong>{" "}
              if you order today (5 to 10 days).
            </>
          ) : (
            <>✗ {result.message}</>
          )}
        </p>
      )}
    </div>
  );
}
