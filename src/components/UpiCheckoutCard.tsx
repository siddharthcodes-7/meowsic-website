"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleHelp, Coffee, Copy, Download, Expand, QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { SUPPORT_CONFIG as support } from "@/config/support";
import { GlassActionButton, GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassButtonGroupText, GlassCard, GlassCounter, GlassSlideToConfirm, GlassTabs } from "./liquid-glass";
import { GlassInput, GlassInputError } from "./liquid-glass/glass-input";
import { GlassSelect } from "./liquid-glass/glass-select";
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from "./liquid-glass/glass-dialog";
import { GlassPopover, GlassPopoverClose, GlassPopoverContent, GlassPopoverTitle, GlassPopoverTrigger } from "./liquid-glass/glass-popover";
import { RangeSlider } from "./liquid-glass/controls/RangeSlider";
import { Switch } from "./liquid-glass/controls/Switch";
import { Checkbox } from "./liquid-glass/controls/Checkbox";
import { sweepPage } from "./liquid-glass/glass-sweep";
import { toast } from "./liquid-glass/glass-toast";

const apps = ["Any UPI App", "Google Pay", "PhonePe", "Paytm", "BHIM"].map(label => ({label, value: label}));
const configured = /^[\w.-]+@[\w.-]+$/.test(support.upiId) && !support.upiId.startsWith("YOUR_");
const methods = [{ value: "upi", label: "UPI QR & App" }, { value: "info", label: support.internationalSupportUrl ? "International" : "Support info" }];

async function copy(value: string, message: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(message);
    return true;
  } catch {
    toast.error("Couldn");
    return false;
  }
}

export default function UpiCheckoutCard() {
  const [method, setMethod] = useState("upi");
  const [input, setInput] = useState(String(support.tiers[1].amount));
  const [note, setNote] = useState("");
  const [include, setInclude] = useState(true);
  const [contrast, setContrast] = useState(false);
  const [app, setApp] = useState<string | null>(apps[0].value);
  const [prepared, setPrepared] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const amount = Number(input);
  const valid = /^\d+$/.test(input) && amount >= 10 && amount <= 10000;
  const reference = include && note.trim() ? "Meowsic Coffee - " + note.trim() : "Meowsic Coffee";
  const uri = configured && valid
    ? `upi://pay?pa=${encodeURIComponent(support.upiId)}&pn=${encodeURIComponent(support.payeeName)}&am=${amount}&cu=${support.currency}&tn=${encodeURIComponent(reference)}`
    : "";
  const qr = {value: uri, level: "M" as const, marginSize: contrast ? 8 : 4, title: `Pay ₹${amount} to ${support.payeeName}`};
  const preferred = app && app !== apps[0].value ? app : "any UPI app";

  function saveQR() {
    if (!canvas.current || !uri) return;
    const link = document.createElement("a");
    link.download = "meowsic-upi-qr.png";
    link.href = canvas.current.toDataURL("image/png");
    link.click();
    toast.success("QR image saved");
  }

  async function confirm() {
    if (!uri) return;
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.location.assign(uri);
    } else if (!await copy(support.upiId, "UPI ID copied")) {
      throw new Error("Clipboard unavailable");
    }
    const change = () => setPrepared(true);
    if (!sweepPage({ at: {x: innerWidth / 2, y: innerHeight}, work: Promise.resolve(), change, colors: ["#FE0345", "#FF3B6B", "#1E6BFF"] })) change();
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-2 py-6">
        <GlassButton asChild size="md" material="clear"><Link href="/" aria-label="Back to Meowsic"><ArrowLeft size={17} /><span className="hidden sm:inline">Back to Meowsic</span></Link></GlassButton>
        <GlassBadge>Direct</GlassBadge>
        <GlassPopover>
          <GlassPopoverTrigger><CircleHelp size={17} /> How UPI works</GlassPopoverTrigger>
          <GlassPopoverContent over="edge">
            <GlassPopoverTitle>Direct UPI transfer</GlassPopoverTitle>
            <p className="my-4 text-sm">Scan the QR or open the payment link on your phone. Check the recipient and amount in your UPI app before approving. Meowsic takes no platform fee and can’t verify payment status.</p>
            <GlassPopoverClose variant="solid">Understood</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
      </header>
      <div className="my-10 text-center">
        <span className="kicker"><Coffee size={17} /> Support Meowsic</span>
        <h1 className="support-title my-4">Buy Me a Coffee</h1>
        <p className="muted mb-6">Help keep Meowsic free, independent and ad-free.</p>
        <div className="flex justify-center"><GlassTabs aria-label="Support method" size="lg" options={methods} value={method} onValueChange={setMethod} /></div>
      </div>
      {method === "info" ? (
        <section className="panel mx-auto mb-16 max-w-xl space-y-4">
          <h2 className="font-heading text-2xl font-bold">What your coffee funds</h2>
          <p className="muted">Your contribution helps cover hosting, playback improvements, and testing new Android releases. Every listener gets the same features, with or without a tip.</p>
          {support.internationalSupportUrl ? <GlassButton asChild material="clear"><a href={support.internationalSupportUrl}>Support with a card</a></GlassButton> : <p className="muted">Outside India? You can also help by sharing Meowsic.</p>}
          <GlassButton material="clear" onClick={() => copy(support.website, "Website link copied")}>Copy Website Link</GlassButton>
        </section>
      ) : (
        <div className="mb-16 grid items-start gap-6 lg:grid-cols-[1.12fr_1fr]">
          <section className="panel payment space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold">Your contribution</h2>
              <div className="flex items-baseline text-4xl font-bold tracking-tight tabular-nums">₹<GlassCounter follow value={valid ? amount : 0} locales="en-IN" /></div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-3">
              {support.tiers.map(tier => (
                <div key={tier.id} className="relative">
                  <GlassCard className="rounded-2xl">
                    <button className="flex w-full flex-col items-center rounded-2xl py-5 aria-pressed:bg-crimson/25 aria-pressed:ring-2 aria-pressed:ring-crimson-soft"
                      aria-pressed={amount === tier.amount} onClick={() => setInput(String(tier.amount))} title={tier.subtitle}>
                      <span className="text-xl font-bold">₹{tier.amount}</span>
                      <span className="mt-1 text-xs">{tier.label}</span>
                    </button>
                  </GlassCard>
                  {"popular" in tier && <span className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"><GlassBadge>Top</GlassBadge></span>}
                </div>
              ))}
            </div>
            <RangeSlider label="Custom Coffee Amount (₹)" min={49} max={999} step={10} color="#FE0345"
              value={valid ? Math.max(49, Math.min(999, amount)) : 49} showValue={false} onChange={v => setInput(String(v))} />
            <Field name="amount" invalid={!valid} className={valid ? "" : "pb-8"}>
              <FieldLabel className="mb-2 block text-sm">Exact amount (₹)</FieldLabel>
              <GlassInput clearable clearLabel="Clear amount" inputMode="numeric" className="w-full" required placeholder="₹10 to ₹10,000" value={input} onValueChange={setInput} />
              <GlassInputError hideAfter={0}>Enter ₹10–₹10,000 in whole rupees.</GlassInputError>
            </Field>
            <Field name="note">
              <FieldLabel className="mb-2 block text-sm">Supporter note (optional)</FieldLabel>
              <GlassInput className="w-full" clearable clearLabel="Clear note" maxLength={40} placeholder="Keep Meowsic ad-free!" value={note} onValueChange={value => setNote(value.replace(/[\uD800-\uDFFF]/gu, ""))} />
            </Field>
            <Switch label="Include my note in UPI reference" checked={include} onChange={setInclude} color="#FE0345" />
            <GlassSelect label="Preferred UPI App" className="w-full!" options={apps} value={app} onValueChange={setApp} />
            <Checkbox label="Show high-contrast QR border for dim screens" checked={contrast} onChange={setContrast} />
          </section>
          <section className="flex min-w-0 flex-col items-center gap-5 rounded-3xl px-2 py-8 text-center lg:sticky lg:top-6">
            <h2 className="font-heading text-2xl font-bold">{support.payeeName}</h2>
            {uri ? (
              <>
                <GlassCard live className="rounded-[30px] p-3">
                  <QRCodeCanvas ref={canvas} {...qr} size={768} style={{width:"min(66vw, 256px)",height:"auto",borderRadius:16}} />
                </GlassCard>
                <div>
                  <p className="mb-1 text-sm">Scan with {preferred}</p>
                  <p className="font-mono text-sm break-all text-zinc-300 select-all">{support.upiId}</p>
                </div>
                <GlassButtonGroup aria-label="QR actions" size="md" material="clear">
                  <GlassButtonGroupItem aria-label="Copy UPI ID" onClick={() => copy(support.upiId, "UPI ID copied")}><Copy /><GlassButtonGroupText>UPI ID</GlassButtonGroupText></GlassButtonGroupItem>
                  <GlassButtonGroupItem aria-label="Download QR" onClick={saveQR}><Download /><GlassButtonGroupText>Save</GlassButtonGroupText></GlassButtonGroupItem>
                  <GlassButtonGroupSeparator />
                  <GlassButtonGroupItem aria-label="Expand QR" onClick={() => setExpanded(true)}><Expand /></GlassButtonGroupItem>
                </GlassButtonGroup>
                <GlassDialog open={expanded} onOpenChange={setExpanded}>
                  <GlassDialogContent>
                    <GlassDialogTitle>₹{amount} to {support.payeeName}</GlassDialogTitle>
                    <div className="min-h-0 overflow-y-auto">
                      <QRCodeCanvas {...qr} size={1024} style={{width:"100%",height:"auto",borderRadius:16}} />
                    </div>
                    <GlassDialogFooter><GlassDialogClose variant="solid">Close</GlassDialogClose></GlassDialogFooter>
                  </GlassDialogContent>
                </GlassDialog>
                <p role="status" className="muted max-w-xs">{prepared ? "Check the recipient and amount before approving in your UPI app." : <>On mobile, choose {preferred} when prompted. On desktop, sliding copies the UPI ID.</>}</p>
                <div className="w-full max-w-sm">
                  <GlassSlideToConfirm size="md" pendingLabel="Opening UPI" successLabel="Ready to pay" errorLabel="Try again" resetAfter={2500}
                    fillClassName="bg-[#FE0345]" onConfirm={confirm}>{`Slide to pay ₹${amount}`}</GlassSlideToConfirm>
                </div>
                <GlassActionButton size="lg" material="tinted" className="bg-[#FE0345] text-white" icon={<Copy />}
                  pendingLabel="Copying…" successLabel="Copied" errorLabel="Try again" resetAfter={2500}
                  onAction={async () => { if (!await copy(uri, "UPI link copied")) throw new Error("Clipboard unavailable"); }}>Copy UPI Link</GlassActionButton>
              </>
            ) : (
              <GlassCard className="max-w-xs rounded-[28px] p-8">
                <QrCode className="mx-auto mb-5 text-sky-200" size={56} />
                <p role="status">{configured ? "Enter a valid amount to generate your QR." : "UPI payments are currently unavailable."}</p>
                {!configured && <GlassButton className="mt-6" material="clear" onClick={() => setMethod("info")}>Other ways to help</GlassButton>}
              </GlassCard>
            )}
          </section>
        </div>
      )}
    </>
  );
}
