import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, Minus, Plus, Ruler, X, Camera, Check } from "lucide-react";
import { PRODUCTS, productBySlug, productById, type Product, type Size } from "../data/products";
import { SIZE_CHART, SIZE_FIELDS, SHIPPING, sampleReviewsFor, type Review } from "../data/content";
import { photoUrl } from "../data/images";
import { formatINR } from "../lib/commerce";
import { useShop, useUI } from "../store/shop";
import { Img, Stars, useEscape, useFocusTrap, useScrollLock } from "../components/primitives";
import { ProductCard, WishButton } from "../components/ProductCard";
import NotFound from "./NotFound";

const ease = [0.22, 1, 0.36, 1] as const;

export default function ProductPage() {
  const { slug } = useParams();
  const p = productBySlug(slug);
  const viewed = useShop((s) => s.viewed);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (p) { viewed(p.id); document.title = `${p.name} — NOIR`; }
    return () => { document.title = "NOIR — Elegance, in every detail."; };
  }, [p?.id]); // eslint-disable-line
  if (!p) return <NotFound />;
  return <ProductView key={p.id} p={p} />;
}

function ProductView({ p }: { p: Product }) {
  const nav = useNavigate();
  const add = useShop((s) => s.addToBag);
  const recent = useShop((s) => s.recent);
  const { notify } = useUI();
  const [colour, setColour] = useState(0);
  const [size, setSize] = useState<Size | null>(p.sizes.length === 1 ? p.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [sizeErr, setSizeErr] = useState(false);
  const [guide, setGuide] = useState(false);
  const [added, setAdded] = useState(false);
  const soldOut = p.stock === 0;

  const deptLabel = p.dept === "men" ? "Men" : p.dept === "women" ? "Women" : "Accessories";
  const related = useMemo(() => PRODUCTS.filter((x) => x.id !== p.id && (x.category === p.category || x.dept === p.dept)).sort((a, b) => (b.category === p.category ? 1 : 0) - (a.category === p.category ? 1 : 0) || b.popularity - a.popularity).slice(0, 4), [p]);
  const recentItems = recent.filter((id) => id !== p.id).map(productById).filter(Boolean).slice(0, 4) as Product[];

  const commit = (thenCheckout: boolean) => {
    if (!size) { setSizeErr(true); document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" }); return false; }
    add({ productId: p.id, size, colour: p.colours[colour].name }, qty);
    if (thenCheckout) { nav("/checkout"); return true; }
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
    notify(`${p.name} — size ${size} — added to your bag`, { label: "View bag", bag: true });
    return true;
  };

  return (
    <article>
      <div className="mx-auto max-w-[1600px] px-5 pt-6 md:px-10">
        <nav aria-label="Breadcrumb" className="label-sm flex flex-wrap gap-2 text-ink/50">
          <Link to="/" className="u-link">Home</Link><span>/</span>
          <Link to={`/shop/${p.dept}`} className="u-link">{deptLabel}</Link><span>/</span>
          <Link to={`/shop/${p.dept}/${p.category}`} className="u-link">{p.categoryLabel}</Link><span>/</span>
          <span aria-current="page" className="text-ink">{p.name}</span>
        </nav>
      </div>
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pt-6 pb-20 md:px-10 lg:grid-cols-12 lg:gap-16">
        <Gallery p={p} className="lg:col-span-7" />
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="label text-ink/50">{p.categoryLabel}{p.collections.includes("limited-edition") && <span className="ml-3 text-gold">Limited edition</span>}</p>
                <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="display mt-3 text-5xl md:text-6xl">{p.name}</motion.h1>
              </div>
              <WishButton id={p.id} className="mt-2 shrink-0 border border-ink/15 !h-11 !w-11" />
            </div>
            <div className="mt-4 flex items-center gap-4">
              <p className="text-lg tabular-nums">{formatINR(p.price)}</p>
              <a href="#reviews" className="flex items-center gap-2 text-xs text-ink/60"><RatingSummaryInline productId={p.id} /></a>
            </div>
            <p className="mt-1 text-xs text-ink/50">MRP inclusive of all taxes · SKU {p.sku}</p>

            <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-ink/75">{p.description}</p>

            {/* Colour */}
            <div className="mt-8">
              <p className="label mb-3">Colour <span className="ml-2 text-ink/60 normal-case tracking-normal">{p.colours[colour].name}</span></p>
              <div className="flex gap-3">
                {p.colours.map((c, i) => (
                  <button key={c.name} onClick={() => setColour(i)} aria-label={c.name} aria-pressed={i === colour} className={`h-8 w-8 rounded-full ring-offset-[3px] ring-offset-ivory transition-shadow ${i === colour ? "ring-1 ring-ink" : "ring-1 ring-ink/15 hover:ring-ink/50"}`} style={{ background: c.hex }} />
                ))}
              </div>
            </div>

            {/* Size */}
            {p.sizes.length > 1 && (
              <div className="mt-8" id="size-picker">
                <div className="mb-3 flex items-center justify-between">
                  <p className="label">Size {size && <span className="ml-2 text-ink/60 normal-case tracking-normal">{size}</span>}</p>
                  <button onClick={() => setGuide(true)} className="label-sm u-link flex items-center gap-1.5 text-ink/70"><Ruler size={13} strokeWidth={1.25} /> Size guide</button>
                </div>
                <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="Select size">
                  {p.sizes.map((s) => {
                    const out = p.soldOut.includes(s) || soldOut;
                    return (
                      <button key={s} role="radio" aria-checked={size === s} disabled={out} onClick={() => { setSize(s); setSizeErr(false); }}
                        className={`relative h-12 border text-[13px] transition-colors ${size === s ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink"} ${out ? "cursor-not-allowed text-ink/30" : ""}`}>
                        {s}
                        {out && <span className="absolute inset-0 m-auto h-px w-[70%] -rotate-[20deg] bg-ink/25" aria-hidden="true" />}
                        {out && <span className="sr-only"> — sold out</span>}
                      </button>
                    );
                  })}
                </div>
                {sizeErr && <p className="field-error" role="alert">Select a size to add this piece to your bag.</p>}
                {p.model && <p className="mt-4 text-xs text-ink/60">Model is {p.model.height} and wears size {p.model.wears}. {p.model.fit}.</p>}
              </div>
            )}

            {/* Availability + quantity */}
            <div className="mt-8 flex items-center justify-between">
              <p className="flex items-center gap-2 text-xs">
                <span className={`h-1.5 w-1.5 rounded-full ${soldOut ? "bg-ink/30" : p.stock < 6 ? "bg-gold" : "bg-ink"}`} />
                {soldOut ? "Sold out — check back soon" : p.stock < 6 ? `Only ${p.stock} left` : "In stock, ships in 1–2 days"}
              </p>
              <div className="flex items-center border border-ink/15" aria-label="Quantity">
                <button aria-label="Decrease quantity" className="grid h-10 w-10 place-items-center disabled:opacity-30" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Minus size={13} /></button>
                <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
                <button aria-label="Increase quantity" className="grid h-10 w-10 place-items-center disabled:opacity-30" disabled={qty >= Math.min(10, p.stock)} onClick={() => setQty(qty + 1)}><Plus size={13} /></button>
              </div>
            </div>

            <div className="mt-6 grid gap-2">
              <button className="btn btn-ink relative overflow-hidden" disabled={soldOut} onClick={() => commit(false)}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={String(added)} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} className="flex items-center gap-2">
                    {soldOut ? "Sold out" : added ? <><Check size={14} /> Added to bag</> : "Add to bag"}
                  </motion.span>
                </AnimatePresence>
              </button>
              <button className="btn btn-line" disabled={soldOut} onClick={() => commit(true)}>Buy now</button>
            </div>
            <p className="mt-4 text-xs text-ink/60">Complimentary delivery above {formatINR(SHIPPING.freeAbove)} · 15-day returns</p>

            <div className="mt-10 border-t border-ink/10">
              <Accordion title="Product details" open>
                <p>{p.description}</p>
                <p className="mt-3">{p.fit}</p>
                <p className="mt-3 text-ink/50">SKU {p.sku}</p>
              </Accordion>
              <Accordion title="Fabric and care">
                <p>{p.composition}</p>
                <ul className="mt-3 list-disc pl-5">{p.care.map((c) => <li key={c}>{c}</li>)}</ul>
              </Accordion>
              <Accordion title="Delivery information">
                <p>Standard delivery in 3–5 working days, complimentary above {formatINR(SHIPPING.freeAbove)} (otherwise {formatINR(SHIPPING.standard)}). Express delivery in 1–2 working days to metro cities for {formatINR(SHIPPING.express)}.</p>
              </Accordion>
              <Accordion title="Returns and exchanges">
                <p>Return or exchange unworn pieces within 15 days of delivery. Size exchanges are free. <Link to="/info/returns" className="u-link u-link-on">Read the policy</Link></p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      <Reviews p={p} />

      <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10" aria-labelledby="rel-h">
        <h2 id="rel-h" className="display mb-10 text-4xl md:text-5xl">Complete the look</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {related.map((r) => <li key={r.id}><ProductCard p={r} /></li>)}
        </ul>
      </section>
      {recentItems.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 pb-24 md:px-10" aria-labelledby="rv-h">
          <h2 id="rv-h" className="label mb-8 text-ink/50">Recently viewed</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {recentItems.map((r) => <li key={r.id}><ProductCard p={r} /></li>)}
          </ul>
        </section>
      )}

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-ink/10 bg-ivory/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{p.name}</p><p className="text-xs text-ink/60">{formatINR(p.price)}{size ? ` · ${size}` : ""}</p></div>
        <button className="btn btn-ink !h-11 !px-5" disabled={soldOut} onClick={() => commit(false)}>{soldOut ? "Sold out" : "Add to bag"}</button>
      </div>

      <SizeGuide open={guide} onClose={() => setGuide(false)} dept={p.dept === "women" ? "women" : "men"} onPick={(s) => { setSize(s); setSizeErr(false); setGuide(false); }} available={p.sizes.filter((s) => !p.soldOut.includes(s))} />
    </article>
  );
}

/* ---------------- Gallery: thumbnails, hover zoom, full screen, swipe ---------------- */
function Gallery({ p, className }: { p: Product; className: string }) {
  // Build a richer gallery: product views + a detail crop + lifestyle
  const shots = useMemo(() => [
    { photo: p.photos[0], label: "Front", crop: undefined as string | undefined },
    { photo: p.photos[1] ?? p.photos[0], label: "Alternate view", crop: undefined },
    { photo: p.photos[0], label: "Fabric detail", crop: "detail" },
    ...(p.photos[2] !== undefined ? [{ photo: p.photos[2], label: "Styled", crop: undefined }] : []),
  ], [p]);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [full, setFull] = useState(false);
  const touch = useRef<number | null>(null);
  useScrollLock(full);
  useEscape(full, () => setFull(false));
  const trap = useFocusTrap(full);
  const shot = shots[i];
  const src = (w: number) => photoUrl(shot.photo, w, Math.round(w * 1.33));
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const go = (d: number) => setI((n) => (n + d + shots.length) % shots.length);

  return (
    <div className={`grid gap-3 md:grid-cols-[84px_1fr] ${className}`}>
      <ul className="no-scrollbar order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col" aria-label="Product images">
        {shots.map((s, k) => (
          <li key={k} className="shrink-0">
            <button onClick={() => setI(k)} aria-label={s.label} aria-current={k === i} className={`block w-16 transition-opacity md:w-full ${k === i ? "opacity-100 ring-1 ring-ink ring-offset-2 ring-offset-ivory" : "opacity-50 hover:opacity-100"}`}>
              <Img photo={s.photo} alt="" ratio={1.33} className="aspect-[3/4]" imgClassName={s.crop ? "scale-[2.2]" : ""} sizes="84px" />
            </button>
          </li>
        ))}
      </ul>
      <div
        className="relative order-1 aspect-[3/4] cursor-zoom-in overflow-hidden bg-sand md:order-2"
        onMouseMove={move}
        onMouseLeave={() => setZoom(null)}
        onClick={() => setFull(true)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); touch.current = null; }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={i}
            src={src(1100)}
            srcSet={`${src(700)} 700w, ${src(1100)} 1100w, ${src(1600)} 1600w`}
            sizes="(min-width:1024px) 55vw, 100vw"
            alt={`${p.name} — ${shot.label}`}
            {...({ fetchpriority: i === 0 ? "high" : "auto" } as object)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="h-full w-full object-cover transition-transform duration-300 ease-out"
            style={{
              transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : shot.crop ? "50% 40%" : "center",
              transform: zoom ? "scale(1.9)" : shot.crop ? "scale(2.2)" : "scale(1)",
            }}
          />
        </AnimatePresence>
        <span className="label-sm pointer-events-none absolute bottom-4 left-4 bg-ivory/90 px-2 py-1">{shot.label}</span>
        <span className="pointer-events-none absolute right-4 bottom-4 grid h-9 w-9 place-items-center bg-ivory/90"><Expand size={14} strokeWidth={1.25} /></span>
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-3 md:hidden">
          <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="grid h-9 w-9 place-items-center bg-ivory/80" aria-label="Previous image"><ArrowLeft size={14} /></button>
          <button onClick={(e) => { e.stopPropagation(); go(1); }} className="grid h-9 w-9 place-items-center bg-ivory/80" aria-label="Next image"><ArrowRight size={14} /></button>
        </div>
      </div>

      <AnimatePresence>
        {full && (
          <motion.div ref={trap} role="dialog" aria-modal="true" aria-label={`${p.name} gallery`} className="fixed inset-0 z-[95] flex flex-col bg-ivory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between px-5 py-4 md:px-10">
              <p className="label">{p.name} — {i + 1} / {shots.length}</p>
              <button onClick={() => setFull(false)} className="label flex items-center gap-2 p-2" data-autofocus aria-label="Close gallery">Close <X size={18} strokeWidth={1.25} /></button>
            </div>
            <div className="relative flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img key={i} src={src(1800)} alt={`${p.name} — ${shot.label}`} className="absolute inset-0 m-auto h-full max-w-full object-contain" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}
                  style={shot.crop ? { transform: "scale(2)", transformOrigin: "50% 40%" } : undefined} />
              </AnimatePresence>
              <button onClick={() => go(-1)} className="absolute top-1/2 left-4 grid h-12 w-12 -translate-y-1/2 place-items-center border border-ink/20 bg-ivory" aria-label="Previous image"><ArrowLeft size={16} /></button>
              <button onClick={() => go(1)} className="absolute top-1/2 right-4 grid h-12 w-12 -translate-y-1/2 place-items-center border border-ink/20 bg-ivory" aria-label="Next image"><ArrowRight size={16} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Accordion({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [o, setO] = useState(open);
  return (
    <div className="border-b border-ink/10">
      <button onClick={() => setO(!o)} aria-expanded={o} className="label flex w-full items-center justify-between py-5">
        {title}
        <Plus size={14} strokeWidth={1.25} className={`transition-transform duration-500 ${o ? "rotate-45" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {o && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} className="overflow-hidden">
            <div className="pb-6 text-sm leading-relaxed text-ink/70">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Size guide ---------------- */
export function SizeGuide({ open, onClose, dept, onPick, available }: { open: boolean; onClose: () => void; dept: "men" | "women"; onPick?: (s: Size) => void; available?: Size[] }) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [tab, setTab] = useState(dept);
  useEffect(() => { setTab(dept); }, [dept]);
  useScrollLock(open);
  useEscape(open, onClose);
  const trap = useFocusTrap(open);
  const chart = SIZE_CHART[tab];
  const fmt = (cm: number) => (unit === "cm" ? String(cm) : (cm / 2.54).toFixed(1));
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
          <motion.div ref={trap} role="dialog" aria-modal="true" aria-labelledby="sg-h" className="absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col bg-ivory" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.6, ease }}>
            <div className="flex h-16 items-center justify-between border-b border-ink/10 px-6">
              <h2 id="sg-h" className="label">Size guide</h2>
              <button onClick={onClose} aria-label="Close size guide" className="-mr-2 p-2" data-autofocus><X size={20} strokeWidth={1.25} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-8" data-lenis-prevent>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-6" role="tablist">
                  {(["women", "men"] as const).map((t) => (
                    <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`display u-link text-3xl ${tab === t ? "is-active" : "text-ink/40"}`}>{t === "men" ? "Men" : "Women"}</button>
                  ))}
                </div>
                <div className="flex border border-ink/20 text-xs" role="group" aria-label="Units">
                  {(["cm", "in"] as const).map((u) => (
                    <button key={u} onClick={() => setUnit(u)} aria-pressed={unit === u} className={`px-4 py-2 ${unit === u ? "bg-ink text-ivory" : ""}`}>{u === "cm" ? "Centimetres" : "Inches"}</button>
                  ))}
                </div>
              </div>
              <div className="mt-8 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[13px] tabular-nums">
                  <caption className="sr-only">Body measurements in {unit === "cm" ? "centimetres" : "inches"}</caption>
                  <thead>
                    <tr className="border-b border-ink">
                      <th scope="col" className="label py-3 pr-3">Size</th>
                      {SIZE_FIELDS.map((f) => <th key={f} scope="col" className="label-sm py-3 pr-3 font-medium">{f}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(chart).map(([s, vals]) => {
                      const can = !available || available.includes(s as Size);
                      return (
                        <tr key={s} className="border-b border-ink/10">
                          <th scope="row" className="py-3 pr-3">
                            {onPick && can ? <button onClick={() => onPick(s as Size)} className="u-link font-medium" aria-label={`Select size ${s}`}>{s}</button> : <span className={can ? "font-medium" : "text-ink/30"}>{s}</span>}
                          </th>
                          {(vals as readonly number[]).map((v, k) => <td key={k} className="py-3 pr-3">{fmt(v)}</td>)}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-10 grid gap-6 bg-white p-6 md:grid-cols-[120px_1fr]">
                <svg viewBox="0 0 100 160" className="mx-auto h-36 text-ink/70" aria-hidden="true">
                  <path d="M50 8a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm-22 28h44l10 46-8 2-8-30v104H54V108h-8v50H34V54l-8 30-8-2z" fill="none" stroke="currentColor" strokeWidth="1" />
                  <line x1="28" y1="48" x2="72" y2="48" stroke="#B69A64" strokeDasharray="2 2" />
                  <line x1="32" y1="70" x2="68" y2="70" stroke="#B69A64" strokeDasharray="2 2" />
                  <line x1="30" y1="90" x2="70" y2="90" stroke="#B69A64" strokeDasharray="2 2" />
                </svg>
                <div className="text-sm leading-relaxed text-ink/70">
                  <p className="label mb-3 text-ink">How to measure</p>
                  <p><strong className="font-medium text-ink">Chest</strong> — around the fullest part, tape level under the arms.</p>
                  <p><strong className="font-medium text-ink">Waist</strong> — around the natural waistline, the narrowest point.</p>
                  <p><strong className="font-medium text-ink">Hip</strong> — around the widest part of the hips, feet together.</p>
                  <p><strong className="font-medium text-ink">Shoulder</strong> — across the back from shoulder point to shoulder point.</p>
                  <p><strong className="font-medium text-ink">Sleeve</strong> — from shoulder point to wrist bone, arm slightly bent.</p>
                  <p><strong className="font-medium text-ink">Garment length</strong> — from the highest shoulder point to the hem.</p>
                  <p className="mt-3">Between sizes? Choose the larger size for tailoring and your usual size for knitwear.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Reviews ---------------- */
function useReviews(productId: string) {
  const user = useShop((s) => s.userReviews[productId]);
  return useMemo(() => [...(user ?? []), ...sampleReviewsFor(productId)], [user, productId]);
}

function RatingSummaryInline({ productId }: { productId: string }) {
  const r = useReviews(productId);
  const avg = r.reduce((s, x) => s + x.rating, 0) / r.length;
  return <><Stars value={avg} /> <span className="u-link">{avg.toFixed(1)} ({r.length})</span></>;
}

function Reviews({ p }: { p: Product }) {
  const reviews = useReviews(p.id);
  const addReview = useShop((s) => s.addReview);
  const [sort, setSort] = useState<"recent" | "high" | "low" | "helpful">("recent");
  const [filter, setFilter] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);
  const avg = reviews.reduce((s, x) => s + x.rating, 0) / reviews.length;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  const fitVotes = reviews.filter((r) => r.fit);
  const sorted = [...reviews]
    .filter((r) => filter === null || r.rating === filter)
    .sort((a, b) => sort === "recent" ? b.date.localeCompare(a.date) : sort === "high" ? b.rating - a.rating : sort === "low" ? a.rating - b.rating : b.helpful - a.helpful);

  return (
    <section id="reviews" className="border-t border-ink/10 bg-white" aria-labelledby="rev-h">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 py-20 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="rev-h" className="display text-4xl md:text-5xl">Client reviews</h2>
          <div className="mt-8 flex items-end gap-4">
            <p className="display text-7xl">{avg.toFixed(1)}</p>
            <div className="pb-3"><Stars value={avg} size={14} /><p className="mt-1 text-xs text-ink/60">{reviews.length} reviews</p></div>
          </div>
          <ul className="mt-8 grid gap-2">
            {dist.map(({ n, c }) => (
              <li key={n}>
                <button onClick={() => setFilter(filter === n ? null : n)} aria-pressed={filter === n} className={`flex w-full items-center gap-3 text-xs ${filter !== null && filter !== n ? "opacity-40" : ""}`}>
                  <span className="w-10 text-left">{n} star</span>
                  <span className="relative h-px flex-1 bg-ink/10"><span className="absolute inset-y-0 left-0 h-px bg-gold" style={{ width: `${(c / reviews.length) * 100}%` }} /></span>
                  <span className="w-5 text-right tabular-nums text-ink/60">{c}</span>
                </button>
              </li>
            ))}
          </ul>
          {fitVotes.length > 0 && (
            <div className="mt-8">
              <p className="label mb-3 text-ink/50">Fit</p>
              <div className="relative h-px bg-ink/15">
                {(() => { const score = fitVotes.reduce((s, r) => s + (r.fit === "Runs small" ? 0 : r.fit === "True to size" ? 0.5 : 1), 0) / fitVotes.length; return <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ink" style={{ left: `${score * 100}%` }} />; })()}
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-ink/60"><span>Runs small</span><span>True to size</span><span>Runs large</span></div>
            </div>
          )}
          <button onClick={() => setWriting(true)} className="btn btn-line mt-10 w-full">Write a review</button>
          <p className="mt-4 text-[11px] leading-relaxed text-ink/50">Reviews marked “Sample” are demonstration content, not real customer feedback. Reviews you submit are saved only in this browser until a review service is connected.</p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-xs text-ink/60">{sorted.length} shown{filter ? ` · ${filter} star` : ""}</p>
            <label className="flex items-center gap-3 text-[13px]">
              <span className="label text-ink/50">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="border-b border-ink/20 bg-transparent py-1">
                <option value="recent">Most recent</option><option value="helpful">Most helpful</option><option value="high">Highest rated</option><option value="low">Lowest rated</option>
              </select>
            </label>
          </div>
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {sorted.map((r) => <ReviewItem key={r.id} r={r} />)}
          </ul>
        </div>
      </div>
      <ReviewForm open={writing} onClose={() => setWriting(false)} p={p} onSubmit={(r) => { addReview(p.id, r); setWriting(false); setSort("recent"); setFilter(null); }} />
    </section>
  );
}

function ReviewItem({ r }: { r: Review & { photo?: string } }) {
  const [helpful, setHelpful] = useState(false);
  return (
    <li className="grid gap-4 py-8 md:grid-cols-[160px_1fr]">
      <div className="text-xs text-ink/60">
        <p className="font-medium text-ink">{r.author}</p>
        <p>{r.city}</p>
        {r.size && <p className="mt-2">Size bought: {r.size}</p>}
        {r.fit && <p>Fit: {r.fit}</p>}
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <Stars value={r.rating} />
          {r.demo ? <span className="label-sm border border-ink/20 px-2 py-0.5 text-ink/60">Sample</span> : <span className="label-sm border border-gold px-2 py-0.5 text-gold">Your review</span>}
          {r.verified && <span className="label-sm flex items-center gap-1 text-ink/60"><Check size={11} /> Verified purchase{r.demo ? " (sample)" : ""}</span>}
          <span className="ml-auto text-xs text-ink/50">{new Date(r.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
        </div>
        <p className="mt-3 font-medium">{r.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{r.body}</p>
        {r.photo && <img src={r.photo} alt={`Photo uploaded by ${r.author}`} className="mt-4 h-28 w-24 object-cover" />}
        <button onClick={() => setHelpful(!helpful)} aria-pressed={helpful} className="label-sm mt-4 text-ink/50 hover:text-ink">Helpful ({r.helpful + (helpful ? 1 : 0)})</button>
      </div>
    </li>
  );
}

function ReviewForm({ open, onClose, p, onSubmit }: { open: boolean; onClose: () => void; p: Product; onSubmit: (r: Review & { photo?: string }) => void }) {
  const [f, setF] = useState({ rating: 0, title: "", body: "", author: "", city: "", size: "", fit: "" as Review["fit"] | "" });
  const [photo, setPhoto] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  useScrollLock(open);
  useEscape(open, onClose);
  const trap = useFocusTrap(open);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.rating) er.rating = "Choose a star rating.";
    if (f.title.trim().length < 3) er.title = "Add a short title (at least 3 characters).";
    if (f.body.trim().length < 20) er.body = "Tell us a little more — at least 20 characters.";
    if (!f.author.trim()) er.author = "Enter the name to show with your review.";
    setErrors(er);
    if (Object.keys(er).length) return;
    onSubmit({ id: `u${Date.now()}`, rating: f.rating, title: f.title.trim(), body: f.body.trim(), author: f.author.trim(), city: f.city.trim() || "India", size: f.size || undefined, fit: f.fit || undefined, verified: false, demo: false, helpful: 0, date: new Date().toISOString().slice(0, 10), photo });
    setF({ rating: 0, title: "", body: "", author: "", city: "", size: "", fit: "" });
    setPhoto(undefined);
  };
  const onFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErrors((e) => ({ ...e, photo: "Upload a JPG, PNG or WebP image." }));
    if (file.size > 600 * 1024) return setErrors((e) => ({ ...e, photo: "Choose an image under 600 KB." }));
    const r = new FileReader();
    r.onload = () => { setPhoto(String(r.result)); setErrors((e) => { const { photo: _, ...rest } = e; return rest; }); };
    r.readAsDataURL(file);
  };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/45" onClick={onClose} />
          <motion.form ref={trap as never} onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="rf-h" className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto bg-ivory p-7 md:p-10" data-lenis-prevent initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.5, ease }}>
            <button type="button" onClick={onClose} className="absolute top-3 right-3 p-2" aria-label="Close"><X size={18} strokeWidth={1.25} /></button>
            <p className="label text-ink/50">{p.name}</p>
            <h2 id="rf-h" className="display mt-2 text-4xl">Write a review</h2>
            <fieldset className="mt-8">
              <legend className="label mb-3">Your rating</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setF({ ...f, rating: n })} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={f.rating === n} className="p-1" data-autofocus={n === 1 ? true : undefined}>
                    <svg width="26" height="26" viewBox="0 0 24 24"><path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.5l7.1-.6z" fill={n <= f.rating ? "#B69A64" : "none"} stroke="#B69A64" /></svg>
                  </button>
                ))}
              </div>
              {errors.rating && <p className="field-error">{errors.rating}</p>}
            </fieldset>
            <div className="mt-4 grid gap-5">
              <label><span className="label-sm text-ink/60">Title</span><input className="field" value={f.title} maxLength={80} onChange={(e) => setF({ ...f, title: e.target.value })} aria-invalid={!!errors.title} />{errors.title && <p className="field-error">{errors.title}</p>}</label>
              <label><span className="label-sm text-ink/60">Review</span><textarea className="field min-h-28 resize-y" value={f.body} maxLength={1000} onChange={(e) => setF({ ...f, body: e.target.value })} aria-invalid={!!errors.body} />{errors.body && <p className="field-error">{errors.body}</p>}</label>
              <div className="grid grid-cols-2 gap-5">
                <label><span className="label-sm text-ink/60">Name</span><input className="field" value={f.author} maxLength={40} autoComplete="given-name" onChange={(e) => setF({ ...f, author: e.target.value })} aria-invalid={!!errors.author} />{errors.author && <p className="field-error">{errors.author}</p>}</label>
                <label><span className="label-sm text-ink/60">City (optional)</span><input className="field" value={f.city} maxLength={40} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
              </div>
              {p.sizes.length > 1 && (
                <div className="grid grid-cols-2 gap-5">
                  <label><span className="label-sm text-ink/60">Size bought</span><select className="field" value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })}><option value="">—</option>{p.sizes.map((s) => <option key={s}>{s}</option>)}</select></label>
                  <label><span className="label-sm text-ink/60">Fit</span><select className="field" value={f.fit} onChange={(e) => setF({ ...f, fit: e.target.value as Review["fit"] })}><option value="">—</option><option>Runs small</option><option>True to size</option><option>Runs large</option></select></label>
                </div>
              )}
              <div>
                <label className="label-sm flex cursor-pointer items-center gap-2 text-ink/70"><Camera size={14} /> Add a photo (optional)
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
                </label>
                {photo && <div className="mt-3 flex items-center gap-3"><img src={photo} alt="Your upload preview" className="h-20 w-16 object-cover" /><button type="button" className="label-sm u-link" onClick={() => setPhoto(undefined)}>Remove</button></div>}
                {errors.photo && <p className="field-error">{errors.photo}</p>}
              </div>
            </div>
            <button className="btn btn-ink mt-8 w-full">Submit review</button>
            <p className="mt-3 text-center text-[11px] text-ink/50">Your review will be saved in this browser and shown without a “verified purchase” badge.</p>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

