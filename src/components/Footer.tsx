import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "../store/shop";
import { Logo, Star } from "./primitives";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm({ tone = "ink", compact = false }: { tone?: "ink" | "ivory"; compact?: boolean }) {
  const subscribed = useShop((s) => s.subscribed);
  const subscribe = useShop((s) => s.subscribe);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("Enter an email address like name@example.com.");
    if (!consent) return setError("Tick the box to agree to receive emails from NOIR.");
    setError(null);
    subscribe(email.trim());
  };

  return (
    <AnimatePresence mode="wait">
      {subscribed ? (
        <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-3" role="status">
          <Star className="mt-1.5 h-3 w-3 shrink-0" />
          <p className="text-sm leading-relaxed">
            {subscribed} is on the list in this browser. Connect an email provider (see README) to send real invitations.
          </p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} noValidate className="w-full" exit={{ opacity: 0 }}>
          <div className={`flex items-end gap-4 ${compact ? "" : "md:gap-6"}`}>
            <label className="flex-1">
              <span className="sr-only">Email address</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Your email address"
                className={`field ${tone === "ivory" ? "border-ivory/30 text-ivory placeholder:text-ivory/50 focus:border-ivory" : "placeholder:text-ink/40"}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error && !EMAIL.test(email)}
              />
            </label>
            <button className={`label u-link-on u-link pb-3 ${tone === "ivory" ? "text-ivory" : ""}`}>Subscribe</button>
          </div>
          <label className={`mt-4 flex items-start gap-3 text-xs leading-relaxed ${tone === "ivory" ? "text-ivory/70" : "text-ink/60"}`}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#B69A64]" />
            I agree to receive emails about collections and events. Unsubscribe at any time.
          </label>
          {error && <p className="field-error" role="alert">{error}</p>}
        </motion.form>
      )}
    </AnimatePresence>
  );
}

const COLS: { h: string; links: [string, string][] }[] = [
  { h: "The house", links: [["About NOIR", "/about"], ["The art of timeless dressing", "/story"], ["Lookbook", "/#lookbook"], ["Contact", "/info/contact"]] },
  { h: "Client care", links: [["Customer care", "/info/customer-care"], ["Shipping and delivery", "/info/shipping"], ["Returns and exchanges", "/info/returns"], ["Size guide", "/info/size-guide"], ["Track order", "/account/orders"]] },
  { h: "Legal", links: [["Privacy policy", "/info/privacy"], ["Terms and conditions", "/info/terms"]] },
];

export function Footer() {
  return (
    <footer className="bg-ink text-ivory">
      <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-10 md:px-10">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo tone="white" lockup className="w-56 md:w-64" />
            <p className="mt-10 mb-5 max-w-sm text-sm text-ivory/70">Receive first access to new collections and private appointments.</p>
            <NewsletterForm tone="ivory" compact />
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
            {COLS.map((c) => (
              <div key={c.h}>
                <p className="label mb-6 text-gold">{c.h}</p>
                <ul className="grid gap-3 text-sm text-ivory/80">
                  {c.links.map(([l, to]) => (
                    <li key={l}><Link to={to} className="u-link hover:text-ivory">{l}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="label mb-6 text-gold">Follow</p>
              <ul className="grid gap-3 text-sm text-ivory/80">
                <li><a className="u-link" href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a></li>
                <li><a className="u-link" href="https://www.pinterest.com/" target="_blank" rel="noreferrer">Pinterest</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-20 flex flex-col gap-4 border-t border-ivory/15 pt-8 text-[11px] tracking-[0.18em] text-ivory/50 uppercase md:flex-row md:items-center md:justify-between">
          <p>© 2026 NOIR. Elegance, in every detail.</p>
          <p>India · ₹ INR · Demo storefront — no payments processed</p>
        </div>
      </div>
    </footer>
  );
}
