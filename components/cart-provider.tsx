"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  brand?: string | null;
  price: number;
  compareAtPrice?: number | null;
  image?: string | null;
  qty: number;
  stock: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "tb-cart-v1";
const EMPTY: CartItem[] = [];

// Module-level external store backed by localStorage
let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage may be unavailable
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) items = parsed;
    }
  } catch {
    items = EMPTY;
  }
  emit();
}

function handleStorage(e: StorageEvent) {
  if (e.key !== STORAGE_KEY) return;
  try {
    const parsed = e.newValue ? JSON.parse(e.newValue) : [];
    items = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    items = EMPTY;
  }
  emit();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  ensureLoaded();
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  return items;
}

function getServerSnapshot() {
  return EMPTY;
}

function getHydratedSnapshot() {
  return true;
}

function getHydratedServerSnapshot() {
  return false;
}

function setItems(next: CartItem[]) {
  items = next;
  persist();
  emit();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const cartItems = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribe,
    getHydratedSnapshot,
    getHydratedServerSnapshot
  );

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    const existing = items.find((i) => i.productId === item.productId);
    if (existing) {
      const newQty = Math.min(existing.qty + qty, item.stock || existing.qty + qty);
      setItems(
        items.map((i) =>
          i.productId === item.productId ? { ...i, qty: newQty, ...item } : i
        )
      );
    } else {
      setItems([...items, { ...item, qty: Math.min(qty, item.stock || qty) }]);
    }
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    setItems(
      qty <= 0
        ? items.filter((i) => i.productId !== productId)
        : items.map((i) =>
            i.productId === productId
              ? { ...i, qty: Math.min(qty, i.stock || qty) }
              : i
          )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(items.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = cartItems.reduce((s, i) => s + i.qty, 0);
    const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    return { items: cartItems, hydrated, itemCount, subtotal, addItem, updateQty, removeItem, clearCart };
  }, [cartItems, hydrated, addItem, updateQty, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
