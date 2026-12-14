import { PRODUCTS, productById, type Product } from "../data/products";
import { DISCOUNTS, SHIPPING } from "../data/content";
import type { BagLine } from "../store/shop";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatINR = (n: number) => inr.format(n);

export function totals(bag: BagLine[], discountCode: string | null, method: "standard" | "express" = "standard") {
  const subtotal = bag.reduce((s, l) => s + (productById(l.productId)?.price ?? 0) * l.qty, 0);
  const d = discountCode ? DISCOUNTS[discountCode] : undefined;
  const discountValid = !!d && (!d.minSubtotal || subtotal >= d.minSubtotal);
  const discount = discountValid ? Math.round((subtotal * d!.pct) / 100) : 0;
  const shipping = subtotal === 0 ? 0 : method === "express" ? SHIPPING.express : subtotal - discount >= SHIPPING.freeAbove ? 0 : SHIPPING.standard;
  const count = bag.reduce((s, l) => s + l.qty, 0);
  return { subtotal, discount, discountLabel: discountValid ? d!.label : null, shipping, total: subtotal - discount + shipping, count };
}

/* ---------- Search ---------- */
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const COLLECTION_NAMES: Record<string, string> = {
  "new-arrivals": "new arrivals new in",
  "best-sellers": "best sellers bestseller popular",
  essentials: "essentials basics",
  signature: "signature collection",
  seasonal: "seasonal autumn winter 2027 aw27",
  "limited-edition": "limited edition",
};

function haystack(p: Product) {
  return norm(
    [p.name, p.categoryLabel, p.dept, p.dept === "men" ? "mens man" : p.dept === "women" ? "womens woman" : "accessory", p.description, p.composition, p.sku, p.colours.map((c) => c.name).join(" "), p.collections.map((c) => COLLECTION_NAMES[c]).join(" ")].join(" "),
  );
}
const INDEX = PRODUCTS.map((p) => ({ p, h: haystack(p), n: norm(p.name) }));

export function searchProducts(q: string): Product[] {
  const terms = norm(q).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return INDEX.map(({ p, h, n }) => {
    let score = 0;
    for (const t of terms) {
      const stem = t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t;
      if (!h.includes(stem)) return null;
      score += n.includes(stem) ? 3 : 1;
      if (norm(p.sku) === t) score += 10;
    }
    return { p, score: score + p.popularity / 2000 };
  })
    .filter((x): x is { p: Product; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

export const POPULAR_SEARCHES = ["Trench coat", "Cashmere", "Linen shirt", "Silk", "Leather bag", "Wool coat"];
