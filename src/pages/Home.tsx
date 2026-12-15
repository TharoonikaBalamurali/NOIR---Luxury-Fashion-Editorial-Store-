import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, Plus, Truck, RotateCcw, ShieldCheck, Gem, X, Play } from "lucide-react";
import { useUI } from "../store/shop";
import { HERO_SLIDES, LOOKS } from "../data/content";
import { CAMPAIGNS } from "../data/collections";
import { PRODUCTS, productBySlug } from "../data/products";
import { photoUrl } from "../data/images";
import { formatINR } from "../lib/commerce";
import { Img, Logo, MaskReveal, Reveal, Star, useEscape, useFocusTrap, useScrollLock } from "../components/primitives";
import { ProductCard } from "../components/ProductCard";
import { NewsletterForm } from "../components/Footer";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Season />
      <CollectionsRail />
      <NewArrivals />
      <Services />
      <Lookbook />
      <Story />
      <Invitation />
    </>
  );
}

/* ============================== C. HERO ============================== */
function Hero() {
  const reduce = useReducedMotion();
  const setFilm = useUI((s) => s.setFilm);
  const [i, setI] = useState(0);
  const [prevI, setPrevI] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const slide = HERO_SLIDES[i];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  const goTo = useCallback((n: number) => { setI((cur) => { setPrevI(cur); return (n + HERO_SLIDES.length) % HERO_SLIDES.length; }); }, []);
  const next = useCallback(() => goTo(i + 1), [goTo, i]);
  useEffect(() => {
    if (reduce || paused) return;
    const t = setTimeout(next, 7500);
    return () => clearTimeout(t);
  }, [i, paused, reduce, next]);
  useEffect(() => { const im = new Image(); im.src = photoUrl(HERO_SLIDES[(i + 1) % HERO_SLIDES.length].photo, 1600, 1500, 80); }, [i]);

  const tone = (_k: number) => "editorial";

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="Campaign"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative bg-sand lg:h-[calc(100svh-var(--header-h)-2rem)] lg:min-h-[640px] lg:max-h-[960px]"
    >
      <div className="grid h-full lg:grid-cols-12">
        {/* Campaign photograph */}
        <div className="sunlight relative h-[68svh] min-h-[420px] overflow-hidden bg-ink lg:order-2 lg:col-span-7 lg:h-full">
          <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0">
            {prevI !== null && prevI !== i && (
              <img src={photoUrl(HERO_SLIDES[prevI].photo, 1600, 1500, 80)} alt="" aria-hidden="true" className={`${tone(prevI)} absolute inset-0 h-full w-full object-cover object-[50%_8%]`} />
            )}
            <div key={slide.photo} className="wipe-in absolute inset-0 overflow-hidden">
              <img
                src={photoUrl(slide.photo, 1600, 1500, 80)}
                srcSet={`${photoUrl(slide.photo, 800, 1000)} 800w, ${photoUrl(slide.photo, 1600, 1500, 80)} 1600w, ${photoUrl(slide.photo, 2200, 2000, 80)} 2200w`}
                sizes="(min-width:1024px) 60vw, 100vw"
                alt={slide.alt}
                {...({ fetchpriority: "high" } as object)}
                className={`${tone(i)} kenburns h-full w-full origin-top object-cover object-[50%_8%]`}
              />
            </div>
          </motion.div>
          <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/45 via-transparent to-black/10" />
          <div className="absolute inset-x-5 bottom-5 z-[3] flex items-end justify-between gap-4 text-white md:inset-x-8 md:bottom-7">
            <Link key={i} to={slide.to} className="rise group block">
              <span className="label-sm text-white/70">{slide.season}</span>
              <span className="mt-1 block font-display text-2xl md:text-3xl">{slide.title} <span className="italic">{slide.accent}</span> <ArrowRight size={14} strokeWidth={1.25} className="inline transition-transform duration-500 group-hover:translate-x-1" /></span>
            </Link>
            <span className="label-sm tabular-nums">0{i + 1} / 0{HERO_SLIDES.length}</span>
          </div>
        </div>

        {/* Copy panel */}
        <div className="relative flex flex-col justify-center overflow-hidden px-5 py-14 sm:px-8 md:px-10 lg:order-1 lg:col-span-5 lg:py-12 lg:pr-10 lg:pl-[max(2.5rem,calc((100vw-1600px)/2+2.5rem))]">
          <div className="relative">
            <p className="rise label flex items-center gap-3 text-gold"><Star className="h-2.5 w-2.5" />NOIR</p>
            <h1 className="display mt-6 text-[3.1rem] leading-[0.98] sm:text-7xl xl:text-[5.6rem] xl:leading-[0.96]">
              <span className="rise block [animation-delay:.1s]">The art of</span>
              <span className="rise block [animation-delay:.2s]">modern <span className="accent">elegance.</span></span>
            </h1>
            <p className="rise mt-7 max-w-sm text-base leading-[1.7] text-stone [animation-delay:.3s]">A new expression of timeless dressing.</p>
            <div className="rise mt-10 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row [animation-delay:.4s]">
              <Link to="/collections" className="btn btn-ink sm:min-w-[200px]">Explore collection</Link>
              <Link to="/story" className="btn btn-line sm:min-w-[200px]">Discover NOIR</Link>
            </div>
            <button onClick={() => setFilm(true)} className="rise label-sm u-link mt-7 flex items-center gap-2.5 text-stone [animation-delay:.5s]"><Play size={11} strokeWidth={1.5} /> Watch the film</button>
          </div>
          <div className="relative mt-12 flex items-center gap-5">
            <div className="flex gap-2">
              <button onClick={() => goTo(i - 1)} className="grid h-11 w-11 place-items-center border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-ivory" aria-label="Previous campaign slide"><ArrowLeft size={15} strokeWidth={1.25} /></button>
              <button onClick={() => goTo(i + 1)} className="grid h-11 w-11 place-items-center border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-ivory" aria-label="Next campaign slide"><ArrowRight size={15} strokeWidth={1.25} /></button>
            </div>
            <div className="flex flex-1 gap-2" role="tablist" aria-label="Choose slide">
              {HERO_SLIDES.map((s, k) => (
                <button key={s.photo} role="tab" aria-selected={k === i} aria-label={`${s.title} ${s.accent}`} onClick={() => goTo(k)} className="group relative h-6 flex-1 max-w-16">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-ink/15" />
                  <span key={`${i}-${paused}`} className={`absolute top-1/2 left-0 h-px bg-gold ${k < i ? "w-full" : k === i ? (paused || reduce ? "w-full" : "w-full origin-left animate-[grow_7.5s_linear_both]") : "w-0"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">Slide {i + 1} of {HERO_SLIDES.length}: {slide.title} {slide.accent}</p>
    </section>
  );
}

/* ============================== COLLECTIONS RAIL ============================== */
function CollectionsRail() {
  const rail = useRef<HTMLUListElement>(null);
  const scroll = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <section className="bg-ivory py-20 md:py-28" aria-labelledby="col-h">
      <div className="mx-auto mb-10 flex max-w-[1600px] flex-wrap items-end justify-between gap-6 px-5 md:mb-12 md:px-10">
        <Reveal>
          <p className="label text-gold">The collections</p>
          <h2 id="col-h" className="display mt-4 text-5xl md:text-7xl">Six stories, <span className="accent">one house.</span></h2>
        </Reveal>
        <div className="flex items-center gap-4">
          <Link to="/collections" className="label u-link u-link-on">All collections</Link>
          <button onClick={() => scroll(-1)} className="grid h-11 w-11 place-items-center border border-ink/25 hover:border-ink" aria-label="Scroll collections left"><ArrowLeft size={15} strokeWidth={1.25} /></button>
          <button onClick={() => scroll(1)} className="grid h-11 w-11 place-items-center border border-ink/25 hover:border-ink" aria-label="Scroll collections right"><ArrowRight size={15} strokeWidth={1.25} /></button>
        </div>
      </div>
      <ul ref={rail} className="no-scrollbar mx-auto flex max-w-[1600px] snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 md:gap-6 md:scroll-px-10 md:px-10">
        {CAMPAIGNS.map((c, k) => (
          <li key={c.id} className="w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[calc((100%-3*1.5rem)/3.4)]">
            <Link to={`/collections/${c.id}`} className="group block">
              <div className="sunlight relative aspect-[3/4] overflow-hidden bg-ink">
                <Img photo={c.hero.photo} alt={c.hero.alt} className="absolute inset-0" tone={k % 2 ? "gold" : "mono"} sizes="(min-width:1024px) 30vw, 80vw" imgClassName={`${k % 2 ? "" : "mono-hover"} transition-transform duration-[1.8s] ease-[var(--ease-lux)] group-hover:scale-[1.05]`} />
                <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/65 via-black/5 to-transparent" />
                <div className="absolute inset-x-5 bottom-5 z-[3] text-ivory">
                  <p className="label-sm text-champagne">{c.season}</p>
                  <p className="display mt-2 text-3xl md:text-[2.4rem]">{c.title} <span className="italic text-champagne">{c.accent}</span></p>
                </div>
              </div>
              <p className="mt-4 line-clamp-2 max-w-xs text-sm text-stone">{c.tagline}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ============================== D. CATEGORIES ============================== */
const CATS = [
  { title: "Men", to: "/shop/men", photo: 16, line: "Soft tailoring and knitwear with weight, made for the long season.", alt: "Man in a camel blazer seated on a wooden stool" },
  { title: "Women", to: "/shop/women", photo: 69, line: "Fluid dresses and coats that hold their line.", alt: "Woman in a fitted grey dress and wide sun hat" },
  { title: "Accessories", to: "/shop/accessories", photo: 94, line: "Calfskin, brass and the quiet tick of a dress watch.", alt: "Black leather bucket bag in soft studio light" },
  { title: "New arrivals", to: "/shop/collections/new-arrivals", photo: 2, line: "This week: burgundy wool, silk crêpe and cognac suede.", alt: "Woman in a burgundy wool coat and dark sunglasses" },
];

function Categories() {
  return (
    <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28" aria-labelledby="cat-h">
      <div className="mb-10 grid items-end gap-6 md:mb-14 md:grid-cols-12">
        <Reveal className="md:col-span-7">
          <h2 id="cat-h" className="display text-5xl md:text-7xl">The house, <span className="accent">in four rooms</span></h2>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
          <p className="text-[15px] leading-relaxed text-stone">Each collection is designed in Bengaluru and made in limited runs by mills and workshops we visit in person.</p>
        </Reveal>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {CATS.map((c, k) => (
          <Reveal as="li" key={c.title} delay={k * 0.08}>
            <Link to={c.to} className="group block">
              <div className="sunlight relative aspect-[3/4] overflow-hidden bg-ink">
                <Img parallax photo={c.photo} alt={c.alt} className="h-full" tone="mono" sizes="(min-width:1024px) 25vw, 50vw" imgClassName="mono-hover group-hover:scale-[1.05]" />
                <span className="label-sm absolute top-4 left-4 z-[3] bg-ivory/90 px-2.5 py-1">0{k + 1}</span>
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="display text-2xl sm:text-3xl">{c.title}</h3>
                  <p className="mt-1.5 hidden text-sm text-stone sm:block">{c.line}</p>
                </div>
                <ArrowRight size={16} strokeWidth={1.25} className="mt-2 shrink-0 transition-transform duration-500 group-hover:translate-x-1" />
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ============================== E. SEASONAL CAMPAIGN ============================== */
const SEQ = [
  { photo: 72, alt: "Woman in a floor-length red silk gown", name: "Silk column gown", tone: "gold" as const },
  { photo: 66, alt: "Man in a navy suit adjusting his jacket", name: "Evening tailoring", tone: "mono" as const },
  { photo: 41, alt: "Woman in a flowing rouge dress outdoors", name: "Rouge in motion", tone: "gold" as const },
];

function Season() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const reduce = useReducedMotion();
  return (
    <section className="bg-ink text-ivory" aria-labelledby="season-h">
      {/* Full-bleed cinematic frame */}
      <div ref={ref} className="sunlight relative h-[78svh] min-h-[520px] overflow-hidden">
        <motion.div style={reduce ? undefined : { y }} className="absolute -inset-y-[10%] inset-x-0">
          <Img parallax photo={60} alt="Model in a long black coat and wide-brimmed hat" className="h-full" tone="gold" sizes="100vw" imgClassName="object-[50%_22%]" />
        </motion.div>
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
        <div className="absolute inset-0 z-[3] mx-auto flex max-w-[1600px] items-end px-5 pb-12 md:items-center md:px-10 md:pb-0">
          <Reveal className="max-w-xl">
            <p className="label flex items-center gap-3 text-champagne"><Star className="h-2.5 w-2.5" />Autumn / Winter 2027</p>
            <h2 id="season-h" className="display mt-6 text-6xl md:text-8xl">The Quiet <span className="italic text-champagne">Hour</span></h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ivory/75">
              Shot in the last light of a Bombay winter, the season is about what happens after the party: long coats over silk, wool that holds warmth, and colour reserved for the evening — bordeaux, rouge, cognac.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/shop/collections/seasonal" className="btn btn-ivory">Explore the collection</Link>
              <Link to="/collections/the-quiet-hour" className="btn btn-line border-ivory/50 text-ivory hover:!border-ivory hover:!bg-ivory hover:!text-ink">Read the story</Link>
            </div>
          </Reveal>
        </div>
      </div>
      {/* Three looks, aligned */}
      <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-6">
          <p className="display text-3xl text-ivory/90 md:text-5xl">Three looks, <span className="italic text-champagne">one evening.</span></p>
          <Link to="/shop/collections/seasonal" className="label u-link u-link-on shrink-0 text-ivory">Shop the season</Link>
        </div>
        <ul className="grid gap-5 sm:grid-cols-3 md:gap-6">
          {SEQ.map((s, k) => (
            <Reveal as="li" key={s.photo} delay={k * 0.1}>
              <figure className="group">
                <div className="sunlight relative aspect-[4/5] overflow-hidden frame-gold">
                  <Img parallax photo={s.photo} alt={s.alt} className="h-full" tone={s.tone} sizes="(min-width:640px) 33vw, 100vw" imgClassName="transition-transform duration-[1.8s] ease-[var(--ease-lux)] group-hover:scale-[1.04]" />
                </div>
                <figcaption className="mt-4 flex items-center justify-between">
                  <span className="label-sm text-champagne">Look 0{k + 2}</span>
                  <span className="font-display text-lg text-ivory/85">{s.name}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ============================== F. NEW ARRIVALS ============================== */
function NewArrivals() {
  const items = [...PRODUCTS].filter((p) => p.collections.includes("new-arrivals")).sort((a, b) => b.added.localeCompare(a.added)).slice(0, 8);
  return (
    <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28" aria-labelledby="na-h">
      <div className="mb-12 flex items-end justify-between gap-6">
        <Reveal><h2 id="na-h" className="display text-5xl md:text-7xl">New <span className="accent">arrivals</span></h2></Reveal>
        <Link to="/shop/collections/new-arrivals" className="label u-link u-link-on shrink-0">View all</Link>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {items.map((p, k) => (
          <Reveal as="li" key={p.id} delay={(k % 4) * 0.08}>
            <ProductCard p={p} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function Services() {
  const s = [
    { icon: Truck, h: "Complimentary delivery", p: "On orders above ₹5,000" },
    { icon: RotateCcw, h: "15-day returns", p: "Free exchanges on size" },
    { icon: Gem, h: "Made to last", p: "Inspected by hand" },
    { icon: ShieldCheck, h: "Secure checkout", p: "Demo mode until connected" },
  ];
  return (
    <section className="border-y border-ink/10 bg-white" aria-label="Services">
      <ul className="mx-auto grid max-w-[1600px] grid-cols-2 gap-y-8 px-5 py-10 md:grid-cols-4 md:px-10">
        {s.map(({ icon: I, h, p }) => (
          <li key={h} className="flex items-start gap-4">
            <I size={20} strokeWidth={1} className="mt-0.5 shrink-0 text-gold" />
            <div><p className="label">{h}</p><p className="mt-1 text-xs text-ink/60">{p}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ============================== G. LOOKBOOK ============================== */
function Lookbook() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [spot, setSpot] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const look = LOOKS[i];
  const go = (d: number) => { setDir(d); setSpot(null); setI((n) => (n + d + LOOKS.length) % LOOKS.length); };
  const touch = useRef<number | null>(null);

  return (
    <section id="lookbook" className="overflow-hidden bg-sand/60 py-20 md:py-28" aria-labelledby="lb-h" aria-roledescription="carousel">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-ink/50">The lookbook</p>
            <h2 id="lb-h" className="display mt-4 text-5xl md:text-7xl">Dressed for <span className="accent">the evening</span></h2>
          </div>
          <div className="flex items-center gap-5">
            <span className="label tabular-nums">{String(i + 1).padStart(2, "0")} / {String(LOOKS.length).padStart(2, "0")}</span>
            <button onClick={() => go(-1)} className="grid h-11 w-11 place-items-center border border-ink/20 hover:border-ink" aria-label="Previous look"><ArrowLeft size={15} strokeWidth={1.25} /></button>
            <button onClick={() => go(1)} className="grid h-11 w-11 place-items-center border border-ink/20 hover:border-ink" aria-label="Next look"><ArrowRight size={15} strokeWidth={1.25} /></button>
          </div>
        </div>
        <div className="grid gap-10 md:grid-cols-12">
          <div
            className="relative aspect-[3/4] md:col-span-6 md:aspect-[4/5]"
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); touch.current = null; }}
          >
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div key={i} custom={dir} className="absolute inset-0" initial={{ x: `${dir * 100}%`, opacity: 0.3 }} animate={{ x: 0, opacity: 1 }} exit={{ x: `${dir * -40}%`, opacity: 0 }} transition={{ duration: 1, ease }}>
                <Img photo={look.photo} alt={look.alt} className="h-full" editorial sizes="50vw" />
              </motion.div>
            </AnimatePresence>
            {look.hotspots.map((h, k) => {
              const p = productBySlug(h.slug);
              if (!p) return null;
              return (
                <div key={h.slug} className="absolute z-10" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
                  <button
                    onClick={() => setSpot(spot === k ? null : k)}
                    aria-expanded={spot === k}
                    aria-label={`Show ${p.name}`}
                    className="relative grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory text-ink shadow-lg"
                  >
                    <span className="absolute inset-0 animate-ping rounded-full bg-ivory/60 [animation-duration:2.4s]" />
                    <Plus size={14} className={`relative transition-transform duration-300 ${spot === k ? "rotate-45" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {spot === k && (
                      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`absolute top-6 w-56 bg-ivory p-3 shadow-xl ${h.x > 50 ? "right-0" : "left-0"}`}>
                        <Link to={`/product/${p.slug}`} className="flex gap-3">
                          <Img photo={p.photos[0]} alt="" ratio={4 / 3} className="aspect-[3/4] w-16 shrink-0" sizes="64px" />
                          <span className="text-xs"><span className="block font-medium">{p.name}</span><span className="mt-1 block text-ink/60">{formatINR(p.price)}</span><span className="label-sm u-link u-link-on mt-3 inline-block">Shop</span></span>
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            <button onClick={() => setFull(true)} className="label absolute right-4 bottom-4 z-10 flex items-center gap-2 bg-ivory/90 px-3 py-2" aria-label="Open lookbook full screen"><Expand size={12} /> Full screen</button>
          </div>
          <div className="flex flex-col justify-between md:col-span-5 md:col-start-8">
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease }}>
                <h3 className="display text-4xl md:text-5xl">{look.title.split(" — ")[1]}</h3>
                <p className="mt-5 max-w-md font-display text-2xl leading-snug text-ink/70 italic">{look.story}</p>
                <ul className="mt-10 grid gap-4 border-t border-ink/10 pt-6">
                  {look.hotspots.map((h) => {
                    const p = productBySlug(h.slug);
                    return p ? (
                      <li key={h.slug}>
                        <Link to={`/product/${p.slug}`} className="group flex items-center justify-between text-sm">
                          <span className="u-link">{p.name}</span><span className="text-ink/60 tabular-nums">{formatINR(p.price)}</span>
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>
            <ul className="no-scrollbar mt-12 flex gap-3 overflow-x-auto">
              {LOOKS.map((l, k) => (
                <li key={l.photo + l.title}>
                  <button onClick={() => { setDir(k > i ? 1 : -1); setI(k); setSpot(null); }} aria-label={l.title} aria-current={k === i} className={`block w-16 transition-opacity md:w-20 ${k === i ? "opacity-100" : "opacity-40 hover:opacity-80"}`}>
                    <Img photo={l.photo} alt="" ratio={1.33} className="aspect-[3/4]" editorial sizes="80px" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <Lightbox open={full} index={i} onIndex={(n) => { setI(n); setSpot(null); }} onClose={() => setFull(false)} />
    </section>
  );
}

function Lightbox({ open, index, onIndex, onClose }: { open: boolean; index: number; onIndex: (n: number) => void; onClose: () => void }) {
  useScrollLock(open);
  useEscape(open, onClose);
  const trap = useFocusTrap(open);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndex((index + 1) % LOOKS.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + LOOKS.length) % LOOKS.length);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, index, onIndex]);
  const l = LOOKS[index];
  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={trap} role="dialog" aria-modal="true" aria-label="Lookbook gallery" className="fixed inset-0 z-[95] flex flex-col bg-ink text-ivory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="flex items-center justify-between px-5 py-4 md:px-10">
            <p className="label">{l.title}</p>
            <button onClick={onClose} className="label flex items-center gap-2 p-2" aria-label="Close gallery" data-autofocus>Close <X size={18} strokeWidth={1.25} /></button>
          </div>
          <div className="relative flex-1">
            <AnimatePresence mode="wait">
              <motion.img key={index} src={photoUrl(l.photo, 1600, undefined, 80)} alt={l.alt} className="editorial absolute inset-0 m-auto max-h-full max-w-full object-contain" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }} />
            </AnimatePresence>
            <button onClick={() => onIndex((index - 1 + LOOKS.length) % LOOKS.length)} className="absolute top-1/2 left-4 grid h-12 w-12 -translate-y-1/2 place-items-center border border-ivory/30" aria-label="Previous look"><ArrowLeft size={16} /></button>
            <button onClick={() => onIndex((index + 1) % LOOKS.length)} className="absolute top-1/2 right-4 grid h-12 w-12 -translate-y-1/2 place-items-center border border-ivory/30" aria-label="Next look"><ArrowRight size={16} /></button>
          </div>
          <p className="px-5 py-5 text-center font-display text-xl text-ivory/80 italic md:px-10">{l.story}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================== H. STORY ============================== */
function Story() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], ["8%", "-8%"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["10%", "-10%"]);
  return (
    <section ref={ref} className="overflow-hidden bg-white py-20 md:py-32" aria-labelledby="story-h">
      <div className="mx-auto grid max-w-[1600px] items-center gap-14 px-5 md:grid-cols-12 md:px-10">
        <div className="relative md:col-span-6">
          <motion.div style={{ y: y1 }}>
            <MaskReveal className="sunlight aspect-[4/5] w-[82%] overflow-hidden"><Img parallax photo={61} alt="Ivory and camel garments hanging in the NOIR atelier" className="h-full" tone="gold" sizes="45vw" /></MaskReveal>
          </motion.div>
          <motion.div style={{ y: y2 }} className="absolute right-0 bottom-[4%] z-[4] w-[44%] border-[6px] border-white shadow-[0_30px_60px_-30px_rgba(8,8,8,.45)]">
            <Img parallax photo={89} alt="Close detail of gold jewellery on a dark surface" ratio={1.25} className="aspect-[4/5]" editorial sizes="25vw" />
          </motion.div>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <Reveal><Star className="h-4 w-4" /></Reveal>
          <Reveal delay={0.1}><h2 id="story-h" className="display mt-8 text-5xl md:text-7xl">The art of <span className="accent">timeless dressing</span></h2></Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 font-display text-2xl leading-snug text-ink/80">A NOIR coat takes forty-one hours to make. Most of that time is spent on things you will never see.</p>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/70">Hand-set sleeves. Seams pressed open and bound. Horn buttons stitched with a shank so they sit, rather than pull. We work with a small circle of mills in Biella and Tuscany and with tailors who have cut cloth for three decades — because the details are where elegance lives.</p>
            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/10 pt-8">
              {[["41", "hours per coat"], ["12", "partner mills"], ["15", "day returns"]].map(([n, l]) => (
                <div key={l}><dt className="display text-4xl">{n}</dt><dd className="mt-1 text-xs text-ink/60">{l}</dd></div>
              ))}
            </dl>
            <Link to="/story" className="btn btn-line mt-10">Our philosophy</Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ============================== I. NEWSLETTER ============================== */
function Invitation() {
  return (
    <section className="relative overflow-hidden bg-ink text-ivory" aria-labelledby="inv-h">
      <div className="grid md:grid-cols-2">
        <div className="sunlight relative min-h-[340px] overflow-hidden md:min-h-[640px]">
          <Img photo={87} alt="A fine gold necklace on an ivory shirt collar" className="kenburns absolute inset-0 h-full" tone="gold" sizes="(min-width:768px) 50vw, 100vw" imgClassName="object-[50%_35%]" />
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/50 to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/40" />
        </div>
        <div className="relative z-[3] flex flex-col justify-center px-5 py-20 md:px-14 md:py-24 lg:px-20">
          <Reveal><p className="label text-champagne">The NOIR letter</p></Reveal>
          <Reveal delay={0.1}><h2 id="inv-h" className="display mt-6 text-5xl leading-[0.95] md:text-7xl">An invitation to <span className="italic text-champagne">the world of NOIR</span></h2></Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ivory/70">Early access to each collection, private appointments and letters from the atelier. Four times a year, never more.</p>
            <div className="mt-10 max-w-lg"><NewsletterForm tone="ivory" /></div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
