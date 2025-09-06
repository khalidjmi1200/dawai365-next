"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

// ---------- Types ----------
export type CartItem = {
  id: string;
  title: string;
  quantity: number;
  unit_price: number; // minor units (Medusa default)
  total?: number;
  thumbnail?: string | null;
  variant_id?: string;
};

export type CartSnapshot = {
  items: CartItem[];
  count: number;
  currency: string;
  subtotal: number;
  shipping: number;
  tax?: number;
  total: number;
};

export type CartContextShape = {
  cart: CartSnapshot | null;
  busy: boolean;
  error?: string | null;
  refresh: () => Promise<void>;
  add: (variantId: string, quantity?: number) => Promise<void>;
  updateQty: (lineItemId: string, quantity: number) => Promise<void>;
  remove: (lineItemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  setContact: (email: string, phone?: string) => Promise<void>;
  setShippingAddress: (addr: Record<string, any>) => Promise<void>;
  setBillingAddress: (addr: Record<string, any>) => Promise<void>;
};

const CartContext = createContext<CartContextShape | undefined>(undefined);

// In src/app/contexts/cart-context.tsx
function normalizeCart(json: any | null): CartSnapshot | null {
  const cart = json?.cart ?? json;
  if (!cart) return null;

  const rawItems = Array.isArray(cart.items) ? cart.items : [];
  const items: CartItem[] = rawItems.map((it: any) => ({
    id: it.id,
    title: it.title,
    quantity: it.quantity ?? 0,
    unit_price: it.unit_price ?? 0,
    total: it.total ?? (it.unit_price ?? 0) * (it.quantity ?? 0),
    thumbnail: it.thumbnail ?? it?.variant?.product?.thumbnail ?? null,
    variant_id: it.variant_id ?? it?.variant?.id,
    variant_title: it?.variant?.title,
  }));

  return {
    items,
    count: items.reduce((sum, i) => sum + (i.quantity || 0), 0),
    currency:
      (cart?.region?.currency_code ||
        cart?.currency_code ||
        cart?.currency ||
        "INR"
      ).toUpperCase(),
    subtotal: cart?.subtotal ?? 0,
    shipping: cart?.shipping_total ?? cart?.shipping ?? 0,
    tax: cart?.tax_total ?? cart?.tax ?? 0,
    total: cart?.total ?? (cart?.subtotal ?? 0) + (cart?.shipping_total ?? 0) + (cart?.tax_total ?? 0),
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/cart/get", { cache: "no-store" });
      const data = await res.json();
      setCart(normalizeCart(data));
    } catch (e: any) {
      setError(e?.message || "Failed to refresh cart");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      void refresh();
    }
  }, [refresh]);

  const guarded = useCallback(
    async (fn: () => Promise<void>) => {
      if (busy) return; // prevent double clicks
      setBusy(true);
      setError(null);
      try {
        await fn();
      } catch (e: any) {
        setError(e?.message || "Action failed");
      } finally {
        setBusy(false);
        await refresh();
      }
    },
    [busy, refresh]
  );

  const add = useCallback(
    async (variantId: string, quantity = 1) =>
      guarded(async () => {
        await fetch("/api/cart/items", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ variant_id: variantId, quantity }),
        });
      }),
    [guarded]
  );

  const updateQty = useCallback(
    async (lineItemId: string, quantity: number) =>
      guarded(async () => {
        await fetch(`/api/cart/items/${lineItemId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
      }),
    [guarded]
  );

  const remove = useCallback(
    async (lineItemId: string) =>
      guarded(async () => {
        await fetch(`/api/cart/items/${lineItemId}`, { method: "DELETE" });
      }),
    [guarded]
  );

  const applyCoupon = useCallback(
    async (code: string) =>
      guarded(async () => {
        await fetch("/api/cart/discounts", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ code }),
        });
      }),
    [guarded]
  );

  const removeCoupon = useCallback(
    async () =>
      guarded(async () => {
        await fetch("/api/cart/discounts", { method: "DELETE" });
      }),
    [guarded]
  );

  const setContact = useCallback(
    async (email: string, phone?: string) =>
      guarded(async () => {
        await fetch("/api/cart/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, phone }),
        });
      }),
    [guarded]
  );

  const setShippingAddress = useCallback(
    async (addr: Record<string, any>) =>
      guarded(async () => {
        await fetch("/api/cart/shipping-address", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(addr),
        });
      }),
    [guarded]
  );

  const setBillingAddress = useCallback(
    async (addr: Record<string, any>) =>
      guarded(async () => {
        await fetch("/api/cart/billing-address", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(addr),
        });
      }),
    [guarded]
  );

  const value = useMemo<CartContextShape>(
    () => ({
      cart,
      busy,
      error,
      refresh,
      add,
      updateQty,
      remove,
      applyCoupon,
      removeCoupon,
      setContact,
      setShippingAddress,
      setBillingAddress,
    }),
    [
      cart,
      busy,
      error,
      refresh,
      add,
      updateQty,
      remove,
      applyCoupon,
      removeCoupon,
      setContact,
      setShippingAddress,
      setBillingAddress,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
