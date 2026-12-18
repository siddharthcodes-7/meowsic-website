"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Coffee, Copy, Download, QrCode, Star } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { SUPPORT_CONFIG as support } from "@/config/support";
import { GlassButton } from "./liquid-glass";
import {
  GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription,
  GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger,
} from "./liquid-glass/glass-dialog";
import { toast } from "./liquid-glass/glass-toast";
import { repository } from "./Stage";

const configured = /^[\w.-]+@[\w.-]+$/.test(support.upiId) && !support.upiId.startsWith("YOUR_");

async function copy(value: string, message: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(message);
  } catch {
    toast.error("Couldn’t copy. Check your browser’s clipboard permissions.");
  }
}

function OtherWays() {
  return (
    <div className="actions">
      <GlassButton asChild size="lg" material="tinted" className="primary" icon={<Star />} iconPosition="start">
        <a href={repository}>Star on GitHub</a>
      </GlassButton>
      <GlassButton size="lg" icon={<Copy />} iconPosition="start" onClick={() => copy(support.website, "Meowsic link copied")}>
        Copy website link
      </GlassButton>
    </div>
  );
}

function Checkout() {
  const [input, setInput] = useState(String(support.tiers[1].amount));
  const [note, setNote] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const amount = Number(input);
  const valid = /^\d+$/.test(input) && amount >= 10 && amount <= 10000;
  const reference = note.trim() ? "Meowsic Coffee - " + note.trim() : "Meowsic Coffee";
  const query = new URLSearchParams({
    pa: support.upiId, pn: support.payeeName, am: String(amount), cu: support.currency, tn: reference,
  });
  const uri = valid ? "upi://pay?" + query.toString().replaceAll("+", "%20") : "";

  function saveQR() {
    if (!canvas.current || !uri) return;
    const link = document.createElement("a");
    link.download = "meowsic-upi-qr.png";
    link.href = canvas.current.toDataURL("image/png");
    link.click();
  }

  return (
    <section aria-label="Pay by UPI" className="checkout">
      <div className="amounts">
        {support.tiers.map(tier => (
          <GlassButton key={tier.id} size="lg" title={tier.label} aria-pressed={amount === tier.amount}
            material={amount === tier.amount ? "tinted" : "clear"} className={amount === tier.amount ? "primary" : ""}
            onClick={() => setInput(String(tier.amount))}>₹{tier.amount}</GlassButton>
        ))}
      </div>
      <div className="fields">
        <label>Amount (₹)
          <input inputMode="numeric" value={input} onChange={e => setInput(e.target.value)}
            aria-invalid={!valid} aria-describedby={valid ? undefined : "amount-error"} />
        </label>
        <label>Note (optional)
          <input maxLength={40} value={note} onChange={e => setNote(e.target.value)} placeholder="Your message" />
        </label>
      </div>
      {!valid && <p id="amount-error" role="alert">Enter ₹10 to ₹10,000 in whole rupees.</p>}
      <div className="actions">
        {valid ? (
          <GlassButton size="lg" asChild material="tinted" className="primary" icon={<Coffee />} iconPosition="start">
            <a href={uri}>Pay ₹{amount} via UPI</a>
          </GlassButton>
        ) : <GlassButton size="lg" disabled>Pay via UPI</GlassButton>}
        <GlassDialog>
          <GlassDialogTrigger size="lg" disabled={!valid} icon={<QrCode />} iconPosition="start">Show QR</GlassDialogTrigger>
          <GlassDialogContent>
            <GlassDialogTitle>₹{amount} to {support.payeeName}</GlassDialogTitle>
            <GlassDialogDescription>Scan with any UPI app and check the recipient before paying.</GlassDialogDescription>
            <div className="min-h-0 overflow-y-auto">
              <QRCodeCanvas ref={canvas} value={uri} level="M" marginSize={5} size={960} title="Meowsic UPI payment"
                style={{width:"100%",height:"auto",borderRadius:18}} />
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                <button className="quiet-link" onClick={() => copy(uri, "UPI link copied")}><Copy size={16} /> Copy UPI link</button>
                <button className="quiet-link" onClick={saveQR}><Download size={16} /> Save QR</button>
              </div>
            </div>
            <GlassDialogFooter><GlassDialogClose>Close</GlassDialogClose></GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      </div>
      <button className="quiet-link payee" onClick={() => copy(support.upiId, "UPI ID copied")}>
        <Copy size={14} /> {support.upiId}
      </button>
    </section>
  );
}

export default function UpiCheckoutCard() {
  return (
    <>
      {configured ? <Checkout /> : (
        <>
          <p className="availability">UPI is unavailable right now. You can still help by sharing Meowsic.</p>
          <OtherWays />
        </>
      )}
      {support.internationalSupportUrl && (
        <a className="quiet-link" href={support.internationalSupportUrl}>Support by card <ArrowUpRight size={15} /></a>
      )}
    </>
  );
}
