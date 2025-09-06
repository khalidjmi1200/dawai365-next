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
  thumbnail?: string | null;
  variant_id?: string | null;
  quantity: number;
  unit_price: number; // minor units
};

export type CartSnapshot = {
  id: string;
  items: CartItem[];
  subtotal: number;   // minor
  shipping: number;   // minor
  tax: number;        // minor
  discount?: number;  // minor
  total: number;      // minor
  currency: string;   // e.g. "INR"
};

type Ctx = {
  cart: CartSnapshot | null;
  busy: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  add: (variantId: string, quantity?: number) => Promise<void>;
  updateQty: (lineItemId: string, quantity: number) => Promise<void>;
  remove: (lineItemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  setContact: (email: string, phone?: string) => Promise<void>;
  setShippingAddress: (addr: Record<string, any>) => Promise<void>;
  setBillingAddress: (addr: Record<string, any> | { use_shipping: true }) => Promise<void>;
};

const CartContext = createContext<Ctx | null>(null);

// ---------- Helpers ----------
function normalizeCart(data: any): CartSnapshot | null {
  const cart = data?.cart ?? data;
  if (!cart?.id) return null;
  return {
    id: cart.id,
    items: cart.items ?? [],
    subtotal: cart.subtotal ?? 0,
    shipping: cart.shipping_total ?? 0,
    tax: cart.tax_total ?? 0,
    discount: cart.discount_total ?? 0,
    total: cart.total ?? 0,
    currency: (cart.currency_code || cart.region?.currency_code || "INR").toUpperCase(),
  };
}

// quick subtotal & total recompute for optimistic UI
function recomputeTotals(prev: CartSnapshot): CartSnapshot {
  const subtotal = (prev.items ?? []).reduce(
    (s, it) => s + (Number(it.unit_price) || 0) * (Number(it.quantity) || 0),
    0
  );
  const shipping = Number(prev.shipping) || 0;
  const tax = Number(prev.tax) || 0;
  const discount = Number(prev.discount) || 0;
  const total = subtotal + shipping + tax - discount;
  return { ...prev, subtotal, total };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);

  // ensure we have a cart & cookie; also updates state
  const ensureCart = useCallback(async () => {
    const res = await fetch("/api/cart", { method: "POST" });
    const data = await res.json();
    setCart(normalizeCart(data));
    return data;
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/cart/get", { cache: "no-store" });
      if (res.status === 404) {
        await ensureCart();
        return;
      }
      const data = await res.json();
      setCart(normalizeCart(data));
    } catch (e: any) {
      setError(e?.message || "Failed to refresh cart");
    }
  }, [ensureCart]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      void refresh();
    }
  }, [refresh]);

  // ---------- Actions ----------
  const guarded = useCallback(
    async (fn: () => Promise<void>) => {
      if (busy) return;
      setBusy(true);
      setError(null);
      try {
        await fn();
      } catch (e: any) {
        setError(e?.message || "Action failed");
      } finally {
        setBusy(false);
        // reconcile from server
        await refresh();
      }
    },
    [busy, refresh]
  );

  const add = useCallback(
    async (variantId: string, quantity = 1) =>
      guarded(async () => {
        await ensureCart();
        await fetch("/api/cart/items", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ variant_id: variantId, quantity }),
        });
      }),
    [guarded, ensureCart]
  );

  // ✅ Optimistic quantity update
  const updateQty = useCallback(
    async (lineItemId: string, quantity: number) =>
      guarded(async () => {
        // optimistic local change
        setCart((prev) => {
          if (!prev) return prev;
          const items = prev.items
            .map((it) => (it.id === lineItemId ? { ...it, quantity } : it))
            .filter((it) => (it.id === lineItemId ? quantity > 0 : true));
          return recomputeTotals({ ...prev, items });
        });

        // server commit
        await fetch(`/api/cart/items/${lineItemId}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
      }),
    [guarded]
  );

  // ✅ Optimistic remove
  const remove = useCallback(
    async (lineItemId: string) =>
      guarded(async () => {
        setCart((prev) => {
          if (!prev) return prev;
          const items = prev.items.filter((it) => it.id !== lineItemId);
          return recomputeTotals({ ...prev, items });
        });

        await fetch(`/api/cart/items/${lineItemId}`, { method: "DELETE" });
      }),
    [guarded]
  );

  const applyCoupon = useCallback(
    async (code: string) =>
      guarded(async () => {
        await fetch(`/api/cart/discounts`, {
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
        await fetch(`/api/cart/discounts`, { method: "DELETE" });
      }),
    [guarded]
  );

  const setContact = useCallback(
    async (email: string, phone?: string) =>
      guarded(async () => {
        await fetch(`/api/cart/contact`, {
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
        await fetch(`/api/cart/address/shipping`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(addr),
        });
      }),
    [guarded]
  );

  const setBillingAddress = useCallback(
    async (addr: Record<string, any> | { use_shipping: true }) =>
      guarded(async () => {
        await fetch(`/api/cart/address/billing`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(addr),
        });
      }),
    [guarded]
  );

  const value = useMemo<Ctx>(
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
