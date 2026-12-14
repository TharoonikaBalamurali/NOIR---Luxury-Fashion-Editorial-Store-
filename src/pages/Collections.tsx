import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "../data/products";
import { ScrollWords } from "../components/ScrollWords";
import { CAMPAIGNS, campaignById, type Campaign } from "../data/collections";
import { Img, MaskReveal, Reveal, Star } from "../components/primitives";
import { ProductCard } from "../components/ProductCard";
import NotFound from "./NotFound";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------- /collections : the catalogue, arranged as chapters ---------- */
export function CollectionsIndex() {
  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-3xl px-5 py-16 text-center md:py-24">
          <p className="label text-gold">The NOIR catalogue</p>
          <h1 className="rise display mt-5 text-6xl md:text-8xl">Editorial <span className="accent">collections</span></h1>
          <p className="mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-stone">Seasonal campaigns, the pieces we never retire, and editions made only once. Each chapter is a short study in cloth, light and form.</p>
          <a href="#chapter-1" className="btn btn-line mt-9">Begin with chapter one</a>
        </div>
      </header>
      <CampaignPanel c={CAMPAIGNS[0]} />
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        {CAMPAIGNS.map((c, k) => <Chapter key={c.id} c={c} n={k + 1} flip={k % 2 === 1} />)}
      </div>
    </div>
  );
}

function Chapter({ c, n, flip }: { c: Campaign; n: number; flip: boolean }) {
  const count = c.products().length;
  return (
    <article id={`chapter-${n}`} className="grid scroll-mt-28 items-center gap-8 border-b border-line py-16 last:border-0 md:grid-cols-2 md:gap-16 md:py-24">
      <Reveal className={flip ? "md:order-2" : ""}>
        <Link to={`/collections/${c.id}`} className="group block" aria-label={`${c.title} ${c.accent}`}>
          <div className="sunlight relative aspect-[4/5] overflow-hidden bg-ink frame-gold">
            <Img photo={c.hero.photo} alt={c.hero.alt} className="h-full" tone={n % 2 ? "mono" : "gold"} sizes="(min-width:768px) 45vw, 100vw" imgClassName={`${n % 2 ? "mono-hover" : ""} object-[50%_25%] transition-transform duration-[1.8s] ease-[var(--ease-lux)] group-hover:scale-[1.04]`} />
          </div>
        </Link>
      </Reveal>
      <Reveal delay={0.1} className={`max-w-lg ${flip ? "md:order-1 md:justify-self-end" : ""}`}>
        <p className="label text-gold">Chapter {String(n).padStart(2, "0")}</p>
        <p className="label-sm mt-3 text-stone">{c.season}</p>
        <h2 className="display mt-5 text-5xl md:text-7xl">{c.title} <span className="accent">{c.accent}</span></h2>
        <p className="mt-6 text-[15px] leading-relaxed text-stone">{c.tagline}</p>
        <p className="mt-4 text-sm leading-relaxed text-ink/70">{c.story[0]}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to={`/collections/${c.id}`} className="btn btn-ink sm:min-w-[200px]">Explore collection</Link>
          <Link to={c.shopTo} className="btn btn-line sm:min-w-[200px]">Shop {count} pieces</Link>
        </div>
      </Reveal>
    </article>
  );
}

function CampaignPanel({ c }: { c: Campaign }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <Link ref={ref} to={`/collections/${c.id}`} className="sunlight group relative block h-[78svh] min-h-[520px] overflow-hidden bg-ink">
      <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
        <Img photo={c.hero.photo} alt={c.hero.alt} className="h-full" tone="gold" sizes="100vw" imgClassName="object-[50%_25%]" />
      </motion.div>
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 z-[3] mx-auto max-w-[1600px] px-5 pb-12 text-ivory md:px-10 md:pb-16">
        <p className="label text-champagne">Now showing — {c.season}</p>
        <h2 className="display mt-4 text-6xl leading-[0.92] md:text-[7.5rem]">{c.title} <span className="italic text-champagne">{c.accent}</span></h2>
        <p className="mt-5 max-w-md text-[15px] text-ivory/80">{c.tagline}</p>
        <span className="btn btn-ivory mt-8">Discover the collection</span>
      </div>
    </Link>
  );
}

/* ---------- /collections/:id : a single campaign ---------- */
export function CollectionPage() {
  const { id } = useParams();
  const c = campaignById(id);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  if (!c) return <NotFound />;
  const products = c.products();
  const idx = CAMPAIGNS.findIndex((x) => x.id === c.id);
  const nextC = CAMPAIGNS[(idx + 1) % CAMPAIGNS.length];

  return (
    <article key={c.id}>
      {/* Full-bleed campaign hero */}
      <section ref={heroRef} className="sunlight relative h-[calc(100svh-var(--header-h)-2rem)] min-h-[560px] max-h-[980px] overflow-hidden bg-ink">
        <motion.div style={{ y }} className="absolute inset-0">
          <motion.div initial={{ scale: 1.18, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 2.4, ease }} className="h-full">
            <Img photo={c.hero.photo} alt={c.hero.alt} className="h-full" tone="gold" priority sizes="100vw" imgClassName="object-[50%_25%]" />
          </motion.div>
        </motion.div>
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/80 via-black/25 to-black/20" />
        <motion.div style={{ opacity: fade }} className="absolute inset-x-0 bottom-0 z-[3] mx-auto max-w-[1600px] px-5 pb-14 text-ivory md:px-10 md:pb-20">
          <nav aria-label="Breadcrumb" className="label-sm mb-6 flex gap-2 text-ivory/70">
            <Link to="/" className="u-link">Home</Link><span>/</span><Link to="/collections" className="u-link">Collections</Link>
          </nav>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9 }} className="label text-champagne">{c.season}</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 1.1, ease }} className="display mt-4 text-[4.2rem] leading-[0.9] md:text-[9rem]">
            {c.title} <span className="italic text-champagne">{c.accent}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 1 }} className="mt-6 max-w-md text-[15px] text-ivory/80">{c.tagline}</motion.p>
        </motion.div>
      </section>

      <StoryBand c={c} />
      <Filmstrip c={c} />

      {/* Shop the collection */}
      <section className="bg-white py-24 md:py-32" aria-labelledby="shop-h">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="label text-gold">{products.length} pieces</p>
              <h2 id="shop-h" className="display mt-3 text-5xl md:text-6xl">Shop <span className="accent">the collection</span></h2>
            </div>
            <Link to={c.shopTo} className="label u-link u-link-on">Filter and sort all pieces</Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
            {products.map((p, k) => (
              <Reveal as="li" key={p.id} delay={(k % 4) * 0.06}><ProductCard p={p} /></Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Next collection */}
      <Link to={`/collections/${nextC.id}`} className="group relative block h-[60svh] min-h-[420px] overflow-hidden">
        <Img photo={nextC.hero.photo} alt={nextC.hero.alt} className="h-full" editorial sizes="100vw" imgClassName="object-[50%_25%] transition-transform duration-[2s] group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-ink/45 transition-colors duration-700 group-hover:bg-ink/35" />
        <div className="absolute inset-0 grid place-items-center text-center text-ivory">
          <div>
            <p className="label text-champagne">Next collection</p>
            <p className="display mt-4 text-5xl md:text-8xl">{nextC.title} <span className="italic text-champagne">{nextC.accent}</span></p>
          </div>
        </div>
      </Link>
    </article>
  );
}

/* ---------- Story: dark band, the quote lights up word by word as it scrolls past ---------- */
function StoryBand({ c }: { c: Campaign }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });
  const lineW = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section ref={ref} className="sunlight relative overflow-hidden bg-ink text-ivory" aria-label="The story">
      <div className="relative z-[3] mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:grid-cols-12 md:gap-10 md:px-10 md:py-36">
        <div className="md:col-span-3">
          <p className="label text-champagne">{c.season}</p>
          <div className="mt-6 h-px w-full max-w-[220px] bg-ivory/15"><motion.div style={{ width: lineW }} className="h-full bg-champagne" /></div>
          <p className="mt-6 max-w-[240px] text-sm leading-relaxed text-ivory/60">{c.tagline}</p>
        </div>
        <div className="md:col-span-9"><ScrollWords text={c.story[0]} className="font-display text-[1.9rem] leading-[1.25] sm:text-4xl md:text-[3.2rem] md:leading-[1.18]" /></div>
        <div className="grid gap-8 border-t border-ivory/15 pt-10 md:col-span-9 md:col-start-4 md:grid-cols-2">
          <Reveal><p className="text-[15px] leading-relaxed text-ivory/70">{c.story[1]}</p></Reveal>
          {c.story[2] && <Reveal delay={0.1}><p className="text-[15px] leading-relaxed text-ivory/70">{c.story[2]}</p></Reveal>}
          {!c.story[2] && (
            <Reveal delay={0.1} className="md:justify-self-end">
              <a href="#looks" className="btn btn-ivory">See the looks</a>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
/* ---------- Looks: pinned horizontal filmstrip on desktop, swipe carousel on touch ---------- */
function useWide() {
  const q = "(min-width: 900px)";
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

function Filmstrip({ c }: { c: Campaign }) {
  const wide = useWide();
  const reduce = useReducedMotion();
  return wide && !reduce ? <PinnedStrip c={c} /> : <SwipeStrip c={c} />;
}

const productFor = (caption: string) => PRODUCTS.find((p) => p.name === caption);

function StripIntro({ c }: { c: Campaign }) {
  return (
    <div className="flex shrink-0 flex-col justify-end pr-4 md:w-[min(30vw,420px)] md:pb-4">
      <p className="label text-gold">The looks</p>
      <h2 className="display mt-4 text-5xl leading-[0.95] md:text-7xl">{c.gallery.length} looks, <span className="accent">one story</span></h2>
      <p className="mt-5 max-w-xs text-sm leading-relaxed text-stone">Every piece photographed here is in the collection. Select a look to shop it.</p>
    </div>
  );
}

function LookFrame({ c, k, progress }: { c: Campaign; k: number; progress?: MotionValue<number> }) {
  const g = c.gallery[k];
  const prod = productFor(g.caption);
  const fallback = useTransform(() => 0);
  const x = useTransform(progress ?? fallback, [0, 1], ["6%", "-6%"]);
  const body = (
    <>
      <div className={`sunlight relative aspect-[4/5] overflow-hidden bg-ink ${k % 2 ? "frame-gold" : ""}`}>
        <motion.div style={progress ? { x, scale: 1.14 } : undefined} className="h-full">
          <Img photo={g.photo} alt={g.alt} className="h-full" tone={k % 2 ? "mono" : "gold"} sizes="(min-width:900px) 34vw, 82vw"
            imgClassName={`transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-[1.05] ${k % 2 ? "mono-hover" : ""}`} />
        </motion.div>
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-80 transition-opacity duration-700 group-hover:opacity-100" />
        <span className="absolute left-5 top-4 z-[3] font-display text-6xl italic leading-none text-ivory/85 md:text-7xl">{String(k + 1).padStart(2, "0")}</span>
        <div className="absolute inset-x-0 bottom-0 z-[3] flex items-end justify-between gap-4 p-5 text-ivory">
          <div>
            <p className="label-sm text-ivory/75">Look {String(k + 1).padStart(2, "0")}</p>
            <p className="mt-2 font-display text-2xl leading-tight md:text-3xl">{g.caption}</p>
          </div>
          {prod && <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/40 transition-all duration-500 group-hover:border-champagne group-hover:bg-champagne group-hover:text-ink" aria-hidden="true"><ArrowRight size={16} strokeWidth={1.25} /></span>}
        </div>
      </div>
    </>
  );
  return (
    <figure className="w-[82vw] max-w-[460px] shrink-0 snap-center md:w-[min(34vw,520px,calc((100svh-var(--header-h)-12rem)*0.8))] md:max-w-none">
      {prod ? <Link to={`/product/${prod.slug}`} className="group block" aria-label={`Shop ${g.caption}`}>{body}</Link> : <div className="group">{body}</div>}
      {prod && <figcaption className="mt-3 flex justify-between text-xs text-stone"><span>{prod.categoryLabel}</span><span className="tabular-nums">₹{prod.price.toLocaleString("en-IN")}</span></figcaption>}
    </figure>
  );
}

function StripOutro({ c }: { c: Campaign }) {
  return (
    <div className="flex w-[70vw] max-w-[360px] shrink-0 snap-center flex-col justify-center border-l border-line pl-8 md:w-[min(26vw,380px)]">
      <p className="label text-gold">{c.products().length} pieces</p>
      <p className="display mt-4 text-4xl leading-tight md:text-5xl">Wear the <span className="accent">whole story</span></p>
      <Link to={c.shopTo} className="btn btn-ink mt-8 self-start">Shop the collection</Link>
    </div>
  );
}

function PinnedStrip({ c }: { c: Campaign }) {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [c.id]);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.5 });
  const x = useTransform(smooth, [0, 1], [0, -dist]);
  const bar = useTransform(smooth, [0, 1], ["0%", "100%"]);
  const [cur, setCur] = useState(1);
  useEffect(() => smooth.on("change", (v) => setCur(Math.min(c.gallery.length, Math.max(1, Math.round(v * (c.gallery.length + 1)))))), [smooth, c.gallery.length]);

  return (
    <section id="looks" ref={wrap} className="relative scroll-mt-0 bg-ivory" style={{ height: `calc(100svh + ${dist}px)` }} aria-label="Campaign looks">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[var(--header-h)]">
        <motion.div ref={track} style={{ x }} className="flex items-end gap-8 px-10 will-change-transform lg:gap-12 lg:px-16">
          <StripIntro c={c} />
          {c.gallery.map((_, k) => <LookFrame key={k} c={c} k={k} progress={smooth} />)}
          <StripOutro c={c} />
          <div className="w-px shrink-0 lg:w-4" aria-hidden="true" />
        </motion.div>
        <div className="mx-10 mt-10 flex items-center gap-6 lg:mx-16">
          <span className="label-sm tabular-nums text-stone">{String(cur).padStart(2, "0")} / {String(c.gallery.length).padStart(2, "0")}</span>
          <div className="h-px flex-1 bg-line"><motion.div style={{ width: bar }} className="h-full bg-ink" /></div>
          <span className="label-sm text-stone">Scroll</span>
        </div>
      </div>
    </section>
  );
}

function SwipeStrip({ c }: { c: Campaign }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const total = c.gallery.length + 2;
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    setCur(Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (total - 1)));
  };
  return (
    <section id="looks" className="scroll-mt-20 bg-ivory py-20" aria-label="Campaign looks">
      <div ref={ref} onScroll={onScroll} data-lenis-prevent className="no-scrollbar flex snap-x snap-mandatory items-end gap-5 overflow-x-auto px-5 pb-2 [scroll-padding-inline:1.25rem]">
        <div className="w-[78vw] max-w-[420px] shrink-0 snap-start"><StripIntro c={c} /></div>
        {c.gallery.map((_, k) => <Reveal key={k} delay={k * 0.08} className="shrink-0"><LookFrame c={c} k={k} /></Reveal>)}
        <StripOutro c={c} />
        <div className="w-1 shrink-0" aria-hidden="true" />
      </div>
      <div className="mx-5 mt-8 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, k) => <span key={k} className={`h-px flex-1 transition-colors duration-500 ${k <= cur ? "bg-ink" : "bg-line"}`} />)}
      </div>
    </section>
  );
}
