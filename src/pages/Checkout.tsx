import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Info } from "lucide-react";
import { productById } from "../data/products";
import { SHIPPING } from "../data/content";
import { formatINR, totals } from "../lib/commerce";
import { useShop } from "../store/shop";
import { Img, Star } from "../components/primitives";

const STATES = ["Andhra Pradesh", "Delhi", "Goa", "Gujarat", "Haryana", "Karnataka", "Kerala", "Maharashtra", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal", "Other"];

type Form = { email: string; phone: string; first: string; last: string; address: string; address2: string; city: string; state: string; pin: string; method: "standard" | "express"; payment: "upi" | "card" | "cod" };

const rules: Partial<Record<keyof Form, (v: string) => string | null>> = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : "Enter an email address like name@example.com."),
  phone: (v) => (/^(\+91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/\s/g, "")) ? null : "Enter a 10-digit Indian mobile number."),
  first: (v) => (v.trim() ? null : "Enter your first name."),
  last: (v) => (v.trim() ? null : "Enter your last name."),
  address: (v) => (v.trim().length >= 6 ? null : "Enter your street address."),
  city: (v) => (v.trim() ? null : "Enter your city."),
  state: (v) => (v ? null : "Choose your state."),
  pin: (v) => (/^[1-9]\d{5}$/.test(v) ? null : "Enter a 6-digit PIN code."),
};

export default function Checkout() {
  const { bag, discount, placeOrder } = useShop();
  const nav = useNavigate();
  const [f, setF] = useState<Form>({ email: "", phone: "", first: "", last: "", address: "", address2: "", city: "", state: "", pin: "", method: "standard", payment: "upi" });
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [ack, setAck] = useState(false);
  const [ackErr, setAckErr] = useState(false);
  const t = totals(bag, discount, f.method);

  const upd = (k: keyof Form, v: string) => {
    setF((s) => ({ ...s, [k]: v }));
    if (touched[k] && rules[k]) setErr((e) => ({ ...e, [k]: rules[k]!(v) ?? undefined }));
  };
  const blur = (k: keyof Form) => { setTouched((s) => ({ ...s, [k]: true })); if (rules[k]) setErr((e) => ({ ...e, [k]: rules[k]!(f[k]) ?? undefined })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const all: typeof err = {};
    (Object.keys(rules) as (keyof Form)[]).forEach((k) => { const m = rules[k]!(f[k]); if (m) all[k] = m; });
    setErr(all);
    setTouched(Object.fromEntries(Object.keys(rules).map((k) => [k, true])));
    setAckErr(!ack);
    const first = Object.keys(all)[0];
    if (first) { document.getElementById(`f-${first}`)?.focus(); return; }
    if (!ack) return;
    const id = `NR${Date.now().toString().slice(-8)}`;
    placeOrder({ id, createdAt: new Date().toISOString(), lines: bag, total: t.total, email: f.email, name: `${f.first} ${f.last}`, city: f.city, shipping: f.method, payment: f.payment });
    nav(`/order/${id}`, { replace: true });
  };

  if (bag.length === 0) {
    return (
      <div className="mx-auto grid min-h-[60vh] max-w-xl place-items-center px-5 py-24 text-center">
        <div>
          <Star className="mx-auto h-5 w-5" />
          <h1 className="display mt-6 text-5xl">Your bag is empty</h1>
          <p className="mt-4 text-sm text-ink/60">Add a piece to your bag to check out.</p>
          <Link to="/shop/collections/new-arrivals" className="btn btn-ink mt-8">Shop new arrivals</Link>
        </div>
      </div>
    );
  }

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="label-sm text-ink/60">{label}</span>
      <input id={`f-${k}`} className="field" value={f[k]} onChange={(e) => upd(k, e.target.value)} onBlur={() => blur(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} {...props} />
      {err[k] && <p id={`e-${k}`} className="field-error">{err[k]}</p>}
    </label>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-12 md:px-10 md:py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-5xl md:text-7xl">Checkout</h1>
        <p className="flex items-center gap-2 text-xs text-ink/60"><Lock size={13} /> Demo checkout — no payment will be taken</p>
      </div>
      <div role="note" className="mb-12 flex gap-3 border border-gold/50 bg-white px-5 py-4 text-sm text-ink/75">
        <Info size={16} className="mt-0.5 shrink-0 text-gold" />
        <p>This storefront runs in demo mode. Placing an order saves it in your browser only; nothing is charged or shipped. To take real payments, connect Razorpay or Stripe with <code className="text-xs">VITE_PAYMENT_PROVIDER</code> and a server-side order endpoint (see README).</p>
      </div>
      <form onSubmit={submit} noValidate className="grid gap-16 lg:grid-cols-12">
        <div className="grid gap-14 lg:col-span-7">
          <Step n="1" title="Contact information">
            <div className="grid gap-6 sm:grid-cols-2">
              {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
              {field("phone", "Mobile number", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "98765 43210" })}
            </div>
          </Step>
          <Step n="2" title="Delivery address">
            <div className="grid gap-6 sm:grid-cols-2">
              {field("first", "First name", { autoComplete: "given-name" })}
              {field("last", "Last name", { autoComplete: "family-name" })}
              <div className="sm:col-span-2">{field("address", "Address", { autoComplete: "address-line1" })}</div>
              <div className="sm:col-span-2">{field("address2", "Apartment, floor (optional)", { autoComplete: "address-line2" })}</div>
              {field("city", "City", { autoComplete: "address-level2" })}
              <label className="block">
                <span className="label-sm text-ink/60">State</span>
                <select id="f-state" className="field" value={f.state} onChange={(e) => upd("state", e.target.value)} onBlur={() => blur("state")} aria-invalid={!!err.state}>
                  <option value="">Select</option>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
                {err.state && <p className="field-error">{err.state}</p>}
              </label>
              {field("pin", "PIN code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
            </div>
          </Step>
          <Step n="3" title="Shipping method">
            <div className="grid gap-3">
              {([["standard", "Standard delivery", "3–5 working days", t.subtotal - t.discount >= SHIPPING.freeAbove ? "Complimentary" : formatINR(SHIPPING.standard)], ["express", "Express delivery", "1–2 working days, metro cities", formatINR(SHIPPING.express)]] as const).map(([id, l, d, price]) => (
                <label key={id} className={`flex cursor-pointer items-center justify-between gap-4 border px-5 py-4 transition-colors ${f.method === id ? "border-ink" : "border-ink/15 hover:border-ink/40"}`}>
                  <span className="flex items-center gap-4">
                    <input type="radio" name="method" checked={f.method === id} onChange={() => upd("method", id)} className="accent-[#111111]" />
                    <span><span className="block text-sm font-medium">{l}</span><span className="text-xs text-ink/60">{d}</span></span>
                  </span>
                  <span className="text-sm tabular-nums">{price}</span>
                </label>
              ))}
            </div>
          </Step>
          <Step n="4" title="Payment">
            <div className="grid gap-3">
              {([["upi", "UPI", "Google Pay, PhonePe, Paytm and other UPI apps"], ["card", "Credit or debit card", "Visa, Mastercard, RuPay, Amex"], ["cod", "Cash on delivery", "Available on orders up to ₹50,000"]] as const).map(([id, l, d]) => (
                <label key={id} className={`flex cursor-pointer items-center gap-4 border px-5 py-4 transition-colors ${f.payment === id ? "border-ink" : "border-ink/15 hover:border-ink/40"}`}>
                  <input type="radio" name="payment" checked={f.payment === id} onChange={() => upd("payment", id)} className="accent-[#111111]" />
                  <span><span className="block text-sm font-medium">{l}</span><span className="text-xs text-ink/60">{d}</span></span>
                </label>
              ))}
              <p className="mt-2 text-xs leading-relaxed text-ink/60">In a live store, UPI and card details are entered in the payment provider’s secure window, never on this page. Demo mode does not open a payment window.</p>
            </div>
            <label className="mt-8 flex items-start gap-3 text-sm">
              <input type="checkbox" checked={ack} onChange={(e) => { setAck(e.target.checked); setAckErr(false); }} className="mt-1 accent-[#B69A64]" />
              <span>I understand this is a demo order: no payment is taken and nothing will be delivered.</span>
            </label>
            {ackErr && <p className="field-error">Tick the box to place a demo order.</p>}
          </Step>
        </div>

        <aside className="lg:col-span-5" aria-label="Order summary">
          <div className="bg-white p-6 md:p-8 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
            <h2 className="label mb-6">Order summary ({t.count})</h2>
            <ul className="grid max-h-80 gap-5 overflow-y-auto pr-1" data-lenis-prevent>
              {bag.map((l) => {
                const p = productById(l.productId)!;
                return (
                  <li key={l.key} className="flex gap-4">
                    <div className="relative w-16 shrink-0">
                      <Img photo={p.photos[0]} alt={p.name} ratio={1.33} className="aspect-[3/4]" sizes="64px" />
                      <span className="absolute -top-2 -right-2 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-ivory">{l.qty}</span>
                    </div>
                    <div className="flex-1 text-[13px]"><p className="font-medium">{p.name}</p><p className="text-xs text-ink/60">{l.colour} · {l.size}</p></div>
                    <p className="text-[13px] tabular-nums">{formatINR(p.price * l.qty)}</p>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-6 grid gap-2 border-t border-ink/10 pt-6 text-[13px]">
              <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd className="tabular-nums">{formatINR(t.subtotal)}</dd></div>
              {t.discount > 0 && <div className="flex justify-between"><dt className="text-ink/60">{discount} — {t.discountLabel}</dt><dd className="tabular-nums">−{formatINR(t.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink/60">Delivery ({f.method})</dt><dd className="tabular-nums">{t.shipping === 0 ? "Complimentary" : formatINR(t.shipping)}</dd></div>
              <div className="mt-3 flex justify-between border-t border-ink/10 pt-4 text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{formatINR(t.total)}</dd></div>
              <p className="text-[11px] text-ink/50">Inclusive of GST</p>
            </dl>
            <button className="btn btn-ink mt-8 w-full">Place demo order · {formatINR(t.total)}</button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <motion.fieldset initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: Number(n) * 0.07 }}>
      <legend className="mb-6 flex items-baseline gap-4"><span className="display text-2xl text-gold">{n}</span><span className="display text-3xl">{title}</span></legend>
      {children}
    </motion.fieldset>
  );
}

export function OrderConfirmation() {
  const { id } = useParams();
  const order = useShop((s) => s.orders.find((o) => o.id === id));
  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-28 text-center">
        <h1 className="display text-5xl">We can’t find that order</h1>
        <p className="mt-4 text-sm text-ink/60">Demo orders are stored in the browser where they were placed.</p>
        <Link to="/account/orders" className="btn btn-ink mt-8">View your orders</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 md:py-28">
      <motion.div initial={{ scale: 0.6, opacity: 0, rotate: -45 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}><Star className="mx-auto h-8 w-8" /></motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.9 }} className="text-center">
        <p className="label mt-8 text-gold">Demo order {order.id}</p>
        <h1 className="display mt-4 text-5xl md:text-7xl">Thank you, {order.name.split(" ")[0]}</h1>
        <p className="mx-auto mt-6 max-w-md text-[15px] text-ink/70">Your demo order has been recorded in this browser. No payment was taken and nothing will be shipped, because this store is not connected to a payment provider.</p>
      </motion.div>
      <div className="mt-14 bg-white p-6 md:p-8">
        <ul className="grid gap-4">
          {order.lines.map((l) => { const p = productById(l.productId)!; return (
            <li key={l.key} className="flex items-center gap-4 text-[13px]">
              <Img photo={p.photos[0]} alt={p.name} ratio={1.33} className="aspect-[3/4] w-14 shrink-0" sizes="56px" />
              <div className="flex-1"><p className="font-medium">{p.name}</p><p className="text-xs text-ink/60">{l.colour} · {l.size} · Qty {l.qty}</p></div>
              <p className="tabular-nums">{formatINR(p.price * l.qty)}</p>
            </li>); })}
        </ul>
        <div className="mt-6 grid gap-1 border-t border-ink/10 pt-5 text-[13px]">
          <p className="flex justify-between"><span className="text-ink/60">Total</span><span className="font-medium tabular-nums">{formatINR(order.total)}</span></p>
          <p className="flex justify-between"><span className="text-ink/60">Delivery to</span><span>{order.city}, {order.shipping}</span></p>
          <p className="flex justify-between"><span className="text-ink/60">Payment method chosen</span><span className="uppercase">{order.payment} — not charged</span></p>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link to="/" className="btn btn-ink">Continue shopping</Link>
        <Link to="/account/orders" className="btn btn-line">View orders</Link>
      </div>
    </div>
  );
}
