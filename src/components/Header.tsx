import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronRight } from "lucide-react";
import { DEPARTMENTS, type Department } from "../data/catalog";
import { useShop, useUI } from "../store/shop";
import { Img, Logo, useEscape, useFocusTrap, useScrollLock } from "./primitives";

export function AnnouncementBar() {
  return (
    <div className="relative z-50 bg-ink text-ivory">
      <div className="mx-auto flex h-8 max-w-[1600px] items-center justify-between px-5 text-[10px] tracking-[0.2em] uppercase md:px-10">
        <p className="truncate"><span className="sm:hidden">Complimentary delivery above ₹5,000</span><span className="hidden sm:inline">Complimentary delivery on orders above ₹5,000</span></p>
        <nav aria-label="Service" className="hidden items-center gap-6 sm:flex">
          <Link className="u-link opacity-80 hover:opacity-100" to="/account/orders">Track order</Link>
          <Link className="u-link opacity-80 hover:opacity-100" to="/about">About</Link>
          <Link className="u-link opacity-80 hover:opacity-100" to="/info/customer-care">Help</Link>
        </nav>
      </div>
    </div>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState<Department | null>(null);
  const bagCount = useShop((s) => s.bag.reduce((n, l) => n + l.qty, 0));
  const wishCount = useShop((s) => s.wishlist.length);
  const { setBag, setSearch, setMenu } = useUI();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMega(null); }, [pathname]);

  const solid = !overHero || scrolled || !!mega;

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        solid ? "border-b border-ink/10 bg-ivory/95 backdrop-blur-md" : "border-b border-transparent bg-transparent"
      }`}
      onMouseLeave={() => setMega(null)}
    >
      <div className="mx-auto grid h-[var(--header-h)] max-w-[1600px] grid-cols-[1fr_auto_1fr] gap-6 items-center px-5 md:px-10">
        {/* Left */}
        <div className="flex items-center gap-7">
          <button className="-ml-2 p-2 lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu size={20} strokeWidth={1.25} />
          </button>
          <nav aria-label="Primary" className="hidden min-w-0 lg:block">
            <ul className="flex gap-5 xl:gap-8">
              {DEPARTMENTS.map((d) => (
                <li key={d.id} onMouseEnter={() => setMega(d)}>
                  <NavLink
                    to={d.id === "collections" ? "/collections" : `/shop/${d.id}`}
                    className={({ isActive }) => `label u-link py-6 tracking-[0.16em] xl:tracking-[0.22em] ${isActive ? "is-active" : ""}`}
                    onFocus={() => setMega(d)}
                    aria-expanded={mega?.id === d.id}
                  >
                    {d.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* Centre */}
        <Link to="/" aria-label="NOIR home" className="block">
          <Logo className={`h-6 w-auto transition-all duration-500 md:h-8 ${!solid ? "md:h-9" : ""}`} />
        </Link>
        {/* Right */}
        <div className="flex items-center justify-end gap-1 md:gap-5">
          <button onClick={() => setSearch(true)} className="flex items-center gap-2 p-2" aria-label="Search">
            <Search size={18} strokeWidth={1.25} />
            <span className="label hidden xl:inline">Search</span>
          </button>
          <Link to="/account" className="hidden p-2 md:block" aria-label="Account">
            <User size={18} strokeWidth={1.25} />
          </Link>
          <Link to="/wishlist" className="relative hidden p-2 sm:block" aria-label={`Wishlist, ${wishCount} items`}>
            <Heart size={18} strokeWidth={1.25} />
            {wishCount > 0 && <span className="absolute top-1 right-0.5 h-1.5 w-1.5 rounded-full bg-gold" />}
          </Link>
          <button onClick={() => setBag(true)} className="flex items-center gap-2 p-2" aria-label={`Shopping bag, ${bagCount} items`}>
            <ShoppingBag size={18} strokeWidth={1.25} />
            <span className="label tabular-nums">{bagCount > 0 ? `(${bagCount})` : ""}</span>
          </button>
        </div>
      </div>

      {/* Mega menu */}
      <AnimatePresence>
        {mega && (
          <motion.div
            key="mega"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full hidden border-b border-ink/10 bg-ivory lg:block"
          >
            <div className="mx-auto grid max-w-[1600px] grid-cols-12 gap-10 px-10 py-12">
              <div className="col-span-3">
                <p className="label mb-6 text-ink/50">{mega.label}</p>
                <ul className="grid gap-3">
                  <li>
                    <Link to={mega.id === "collections" ? "/collections" : `/shop/${mega.id}`} className="display u-link text-2xl">{mega.id === "collections" ? "All campaigns" : "View all"}</Link>
                  </li>
                  {mega.categories.map((c, i) => (
                    <motion.li key={c.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i + 0.1 }}>
                      <Link to={`/shop/${mega.id}/${c.id}`} className="display u-link text-2xl">{c.label}</Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
              <p className="col-span-3 max-w-xs self-end font-display text-xl leading-snug text-ink/70 italic">{mega.intro}</p>
              {mega.feature.map((f, i) => (
                <Link key={f.to} to={f.to} className="group col-span-3">
                  <Img photo={f.photo} alt={f.title} ratio={1.25} className="aspect-[4/5]" imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-105" editorial={i === 0} sizes="20vw" />
                  <p className="label mt-4">{f.title}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function MobileMenu() {
  const { menuOpen, setMenu, setSearch } = useUI();
  const [dept, setDept] = useState<Department | null>(null);
  const close = () => { setMenu(false); setDept(null); };
  useScrollLock(menuOpen);
  useEscape(menuOpen, close);
  const trap = useFocusTrap(menuOpen);
  const { pathname } = useLocation();
  useEffect(() => { close(); }, [pathname]); // eslint-disable-line

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/40" onClick={close} />
          <motion.div
            ref={trap}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-full max-w-md flex-col bg-ivory"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex h-16 items-center justify-between border-b border-ink/10 px-5">
              <Logo className="h-6 w-auto" />
              <button onClick={close} aria-label="Close menu" className="p-2" data-autofocus>
                <X size={20} strokeWidth={1.25} />
              </button>
            </div>
            <div className="relative flex-1 overflow-y-auto">
              <AnimatePresence mode="wait" initial={false}>
                {!dept ? (
                  <motion.div key="root" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} className="px-5 py-8">
                    <ul className="grid gap-2">
                      {DEPARTMENTS.map((d) => (
                        <li key={d.id}>
                          <button onClick={() => setDept(d)} className="display flex w-full items-center justify-between py-2 text-[2.6rem]">
                            {d.label}
                            <ChevronRight size={18} strokeWidth={1} />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-10 grid gap-4 border-t border-ink/10 pt-8 text-sm">
                      <button className="label text-left" onClick={() => { close(); setSearch(true); }}>Search</button>
                      <Link className="label" to="/wishlist">Wishlist</Link>
                      <Link className="label" to="/account">Account</Link>
                      <Link className="label" to="/account/orders">Track order</Link>
                      <Link className="label" to="/about">About</Link>
                      <Link className="label" to="/info/customer-care">Help</Link>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key={dept.id} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 30, opacity: 0 }} className="px-5 py-6">
                    <button onClick={() => setDept(null)} className="label mb-6 text-ink/60">← All</button>
                    <Link to={`/shop/${dept.id}`} className="group mb-6 block">
                      <Img photo={dept.cover} alt={dept.label} ratio={0.6} className="aspect-[5/3]" editorial sizes="100vw" />
                      <p className="display mt-3 text-3xl">{dept.label}</p>
                    </Link>
                    <ul className="grid">
                      {dept.categories.map((c) => (
                        <li key={c.id} className="border-b border-ink/10">
                          <Link to={`/shop/${dept.id}/${c.id}`} className="flex items-center justify-between py-4 text-[15px]">
                            {c.label}
                            <ChevronRight size={14} strokeWidth={1} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
