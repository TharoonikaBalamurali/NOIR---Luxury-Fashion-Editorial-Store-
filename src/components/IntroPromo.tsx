import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { photoUrl, type Photo } from "../data/images";
import { CAMPAIGNS } from "../data/collections";
import { useUI } from "../store/shop";
import { Logo, Star, useScrollLock } from "./primitives";

/**
 * NOIR — AW27 brand film.
 * A video-style opening sequence built from campaign stills, played on a clock so it can be
 * paused, skipped and replayed like a real player:
 *   Scene 1  0.0–4.4s   the NOIR wordmark resolves onto the first big beat, a gold star glints, the mark pops out
 *   Scene 2  4.4–8.5s   runway: three models walk in, cut on the beat, kinetic type behind
 *   Scene 3  8.5–13.0s  multi-screen: five collections play side by side on models
 *   Scene 4  13.0s+     title card with the season and calls to action
 * Every scene sits under a slow, warm sunlight leak (SunLeak) so the film reads golden-hour
 * rather than plain black and white.
 * Shown once per session on the homepage; replay any time from the hero ("Watch the film").
 * Not auto-played for reduced-motion users.
 */
const KEY = "noir-intro-seen";
const ease = [0.22, 1, 0.36, 1] as const;
// timed to the music: logo lands on the 1.72s hit, runway starts on the 4.37s hit, looks cut on 5.7s / 7.1s
const T = { logo: 4.37, runway: 8.5, grid: 13.0, total: 13.5 };
const STEP = 0.05;
/** resolves once the opening logo is downloaded and decoded (or after 2 s, so the film never hangs) */
let logoReady: Promise<void> | null = null;
function whenLogoReady() {
  if (!logoReady) {
    logoReady = new Promise<void>((done) => {
      const im = new Image();
      im.src = "/brand/noir-wordmark-white.png";
      const finish = () => done();
      (im.decode ? im.decode() : Promise.resolve()).then(finish, finish);
      setTimeout(finish, 2000);
    });
  }
  return logoReady;
}
let filmPreloaded = false;
function preloadFilm() {
  if (filmPreloaded) return;
  filmPreloaded = true;
  const urls = [
    ...RUNWAY.map((r) => photoUrl(r.photo, 900, 1200, 78)),
    ...CAMPAIGNS.slice(0, 5).flatMap((c) => [photoUrl(c.hero.photo, 700, 1000, 72), photoUrl(c.gallery[0].photo, 700, 1000, 72)]),
  ];
  urls.forEach((u) => { const im = new Image(); im.decoding = "async"; im.src = u; im.decode?.().catch(() => {}); });
  // the closing frame uses a srcset; let the browser pick the same candidate it will show
  const t = new Image();
  t.sizes = "100vw";
  t.srcset = `${photoUrl(60, 900, 1300)} 900w, ${photoUrl(60, 1800, 1200, 80)} 1800w`;
  t.src = photoUrl(60, 1800, 1200, 80);
  t.decode?.().catch(() => {});
}
/** what is on screen at time x: a change in this is the only reason to redraw */
const frameKey = (x: number) =>
  x < T.logo ? "logo" : x < T.runway ? `run${Math.floor((x - T.logo) / ((T.runway - T.logo) / RUNWAY.length))}` : x < T.grid ? (x >= 10.7 ? "grid2" : "grid1") : "title";

const RUNWAY: { photo: Photo; look: string; piece: string; alt: string }[] = [
  { photo: 71, look: "Look 01", piece: "Belted camel trench", alt: "Model walking in a belted camel trench coat" },
  { photo: "m-navy-peacoat", look: "Look 02", piece: "Melton peacoat", alt: "Model in a navy double-breasted peacoat" },
  { photo: 2, look: "Look 03", piece: "Burgundy wool coat", alt: "Model in a burgundy wool coat" },
];

export function IntroPromo() {
  const film = useUI((s) => s.film);
  const setFilm = useUI((s) => s.setFilm);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [auto, setAuto] = useState(() => {
    if (typeof window === "undefined") return false;
    if (sessionStorage.getItem(KEY) || reduce) return false;
    return window.location.pathname === "/";
  });
  const open = auto || film;
  const [t, setT] = useState(0);
  /** "checking": a split second while the browser says whether sound may start with the film */
  const [gate, setGate] = useState<null | "checking">(() => (auto ? "checking" : null));
  const [playing, setPlaying] = useState(() => !auto);
  const nav = useNavigate();
  useScrollLock(open);

  /* ---------- Music: plays only while the film is open, in step with the film clock ---------- */
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef<number>(0);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false); // always-current copy, so callbacks never read a stale value
  // sound stays ON by default; "waiting" = the browser is holding the music until the visitor's first click or key
  const [waiting, setWaiting] = useState(false);
  const heard = useRef(false); // has the music been audible yet in this showing?
  const tRef = useRef(0);
  const setTime = (v: number) => { tRef.current = v; setT(v); };
  const setMute = (m: boolean) => { mutedRef.current = m; setMuted(m); if (audio.current) audio.current.muted = m; };

  const getAudio = () => {
    if (!audio.current) {
      const a = new Audio("/audio/intro-clip.mp3?v=3");
      a.preload = "auto";
      audio.current = a;
    }
    return audio.current;
  };
  const fadeTo = (target: number, ms: number, then?: () => void) => {
    const a = audio.current; if (!a) return;
    clearInterval(fade.current);
    const start = a.volume, t0 = performance.now();
    fade.current = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      a.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k >= 1) { clearInterval(fade.current); then?.(); }
    }, 40);
  };
  /** Play the music from the film's current moment. If the browser refuses sound (no click yet),
   *  keep it running silently in step with the film; the sound button then simply unmutes it. */
  const playMusic = (at?: number) => { // at = seek position; omitted = carry on from where it stopped
    const a = getAudio();
    clearInterval(fade.current); // cancel any fade-out still running from a previous close
    a.volume = 0.85;             // full energy from the first beat; the clip carries its own long fade-out
    a.muted = mutedRef.current;
    if (at !== undefined) try { a.currentTime = at; } catch { /* metadata not loaded yet: starts from 0, which is the film start */ }
    a.play().then(() => { if (!a.muted) heard.current = true; setWaiting(false); }).catch(() => {
      // browser is holding sound: keep the setting ON; the music starts at the visitor's first click or key
      a.pause(); setWaiting(true);
    });
  };
  // leaving early: ease out over a few seconds so the music never stops abruptly
  const stopMusic = () => fadeTo(0, 2600, () => audio.current?.pause());

  useEffect(() => {
    if (open && !reduce) {
      // opened from "Watch the film" is a click, so sound is allowed: start with it on
      heard.current = false;
      setMute(false);
      if (film) { setGate(null); playMusic(0); }      // opened by a click: sound is allowed
      else {
        // opened by itself: try to start with sound; if the browser refuses, wait for one click
        setGate("checking");
        const a = getAudio();
        clearInterval(fade.current);
        a.volume = 0.85; a.muted = false;
        try { a.currentTime = 0; } catch { /* not loaded yet: starts at 0 anyway */ }
        // wait for the NOIR logo, so its opening pop is always seen in full and on the beat
        whenLogoReady().then(() =>
          a.play()
            .then(() => { heard.current = true; setGate(null); setTime(0); setPlaying(true); })
            .catch(() => { a.pause(); setWaiting(true); setGate(null); setTime(0); setPlaying(true); }),
        );
      }
    }
    if (!open) stopMusic();
  }, [open]); // eslint-disable-line
  useEffect(() => {
    if (!open || reduce || gate) return; // while waiting to start, the gate owns the music
    if (playing) { if (audio.current?.paused && heard.current) playMusic(); } else audio.current?.pause();
  }, [playing]); // eslint-disable-line
  useEffect(() => () => { clearInterval(fade.current); audio.current?.pause(); }, []);

  // browsers hold sound until the visitor's first click, tap or key press:
  // at that moment the music starts from its beginning (unless the visitor switched sound off)
  useEffect(() => {
    if (!open || !waiting) return;
    const go = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-sound-toggle],[data-skip]")) return;
      if (heard.current) return;
      if (mutedRef.current) { setWaiting(false); return; }
      // stays listening until the browser really lets the music play (playMusic clears "waiting" on success)
      playMusic(0);
    };
    // only these count as permission for sound in browsers; touchend/click (not touchstart) is what phones accept
    const evs = ["pointerdown", "pointerup", "click", "touchend", "keydown"] as const;
    evs.forEach((ev) => window.addEventListener(ev, go, { capture: true }));
    return () => evs.forEach((ev) => window.removeEventListener(ev, go, { capture: true }));
  }, [open, waiting]); // eslint-disable-line

  const replay = () => { setTime(0); setPlaying(true); heard.current = false; playMusic(0); };

  // when opened, start from the top (reduced motion: jump to the title card)
  useEffect(() => {
    if (open) { setTime(reduce ? T.total : 0); setPlaying(!reduce && film); sessionStorage.setItem(KEY, "1"); }
  }, [open]); // eslint-disable-line

  // the film clock
  useEffect(() => {
    if (!open || !playing) return;
    // real elapsed time, so the film keeps pace even if frames are dropped
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      const nt = Math.min(T.total, tRef.current + Math.min(dt, 0.25));
      const before = frameKey(tRef.current);
      tRef.current = nt;
      // re-render only when the scene, the look or the collection grid changes (not 20 times a second)
      if (frameKey(nt) !== before || nt >= T.total) setT(nt);
    }, STEP * 1000);
    return () => clearInterval(id);
  }, [open, playing]);

  // on the closing screen, scrolling down (wheel, swipe up, arrow keys) carries on into the home page
  useEffect(() => {
    if (!open || t < T.grid) return;
    let y0 = 0;
    const onWheel = (e: WheelEvent) => { if (e.deltaY > 8) close(); };
    const onTouchStart = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => { if (y0 - e.touches[0].clientY > 40) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowDown" || e.key === "PageDown") close(); };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, t >= T.grid]); // eslint-disable-line

  // load and decode every picture the film uses, at exactly the URLs the scenes ask for,
  // before they are needed, so nothing visibly loads or "paints in" mid-transition
  useEffect(() => { whenLogoReady().then(preloadFilm); }, []);

  const close = (to?: string) => {
    sessionStorage.setItem(KEY, "1");
    sessionStorage.setItem("promo-seen-aw27-launch", "1"); // the film already announced AW27
    setAuto(false);
    setFilm(false);
    if (to) nav(to);
  };

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === " " && t < T.total && !gate) { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, t, gate]); // eslint-disable-line

  const scene = t < T.logo ? "logo" : t < T.runway ? "runway" : t < T.grid ? "grid" : "title";
  const cut = Math.min(RUNWAY.length - 1, Math.floor((t - T.logo) / ((T.runway - T.logo) / RUNWAY.length)));
  const swapped = t >= 10.7;
  const tc = (s: number) => `00:${String(Math.floor(s)).padStart(2, "0")}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="NOIR Autumn / Winter 2027 film"
          className="grain fixed inset-0 z-[120] overflow-clip bg-[#0c0a07] text-ivory"
          exit={{ opacity: 0, transition: { duration: 1.2, ease: [0.4, 0, 0.2, 1] } }}
        >
          {/* ---------- Scenes ---------- */}
          {/* scenes cross-fade (no "wait"), so a cut never stalls on the previous scene's exit */}
          <AnimatePresence>
            {!gate && scene === "logo" && <LogoScene key="logo" />}
            {scene === "runway" && <RunwayScene key="runway" cut={cut} />}
            {scene === "grid" && <GridScene key="grid" swapped={swapped} />}
            {scene === "title" && <TitleScene key="title" onCollection={() => close("/collections/the-quiet-hour")} onLookbook={() => close("/#lookbook")} onReplay={replay} />}
          </AnimatePresence>

          {/* ---------- Golden-hour light over every scene ---------- */}
          {!reduce && !gate && <SunLeak />}


          {/* ---------- Soft vignette ---------- */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(8,6,3,0.6))]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ================= Golden-hour sunlight: a warm leak that drifts across the frame ================= */
function SunLeak() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[15] overflow-clip" aria-hidden="true">
      {/* the low sun: a large warm bloom travelling from the upper right */}
      <motion.div
        className="absolute h-[120vmax] w-[120vmax] rounded-full will-change-transform"
        style={{ background: "radial-gradient(circle, rgba(255,196,120,0.22) 0%, rgba(214,160,86,0.09) 30%, transparent 62%)" }}
        initial={{ x: "35vw", y: "-75vmax", opacity: 0 }}
        animate={{ x: ["35vw", "5vw", "-20vw"], y: ["-75vmax", "-60vmax", "-50vmax"], opacity: [0, 1, 0.85] }}
        transition={{ duration: 13.5, ease: "easeInOut", times: [0, 0.5, 1] }}
      />
      {/* a raking beam through a window */}
      <motion.div
        className="absolute -inset-[20%] will-change-transform"
        style={{ background: "linear-gradient(115deg, transparent 38%, rgba(255,206,140,0.16) 47%, rgba(255,214,160,0.07) 52%, transparent 62%)" }}
        initial={{ x: "-30%", opacity: 0 }}
        animate={{ x: ["-30%", "25%"], opacity: [0, 0.9, 0.9, 0] }}
        transition={{ duration: 13.5, ease: "linear", opacity: { duration: 13.5, times: [0, 0.15, 0.8, 1] } }}
      />
      {/* overall warmth, so blacks lean amber rather than grey */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(182,154,100,0.10),transparent_40%,rgba(120,80,30,0.12))]" />
    </div>
  );
}

/* ================= Scene 1 — the mark pops in and out ================= */
function LogoScene() {
  const tagline = "Elegance, in every detail.";
  return (
    <motion.div className="absolute inset-0 grid place-items-center" exit={{ opacity: 0, transition: { duration: 0.7, ease } }}>
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(214,170,98,0.34),rgba(182,154,100,0.08)_35%,transparent_60%)]"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: [0, 1, 0.8], scale: [0.85, 1.05, 1] }}
        transition={{ duration: 4.3, times: [0, 0.4, 1], ease: "easeOut" }}
      />
      <motion.div
        className="absolute h-px bg-gold/80 shadow-[0_0_14px_rgba(214,170,98,0.8)]"
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: ["0vw", "0vw", "70vw", "70vw", "0vw"], opacity: [0, 0, 1, 1, 0] }}
        transition={{ duration: 4.37, times: [0, 0.06, 0.4, 0.9, 1], ease: "easeInOut" }}
        style={{ top: "calc(50% + 11vw)" }}
      />
      <div className="relative w-[min(78vw,760px)]">
        {/* the name is drawn on from left to right by a soft-edged light, settling as it lands on the beat (1.72 s),
            then a gold sheen travels across the letters and the mark drifts gently forward as it leaves */}
        <motion.div
          className="drop-shadow-[0_0_28px_rgba(214,170,98,0.35)] will-change-transform"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: [0, 0, 1, 1, 0], scale: [1.08, 1.08, 1, 1.03, 1.12] }}
          transition={{ duration: 4.37, times: [0, 0.062, 0.394, 0.9, 1], ease: ["linear", [0.16, 1, 0.3, 1], "linear", [0.4, 0, 0.6, 1]] }}
        >
          <motion.div
            style={{
              WebkitMaskImage: "linear-gradient(90deg, #000 42%, transparent 58%)",
              maskImage: "linear-gradient(90deg, #000 42%, transparent 58%)",
              WebkitMaskSize: "260% 100%",
              maskSize: "260% 100%",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
            }}
            initial={{ WebkitMaskPosition: "100% 0%", maskPosition: "100% 0%" }}
            animate={{ WebkitMaskPosition: ["100% 0%", "100% 0%", "0% 0%"], maskPosition: ["100% 0%", "100% 0%", "0% 0%"] }}
            transition={{ duration: 1.72, times: [0, 0.157, 1], ease: [0.33, 0, 0.2, 1] }}
          >
            <Logo tone="white" className="w-full" />
          </motion.div>
          {/* gold sheen across the letters only (the logo itself is the mask) */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: "linear-gradient(105deg, transparent 35%, rgba(232,196,128,0.9) 50%, transparent 65%)",
              backgroundSize: "300% 100%",
              WebkitMaskImage: "url(/brand/noir-wordmark-white.png)",
              maskImage: "url(/brand/noir-wordmark-white.png)",
              WebkitMaskSize: "100% 100%",
              maskSize: "100% 100%",
            }}
            initial={{ backgroundPosition: "100% 0%", opacity: 0 }}
            animate={{ backgroundPosition: ["100% 0%", "100% 0%", "0% 0%"], opacity: [0, 0, 1, 1, 0] }}
            transition={{ backgroundPosition: { duration: 2.9, times: [0, 0.59, 1], ease: "easeInOut" }, opacity: { duration: 2.9, times: [0, 0.58, 0.62, 0.92, 1] } }}
          />
        </motion.div>
        {/* glint on the star inside the O */}
        <motion.div
          className="absolute top-[47%] left-[41%] -translate-x-1/2 -translate-y-1/2"
          initial={{ scale: 0, rotate: 0, opacity: 0 }}
          animate={{ scale: [0, 2.6, 0], rotate: [0, 90, 180], opacity: [0, 1, 0] }}
          transition={{ duration: 1.1, delay: 1.17, ease: "easeInOut" }}
        >
          <Star className="h-6 w-6 drop-shadow-[0_0_14px_rgba(214,170,98,0.95)]" />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ================= Scene 2 — runway walk-in ================= */
function RunwayScene({ cut }: { cut: number }) {
  const r = RUNWAY[cut];
  return (
    <motion.div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,#2a1f12,#0c0a07_60%)]" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.7, ease } }} exit={{ opacity: 0, transition: { duration: 0.8, ease } }}>
      {/* kinetic type behind the model */}
      <div className="absolute inset-0 flex flex-col justify-between overflow-hidden py-[1vh] opacity-[0.16]" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => (
          <motion.p
            key={row}
            className="display flex w-max whitespace-nowrap text-[22vh] leading-none text-transparent will-change-transform [-webkit-text-stroke:1px_#D6AA62]"
            style={{ marginLeft: `${-row * 14}vh` }}
            initial={{ x: "-50%" }}
            animate={{ x: "0%" }}
            transition={{ duration: 14, ease: "linear", repeat: Infinity, repeatType: "loop" }}
          >
            <span className="pr-[0.3em]">NOIR NOIR NOIR NOIR NOIR NOIR</span>
            <span className="pr-[0.3em]">NOIR NOIR NOIR NOIR NOIR NOIR</span>
          </motion.p>
        ))}
      </div>

      {/* the walk: each look enters from the side with a walking cadence */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="sunlight relative h-[74vh] aspect-[3/4] max-w-[86vw] overflow-hidden shadow-[0_40px_120px_-30px_rgba(214,160,86,0.35)]">
          <AnimatePresence initial={false}>
            <motion.div
              key={r.photo}
              className="absolute inset-0"
              initial={{ x: "22%", opacity: 0 }}
              animate={{ x: "0%", opacity: 1 }}
              exit={{ x: "-10%", opacity: 0, transition: { duration: 0.7, ease } }}
              transition={{ duration: 0.8, ease }}
            >
              <motion.img
                src={photoUrl(r.photo, 900, 1200, 78)}
                alt={r.alt}
                decoding="async"
                className="editorial h-full w-full object-cover will-change-transform"
                initial={{ scale: 1.2 }}
                animate={{ scale: 1.04, y: [0, -7, 0, -7, 0, -7, 0] }}
                transition={{ scale: { duration: 1.4, ease: "easeOut" }, y: { duration: 1.4, ease: "easeInOut" } }}
              />
            </motion.div>
          </AnimatePresence>
          {/* flash cut — warm, like a camera catching the sun */}
          <motion.div key={`f${cut}`} className="pointer-events-none absolute inset-0 z-[2] bg-[#ffe2b0]" initial={{ opacity: cut === 0 ? 0 : 0.22 }} animate={{ opacity: 0 }} transition={{ duration: 0.7, ease: "easeOut" }} />
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      </div>
    </motion.div>
  );
}

/* ================= Scene 3 — multi-screen collections ================= */
function GridScene({ swapped }: { swapped: boolean }) {
  const panels = useMemo(() => CAMPAIGNS.slice(0, 5), []);
  const pans = [
    { x: ["-4%", "4%"], y: ["0%", "0%"] },
    { x: ["0%", "0%"], y: ["4%", "-4%"] },
    { x: ["4%", "-4%"], y: ["0%", "0%"] },
    { x: ["0%", "0%"], y: ["-4%", "4%"] },
    { x: ["-3%", "3%"], y: ["3%", "-3%"] },
  ];
  return (
    <motion.div className="absolute inset-0 grid grid-cols-2 gap-1 p-1 md:grid-cols-5" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.9, ease } }}>
      {panels.map((c, k) => {
        const photo = swapped ? c.gallery[0].photo : c.hero.photo;
        return (
          <motion.figure
            key={c.id}
            className={`sunlight relative overflow-hidden ${k === 4 ? "col-span-2 md:col-span-1" : ""}`}
            initial={{ clipPath: k % 2 ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0% 0)" }}
            transition={{ duration: 1, ease, delay: k * 0.14 }}
          >
            <AnimatePresence>
              <motion.img
                key={photo}
                src={photoUrl(photo, 700, 1000, 72)}
                alt={swapped ? c.gallery[0].alt : c.hero.alt}
                decoding="async"
                className="editorial absolute inset-[-6%] h-[112%] w-[112%] object-cover will-change-transform"
                initial={{ opacity: 0, scale: 1.15, x: pans[k].x[0], y: pans[k].y[0] }}
                animate={{ opacity: 1, scale: 1.02, x: pans[k].x[1], y: pans[k].y[1] }}
                exit={{ opacity: 0, transition: { duration: 0.6 } }}
                transition={{ opacity: { duration: 0.6 }, default: { duration: 4.5, ease: "linear" } }}
              />
            </AnimatePresence>
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/70 via-black/5 to-black/20" />
            <motion.figcaption className="absolute inset-x-3 bottom-3 z-[3] md:inset-x-4 md:bottom-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + k * 0.14, duration: 0.7 }}>
              <p className="label-sm truncate text-champagne">{c.season.split(" — ")[0]}</p>
              <p className="display mt-1 text-xl leading-tight md:text-3xl">{c.title} <span className="italic text-champagne">{c.accent}</span></p>
            </motion.figcaption>
          </motion.figure>
        );
      })}
    </motion.div>
  );
}

/* ================= Scene 4 — title card ================= */
function TitleScene({ onCollection, onLookbook, onReplay }: { onCollection: () => void; onLookbook: () => void; onReplay: () => void }) {
  return (
    <motion.div className="sunlight absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
      <motion.img
        src={photoUrl(60, 1800, 1200, 80)}
        srcSet={`${photoUrl(60, 900, 1300)} 900w, ${photoUrl(60, 1800, 1200, 80)} 1800w`}
        sizes="100vw"
        alt="Model in a long black wool coat and wide-brimmed hat"
        className="editorial absolute inset-0 h-full w-full object-cover object-[50%_25%]"
        initial={{ scale: 1.2 }}
        animate={{ scale: 1.04 }}
        transition={{ duration: 8, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* late sun through the frame, warm on the right, falling to black for the copy */}
      <div className="absolute inset-0 z-[2] bg-[radial-gradient(70%_60%_at_85%_10%,rgba(255,196,120,0.30),transparent_60%)] mix-blend-screen" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/90 via-black/60 to-black/10 md:from-black/85 md:via-black/35" />
      <motion.div className="absolute inset-x-0 bottom-0 z-[3] px-6 pb-10 md:px-14 md:pb-14" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } } }}>
        <motion.div variants={rise} className="mb-8 w-40 md:w-56"><Logo tone="white" className="w-full" /></motion.div>
        <motion.p variants={rise} className="label flex items-center gap-3 text-champagne"><Star className="h-3 w-3" /> Autumn / Winter 2027</motion.p>
        <motion.h2 variants={rise} className="display mt-4 text-6xl leading-[0.9] md:text-[8.5rem]">The Quiet <span className="italic text-champagne">Hour.</span></motion.h2>
        <motion.p variants={rise} className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/80">Long coats, wide brims and black wool for the coldest months. The new collection is now in store.</motion.p>
        <motion.div variants={rise} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button autoFocus onClick={onCollection} className="btn btn-ivory min-w-[230px]">Discover the collection</button>
          <button onClick={onLookbook} className="btn btn-line min-w-[230px] border-ivory/60 text-ivory hover:!border-ivory hover:!bg-ivory hover:!text-ink">Discover the lookbook</button>
          <button onClick={onReplay} className="label-sm u-link mt-2 flex items-center gap-2 self-start text-ivory/70 sm:mt-0 sm:ml-4 sm:self-center"><RotateCcw size={12} /> Replay film</button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

const rise = { h: { opacity: 0, y: 30 }, s: { opacity: 1, y: 0, transition: { duration: 1, ease } } };
