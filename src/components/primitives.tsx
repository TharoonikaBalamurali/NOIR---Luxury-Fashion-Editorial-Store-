import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { photoSrcSet, photoUrl, type Photo } from "../data/images";

/* ---------- Logo: the supplied NOIR mark, extracted to transparent PNG ---------- */
export function Logo({ tone = "ink", lockup = false, className = "" }: { tone?: "ink" | "white"; lockup?: boolean; className?: string }) {
  const file = `/brand/noir-${lockup ? "lockup" : "wordmark"}-${tone}.png`;
  return <img src={file} alt="NOIR" className={`select-none ${className}`} draggable={false} width={lockup ? 1225 : 1225} height={lockup ? 443 : 301} />;
}

/* ---------- Responsive image with fade-in on load ---------- */
export function Img({
  photo, alt, ratio, className = "", imgClassName = "", sizes = "(min-width: 1024px) 33vw, 100vw", priority = false, editorial = false, tone, parallax = false,
}: {
  photo: Photo; alt: string; ratio?: number; className?: string; imgClassName?: string; sizes?: string; priority?: boolean; editorial?: boolean; tone?: "gold" | "mono";
  /** the picture drifts gently inside its frame as the page scrolls */
  parallax?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const py = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const drift = parallax && !reduce;
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
  }, [photo]);
  return (
    <div ref={box} className={`relative overflow-hidden bg-sand ${className}`}>
      <motion.div className="h-full w-full" style={drift ? { y: py, scale: 1.12 } : undefined}>
      <img
        ref={ref}
        src={photoUrl(photo, 1000, ratio ? Math.round(1000 * ratio) : undefined)}
        srcSet={photoSrcSet(photo, ratio)}
        sizes={sizes}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        {...({ fetchpriority: priority ? "high" : "auto" } as object)}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"} ${tone === "mono" ? "mono" : tone === "gold" || editorial ? "editorial" : ""} ${imgClassName}`}
      />
      </motion.div>
    </div>
  );
}

/* ---------- Scroll reveal: CSS-driven, so content never stays hidden if JS animation stalls ---------- */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    const safety = setTimeout(() => { if (el.getBoundingClientRect().top < innerHeight) setSeen(true); }, 1200);
    return () => { io.disconnect(); clearTimeout(safety); };
  }, [seen]);
  return [ref, seen] as const;
}

export function Reveal({ children, delay = 0, className = "", as = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "section" }) {
  const [ref, seen] = useInView<HTMLElement>();
  const Tag = as as "div";
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`reveal ${seen ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </Tag>
  );
}

export function MaskReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`mask-reveal ${seen ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

/* ---------- Gold star mark taken from the logo's O ---------- */
export function Star({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M10 0 C10.6 7 13 9.4 20 10 C13 10.6 10.6 13 10 20 C9.4 13 7 10.6 0 10 C7 9.4 9.4 7 10 0Z" fill="#B69A64" />
    </svg>
  );
}

export function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value.toFixed(1)} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id={`g${i}-${value}`}>
              <stop offset={`${Math.max(0, Math.min(1, value - i + 1)) * 100}%`} stopColor="#B69A64" />
              <stop offset={`${Math.max(0, Math.min(1, value - i + 1)) * 100}%`} stopColor="transparent" />
            </linearGradient>
          </defs>
          <path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.5l7.1-.6z" fill={`url(#g${i}-${value})`} stroke="#B69A64" strokeWidth="1" />
        </svg>
      ))}
    </span>
  );
}

/* ---------- Lock page scroll while an overlay is open ---------- */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
    };
  }, [locked]);
}

/* ---------- Escape to close ---------- */
export function useEscape(active: boolean, fn: () => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && fn();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, fn]);
}

/* ---------- Simple focus trap for dialogs ---------- */
export function useFocusTrap(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active || !ref.current) return;
    const root = ref.current;
    const prev = document.activeElement as HTMLElement | null;
    const q = () => Array.from(root.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'));
    const first = q()[0];
    setTimeout(() => (root.querySelector<HTMLElement>("[data-autofocus]") ?? first)?.focus(), 60);
    const h = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = q();
      if (!els.length) return;
      const a = els[0], b = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    };
    root.addEventListener("keydown", h);
    return () => { root.removeEventListener("keydown", h); prev?.focus?.(); };
  }, [active]);
  return ref;
}
