"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type AuthState = {
  user: User | null;
  loading: boolean;
  cartCount: number;
  refresh: () => Promise<void>;
  setCartCount: (n: number) => void;
  logout: () => Promise<void>;
  toast: (message: string, tone?: "success" | "error") => void;
  wishlist: Set<string>;
  setWishlist: (ids: Set<string>) => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [toastMsg, setToastMsg] = useState<{ text: string; tone: "success" | "error" } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const me = await api<{ user: User | null; cartCount: number }>("/auth/me");
      setUser(me.user);
      setCartCount(me.cartCount);
      if (me.user) {
        const w = await api<{ productIds: string[] }>("/wishlist").catch(() => ({ productIds: [] as string[] }));
        setWishlist(new Set(w.productIds));
      } else {
        setWishlist(new Set());
      }
    } catch {
      setUser(null);
      setCartCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setCartCount(0);
    setWishlist(new Set());
  }, []);

  const toast = useCallback((text: string, tone: "success" | "error" = "success") => {
    setToastMsg({ text, tone });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 4000);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, cartCount, refresh, setCartCount, logout, toast, wishlist, setWishlist }}>
      {children}
      {toastMsg && (
        <div
          role="status"
          className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-3 text-sm text-white shadow-pop ${
            toastMsg.tone === "success" ? "bg-ink" : "bg-danger"
          }`}
        >
          {toastMsg.text}
        </div>
      )}
    </AuthContext.Provider>
  );
}
