"use client";

import { useRef, useState } from "react";
import { Coffee, Copy, Download, Expand, QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { SUPPORT_CONFIG as support } from "@/config/support";
import { isSafeHttpsUrl, sanitizeTextParam } from "@/lib/security";
import { GlassButton } from "./liquid-glass";
import { RangeSlider } from "./liquid-glass/controls/RangeSlider";
import {
  GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription,
  GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger,
} from "./liquid-glass/glass-dialog";
import { toast } from "./liquid-glass/glass-toast";

async function copy(value: string, message: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(message);
  } catch {
    toast.error("Couldn’t copy. Check your browser’s clipboard permissions.");
  }
}

export default function UpiCheckoutCard() {
  const [input, setInput] = useState(String(support.tiers[1].amount));
  const [limit, setLimit] = useState(1000);
  const [note, setNote] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const amount = Number(input);
  const valid = /^\d+$/.test(input) && amount >= 10 && amount <= 10000;
  const cleanNote = sanitizeTextParam(note, 40);
  const reference = cleanNote ? "Meowsic Coffee - " + cleanNote : "Meowsic Coffee";
  const safeSupportUrl = isSafeHttpsUrl(support.internationalSupportUrl)
    ? support.internationalSupportUrl
    : null;
  const query = new URLSearchParams({
    pa: support.upiId, pn: support.payeeName, am: String(amount), cu: support.currency, tn: reference,
  });
  const uri = valid ? "upi://pay?" + query.toString().replaceAll("+", "%20") : "";

  // Only typing and presets change the scale. Dragging never moves the endpoints.
  function enterAmount(value: string) {
    setInput(value);
    setLimit(Number(value) > 1000 ? 10000 : 1000);
  }

  function saveQR() {
    if (!canvas.current || !valid) return;
    const link = document.createElement("a");
    link.download = "meowsic-upi-qr.png";
    link.href = canvas.current.toDataURL("image/png");
    link.click();
  }

  return (
    <section aria-label="Pay by UPI" className="checkout">
      <div className="contribution">
        <div className="amounts">
          {support.tiers.map(tier => (
            <GlassButton key={tier.id} size="lg" title={tier.label} aria-pressed={amount === tier.amount}
              material={amount === tier.amount ? "tinted" : "clear"} className={amount === tier.amount ? "primary" : ""}
              onClick={() => enterAmount(String(tier.amount))}>₹{tier.amount}</GlassButton>
          ))}
        </div>
        <div className="amount-slider">
          <RangeSlider label="Amount (₹)" min={10} max={limit} step={1} value={valid ? amount : 10}
            size="lg" color="#a7c8ff" restFrost={0.58} showValue={false} onChange={v => setInput(String(v))} />
          <div aria-hidden className="flex justify-between text-xs text-slate-300"><span>₹10</span><span>₹{limit.toLocaleString("en-IN")}</span></div>
        </div>
        <div className="fields">
          <label>Custom amount
            <span className="rupees"><input inputMode="numeric" autoComplete="off" maxLength={5} value={input} onChange={e => enterAmount(e.target.value)}
              aria-label="Custom amount in rupees" aria-invalid={!valid} aria-describedby={valid ? undefined : "amount-error"} /></span>
          </label>
          <label>Note (optional)
            <input maxLength={40} value={note} onChange={e => setNote(e.target.value)} placeholder="Your message" />
          </label>
        </div>
        {!valid && <p id="amount-error" role="alert">Enter ₹10 to ₹10,000 in whole rupees.</p>}
        <div className="actions">
          {valid ? (
            <GlassButton size="lg" asChild material="tinted" className="primary" icon={<Coffee />} iconPosition="start">
              <a href={uri}><span>Pay ₹{amount} via UPI</span></a>
            </GlassButton>
          ) : <GlassButton size="lg" disabled>Pay via UPI</GlassButton>}
          <button disabled={!valid} className="quiet-link" onClick={() => copy(uri, "UPI link copied")}><Copy size={15} /> Copy link</button>
        </div>
      </div>
      <div className="scanner">
        <p>{valid ? `Scan to pay ₹${amount}` : "Scan with a UPI app"}</p>
        {valid ? (
          <GlassDialog>
            <GlassDialogTrigger asChild>
              <button className="qr" aria-label="Expand UPI QR code">
                <QRCodeCanvas ref={canvas} value={uri} level="M" marginSize={5} size={512} title="Meowsic UPI payment"
                  style={{width:"100%",height:"auto"}} />
                <Expand size={15} aria-hidden />
              </button>
            </GlassDialogTrigger>
            <GlassDialogContent>
              <GlassDialogTitle>₹{amount} to {support.payeeName}</GlassDialogTitle>
              <GlassDialogDescription>Scan with any UPI app and check the recipient before paying.</GlassDialogDescription>
              <div className="min-h-0 overflow-y-auto">
                <QRCodeCanvas value={uri} level="M" marginSize={5} size={960} title="Expanded UPI code"
                  style={{width:"100%",height:"auto",borderRadius:18}} />
              </div>
              <GlassDialogFooter>
                <GlassDialogClose>Close</GlassDialogClose>
                <GlassDialogClose variant="solid" onClick={saveQR}><Download size={16} /> Save QR</GlassDialogClose>
              </GlassDialogFooter>
            </GlassDialogContent>
          </GlassDialog>
        ) : <div className="qr empty"><QrCode size={38} /></div>}
        <p>{support.payeeName}</p>
        <button className="quiet-link payee" aria-label="Copy UPI ID" onClick={() => copy(support.upiId, "UPI ID copied")}>
          <Copy size={14} /> {support.upiId}
        </button>
      </div>
      {safeSupportUrl && (
        <a className="quiet-link" href={safeSupportUrl} target="_blank" rel="noopener noreferrer">Support by card ↗</a>
      )}
    </section>
  );
}
