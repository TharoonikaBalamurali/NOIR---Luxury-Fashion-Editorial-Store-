import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Search, X, ArrowUpRight } from "lucide-react";
import { PRODUCTS, productById, type Product, type Size } from "../data/products";
import { DEPARTMENTS } from "../data/catalog";
import { DISCOUNTS, PROMOS, SHIPPING } from "../data/content";
import { formatINR, POPULAR_SEARCHES, searchProducts, totals } from "../lib/commerce";
import { useShop, useUI } from "../store/shop";
import { Img, Star, useEscape, useFocusTrap, useScrollLock } from "./primitives";
import { WishButton } from "./ProductCard";

const ease = [0.22, 1, 0.36, 1] as const;

/* =================== Shopping bag drawer =================== */
export function BagDrawer() {
  const { bagOpen, setBag } = useUI();
  const { bag, setQty, remove, setSize, discount, setDiscount } = useShop();
  const t = totals(bag, discount);
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState<string | null>(null);
  const nav = useNavigate();
  useScrollLock(bagOpen);
  useEscape(bagOpen, () => setBag(false));
  const trap = useFocusTrap(bagOpen);

  const apply = () => {
    const c = code.trim().toUpperCase();
    const d = DISCOUNTS[c];
    if (!d) return setCodeMsg("That code isn't recognised. Try NOIR10.");
    if (d.minSubtotal && t.subtotal < d.minSubtotal) return setCodeMsg(`${c} applies to orders over ${formatINR(d.minSubtotal)}.`);
    setDiscount(c);
    setCodeMsg(null);
    setCode("");
  };
  const toFree = SHIPPING.freeAbove - (t.subtotal - t.discount);

  return (
    <AnimatePresence>
      {bagOpen && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40" onClick={() => setBag(false)} />
          <motion.aside
            ref={trap}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-ivory"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease }}
          >
            <div className="flex h-16 items-center justify-between border-b border-ink/10 px-6">
              <h2 className="label">Shopping bag ({t.count})</h2>
              <button onClick={() => setBag(false)} aria-label="Close bag" className="-mr-2 p-2" data-autofocus>
                <X size={20} strokeWidth={1.25} />
              </button>
            </div>
            {bag.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
                <Star className="mb-6 h-5 w-5" />
                <p className="display text-4xl">Your bag is empty</p>
                <p className="mt-3 text-sm text-ink/60">Pieces you add will wait here, even if you close this window.</p>
                <button className="btn btn-ink mt-8" onClick={() => { setBag(false); nav("/shop/collections/new-arrivals"); }}>Shop new arrivals</button>
              </div>
            ) : (
              <>
                {toFree > 0 ? (
                  <div className="border-b border-ink/10 px-6 py-3 text-xs text-ink/70">
                    Add {formatINR(toFree)} more for complimentary delivery.
                    <div className="mt-2 h-px bg-ink/10"><div className="h-px bg-gold transition-all duration-700" style={{ width: `${Math.min(100, ((t.subtotal - t.discount) / SHIPPING.freeAbove) * 100)}%` }} /></div>
                  </div>
                ) : (
                  <p className="border-b border-ink/10 px-6 py-3 text-xs text-ink/70">Your order qualifies for complimentary delivery.</p>
                )}
                <ul className="flex-1 overflow-y-auto px-6" data-lenis-prevent>
                  <AnimatePresence initial={false}>
                    {bag.map((l) => {
                      const p = productById(l.productId);
                      if (!p) return null;
                      return (
                        <motion.li key={l.key} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.4, ease }} className="flex gap-4 border-b border-ink/10 py-5">
                          <Link to={`/product/${p.slug}`} onClick={() => setBag(false)} className="w-24 shrink-0">
                            <Img photo={p.photos[0]} alt={p.name} ratio={4 / 3} className="aspect-[3/4]" sizes="96px" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex justify-between gap-3">
                              <Link to={`/product/${p.slug}`} onClick={() => setBag(false)} className="text-[13px] font-medium">{p.name}</Link>
                              <p className="text-[13px] tabular-nums">{formatINR(p.price * l.qty)}</p>
                            </div>
                            <p className="mt-1 text-xs text-ink/60">{l.colour} · {formatINR(p.price)} each</p>
                            <label className="mt-2 flex items-center gap-2 text-xs text-ink/60">
                              Size
                              {p.sizes.length > 1 ? (
                                <select value={l.size} onChange={(e) => setSize(l.key, e.target.value as Size)} className="border-b border-ink/20 bg-transparent py-0.5 text-ink">
                                  {p.sizes.map((s) => <option key={s} disabled={p.soldOut.includes(s)}>{s}</option>)}
                                </select>
                              ) : <span className="text-ink">{l.size}</span>}
                            </label>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <div className="flex items-center border border-ink/15">
                                <button aria-label="Decrease quantity" className="grid h-8 w-8 place-items-center" onClick={() => setQty(l.key, l.qty - 1)}><Minus size={12} /></button>
                                <span className="w-6 text-center text-xs tabular-nums" aria-live="polite">{l.qty}</span>
                                <button aria-label="Increase quantity" className="grid h-8 w-8 place-items-center disabled:opacity-30" disabled={l.qty >= 10} onClick={() => setQty(l.key, l.qty + 1)}><Plus size={12} /></button>
                              </div>
                              <button className="label-sm u-link text-ink/60" onClick={() => remove(l.key)}>Remove</button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-ink/10 bg-white px-6 py-5">
                  {discount ? (
                    <div className="mb-4 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2"><Star className="h-2.5 w-2.5" /> {discount} applied</span>
                      <button className="u-link text-ink/60" onClick={() => setDiscount(null)}>Remove code</button>
                    </div>
                  ) : (
                    <form className="mb-4" onSubmit={(e) => { e.preventDefault(); apply(); }}>
                      <div className="flex items-end gap-4">
                        <input aria-label="Discount code" className="field !py-2 text-sm uppercase placeholder:normal-case" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} />
                        <button className="label u-link u-link-on pb-2" disabled={!code.trim()}>Apply</button>
                      </div>
                      {codeMsg && <p className="field-error" role="alert">{codeMsg}</p>}
                    </form>
                  )}
                  <dl className="grid gap-1.5 text-[13px]">
                    <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd className="tabular-nums">{formatINR(t.subtotal)}</dd></div>
                    {t.discount > 0 && <div className="flex justify-between"><dt className="text-ink/60">{t.discountLabel}</dt><dd className="tabular-nums">−{formatINR(t.discount)}</dd></div>}
                    <div className="flex justify-between"><dt className="text-ink/60">Delivery</dt><dd className="tabular-nums">{t.shipping === 0 ? "Complimentary" : formatINR(t.shipping)}</dd></div>
                    <div className="mt-2 flex justify-between border-t border-ink/10 pt-3 text-[15px] font-medium"><dt>Total</dt><dd className="tabular-nums">{formatINR(t.total)}</dd></div>
                  </dl>
                  <button className="btn btn-ink mt-5 w-full" onClick={() => { setBag(false); nav("/checkout"); }}>Checkout</button>
                  <p className="mt-3 text-center text-[11px] text-ink/50">Taxes included. Demo store — no payment is taken.</p>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* =================== Search overlay =================== */
export function SearchOverlay() {
  const { searchOpen, setSearch } = useUI();
  const recent = useShop((s) => s.recent);
  const recentSearches = useShop((s) => s.recentSearches);
  const searched = useShop((s) => s.searched);
  const clearSearches = useShop((s) => s.clearSearches);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(-1);
  const nav = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  useScrollLock(searchOpen);
  useEscape(searchOpen, () => setSearch(false));
  const trap = useFocusTrap(searchOpen);

  const results = useMemo(() => searchProducts(q), [q]);
  const cats = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [];
    return DEPARTMENTS.flatMap((d) => d.categories.map((c) => ({ d, c }))).filter(({ d, c }) => `${c.label} ${d.label}`.toLowerCase().includes(n) || c.label.toLowerCase().startsWith(n.slice(0, 4))).slice(0, 5);
  }, [q]);
  const trending = useMemo(() => [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 4), []);
  const recentProducts = recent.map(productById).filter(Boolean).slice(0, 4) as Product[];
  const shown = results.slice(0, 6);

  useEffect(() => { if (!searchOpen) { setQ(""); setActive(-1); } }, [searchOpen]);
  useEffect(() => { setActive(-1); }, [q]);

  const go = (path: string, term?: string) => {
    if (term) searched(term);
    setSearch(false);
    nav(path);
  };
  const submit = () => {
    if (active >= 0 && shown[active]) return go(`/product/${shown[active].slug}`, q.trim());
    if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`, q.trim());
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          ref={trap}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          className="fixed inset-0 z-[80] overflow-y-auto bg-ivory"
          data-lenis-prevent
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.5, ease }}
        >
          <div className="mx-auto max-w-[1400px] px-5 pt-6 pb-20 md:px-10">
            <div className="flex justify-end">
              <button onClick={() => setSearch(false)} className="label flex items-center gap-2 p-2" aria-label="Close search">
                Close <X size={18} strokeWidth={1.25} />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-8 md:mt-14" role="search">
              <div className="flex items-center gap-4 border-b border-ink pb-4">
                <Search size={24} strokeWidth={1} className="shrink-0" />
                <input
                  ref={inputRef}
                  data-autofocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(shown.length - 1, a + 1)); }
                    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
                  }}
                  placeholder="Search coats, cashmere, NR-MOU…"
                  className="display w-full bg-transparent text-4xl placeholder:text-ink/25 focus:outline-none md:text-7xl"
                  role="combobox"
                  aria-expanded={shown.length > 0}
                  aria-controls="search-results"
                  aria-activedescendant={active >= 0 ? `sr-${active}` : undefined}
                  aria-label="Search products"
                />
                {q && (
                  <button type="button" onClick={() => { setQ(""); inputRef.current?.focus(); }} className="label u-link shrink-0">Clear</button>
                )}
              </div>
            </form>

            {!q.trim() ? (
              <div className="mt-14 grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  {recentSearches.length > 0 && (
                    <div className="mb-10">
                      <div className="mb-4 flex items-center justify-between">
                        <p className="label text-ink/50">Recent searches</p>
                        <button className="label-sm u-link text-ink/50" onClick={clearSearches}>Clear</button>
                      </div>
                      <ul className="grid gap-2">{recentSearches.map((s) => <li key={s}><button className="display u-link text-2xl" onClick={() => setQ(s)}>{s}</button></li>)}</ul>
                    </div>
                  )}
                  <p className="label mb-4 text-ink/50">Popular searches</p>
                  <ul className="grid gap-2">{POPULAR_SEARCHES.map((s) => <li key={s}><button className="display u-link text-2xl" onClick={() => setQ(s)}>{s}</button></li>)}</ul>
                </div>
                <div className="lg:col-span-9">
                  <p className="label mb-6 text-ink/50">{recentProducts.length ? "Recently viewed" : "Trending now"}</p>
                  <MiniGrid items={recentProducts.length ? recentProducts : trending} onPick={(p) => go(`/product/${p.slug}`)} />
                  {recentProducts.length > 0 && (
                    <>
                      <p className="label mt-12 mb-6 text-ink/50">Trending now</p>
                      <MiniGrid items={trending} onPick={(p) => go(`/product/${p.slug}`)} />
                    </>
                  )}
                </div>
              </div>
            ) : shown.length === 0 && cats.length === 0 ? (
              <div className="mt-16 max-w-xl">
                <p className="display text-4xl">Nothing matches “{q}”.</p>
                <p className="mt-4 text-sm text-ink/60">Check the spelling, or search by garment, fabric or colour. These are popular right now:</p>
                <div className="mt-6 flex flex-wrap gap-2">{POPULAR_SEARCHES.map((s) => <button key={s} onClick={() => setQ(s)} className="border border-ink/20 px-4 py-2 text-xs hover:border-ink">{s}</button>)}</div>
              </div>
            ) : (
              <div className="mt-12 grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  {cats.length > 0 && (
                    <>
                      <p className="label mb-4 text-ink/50">Categories</p>
                      <ul className="grid gap-2">
                        {cats.map(({ d, c }) => (
                          <li key={d.id + c.id}><button className="display u-link text-2xl" onClick={() => go(`/shop/${d.id}/${c.id}`, q.trim())}>{c.label} <span className="text-base text-ink/50">— {d.label}</span></button></li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
                <div className="lg:col-span-9">
                  <div className="mb-6 flex items-baseline justify-between">
                    <p className="label text-ink/50" aria-live="polite">{results.length} {results.length === 1 ? "product" : "products"}</p>
                    {results.length > 0 && <button onClick={submit} className="label u-link u-link-on">See all results</button>}
                  </div>
                  <ul id="search-results" role="listbox" className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3">
                    {shown.map((p, i) => (
                      <li key={p.id} id={`sr-${i}`} role="option" aria-selected={active === i}>
                        <button onClick={() => go(`/product/${p.slug}`, q.trim())} onMouseEnter={() => setActive(i)} className={`group block w-full text-left transition-opacity ${active >= 0 && active !== i ? "opacity-60" : ""}`}>
                          <Img photo={p.photos[0]} alt={p.name} ratio={4 / 3} className={`aspect-[3/4] ring-offset-4 ring-offset-ivory ${active === i ? "ring-1 ring-gold" : ""}`} sizes="25vw" />
                          <p className="mt-3 text-[13px] font-medium"><Highlight text={p.name} q={q} /></p>
                          <p className="text-xs text-ink/60">{p.categoryLabel} · {formatINR(p.price)}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  const terms = q.trim().toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return <>{text}</>;
  const src = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const re = new RegExp(`(${src})`, "ig");
  const hit = new RegExp(`^(${src})$`, "i");
  return <>{text.split(re).map((part, i) => (hit.test(part) ? <mark key={i} className="bg-transparent text-ink underline decoration-gold underline-offset-4">{part}</mark> : <span key={i}>{part}</span>))}</>;
}

function MiniGrid({ items, onPick }: { items: Product[]; onPick: (p: Product) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
      {items.map((p) => (
        <li key={p.id}>
          <button onClick={() => onPick(p)} className="group block w-full text-left">
            <Img photo={p.photos[0]} alt={p.name} ratio={4 / 3} className="aspect-[3/4]" imgClassName="transition-transform duration-1000 group-hover:scale-105" sizes="20vw" />
            <p className="mt-3 text-[13px] font-medium">{p.name}</p>
            <p className="text-xs text-ink/60">{formatINR(p.price)}</p>
          </button>
        </li>
      ))}
    </ul>
  );
}

/* =================== Quick view =================== */
export function QuickView() {
  const { quickView, setQuickView, notify } = useUI();
  const add = useShop((s) => s.addToBag);
  const p = quickView ? productById(quickView) : undefined;
  const [size, setSize] = useState<Size | null>(null);
  const [colour, setColour] = useState(0);
  const [err, setErr] = useState(false);
  const [img, setImg] = useState(0);
  useScrollLock(!!p);
  useEscape(!!p, () => setQuickView(null));
  const trap = useFocusTrap(!!p);
  useEffect(() => { setSize(p && p.sizes.length === 1 ? p.sizes[0] : null); setColour(0); setErr(false); setImg(0); }, [quickView]); // eslint-disable-line

  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-[75] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/50" onClick={() => setQuickView(null)} />
          <motion.div
            ref={trap}
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${p.name}`}
            className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-ivory md:grid-cols-2"
            data-lenis-prevent
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.55, ease }}
          >
            <button onClick={() => setQuickView(null)} className="absolute top-3 right-3 z-10 grid h-10 w-10 place-items-center bg-ivory/80" aria-label="Close quick view" data-autofocus>
              <X size={18} strokeWidth={1.25} />
            </button>
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div key={img} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <Img photo={p.photos[img]} alt={`${p.name}, view ${img + 1}`} ratio={4 / 3} className="aspect-[3/4]" sizes="50vw" priority />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
                {p.photos.map((_, i) => (
                  <button key={i} onClick={() => setImg(i)} aria-label={`Show image ${i + 1}`} className={`h-px w-8 ${i === img ? "bg-ink" : "bg-ink/25"}`} />
                ))}
              </div>
            </div>
            <div className="flex flex-col p-7 md:p-10">
              <p className="label text-ink/50">{p.categoryLabel}</p>
              <h2 className="display mt-3 text-4xl">{p.name}</h2>
              <p className="mt-2 tabular-nums">{formatINR(p.price)}</p>
              <p className="mt-5 text-sm leading-relaxed text-ink/70">{p.description}</p>
              <p className="label mt-7 mb-3">Colour — <span className="text-ink/60 normal-case tracking-normal">{p.colours[colour].name}</span></p>
              <div className="flex gap-2">
                {p.colours.map((c, i) => (
                  <button key={c.name} onClick={() => setColour(i)} aria-label={c.name} aria-pressed={i === colour} className={`h-6 w-6 rounded-full ring-offset-2 ring-offset-ivory ${i === colour ? "ring-1 ring-ink" : "ring-1 ring-ink/15"}`} style={{ background: c.hex }} />
                ))}
              </div>
              {p.sizes.length > 1 && (
                <>
                  <p className="label mt-6 mb-3">Size</p>
                  <div className="grid grid-cols-6 gap-1.5">
                    {p.sizes.map((s) => {
                      const out = p.soldOut.includes(s) || p.stock === 0;
                      return (
                        <button key={s} disabled={out} onClick={() => { setSize(s); setErr(false); }} aria-pressed={size === s} className={`h-10 border text-xs transition-colors ${size === s ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink"} ${out ? "text-ink/30 line-through" : ""}`}>{s}</button>
                      );
                    })}
                  </div>
                  {err && <p className="field-error" role="alert">Select a size to continue.</p>}
                </>
              )}
              <div className="mt-8 flex gap-2">
                <button
                  className="btn btn-ink flex-1"
                  disabled={p.stock === 0}
                  onClick={() => {
                    if (!size) return setErr(true);
                    add({ productId: p.id, size, colour: p.colours[colour].name });
                    setQuickView(null);
                    notify(`${p.name} added to your bag`, { label: "View bag", bag: true });
                  }}
                >
                  {p.stock === 0 ? "Sold out" : "Add to bag"}
                </button>
                <WishButton id={p.id} className="!h-[3.25rem] !w-[3.25rem] border border-ink/15" />
              </div>
              <Link to={`/product/${p.slug}`} onClick={() => setQuickView(null)} className="label u-link u-link-on mt-6 self-start">View full details</Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* =================== Toast =================== */
export function Toast() {
  const { toast, clearToast, setBag } = useUI();
  const nav = useNavigate();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 4200);
    return () => clearTimeout(t);
  }, [toast, clearToast]);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.45, ease }} className="pointer-events-auto flex items-center gap-5 bg-ink px-5 py-4 text-sm text-ivory shadow-2xl">
            <Star className="h-3 w-3 shrink-0" />
            <span>{toast.text}</span>
            {toast.action && (
              <button className="label u-link u-link-on shrink-0 text-gold" onClick={() => { clearToast(); if (toast.action!.bag) setBag(true); else if (toast.action!.to) nav(toast.action!.to); }}>
                {toast.action.label}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* =================== Promotional campaign manager =================== */
export function PromoManager() {
  const { pathname } = useLocation();
  const dismissed = useShop((s) => s.dismissedPromos);
  const dismiss = useShop((s) => s.dismissPromo);
  const anyOverlay = useUI((s) => s.bagOpen || s.searchOpen || s.menuOpen || !!s.quickView);
  const [open, setOpen] = useState<string | null>(null);
  const nav = useNavigate();

  const candidate = useMemo(() => {
    const now = Date.now();
    return PROMOS.find((p) => {
      if (!p.enabled) return false;
      if (p.startsAt && now < Date.parse(p.startsAt)) return false;
      if (p.endsAt && now > Date.parse(p.endsAt)) return false;
      const matches = p.routes.some((r) => (r === "/" ? pathname === "/" : pathname.startsWith(r)));
      if (!matches) return false;
      const at = dismissed[p.id];
      if (at && (p.snoozeDays === Infinity || now - at < p.snoozeDays * 86400000)) return false;
      return true;
    });
  }, [pathname, dismissed]);

  useEffect(() => {
    setOpen(null);
    if (!candidate || sessionStorage.getItem(`promo-seen-${candidate.id}`)) return;
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      sessionStorage.setItem(`promo-seen-${candidate.id}`, "1");
      setOpen(candidate.id);
    };
    const t = setTimeout(fire, candidate.delayMs);
    const onScroll = () => {
      const depth = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight;
      if (depth >= candidate.scrollDepth) fire();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", onScroll); };
  }, [candidate]);

  const promo = PROMOS.find((p) => p.id === open);
  const visible = !!promo && !anyOverlay;
  const close = () => { if (promo) dismiss(promo.id); setOpen(null); };
  useEscape(visible, close);
  const trap = useFocusTrap(visible);

  return (
    <AnimatePresence>
      {visible && promo && (
        <motion.div className="fixed inset-0 z-[85] grid place-items-end p-0 sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/45" onClick={close} />
          <motion.div
            ref={trap}
            role="dialog"
            aria-modal="true"
            aria-labelledby="promo-title"
            className="relative grid w-full max-w-3xl overflow-hidden bg-ivory sm:grid-cols-2"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            <Img photo={promo.photo} alt="" ratio={1.25} className="hidden aspect-[4/5] sm:block" editorial sizes="400px" />
            <div className="relative flex flex-col justify-center p-8 sm:p-10">
              <button onClick={close} className="absolute top-3 right-3 grid h-10 w-10 place-items-center" aria-label="Close" data-autofocus>
                <X size={18} strokeWidth={1.25} />
              </button>
              <Star className="mb-6 h-4 w-4" />
              <p className="label text-gold">{promo.eyebrow}</p>
              <h2 id="promo-title" className="display mt-4 text-4xl leading-[1.02] sm:text-5xl">{promo.title}</h2>
              <p className="mt-5 text-sm leading-relaxed text-ink/70">{promo.body}</p>
              <button className="btn btn-ink mt-8 self-start" onClick={() => { close(); nav(promo.cta.to); }}>
                {promo.cta.label} <ArrowUpRight size={14} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
