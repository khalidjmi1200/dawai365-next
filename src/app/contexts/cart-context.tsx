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

type CartItem = {
  id: string;                 // line item id
  title: string;
  quantity: number;
  unit_price: number;         // minor units
  thumbnail?: string | null;
  variant_id?: string;
};

type CartSnapshot = {
  id: string;
  items: CartItem[];
  region?: { currency_code: string };
  subtotal?: number;          // minor units
  shipping_total?: number;    // minor units
  total?: number;             // minor units
};

type CartCtx = {
  cart: CartSnapshot | null;
  items: CartItem[];
  count: number;
  currency: string;
  subtotal: number;
  shipping: number;
  total: number;
  open: boolean;
  setOpen: (b: boolean) => void;
  busy: boolean;
  refresh: () => Promise<void>;
  add: (variant_id: string, quantity?: number) => Promise<void>;
  updateQty: (lineItemId: string, quantity: number) => Promise<void>;
  remove: (lineItemId: string) => Promise<void>;
  format: (minor: number) => string;
};

const Ctx = createContext<CartCtx | null>(null);

export const useCart = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const currency = cart?.region?.currency_code?.toUpperCase() || "INR";

  const format = useCallback(
    (minor: number) => {
      const major = (minor ?? 0) / 100;
      try {
        return major.toLocaleString("en-IN", { style: "currency", currency });
      } catch {
        return `${major} ${currency}`;
      }
    },
    [currency]
  );

  const refresh = useCallback(async () => {
    const r = await fetch("/api/cart/get", { cache: "no-store" });
    if (r.ok) {
      const { cart } = await r.json();
      setCart(cart ?? null);
    }
  }, []);

  // init cart & hydrate globally
  useEffect(() => {
    (async () => {
      await fetch("/api/cart/init", { method: "POST" });
      await refresh();
    })();
  }, [refresh]);

  const add = useCallback(async (variant_id: string, quantity = 1) => {
    setBusy(true);
    const r = await fetch("/api/cart/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ variant_id, quantity }),
    });
    const data = await r.json();
    setCart(data.cart ?? null);
    setBusy(false);
    setOpen(true);
    window.dispatchEvent(new CustomEvent("cart:open"));
  }, []);

  const updateQty = useCallback(async (lineItemId: string, quantity: number) => {
    setBusy(true);
    const r = await fetch(`/api/cart/items/${lineItemId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const data = await r.json();
    setCart(data.cart ?? null);
    setBusy(false);
  }, []);

  const remove = useCallback(async (lineItemId: string) => {
    setBusy(true);
    const r = await fetch(`/api/cart/items/${lineItemId}`, { method: "DELETE" });
    const data = await r.json();
    setCart(data.cart ?? null);
    setBusy(false);
  }, []);

  const items = (cart?.items ?? []) as CartItem[];
  const count = useMemo(() => items.reduce((n, it) => n + (it.quantity ?? 0), 0), [items]);
  const subtotal = cart?.subtotal ?? items.reduce((s, it) => s + it.unit_price * it.quantity, 0);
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
    setOpen,
    busy,
    refresh,
    add,
    updateQty,
    remove,
    format,
  };

  // allow global "cart:open" events to open the drawer
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("cart:open", onOpen);
    return () => window.removeEventListener("cart:open", onOpen);
  }, []);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
