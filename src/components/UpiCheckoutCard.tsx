"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowUpRight, Check, Coffee, Copy, Heart, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { SUPPORT_CONFIG as support } from "@/config/support";

const configured = /^[\w.-]+@[\w.-]+$/.test(support.upiId) && !support.upiId.startsWith("YOUR_");
const primary = "flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--coffee)] px-3 text-sm font-bold text-black transition hover:brightness-110 active:scale-[.98]";
const field = "mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-black/35 px-3 text-base text-white placeholder:text-zinc-400";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied!");
    } catch {
      setStatus("Copy manually");
    }
  }

  return (
    <button onClick={copy} className="liquid-glass liquid-glass-interactive flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-sm">
      {status === "Copied!" ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={16} /></motion.span> : <Copy size={16} className="shrink-0" />}
      <span aria-live="polite" className="select-text break-all">{status === "Copy manually" ? status + " — " + value : status || label}</span>
    </button>
  );
}

export default function UpiCheckoutCard() {
  const [input, setInput] = useState(String(support.tiers[1].amount));
  const [customNote, setCustomNote] = useState("");
  const [complete, setComplete] = useState(false);
  const amount = Number(input);
  const valid = /^\d+$/.test(input) && amount >= 10 && amount <= 50000;
  const note = customNote.trim()
    ? support.appName + " Coffee - " + customNote.trim()
    : support.appName + " Coffee (" + amount + " INR)";
  const upiUri = configured && valid
    ? `upi://pay?pa=${encodeURIComponent(support.upiId)}&pn=${encodeURIComponent(support.payeeName)}&am=${amount}&cu=${support.currency}&tn=${encodeURIComponent(note)}`
    : "";

  return (
    <MotionConfig reducedMotion="user">
      <section className="min-w-0" aria-label="Support Meowsic">
        <AnimatePresence mode="wait" initial={false}>
          {complete ? (
            <motion.div key="thanks" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="liquid-glass space-y-5 rounded-[32px] p-8 text-center">
              <Heart className="mx-auto fill-crimson text-crimson" size={44} />
              <h2 tabIndex={-1} ref={node => node?.focus()} className="font-heading text-3xl font-bold tracking-display">Thank you for fueling Meowsic!</h2>
              <CopyButton value={support.website} label="Copy Website Link" />
              <Link className={primary} href="/">Back to Meowsic</Link>
            </motion.div>
          ) : (
            <motion.div key="checkout" exit={{ opacity: 0 }}>
              <div className="liquid-glass rounded-[32px] p-5 sm:p-7">
                <h2 className="font-heading text-xl font-bold tracking-tight">Choose your amount</h2>
                <div className="mb-5 mt-6 grid grid-cols-3 gap-2">
                  {support.tiers.map(tier => (
                    <button key={tier.id} aria-pressed={amount === tier.amount} title={tier.subtitle}
                      onClick={() => setInput(String(tier.amount))}
                      className="relative rounded-2xl border border-white/15 bg-white/5 py-3 transition-colors hover:bg-white/10">
                      {amount === tier.amount && (
                        <motion.span layoutId="tier" className="absolute -inset-px rounded-2xl border-2 border-[var(--coffee)] bg-yellow-400/10" />
                      )}
                      {"popular" in tier && tier.popular && (
                        <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--coffee)] px-2 py-0.5 text-[10px] font-bold text-black">Popular</span>
                      )}
                      <span className="block text-xl font-bold tabular-nums">₹{tier.amount}</span>
                      <span className="text-xs text-zinc-300">{tier.label}</span>
                    </button>
                  ))}
                </div>
                <label className="block text-sm font-medium">
                  Custom amount (₹)
                  <input type="number" min={10} max={50000} step={1} inputMode="numeric" value={input}
                    onChange={event => setInput(event.target.value)} aria-invalid={!valid} aria-describedby={valid ? undefined : "amount-error"}
                    className={field + " tabular-nums"} />
                </label>
                {!valid && <p role="alert" id="amount-error" className="mt-2 text-sm text-rose-200">Enter a whole amount from ₹10 to ₹50,000.</p>}
                <label className="mt-4 block text-sm font-medium">
                  Note or name <span className="font-normal text-zinc-400">(optional)</span>
                  <input maxLength={40} placeholder="Love the Liquid Glass UI!" value={customNote}
                    onChange={event => setCustomNote(event.target.value)} className={field} />
                </label>
                <div className="mt-6 border-t border-white/15 pt-5 text-center">
                  {upiUri ? (
                    <>
                      <div className="liquid-glass mx-auto w-fit max-w-full rounded-[22px] p-1.5">
                        <div className="rounded-2xl bg-white p-4 shadow-2xl">
                          <QRCodeSVG value={upiUri} size={208} level="M" includeMargin={false} title={`Pay ₹${amount} to ${support.payeeName}`} className="h-auto max-w-full" />
                        </div>
                      </div>
                      <p className="mt-3 text-sm font-semibold">Scan with any UPI app</p>
                      <div className="mb-5 mt-2 flex flex-wrap justify-center gap-1.5">
                        {["GPay", "PhonePe", "Paytm", "BHIM"].map(app => <span key={app} className="rounded-full border border-white/15 px-2 py-1 text-xs text-zinc-300">{app}</span>)}
                      </div>
                      <a href={upiUri} className={primary}><Coffee size={18} /> Pay ₹{amount} via UPI App <ArrowUpRight size={18} /></a>
                      <div className="mt-3"><CopyButton value={support.upiId} label={`Copy UPI ID · ${support.upiId}`} /></div>
                    </>
                  ) : !configured && (
                    <div className="space-y-3">
                      <QrCode aria-hidden className="mx-auto text-[var(--coffee)]" size={36} />
                      <p className="text-sm text-zinc-300">UPI support is coming soon.</p>
                      <button disabled className={primary + " opacity-60"}><Coffee size={18} /> UPI payments unavailable</button>
                    </div>
                  )}
                  {support.internationalSupportUrl && <a className="mt-4 inline-block py-3 text-sm underline" href={support.internationalSupportUrl}>Outside India? Support with Card →</a>}
                </div>
              </div>
              {upiUri && <button className="mt-2 min-h-11 w-full rounded-full text-sm text-zinc-300 hover:text-white hover:underline" onClick={() => setComplete(true)}>I&apos;ve completed the payment</button>}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
