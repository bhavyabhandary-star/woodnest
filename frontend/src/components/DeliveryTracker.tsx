"use client";

import { useEffect, useRef, useState } from "react";
import type { Order } from "@/lib/types";
import { formatShortDate } from "@/lib/format";

const DAY = 86_400_000;

/** Where the order is on its way, from 0 (just placed) to 1 (delivered). */
export function deliveryProgress(o: Pick<Order, "status" | "createdAt" | "expectedDeliveryFrom" | "expectedDeliveryTo">, now = Date.now()) {
  if (o.status === "DELIVERED") return 1;
  if (o.status === "CANCELLED" || o.status === "PENDING_PAYMENT") return 0;
  const start = new Date(o.createdAt).getTime();
  const end = new Date(o.expectedDeliveryTo).getTime();
  const byTime = Math.min(1, Math.max(0, (now - start) / Math.max(DAY, end - start)));
  // The status sets the range the truck can be in; time moves it along inside that range.
  return o.status === "SHIPPED" ? 0.45 + byTime * 0.4 : 0.06 + byTime * 0.3;
}

function stages(o: Order) {
  const placed = new Date(o.createdAt);
  return [
    { label: "Order placed", date: formatShortDate(placed.toISOString()), at: 0 },
    { label: "Packed at our workshop", date: formatShortDate(new Date(placed.getTime() + 2 * DAY).toISOString()), at: 0.3 },
    { label: "Shipped", date: formatShortDate(new Date(placed.getTime() + 3 * DAY).toISOString()), at: 0.5 },
    { label: "Out for delivery", date: formatShortDate(o.expectedDeliveryFrom), at: 0.82 },
    { label: o.status === "DELIVERED" ? "Delivered" : "Delivered by", date: formatShortDate(o.deliveredAt ?? o.expectedDeliveryTo), at: 1 },
  ];
}

/** A wooden truck that drives along a road from the workshop to the shopper's pincode. */
export function Truck({ moving }: { moving: boolean }) {
  return (
    <svg viewBox="0 0 64 36" className={`h-9 w-16 drop-shadow ${moving ? "wn-truck-bob" : ""}`} aria-hidden>
      <rect x="2" y="6" width="38" height="20" rx="3" fill="#8b5a3c" />
      <rect x="6" y="10" width="30" height="12" rx="1.5" fill="#a8703c" />
      <path d="M8 13h26M8 16h26M8 19h26" stroke="#7a4b2f" strokeWidth="0.8" />
      <path d="M40 12h11l8 8v6H40z" fill="#5b3a29" />
      <path d="M43 14h7l5 5h-12z" fill="#dfeae6" />
      {[13, 50].map((cx) => (
        <g key={cx} transform={`translate(${cx} 28)`}>
          <circle r="5.5" fill="#2a211b" />
          <circle r="2.2" fill="#d9ccb4" />
          <path d="M0-5.5V5.5M-5.5 0H5.5" stroke="#6b5a4c" strokeWidth="0.8" className={moving ? "wn-wheel" : ""} />
        </g>
      ))}
    </svg>
  );
}

export function DeliveryTracker({ order, autoPreview = false }: { order: Order; autoPreview?: boolean }) {
  const [now] = useState(() => Date.now());
  const target = Math.round(deliveryProgress(order, now) * 1000) / 1000;
  const [pos, setPos] = useState(0);
  const [moving, setMoving] = useState(false);
  const [speed, setSpeed] = useState(2600);
  const [previewing, setPreviewing] = useState(false);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  /** Drive the whole route once (workshop to home, stages lighting up), then come back to where the order really is. */
  const preview = () => {
    clear();
    setPreviewing(true);
    setSpeed(0);
    setPos(0);
    setMoving(false);
    at(60, () => {
      setSpeed(4200);
      setMoving(true);
      setPos(1);
    });
    at(4400, () => setMoving(false));
    at(6000, () => {
      setSpeed(900);
      setPos(target);
      setPreviewing(false);
    });
  };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      at(0, () => setPos(target));
      return clear;
    }
    if (autoPreview && target < 1) {
      at(500, preview);
    } else {
      at(300, () => {
        setMoving(true);
        setPos(target);
      });
      at(2900, () => setMoving(false));
    }
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, autoPreview]);
  const list = stages(order);
  const pct = (n: number) => `${n * 100}%`;

  return (
    <div>
      <div className="relative mx-4 mt-6 h-24">
        {/* road */}
        <div className="absolute inset-x-0 top-14 h-3 rounded-full bg-[#4a3f37]" />
        <div className="wn-road absolute inset-x-1 top-[61px] h-0.5" />
        {/* travelled part */}
        <div className="absolute left-0 top-14 h-3 rounded-full bg-primary/70 transition-[width] ease-in-out" style={{ width: pct(pos), transitionDuration: `${speed}ms` }} />
        {/* workshop and home */}
        <div className="absolute -left-4 top-4 text-2xl" title="WoodNest workshop">🏭</div>
        <div className="absolute -right-4 top-4 text-2xl" title={`${order.city} ${order.pincode}`}>🏠</div>
        {/* stage dots */}
        {list.map((s) => (
          <span
            key={s.label}
            className={`absolute top-[52px] h-[18px] w-[18px] -translate-x-1/2 rounded-full border-[3px] border-surface transition-colors duration-700 ${pos >= s.at - 0.001 ? "bg-primary" : "bg-line"}`}
            style={{ left: pct(s.at) }}
          />
        ))}
        {/* the truck */}
        <div className="absolute top-5 -translate-x-1/2 transition-[left] ease-in-out" style={{ left: pct(Math.min(0.96, Math.max(0.04, pos))), transitionDuration: `${speed}ms` }}>
          <Truck moving={moving} />
        </div>
      </div>
      <ol className="mt-2 grid grid-cols-5 gap-2 text-center text-[11px] leading-tight">
        {list.map((s) => {
          const done = (previewing ? pos : target) >= s.at - 0.001;
          return (
            <li key={s.label} className={done ? "font-medium text-ink" : "text-muted"}>
              <span className={`transition-colors duration-500 ${previewing && pos >= s.at - 0.001 ? "text-primary" : ""}`}>{s.label}</span>
              <span className="block text-muted tabular-nums">{s.date}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          Going to {order.city} {order.pincode}. Estimated stages; the order status updates when we ship and deliver.
        </p>
        {target < 1 && (
          <button type="button" onClick={preview} disabled={previewing} className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:border-accent disabled:opacity-50">
            {previewing ? "On the way…" : "▶ Preview the journey"}
          </button>
        )}
      </div>
    </div>
  );
}

/** Compact version for the order list: a thin road with the truck at its current spot. */
export function MiniTracker({ order }: { order: Order }) {
  const [now] = useState(() => Date.now());
  const target = Math.round(deliveryProgress(order, now) * 1000) / 1000;
  const [pos, setPos] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setPos(target), 200);
    return () => window.clearTimeout(t);
  }, [target]);
  return (
    <div className="relative mt-4 h-8" aria-label={`Delivery progress ${Math.round(target * 100)}%`}>
      <div className="absolute inset-x-0 top-6 h-1.5 rounded-full bg-line" />
      <div className="absolute left-0 top-6 h-1.5 rounded-full bg-primary transition-[width] duration-[1800ms] ease-in-out" style={{ width: `${pos * 100}%` }} />
      <div className="absolute top-0 -translate-x-1/2 scale-75 transition-[left] duration-[1800ms] ease-in-out" style={{ left: `${Math.min(0.97, Math.max(0.03, pos)) * 100}%` }}>
        <Truck moving={false} />
      </div>
      <span className="absolute -right-1 top-3 text-sm" aria-hidden>🏠</span>
    </div>
  );
}
