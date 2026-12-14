import { useEffect, useMemo, useState } from "react";
import type { Photo } from "../data/images";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { DEPARTMENTS, deptById } from "../data/catalog";
import { PRODUCTS, type Product, type Size } from "../data/products";
import { searchProducts } from "../lib/commerce";
import { ProductCard } from "../components/ProductCard";
import { Img, useEscape, useScrollLock } from "../components/primitives";
import NotFound from "./NotFound";

const SORTS = {
  newest: { label: "Newest", fn: (a: Product, b: Product) => b.added.localeCompare(a.added) },
  "price-asc": { label: "Price: low to high", fn: (a: Product, b: Product) => a.price - b.price },
  "price-desc": { label: "Price: high to low", fn: (a: Product, b: Product) => b.price - a.price },
  popular: { label: "Popularity", fn: (a: Product, b: Product) => b.popularity - a.popularity },
  bestselling: { label: "Best selling", fn: (a: Product, b: Product) => b.sold - a.sold },
} as const;
type SortKey = keyof typeof SORTS;

const PRICE_BANDS = [
  { id: "u5", label: "Under ₹5,000", test: (n: number) => n < 5000 },
  { id: "5-10", label: "₹5,000 – ₹10,000", test: (n: number) => n >= 5000 && n < 10000 },
  { id: "10-25", label: "₹10,000 – ₹25,000", test: (n: number) => n >= 10000 && n < 25000 },
  { id: "25p", label: "₹25,000 and above", test: (n: number) => n >= 25000 },
];
const ALL_SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL", "One size"];

/** Shared listing: catalogue page and search results both use it */
export function Listing({ base, title, intro, cover, crumbs, catLinks }: {
  base: Product[];
  title: string;
  intro?: string;
  cover?: Photo;
  crumbs: { label: string; to?: string }[];
  catLinks?: { label: string; to: string; active: boolean }[];
}) {
  const [params, setParams] = useSearchParams();
  const [panel, setPanel] = useState(false);
  useScrollLock(panel);
  useEscape(panel, () => setPanel(false));

  const list = (k: string) => params.get(k)?.split(",").filter(Boolean) ?? [];
  const sel = { cat: list("cat"), price: list("price"), size: list("size"), colour: list("colour"), avail: params.get("avail") === "1" };
  const sort = (params.get("sort") as SortKey) in SORTS ? (params.get("sort") as SortKey) : "newest";

  const toggle = (k: string, v: string) => {
    const cur = new Set(list(k));
    cur.has(v) ? cur.delete(v) : cur.add(v);
    const next = new URLSearchParams(params);
    cur.size ? next.set(k, [...cur].join(",")) : next.delete(k);
    setParams(next, { replace: true });
  };
  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true });
  };
  const clearAll = () => {
    const next = new URLSearchParams();
    if (params.get("q")) next.set("q", params.get("q")!);
    if (params.get("sort")) next.set("sort", params.get("sort")!);
    setParams(next, { replace: true });
  };

  const facets = useMemo(() => {
    const cats = new Map<string, string>();
    const colours = new Map<string, string>();
    base.forEach((p) => { cats.set(p.category, p.categoryLabel); p.colours.forEach((c) => colours.set(c.name, c.hex)); });
    const sizes = ALL_SIZES.filter((s) => base.some((p) => p.sizes.includes(s)));
    return { cats: [...cats], colours: [...colours], sizes };
  }, [base]);

  const results = useMemo(() => {
    return base
      .filter((p) => !sel.cat.length || sel.cat.includes(p.category))
      .filter((p) => !sel.price.length || sel.price.some((id) => PRICE_BANDS.find((b) => b.id === id)?.test(p.price)))
      .filter((p) => !sel.size.length || sel.size.some((s) => p.sizes.includes(s as Size) && !p.soldOut.includes(s as Size)))
      .filter((p) => !sel.colour.length || p.colours.some((c) => sel.colour.includes(c.name)))
      .filter((p) => !sel.avail || p.stock > 0)
      .sort(SORTS[sort].fn);
  }, [base, params]); // eslint-disable-line

  const activeCount = sel.cat.length + sel.price.length + sel.size.length + sel.colour.length + (sel.avail ? 1 : 0);
  const chips = [
    ...sel.cat.map((v) => ({ k: "cat", v, l: facets.cats.find(([id]) => id === v)?.[1] ?? v })),
    ...sel.price.map((v) => ({ k: "price", v, l: PRICE_BANDS.find((b) => b.id === v)?.label ?? v })),
    ...sel.size.map((v) => ({ k: "size", v, l: `Size ${v}` })),
    ...sel.colour.map((v) => ({ k: "colour", v, l: v })),
  ];

  const filters = (
    <div className="grid gap-10">
      {facets.cats.length > 1 && (
        <Facet title="Category">
          {facets.cats.map(([id, label]) => (
            <Check key={id} on={sel.cat.includes(id)} onChange={() => toggle("cat", id)} label={label} count={base.filter((p) => p.category === id).length} />
          ))}
        </Facet>
      )}
      <Facet title="Price">
        {PRICE_BANDS.map((b) => <Check key={b.id} on={sel.price.includes(b.id)} onChange={() => toggle("price", b.id)} label={b.label} count={base.filter((p) => b.test(p.price)).length} />)}
      </Facet>
      <Facet title="Size">
        <div className="grid grid-cols-4 gap-1.5">
          {facets.sizes.map((s) => (
            <button key={s} onClick={() => toggle("size", s)} aria-pressed={sel.size.includes(s)} className={`h-10 border text-xs transition-colors ${s === "One size" ? "col-span-2" : ""} ${sel.size.includes(s) ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink"}`}>{s}</button>
          ))}
        </div>
      </Facet>
      <Facet title="Colour">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {facets.colours.map(([name, hex]) => (
            <button key={name} onClick={() => toggle("colour", name)} aria-pressed={sel.colour.includes(name)} className="flex items-center gap-2.5 py-1 text-left text-[13px]">
              <span className={`h-4 w-4 shrink-0 rounded-full ring-offset-2 ring-offset-ivory ${sel.colour.includes(name) ? "ring-1 ring-ink" : "ring-1 ring-ink/15"}`} style={{ background: hex }} />
              <span className={sel.colour.includes(name) ? "font-medium" : "text-ink/70"}>{name}</span>
            </button>
          ))}
        </div>
      </Facet>
      <Facet title="Availability">
        <Check on={sel.avail} onChange={() => set("avail", sel.avail ? null : "1")} label="In stock only" count={base.filter((p) => p.stock > 0).length} />
      </Facet>
    </div>
  );

  return (
    <div>
      {/* Header band */}
      <section className={`relative ${cover !== undefined ? "sunlight min-h-[44vh] bg-ink md:min-h-[52vh]" : "border-b border-line"} flex items-end overflow-hidden`}>
        {cover !== undefined && (
          <div className="absolute inset-0">
            <Img photo={cover} alt="" className="h-full" tone="gold" priority sizes="100vw" imgClassName="kenburns object-[50%_30%]" />
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
          </div>
        )}
        <div className={`relative z-[3] mx-auto w-full max-w-[1600px] px-5 pb-10 md:px-10 ${cover !== undefined ? "pt-24 text-ivory" : "pt-14"}`}>
          <nav aria-label="Breadcrumb" className="label-sm mb-5 flex flex-wrap gap-2 opacity-70">
            {crumbs.map((c, i) => (
              <span key={i} className="flex gap-2">
                {c.to ? <Link to={c.to} className="u-link">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                {i < crumbs.length - 1 && <span>/</span>}
              </span>
            ))}
          </nav>
          <h1 className="rise display text-6xl md:text-8xl">{title}</h1>
          {intro && <p className={`mt-4 max-w-lg text-[15px] ${cover !== undefined ? "text-ivory/80" : "text-ink/70"}`}>{intro}</p>}
        </div>
      </section>

      {catLinks && (
        <nav aria-label="Categories" className="sticky top-[var(--header-h)] z-30 border-b border-ink/10 bg-ivory/95 backdrop-blur">
          <ul className="no-scrollbar mx-auto flex max-w-[1600px] gap-2 overflow-x-auto px-5 py-3.5 md:flex-wrap md:px-10">
            {catLinks.map((c) => (
              <li key={c.to} className="shrink-0"><Link to={c.to} aria-current={c.active ? "page" : undefined} className={`label-sm block border px-4 py-2.5 transition-colors ${c.active ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"}`}>{c.label}</Link></li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mx-auto max-w-[1600px] px-5 pt-8 pb-28 md:px-10">
        {/* Toolbar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <button onClick={() => setPanel(true)} className="label flex items-center gap-2 lg:hidden"><SlidersHorizontal size={14} strokeWidth={1.25} /> Filter {activeCount > 0 && `(${activeCount})`}</button>
            <p className="text-[13px] text-ink/60" aria-live="polite">{results.length} {results.length === 1 ? "piece" : "pieces"}</p>
          </div>
          <label className="flex items-center gap-3 text-[13px]">
            <span className="label text-ink/50">Sort</span>
            <select value={sort} onChange={(e) => set("sort", e.target.value === "newest" ? null : e.target.value)} className="border-b border-ink/20 bg-transparent py-1 pr-2 focus:outline-none">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
        </div>
        {chips.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button key={c.k + c.v} onClick={() => toggle(c.k, c.v)} className="flex items-center gap-2 border border-ink/20 px-3 py-1.5 text-xs hover:border-ink" aria-label={`Remove filter ${c.l}`}>{c.l} <X size={11} /></button>
            ))}
            {sel.avail && <button onClick={() => set("avail", null)} className="flex items-center gap-2 border border-ink/20 px-3 py-1.5 text-xs">In stock <X size={11} /></button>}
            <button onClick={clearAll} className="label-sm u-link u-link-on ml-2">Clear all</button>
          </div>
        )}

        <div className="grid gap-12 lg:grid-cols-[230px_1fr]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-[calc(var(--header-h)+5rem)]">
              {filters}
              {activeCount > 0 && <button onClick={clearAll} className="label u-link u-link-on mt-10">Clear all filters</button>}
            </div>
          </aside>
          <div>
            {results.length === 0 ? (
              <div className="grid place-items-center border border-dashed border-ink/15 py-28 text-center">
                <p className="display text-4xl">No pieces match these filters</p>
                <p className="mt-3 max-w-sm text-sm text-ink/60">Remove a filter or two to see more of the collection.</p>
                <button onClick={clearAll} className="btn btn-ink mt-8">Clear all filters</button>
              </div>
            ) : (
              <motion.ul layout className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6">
                <AnimatePresence>
                  {results.map((p, k) => (
                    <motion.li key={p.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, delay: Math.min(k, 8) * 0.04 }}
                      className={k % 7 === 3 ? "md:col-span-2 md:row-span-1" : ""}>
                      <ProductCard p={p} priority={k < 3} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {panel && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/40" onClick={() => setPanel(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filters" className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col bg-ivory" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                <p className="label">Filter</p>
                <button onClick={() => setPanel(false)} aria-label="Close filters" className="p-2"><X size={18} strokeWidth={1.25} /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-8" data-lenis-prevent>{filters}</div>
              <div className="grid grid-cols-2 gap-2 border-t border-ink/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <button onClick={clearAll} className="btn btn-line">Clear all</button>
                <button onClick={() => setPanel(false)} className="btn btn-ink">Show {results.length}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Facet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="label mb-4 text-ink/50">{title}</legend>
      <div className="grid gap-1">{children}</div>
    </fieldset>
  );
}
function Check({ on, onChange, label, count }: { on: boolean; onChange: () => void; label: string; count: number }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1 text-[13px]">
      <span className="flex items-center gap-3">
        <input type="checkbox" checked={on} onChange={onChange} className="peer sr-only" />
        <span className={`grid h-3.5 w-3.5 place-items-center border peer-focus-visible:outline peer-focus-visible:outline-gold ${on ? "border-ink bg-ink" : "border-ink/30"}`}>{on && <span className="h-1 w-1 bg-gold" />}</span>
        <span className={on ? "font-medium" : "text-ink/75"}>{label}</span>
      </span>
      <span className="text-[11px] text-ink/40 tabular-nums">{count}</span>
    </label>
  );
}

/* ---------- Route: /shop/:dept/:cat? ---------- */
export default function Catalogue() {
  const { dept: deptId, cat } = useParams();
  const dept = deptById(deptId);
  if (!dept) return <NotFound />;
  const category = cat ? dept.categories.find((c) => c.id === cat) : undefined;
  if (cat && !category) return <NotFound />;

  const base = dept.id === "collections"
    ? PRODUCTS.filter((p) => !cat || p.collections.includes(cat as never))
    : PRODUCTS.filter((p) => p.dept === dept.id && (!cat || p.category === cat));

  const collectionCopy: Record<string, string> = {
    "new-arrivals": "The latest pieces from the atelier, added weekly.",
    "best-sellers": "The pieces our clients return to, season after season.",
    essentials: "The foundation of the NOIR wardrobe. Never retired, quietly improved.",
    signature: "Pieces that define the house: the trench, the column gown, the Atelier bag.",
    seasonal: "Autumn / Winter 2027 — The Quiet Hour.",
    "limited-edition": "Made once, in numbered runs. When they are gone, they are gone.",
  };

  return (
    <Listing
      key={`${deptId}/${cat ?? ""}`}
      base={base}
      title={category?.label ?? dept.label}
      intro={cat && dept.id === "collections" ? collectionCopy[cat] : !cat ? dept.intro : undefined}
      cover={!cat ? dept.cover : undefined}
      crumbs={[{ label: "Home", to: "/" }, { label: dept.label, to: cat ? `/shop/${dept.id}` : undefined }, ...(category ? [{ label: category.label }] : [])]}
      catLinks={[{ label: "All", to: `/shop/${dept.id}`, active: !cat }, ...dept.categories.map((c) => ({ label: c.label, to: `/shop/${dept.id}/${c.id}`, active: c.id === cat }))]}
    />
  );
}

/* ---------- Route: /search?q= ---------- */
export function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const base = useMemo(() => (q.trim() ? searchProducts(q) : PRODUCTS), [q]);
  return <Listing key={q} base={base} title={q ? `“${q}”` : "All pieces"} intro={q ? `${base.length} results across the house.` : undefined} crumbs={[{ label: "Home", to: "/" }, { label: "Search" }]} />;
}

export function AllDepartments() {
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10">
      <h1 className="display text-7xl">Shop</h1>
      <ul className="mt-12 grid gap-8 md:grid-cols-4">
        {DEPARTMENTS.map((d) => (
          <li key={d.id}><Link to={`/shop/${d.id}`} className="group block"><Img photo={d.cover} alt={d.label} ratio={1.33} className="aspect-[3/4]" tone="gold" imgClassName="mono-hover" /><p className="display mt-4 text-3xl">{d.label}</p></Link></li>
        ))}
      </ul>
    </div>
  );
}
