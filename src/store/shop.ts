import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Size } from "../data/products";
import type { Review } from "../data/content";

export interface BagLine {
  key: string;
  productId: string;
  size: Size;
  colour: string;
  qty: number;
}

export interface Order {
  id: string;
  createdAt: string;
  lines: BagLine[];
  total: number;
  email: string;
  name: string;
  city: string;
  shipping: string;
  payment: string;
}

interface ShopState {
  bag: BagLine[];
  wishlist: string[];
  recent: string[];
  recentSearches: string[];
  discount: string | null;
  dismissedPromos: Record<string, number>;
  subscribed: string | null;
  userReviews: Record<string, Review[]>;
  orders: Order[];
  addToBag: (l: Omit<BagLine, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  setSize: (key: string, size: Size) => void;
  remove: (key: string) => void;
  clearBag: () => void;
  toggleWish: (id: string) => void;
  viewed: (id: string) => void;
  searched: (q: string) => void;
  clearSearches: () => void;
  setDiscount: (c: string | null) => void;
  dismissPromo: (id: string) => void;
  subscribe: (email: string) => void;
  addReview: (productId: string, r: Review) => void;
  placeOrder: (o: Order) => void;
}

const keyOf = (l: { productId: string; size: string; colour: string }) => `${l.productId}|${l.size}|${l.colour}`;

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      bag: [],
      wishlist: [],
      recent: [],
      recentSearches: [],
      discount: null,
      dismissedPromos: {},
      subscribed: null,
      userReviews: {},
      orders: [],
      addToBag: (l, qty = 1) =>
        set((s) => {
          const key = keyOf(l);
          const existing = s.bag.find((b) => b.key === key);
          if (existing) return { bag: s.bag.map((b) => (b.key === key ? { ...b, qty: Math.min(10, b.qty + qty) } : b)) };
          return { bag: [...s.bag, { ...l, key, qty }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({ bag: qty <= 0 ? s.bag.filter((b) => b.key !== key) : s.bag.map((b) => (b.key === key ? { ...b, qty: Math.min(10, qty) } : b)) })),
      setSize: (key, size) =>
        set((s) => {
          const line = s.bag.find((b) => b.key === key);
          if (!line) return s;
          const nk = keyOf({ ...line, size });
          const merged = s.bag.find((b) => b.key === nk);
          if (merged && nk !== key)
            return { bag: s.bag.filter((b) => b.key !== key).map((b) => (b.key === nk ? { ...b, qty: Math.min(10, b.qty + line.qty) } : b)) };
          return { bag: s.bag.map((b) => (b.key === key ? { ...b, size, key: nk } : b)) };
        }),
      remove: (key) => set((s) => ({ bag: s.bag.filter((b) => b.key !== key) })),
      clearBag: () => set({ bag: [], discount: null }),
      toggleWish: (id) => set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [id, ...s.wishlist] })),
      viewed: (id) => set((s) => ({ recent: [id, ...s.recent.filter((r) => r !== id)].slice(0, 8) })),
      searched: (q) => set((s) => ({ recentSearches: [q, ...s.recentSearches.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 5) })),
      clearSearches: () => set({ recentSearches: [] }),
      setDiscount: (c) => set({ discount: c }),
      dismissPromo: (id) => set((s) => ({ dismissedPromos: { ...s.dismissedPromos, [id]: Date.now() } })),
      subscribe: (email) => set({ subscribed: email }),
      addReview: (pid, r) => set((s) => ({ userReviews: { ...s.userReviews, [pid]: [r, ...(s.userReviews[pid] ?? [])] } })),
      placeOrder: (o) => set((s) => ({ orders: [o, ...s.orders], bag: [], discount: null })),
    }),
    { name: "noir-shop-v1" },
  ),
);

/* Transient UI state (not persisted) */
export interface ToastAction { label: string; to?: string; bag?: boolean }
interface UIState {
  bagOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  quickView: string | null;
  film: boolean;
  setFilm: (v: boolean) => void;
  toast: { id: number; text: string; action?: ToastAction } | null;
  setBag: (v: boolean) => void;
  setSearch: (v: boolean) => void;
  setMenu: (v: boolean) => void;
  setQuickView: (id: string | null) => void;
  notify: (text: string, action?: ToastAction) => void;
  clearToast: () => void;
}

export const useUI = create<UIState>()((set) => ({
  bagOpen: false,
  searchOpen: false,
  menuOpen: false,
  quickView: null,
  film: false,
  setFilm: (v) => set({ film: v, bagOpen: false, searchOpen: false, menuOpen: false }),
  toast: null,
  setBag: (v) => set({ bagOpen: v, searchOpen: false, menuOpen: false }),
  setSearch: (v) => set({ searchOpen: v, bagOpen: false, menuOpen: false }),
  setMenu: (v) => set({ menuOpen: v }),
  setQuickView: (id) => set({ quickView: id }),
  notify: (text, action) => set({ toast: { id: Date.now(), text, action } }),
  clearToast: () => set({ toast: null }),
}));
