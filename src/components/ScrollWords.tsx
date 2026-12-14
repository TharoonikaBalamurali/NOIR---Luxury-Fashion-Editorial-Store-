import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

/** Large serif text whose words light up one by one as the block scrolls through the viewport. */
export function ScrollWords({ text, className = "", as: Tag = "p", dim = 0.18 }: { text: string; className?: string; as?: "p" | "h2" | "blockquote"; dim?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const words = text.split(" ");
  const MotionTag = motion[Tag];
  return (
    <div ref={ref}>
      <MotionTag className={className} aria-label={text}>
        {words.map((w, k) => <Word key={k} w={w} k={k} n={words.length} p={scrollYProgress} dim={dim} />)}
      </MotionTag>
    </div>
  );
}

function Word({ w, k, n, p, dim }: { w: string; k: number; n: number; p: MotionValue<number>; dim: number }) {
  const start = (k / n) * 0.8;
  const o = useTransform(p, [start, start + 0.16], [dim, 1]);
  const y = useTransform(p, [start, start + 0.16], [6, 0]);
  return <><motion.span aria-hidden="true" style={{ opacity: o, y }} className="inline-block">{w}</motion.span>{" "}</>;
}
