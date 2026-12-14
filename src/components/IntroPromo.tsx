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
  tRef.current = t;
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
        a.play()
          .then(() => { heard.current = true; setGate(null); setT(0); setPlaying(true); })
          .catch(() => { a.pause(); setWaiting(true); setGate(null); setT(0); setPlaying(true); });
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

  const replay = () => { setT(0); setPlaying(true); heard.current = false; playMusic(0); };

  // when opened, start from the top (reduced motion: jump to the title card)
  useEffect(() => {
    if (open) { setT(reduce ? T.total : 0); setPlaying(!reduce && film); sessionStorage.setItem(KEY, "1"); }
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
      setT((x) => Math.min(T.total, +(x + Math.min(dt, 0.25)).toFixed(2)));
    }, STEP * 1000);
    return () => clearInterval(id);
  }, [open, playing]);

  // warm the image cache before each scene needs it
  useEffect(() => {
    if (!open) return;
    [...RUNWAY.map((r) => r.photo), ...CAMPAIGNS.slice(0, 5).flatMap((c) => [c.hero.photo, c.gallery[0].photo]), 60].forEach((p) => {
      const im = new Image();
      im.src = photoUrl(p, 900, 1200, 75);
    });
  }, [open]);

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
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 1.1, ease } }}
        >
          {/* ---------- Scenes ---------- */}
          {/* scenes cross-fade (no "wait"), so a cut never stalls on the previous scene's exit */}
          <AnimatePresence>
            {!gate && scene === "logo" && <LogoScene key="logo" />}
            {scene === "runway" && <RunwayScene key="runway" cut={cut} />}
            {scene === "grid" && <GridScene key="grid" swapped={swapped} />}
            {scene === "title" && <TitleScene key="title" onCollection={() => close("/collections/the-quiet-hour")} onEnter={() => close()} onReplay={replay} />}
          </AnimatePresence>

          {/* ---------- Golden-hour light over every scene ---------- */}
          {!reduce && !gate && <SunLeak />}


          {/* ---------- Cinematic chrome: vignette + letterbox + player ---------- */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(8,6,3,0.6))]" />
          <motion.div initial={{ height: "50vh" }} animate={{ height: "7vh" }} transition={{ duration: 1.2, ease }} className="absolute inset-x-0 top-0 z-30 flex items-end justify-between bg-black px-5 pb-2 md:px-10">
            <span className="label-sm text-champagne/70">NOIR — AW27 Film</span>
            <div className="flex items-center gap-5">
              <button data-skip onClick={() => close()} className="label-sm u-link text-ivory/80 hover:text-ivory">Skip film</button>
            </div>
          </motion.div>
          <motion.div initial={{ height: "50vh" }} animate={{ height: "7vh" }} transition={{ duration: 1.2, ease }} className="absolute inset-x-0 bottom-0 z-30 flex items-start gap-4 bg-black px-5 pt-3 md:px-10">
            {t < T.total ? (
              <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause film" : "Play film"} className="text-ivory/80 hover:text-ivory">
                {playing ? <Pause size={14} /> : <Play size={14} />}
              </button>
            ) : (
              <button onClick={replay} aria-label="Replay film" className="text-ivory/80 hover:text-ivory"><RotateCcw size={14} /></button>
            )}
            <span className="label-sm tabular-nums text-ivory/60">{tc(t)} / {tc(T.total)}</span>
            <div className="relative mt-[7px] h-px flex-1 bg-ivory/15">
              <div className="absolute inset-y-0 left-0 bg-gold" style={{ width: `${(t / T.total) * 100}%` }} />
              {[T.logo, T.runway, T.grid].map((m) => <span key={m} className="absolute -top-[2px] h-[5px] w-px bg-ivory/40" style={{ left: `${(m / T.total) * 100}%` }} />)}
            </div>
            <span className="label-sm hidden text-ivory/60 sm:inline">{{ logo: "The house", runway: "The runway", grid: "The collections", title: "The Quiet Hour" }[scene]}</span>
          </motion.div>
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
        className="absolute h-[120vmax] w-[120vmax] rounded-full mix-blend-screen"
        style={{ background: "radial-gradient(circle, rgba(255,196,120,0.32) 0%, rgba(214,160,86,0.14) 30%, transparent 62%)" }}
        initial={{ x: "35vw", y: "-75vmax", opacity: 0 }}
        animate={{ x: ["35vw", "5vw", "-20vw"], y: ["-75vmax", "-60vmax", "-50vmax"], opacity: [0, 1, 0.85] }}
        transition={{ duration: 13.5, ease: "easeInOut", times: [0, 0.5, 1] }}
      />
      {/* a raking beam through a window */}
      <motion.div
        className="absolute -inset-[20%] mix-blend-soft-light"
        style={{ background: "linear-gradient(115deg, transparent 38%, rgba(255,206,140,0.45) 47%, rgba(255,214,160,0.2) 52%, transparent 62%)" }}
        initial={{ x: "-30%", opacity: 0 }}
        animate={{ x: ["-30%", "25%"], opacity: [0, 0.9, 0.9, 0] }}
        transition={{ duration: 13.5, ease: "linear", opacity: { duration: 13.5, times: [0, 0.15, 0.8, 1] } }}
      />
      {/* overall warmth, so blacks lean amber rather than grey */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(182,154,100,0.10),transparent_40%,rgba(120,80,30,0.12))] mix-blend-overlay" />
    </div>
  );
}

/* ================= Scene 1 — the mark pops in and out ================= */
function LogoScene() {
  const tagline = "Elegance, in every detail.";
  return (
    <motion.div className="absolute inset-0 grid place-items-center" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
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
        <motion.div
          initial={{ opacity: 0, scale: 0.7, filter: "blur(18px)" }}
          animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.7, 0.7, 1, 1.04, 1.5], filter: ["blur(18px)", "blur(18px)", "blur(0px)", "blur(0px)", "blur(14px)"] }}
          transition={{ duration: 4.37, times: [0, 0.062, 0.394, 0.9, 1], ease: ["linear", [0.16, 1, 0.3, 1], "linear", [0.55, 0, 0.75, 0.2]] }}
          className="drop-shadow-[0_0_28px_rgba(214,170,98,0.35)]"
        >
          <Logo tone="white" className="w-full" />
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
      <p className="absolute top-[calc(50%+13vw)] flex text-[10px] tracking-[0.42em] uppercase text-champagne md:text-xs" aria-label={tagline}>
        {tagline.split("").map((ch, i) => (
          <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, y: 8 }} animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, -6] }} transition={{ duration: 2.5, delay: 1.8 + i * 0.022, times: [0, 0.22, 0.8, 1] }}>
            {ch === " " ? "\u00A0" : ch}
          </motion.span>
        ))}
      </p>
    </motion.div>
  );
}

/* ================= Scene 2 — runway walk-in ================= */
function RunwayScene({ cut }: { cut: number }) {
  const r = RUNWAY[cut];
  return (
    <motion.div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,#2a1f12,#0c0a07_60%)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
      {/* kinetic type behind the model */}
      <div className="absolute inset-0 flex flex-col justify-center gap-[2vh] overflow-hidden opacity-[0.16]" aria-hidden="true">
        {[0, 1, 2].map((row) => (
          <motion.p
            key={row}
            className="display whitespace-nowrap text-[22vh] leading-none text-transparent [-webkit-text-stroke:1px_#D6AA62]"
            initial={{ x: row % 2 ? "-30%" : "0%" }}
            animate={{ x: row % 2 ? "0%" : "-30%" }}
            transition={{ duration: 4.2, ease: "linear" }}
          >
            NOIR NOIR NOIR NOIR NOIR NOIR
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
              exit={{ x: "-12%", opacity: 0, transition: { duration: 0.35 } }}
              transition={{ duration: 0.75, ease }}
            >
              <motion.img
                src={photoUrl(r.photo, 900, 1200, 78)}
                alt={r.alt}
                className="editorial h-full w-full object-cover"
                initial={{ scale: 1.2 }}
                animate={{ scale: 1.04, y: [0, -7, 0, -7, 0, -7, 0] }}
                transition={{ scale: { duration: 1.4, ease: "easeOut" }, y: { duration: 1.4, ease: "easeInOut" } }}
              />
            </motion.div>
          </AnimatePresence>
          {/* flash cut — warm, like a camera catching the sun */}
          <motion.div key={`f${cut}`} className="pointer-events-none absolute inset-0 z-[2] bg-[#ffe2b0]" initial={{ opacity: cut === 0 ? 0 : 0.5 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} />
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <AnimatePresence mode="wait">
            <motion.div key={r.look} className="absolute inset-x-4 bottom-4 z-[3]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, delay: 0.25 }}>
              <p className="label-sm text-champagne">{r.look}</p>
              <p className="display mt-1 text-2xl md:text-3xl">{r.piece}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="label-sm absolute top-1/2 left-5 -translate-y-1/2 text-champagne/60 [writing-mode:vertical-rl] md:left-10">Autumn / Winter 2027</p>
      <p className="label-sm absolute top-1/2 right-5 -translate-y-1/2 rotate-180 text-champagne/60 [writing-mode:vertical-rl] md:right-10">The runway</p>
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
    <motion.div className="absolute inset-x-0 top-[7vh] bottom-[7vh] grid grid-cols-2 gap-1 p-1 md:grid-cols-5" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.5 } }}>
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
                className="editorial absolute inset-[-6%] h-[112%] w-[112%] object-cover"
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
function TitleScene({ onCollection, onEnter, onReplay }: { onCollection: () => void; onEnter: () => void; onReplay: () => void }) {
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
      <motion.div className="absolute inset-x-0 bottom-[7vh] z-[3] px-6 pb-10 md:px-14 md:pb-14" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } } }}>
        <motion.div variants={rise} className="mb-8 w-40 md:w-56"><Logo tone="white" className="w-full" /></motion.div>
        <motion.p variants={rise} className="label flex items-center gap-3 text-champagne"><Star className="h-3 w-3" /> Autumn / Winter 2027</motion.p>
        <motion.h2 variants={rise} className="display mt-4 text-6xl leading-[0.9] md:text-[8.5rem]">The Quiet <span className="italic text-champagne">Hour.</span></motion.h2>
        <motion.p variants={rise} className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/80">Long coats, wide brims and black wool for the coldest months. The new collection is now in store.</motion.p>
        <motion.div variants={rise} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button autoFocus onClick={onCollection} className="btn btn-ivory min-w-[230px]">Discover the collection</button>
          <button onClick={onEnter} className="btn btn-line min-w-[230px] border-ivory/60 text-ivory hover:!border-ivory hover:!bg-ivory hover:!text-ink">Enter the boutique</button>
          <button onClick={onReplay} className="label-sm u-link mt-2 flex items-center gap-2 self-start text-ivory/70 sm:mt-0 sm:ml-4 sm:self-center"><RotateCcw size={12} /> Replay film</button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

const rise = { h: { opacity: 0, y: 30 }, s: { opacity: 1, y: 0, transition: { duration: 1, ease } } };
