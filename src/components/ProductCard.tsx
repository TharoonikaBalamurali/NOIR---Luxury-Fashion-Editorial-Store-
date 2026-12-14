import { useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import type { Product } from "../data/products";
import { formatINR } from "../lib/commerce";
import { useShop, useUI } from "../store/shop";
import { Img } from "./primitives";

export function WishButton({ id, className = "" }: { id: string; className?: string }) {
  const on = useShop((s) => s.wishlist.includes(id));
  const toggle = useShop((s) => s.toggleWish);
  const notify = useUI((s) => s.notify);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
        notify(on ? "Removed from your wishlist" : "Saved to your wishlist", on ? undefined : { label: "View wishlist", to: "/wishlist" });
      }}
      aria-pressed={on}
      aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      className={`grid h-9 w-9 place-items-center ${className}`}
    >
      <motion.span key={String(on)} initial={{ scale: on ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
        <Heart size={17} strokeWidth={1.25} className={on ? "fill-gold stroke-gold" : ""} />
      </motion.span>
    </button>
  );
}

export function ProductCard({ p, priority = false, tall = false }: { p: Product; priority?: boolean; tall?: boolean }) {
  const setQuickView = useUI((s) => s.setQuickView);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const onMove = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -4, y: ((e.clientX - r.left) / r.width - 0.5) * 5 });
  };
  const soldOut = p.stock === 0;
  const isNew = p.collections.includes("new-arrivals");
  const lowStock = p.stock > 0 && p.stock < 6;

  return (
    <article className="group relative" style={{ perspective: 900 }}>
      <Link to={`/product/${p.slug}`} className="block" aria-label={`${p.name}, ${formatINR(p.price)}`}>
        <div
          ref={ref}
          onMouseMove={onMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          className="relative transition-transform duration-500 ease-[var(--ease-lux)] will-change-transform"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          <div className={`relative overflow-hidden ${tall ? "aspect-[3/4.4]" : "aspect-[3/4]"}`}>
            <Img photo={p.photos[0]} alt={`${p.name} in ${p.colours[0].name}`} ratio={4 / 3} className="absolute inset-0" priority={priority} sizes="(min-width:1024px) 25vw, 50vw" imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-[1.04]" />
            {p.photos[1] !== undefined && (
              <Img photo={p.photos[1]} alt="" ratio={4 / 3} className="absolute inset-0 !bg-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" sizes="(min-width:1024px) 25vw, 50vw" />
            )}
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {soldOut ? <span className="label-sm bg-ivory px-2.5 py-1">Sold out</span> : isNew ? <span className="label-sm bg-ivory/95 px-2.5 py-1">New</span> : p.collections.includes("signature") ? <span className="label-sm bg-ivory/95 px-2.5 py-1">Signature</span> : null}
              {p.collections.includes("limited-edition") && <span className="label-sm bg-ink px-2.5 py-1 text-champagne">Limited</span>}
            </div>
            <button
              onClick={(e) => { e.preventDefault(); setQuickView(p.id); }}
              className="label absolute inset-x-3 bottom-3 hidden translate-y-2 items-center justify-center gap-2 bg-ivory/95 py-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 md:flex"
            >
              <Plus size={12} /> Quick view
            </button>
          </div>
        </div>
        <div className="mt-4">
          <div className="min-w-0">
            <p className="label-sm text-stone">{p.categoryLabel}</p>
            <h3 className="mt-1.5 line-clamp-2 min-h-[2.3em] font-display text-[1.15rem] leading-[1.15] md:text-[1.35rem]">{p.name}</h3>
            <p className="mt-1 text-[13px] tabular-nums">
              {formatINR(p.price)}
              {lowStock && <span className="ml-2 text-gold">Only {p.stock} left</span>}
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5" aria-label={`Available in ${p.colours.map((c) => c.name).join(", ")}`}>
          {p.colours.map((c) => (
            <span key={c.name} title={c.name} className="h-2.5 w-2.5 rounded-full ring-1 ring-ink/20 ring-offset-1 ring-offset-ivory" style={{ background: c.hex }} />
          ))}
        </div>
      </Link>
      <WishButton id={p.id} className="absolute top-2 right-2 z-[2] rounded-full bg-ivory/85 backdrop-blur-sm" />
    </article>
  );
}
