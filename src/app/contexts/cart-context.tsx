// src/app/contexts/cart-context.tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toMajor, formatMoney as fmt } from "@/lib/money";

// ---------- Types ----------
type CartItem = {
  id: string;                 // Medusa line item id
  title: string;
  quantity: number;
  unit_price: number;         // MAJOR units after normalization
  thumbnail?: string | null;
  variant_id?: string;
};

type CartSnapshot = {
  id: string;
  items: CartItem[];
  region?: { currency_code: string };
  subtotal?: number;          // MAJOR units
  shipping_total?: number;    // MAJOR units
  total?: number;             // MAJOR units
};

type CartCtx = {
  cart: CartSnapshot | null;
  items: CartItem[];
  count: number;
  currency: string;
  subtotal: number;
  shipping: number;
  total: number;

  // drawer controls
  open: boolean;
  openCart: () => void;
  closeCart: () => void;

  busy: boolean;

  // actions
  refresh: () => Promise<void>;
  add: (variant_id: string, quantity?: number) => Promise<void>;
  updateQty: (lineItemId: string, quantity: number) => Promise<void>;
  remove: (lineItemId: string) => Promise<void>;

  // formatting (expects MAJOR units)
  format: (amountMajor: number) => string;
};

// ---------- Context ----------
const Ctx = createContext<CartCtx | null>(null);

export const useCart = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
};

// ---------- Helpers ----------
function normalizeCart(raw: any | null): CartSnapshot | null {
  if (!raw) return null;

  const items = (raw.items ?? []).map((it: any) => ({
    ...it,
    unit_price: toMajor(it.unit_price), // normalize minor → major once
  })) as CartItem[];

  return {
    ...raw,
    items,
    subtotal: toMajor(raw.subtotal),
    shipping_total: toMajor(raw.shipping_total),
    total: toMajor(raw.total),
  };
}

// ---------- Provider ----------
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const currency = cart?.region?.currency_code?.toUpperCase() || "INR";
  const format = useCallback(
    (amountMajor: number) => fmt(amountMajor ?? 0, currency),
    [currency]
  );

  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/cart/get", { cache: "no-store" });
      if (!r.ok) return;
      const { cart: raw } = await r.json();
      setCart(normalizeCart(raw));
    } catch {
      // swallow for now
    }
  }, []);

  // init cart (sets cookie if missing) & hydrate state
  useEffect(() => {
    (async () => {
      try {
        await fetch("/api/cart/init", { method: "POST" });
      } finally {
        await refresh();
      }
    })();
  }, [refresh]);

  const add = useCallback(
    async (variant_id: string, quantity = 1) => {
      setBusy(true);
      try {
        const r = await fetch("/api/cart/items", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ variant_id, quantity }),
        });
        const data = await r.json();
        setCart(normalizeCart(data.cart));
        openCart(); // open drawer only on add-to-cart
      } finally {
        setBusy(false);
      }
    },
    [openCart]
  );

  const updateQty = useCallback(async (lineItemId: string, quantity: number) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/cart/items/${lineItemId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const data = await r.json();
      setCart(normalizeCart(data.cart));
    } finally {
      setBusy(false);
    }
  }, []);

  const remove = useCallback(async (lineItemId: string) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/cart/items/${lineItemId}`, { method: "DELETE" });
      const data = await r.json();
      setCart(normalizeCart(data.cart));
    } finally {
      setBusy(false);
    }
  }, []);

  const items = (cart?.items ?? []) as CartItem[];
  const count = useMemo(() => items.reduce((n, it) => n + (it.quantity ?? 0), 0), [items]);

  // totals already in MAJOR units
  const subtotal =
    cart?.subtotal ?? items.reduce((s, it) => s + it.unit_price * it.quantity, 0);
  const shipping = cart?.shipping_total ?? 0;
  const total = cart?.total ?? subtotal + shipping;

  const value: CartCtx = {
    cart,
    items,
    count,
    currency,
    subtotal,
    shipping,
    total,
    open,
    openCart,
    closeCart,
    busy,
    refresh,
    add,
    updateQty,
    remove,
    format,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
