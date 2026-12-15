import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { productById, type Product } from "../data/products";
import { INFO_PAGES } from "../data/content";
import { formatINR } from "../lib/commerce";
import { useShop } from "../store/shop";
import { ProductCard } from "../components/ProductCard";
import { Img, MaskReveal, Reveal, Star } from "../components/primitives";
import { SizeGuideInline } from "./SizeGuideInline";
import { ScrollWords } from "../components/ScrollWords";
import NotFound from "./NotFound";

export function Wishlist() {
  const ids = useShop((s) => s.wishlist);
  const items = ids.map(productById).filter(Boolean) as Product[];
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="display text-6xl md:text-8xl">Wishlist</h1>
      <p className="mt-4 text-sm text-ink/60">{items.length ? `${items.length} saved ${items.length === 1 ? "piece" : "pieces"}, kept in this browser.` : "Save pieces with the heart icon to compare them later."}</p>
      {items.length === 0 ? (
        <div className="mt-16 grid place-items-center border border-dashed border-ink/15 py-24 text-center">
          <Star className="h-5 w-5" />
          <p className="display mt-6 text-4xl">Nothing saved yet</p>
          <Link to="/shop/collections/best-sellers" className="btn btn-ink mt-8">Browse best sellers</Link>
        </div>
      ) : (
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
          {items.map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
        </ul>
      )}
    </div>
  );
}

export function Account() {
  const { orders, wishlist, bag, subscribed } = useShop();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="display text-6xl md:text-8xl">Account</h1>
      <div role="note" className="mt-8 max-w-2xl border border-gold/50 bg-white px-5 py-4 text-sm text-ink/75">
        Sign-in isn’t connected in this frontend build. Your bag, wishlist and demo orders are stored in this browser. Connect an auth provider (for example Supabase Auth with <code className="text-xs">VITE_SUPABASE_URL</code> and <code className="text-xs">VITE_SUPABASE_ANON_KEY</code>) to enable accounts.
      </div>
      <ul className="mt-12 grid gap-px bg-ink/10 md:grid-cols-4">
        {[["Orders", orders.length, "/account/orders"], ["Wishlist", wishlist.length, "/wishlist"], ["In your bag", bag.reduce((n, l) => n + l.qty, 0), null], ["Newsletter", subscribed ? "Subscribed" : "Not subscribed", null]].map(([l, v, to]) => (
          <li key={String(l)} className="bg-ivory p-6">
            <p className="label text-ink/50">{l}</p>
            <p className="display mt-3 text-4xl">{v}</p>
            {to && <Link to={String(to)} className="label-sm u-link u-link-on mt-4 inline-block">View</Link>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Orders() {
  const orders = useShop((s) => s.orders);
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="display text-6xl md:text-7xl">Your orders</h1>
      <p className="mt-4 text-sm text-ink/60">Demo orders placed in this browser. Live order tracking requires a connected order service.</p>
      {orders.length === 0 ? (
        <div className="mt-14 border border-dashed border-ink/15 py-20 text-center">
          <p className="display text-3xl">No orders yet</p>
          <Link to="/shop/collections/new-arrivals" className="btn btn-ink mt-8">Shop new arrivals</Link>
        </div>
      ) : (
        <ul className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/order/${o.id}`} className="flex flex-wrap items-center justify-between gap-4 py-6 text-sm hover:bg-white/60">
                <span><span className="font-medium">{o.id}</span><span className="ml-3 text-ink/60">{new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span></span>
                <span className="text-ink/60">{o.lines.reduce((n, l) => n + l.qty, 0)} items</span>
                <span className="tabular-nums">{formatINR(o.total)}</span>
                <span className="label-sm border border-ink/20 px-2 py-1">Demo — not shipped</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function InfoPage() {
  const { slug } = useParams();
  const page = slug ? INFO_PAGES[slug] : undefined;
  if (!page) return <NotFound />;
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-10 md:py-24">
      <div className="grid gap-12 md:grid-cols-12">
        <nav aria-label="Client care" className="md:col-span-3">
          <ul className="grid gap-3 text-sm">
            {Object.entries(INFO_PAGES).map(([k, v]) => (
              <li key={k}><Link to={`/info/${k}`} className={`u-link ${k === slug ? "is-active font-medium" : "text-ink/60"}`}>{v.title}</Link></li>
            ))}
          </ul>
        </nav>
        <article className="md:col-span-8 md:col-start-5">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="display text-5xl md:text-7xl">{page.title}</motion.h1>
          <p className="mt-6 font-display text-2xl leading-snug text-ink/75">{page.intro}</p>
          <div className="mt-12 grid gap-10">
            {page.sections.map((s) => (
              <section key={s.h} className="border-t border-ink/10 pt-6">
                <h2 className="label mb-3">{s.h}</h2>
                <p className="max-w-prose text-[15px] leading-relaxed text-ink/70">{s.p}</p>
              </section>
            ))}
          </div>
          {slug === "size-guide" && <SizeGuideInline />}
        </article>
      </div>
    </div>
  );
}

function Chapters({ chapters }: { chapters: { photo: number; h: string; p: string }[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  return (
    <section className="mx-auto grid max-w-[1600px] gap-10 px-5 py-20 md:grid-cols-12 md:gap-16 md:px-10 md:py-32" aria-label="How a NOIR piece is made">
      {/* Pinned frame: the photograph changes with the chapter in view (desktop) */}
      <div className="hidden md:col-span-6 md:block">
        <div className="sunlight sticky top-[calc(var(--header-h)+2rem)] aspect-[4/5] max-h-[calc(100svh-var(--header-h)-4rem)] w-full overflow-hidden bg-ink frame-gold">
          {chapters.map((c, i) => (
            <div key={c.h} className="absolute inset-0 transition-[clip-path,transform] duration-[1.2s] ease-[var(--ease-lux)]"
              style={{ clipPath: i <= active ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", transform: i === active ? "scale(1)" : "scale(1.06)", zIndex: i }}>
              <Img photo={c.photo} alt="" className="h-full" tone={i % 2 ? "mono" : "gold"} sizes="50vw" />
            </div>
          ))}
          <div className="absolute bottom-5 left-5 z-[5] flex gap-2">
            {chapters.map((c, i) => <span key={c.h} className={`h-px w-10 transition-colors duration-700 ${i === active ? "bg-champagne" : "bg-ivory/35"}`} />)}
          </div>
        </div>
      </div>
      <div className="md:col-span-5 md:col-start-8">
        {chapters.map((c, i) => (
          <article key={c.h} data-i={i} ref={(el) => { refs.current[i] = el; }}
            className={`flex flex-col justify-center py-10 transition-opacity duration-700 md:min-h-[80svh] md:py-0 ${i === active ? "md:opacity-100" : "md:opacity-30"}`}>
            <MaskReveal className="sunlight mb-8 aspect-[4/5] overflow-hidden bg-ink md:hidden"><Img photo={c.photo} alt="" className="h-full" tone={i % 2 ? "mono" : "gold"} sizes="100vw" /></MaskReveal>
            <p className="display text-6xl italic text-gold md:text-7xl">{["I", "II", "III"][i]}</p>
            <h2 className="display mt-4 text-5xl md:text-6xl">{c.h}</h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/70">{c.p}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function StoryPage() {
  const chapters = [
    { photo: 61, h: "Cloth first", p: "Every collection begins at the mill. We choose wool in Biella, silk in Como and cotton from long-staple growers, then design around how each cloth wants to fall." },
    { photo: 75, h: "Cut by hand", p: "Our tailors cut each coat individually. Sleeves are set by hand and seams pressed open and bound, so the inside is as considered as the outside." },
    { photo: 89, h: "Finished slowly", p: "Horn buttons, brass hardware and hand-rolled edges. Small things, taking hours, that let a piece age well rather than simply age." },
  ];
  return (
    <div>
      <section className="relative grid min-h-[80vh] place-items-end overflow-hidden">
        <motion.div initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
          <Img photo={62} alt="Garments hanging in a softly lit atelier" className="h-full" editorial priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        </motion.div>
        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-16 text-ivory md:px-10">
          <p className="label text-gold">Our philosophy</p>
          <h1 className="display mt-5 max-w-4xl text-6xl md:text-9xl">The art of timeless dressing</h1>
        </div>
      </section>
      <section className="sunlight relative overflow-hidden bg-ink text-ivory">
        <div className="relative z-[3] mx-auto grid max-w-[1600px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
          <p className="label text-champagne md:col-span-3">Our belief</p>
          <div className="md:col-span-9">
            <ScrollWords text="Elegance is not something added at the end. It lives in decisions made long before a garment is worn — in the cloth, the cut and the hours nobody sees." className="font-display text-[1.9rem] leading-[1.25] sm:text-4xl md:text-[3.2rem] md:leading-[1.18]" />
          </div>
        </div>
      </section>
      <Chapters chapters={chapters} />

      <section className="bg-ink py-24 text-center text-ivory">
        <h2 className="display text-5xl md:text-6xl">See it in the cloth</h2>
        <Link to="/shop/collections/signature" className="btn btn-ivory mt-10">Shop the signature collection</Link>
      </section>
    </div>
  );
}

/* ---------- /about : The House of NOIR (separate page; /story is unchanged) ---------- */
const ABOUT_ROWS = [
  { src: "/about/philosophy.webp", label: "Our philosophy", h: "Quietly luxurious.", p: "We believe in luxury that does not announce itself: the weight of silk, the line of a perfectly tailored jacket, the small ceremony of fastening a beautifully made clasp.", alt: "Model in a champagne satin wrap dress", pos: "50% 20%", flip: false },
  { src: "/about/curation.webp", label: "Curation", h: "Selected, never assembled.", p: "Each piece is chosen for its craftsmanship, its longevity and its place in a wardrobe that is meant to be worn, loved and kept.", alt: "A brown leather bag with a gold chain, sunglasses and silk", pos: "50% 50%", flip: true },
];

export function AboutPage() {
  const hero = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: hp } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const heroY = useTransform(hp, [0, 1], [0, reduce ? 0 : -80]);
  const heroO = useTransform(hp, [0, 0.85], [1, reduce ? 1 : 0]);
  return (
    <div className="bg-ivory">
      {/* The House: centred opening that drifts up and fades as you scroll on */}
      <section ref={hero} className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center md:py-28" aria-labelledby="house-h">
        <motion.div style={{ y: heroY, opacity: heroO }}>
          <Reveal><p className="label text-stone">The House of NOIR</p></Reveal>
          <Reveal delay={0.1}><h1 id="house-h" className="mt-7 font-display text-4xl font-normal leading-[1.15] tracking-[-0.01em] md:text-5xl">A house composed with care.</h1></Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-8 max-w-xl text-base font-light leading-[1.9] text-stone">NOIR was created as a considered destination for people who value elegance, quality and timeless style. Every collection is shaped with attention to detail, to beauty and to the way we live now.</p>
          </Reveal>
        </motion.div>
      </section>

      {/* Philosophy: image left, words right. Curation: words left, image right */}
      {ABOUT_ROWS.map((x) => <AboutRow key={x.label} {...x} />)}

      {/* Founder's note: words light up as it scrolls into view */}
      <section className="px-6 py-24 md:py-36" aria-label="A note from the founder">
        <figure className="mx-auto max-w-3xl text-center">
          <ScrollWords as="blockquote" dim={0.2} className="font-display text-2xl font-light italic leading-[1.6] md:text-3xl" text="“We wanted to build a house that felt the way our favourite pieces feel: considered, gentle, lasting.”" />
          <Reveal delay={0.1}><figcaption className="label mt-10 text-stone">— Founder, NOIR</figcaption></Reveal>
        </figure>
      </section>
    </div>
  );
}

/** One half-image, half-text row. As it scrolls through: the photo unveils from its outer edge and settles from a slight zoom; the words rise in after it. */
function AboutRow({ src, label, h, p, alt, pos, flip }: (typeof ABOUT_ROWS)[number]) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: sp } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clip = useTransform(sp, [0.05, 0.4], flip ? ["inset(0 0 0 100%)", "inset(0 0 0 0%)"] : ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);
  const scale = useTransform(sp, [0.05, 1], [1.08, 1]);
  const imgY = useTransform(sp, [0, 1], ["-6%", "6%"]);
  const textY = useTransform(sp, [0.15, 0.45], [60, 0]);
  const textO = useTransform(sp, [0.15, 0.42], [0, 1]);
  return (
    <section ref={ref} className="grid items-stretch md:grid-cols-2" aria-label={label}>
      <motion.div style={reduce ? undefined : { clipPath: clip }} className={`relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[520px] ${flip ? "md:order-2" : ""}`}>
        <motion.img src={src} alt={alt} loading="lazy" decoding="async" style={reduce ? { objectPosition: pos } : { scale, y: imgY, objectPosition: pos }} className="absolute inset-0 h-full w-full object-cover" />
      </motion.div>
      <div className="flex items-center justify-center px-6 py-16 md:px-12 md:py-28 lg:px-20 lg:py-32">
        <motion.div style={reduce ? undefined : { y: textY, opacity: textO }} className="w-full max-w-md">
          <p className="label text-stone">{label}</p>
          <h2 className="mt-5 font-display text-3xl font-normal leading-[1.2] tracking-[-0.01em] md:text-4xl">{h}</h2>
          <p className="mt-6 text-base font-light leading-[1.9] text-stone">{p}</p>
        </motion.div>
      </div>
    </section>
  );
}
