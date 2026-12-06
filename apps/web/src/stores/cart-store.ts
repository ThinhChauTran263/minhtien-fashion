import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MonogramConfig {
  text: string;
  font: "serif" | "classic" | "mono";
  colorName: string;
  colorHex: string;
  placement: "chest" | "cuff" | "collar";
}

export interface LocalCartItem {
  cartItemId?: string;
  itemKey?: string;
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  thumbnail: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  maxStock: number;
  monogram?: MonogramConfig;
}

export function getCartItemKey(
  item: Pick<LocalCartItem, "variantId" | "monogram" | "itemKey">
): string {
  if (item.itemKey) return item.itemKey;
  const m = item.monogram;
  if (!m || !m.text?.trim()) return item.variantId;
  return `${item.variantId}::${m.text.trim().toUpperCase()}:${m.font}:${m.colorHex}:${m.placement}`;
}

interface CartState {
  items: LocalCartItem[];
  setItems: (items: LocalCartItem[]) => void;
  addItem: (item: LocalCartItem) => void;
  updateQuantity: (variantIdOrKey: string, quantity: number) => void;
  removeItem: (variantIdOrKey: string) => void;
  clear: () => void;
  getTotal: () => number;
  getCount: () => number;
}

export const CART_STORAGE_KEY = "mtf-cart";

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      setItems: (incoming) => {
        const previous = get().items;
        // Preserve local monogram metadata across server cart syncs when variantId matches
        const monogramByVariant = new Map<string, MonogramConfig>();
        for (const prev of previous) {
          if (prev.monogram?.text && !monogramByVariant.has(prev.variantId)) {
            monogramByVariant.set(prev.variantId, prev.monogram);
          }
        }
        const merged = incoming.map((item) => {
          const monogram = item.monogram ?? monogramByVariant.get(item.variantId);
          const nextItem: LocalCartItem = monogram ? { ...item, monogram } : item;
          return { ...nextItem, itemKey: getCartItemKey(nextItem) };
        });
        set({ items: merged });
      },

      addItem: (item) => {
        const items = get().items;
        const key = getCartItemKey(item);
        const normalized: LocalCartItem = { ...item, itemKey: key };
        const existing = items.find((i) => getCartItemKey(i) === key);
        if (existing) {
          const newQty = Math.min(existing.quantity + item.quantity, item.maxStock);
          set({
            items: items.map((i) =>
              getCartItemKey(i) === key ? { ...i, quantity: newQty } : i
            ),
          });
        } else {
          set({ items: [...items, normalized] });
        }
      },

      updateQuantity: (variantIdOrKey, quantity) => {
        const items = get().items;
        const matchByKey = items.some((i) => getCartItemKey(i) === variantIdOrKey);
        const matches = (i: LocalCartItem) =>
          matchByKey ? getCartItemKey(i) === variantIdOrKey : i.variantId === variantIdOrKey;

        if (quantity <= 0) {
          set({ items: items.filter((i) => !matches(i)) });
        } else {
          set({
            items: items.map((i) =>
              matches(i)
                ? { ...i, quantity: Math.min(quantity, i.maxStock) }
                : i
            ),
          });
        }
      },

      removeItem: (variantIdOrKey) => {
        const items = get().items;
        const matchByKey = items.some((i) => getCartItemKey(i) === variantIdOrKey);
        set({
          items: items.filter((i) =>
            matchByKey
              ? getCartItemKey(i) !== variantIdOrKey
              : i.variantId !== variantIdOrKey
          ),
        });
      },

      clear: () => set({ items: [] }),

      getTotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      getCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: CART_STORAGE_KEY }
  )
);

export function clearPersistedCart() {
  useCartStore.getState().clear();
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // localStorage may be unavailable; in-memory cart is already cleared.
  }
}
