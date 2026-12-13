"use client";

import React from "react";

export type ArtVariant =
  | "asalayavale"
  | "veera"
  | "bindaas"
  | "yeshanagula"
  | "qaafirana"
  | "namo"
  | "nazar"
  | "annakiliye"
  | "kollywood"
  | "mollywood"
  | "bridal"
  | "latenight";

interface MockAlbumArtProps {
  variant: ArtVariant;
  className?: string;
  showTitle?: boolean;
}

const ART_STYLES: Record<
  ArtVariant,
  {
    bg: string;
    glow: string;
    label?: string;
    sub?: string;
  }
> = {
  asalayavale: {
    bg: "linear-gradient(145deg, #1E3A5F 0%, #D97706 48%, #9F1239 100%)",
    glow: "radial-gradient(circle at 50% 35%, rgba(254, 240, 138, 0.45) 0%, rgba(14, 116, 144, 0.35) 55%, transparent 80%)",
    label: "KHALIFA",
    sub: "ASALAYAVALE",
  },
  veera: {
    bg: "linear-gradient(155deg, #DC2626 0%, #7F1D1D 45%, #09090B 100%)",
    glow: "radial-gradient(circle at 68% 22%, rgba(254, 3, 69, 0.55) 0%, transparent 62%)",
    label: "O.M",
    sub: "VEERA VEERA",
  },
  bindaas: {
    bg: "linear-gradient(140deg, #F59E0B 0%, #B91C1C 52%, #1C1917 100%)",
    glow: "radial-gradient(circle at 30% 28%, rgba(253, 224, 71, 0.5) 0%, transparent 60%)",
    label: "JAILER 2",
    sub: "BINDAAS",
  },
  yeshanagula: {
    bg: "linear-gradient(150deg, #FB7185 0%, #B45309 46%, #1E1B4B 100%)",
    glow: "radial-gradient(circle at 60% 30%, rgba(253, 186, 116, 0.55) 0%, transparent 65%)",
    label: "PARADISE",
    sub: "YESHANAGULA",
  },
  qaafirana: {
    bg: "linear-gradient(160deg, #818CF8 0%, #4C1D95 48%, #0F172A 100%)",
    glow: "radial-gradient(circle at 50% 20%, rgba(165, 243, 252, 0.42) 0%, transparent 62%)",
    label: "KEDARNATH",
    sub: "QAAFIRANA",
  },
  namo: {
    bg: "linear-gradient(160deg, #38BDF8 0%, #1D4ED8 52%, #09132E 100%)",
    glow: "radial-gradient(circle at 50% 24%, rgba(224, 242, 254, 0.5) 0%, transparent 58%)",
    label: "HIMALAYA",
    sub: "NAMO NAMO",
  },
  nazar: {
    bg: "linear-gradient(150deg, #D97706 0%, #78350F 54%, #18181B 100%)",
    glow: "radial-gradient(circle at 35% 30%, rgba(254, 215, 170, 0.42) 0%, transparent 60%)",
    label: "SOLO",
    sub: "NAZAR LAGI",
  },
  annakiliye: {
    bg: "linear-gradient(150deg, #94A3B8 0%, #334155 48%, #020617 100%)",
    glow: "radial-gradient(circle at 50% 35%, rgba(226, 232, 240, 0.35) 0%, transparent 62%)",
    label: "MONOLITH",
    sub: "ANNAKILIYE",
  },
  kollywood: {
    bg: "linear-gradient(145deg, #FE0345 0%, #9F1239 50%, #09050A 100%)",
    glow: "radial-gradient(circle at 30% 25%, rgba(255, 120, 150, 0.42) 0%, transparent 65%)",
    label: "KOLLYWOOD",
    sub: "HITLIST",
  },
  mollywood: {
    bg: "linear-gradient(145deg, #34D399 0%, #047857 52%, #041510 100%)",
    glow: "radial-gradient(circle at 32% 24%, rgba(167, 243, 208, 0.42) 0%, transparent 64%)",
    label: "MOLLYWOOD",
    sub: "HITLIST",
  },
  bridal: {
    bg: "linear-gradient(145deg, #E879F9 0%, #9333EA 50%, #2E1065 100%)",
    glow: "radial-gradient(circle at 50% 30%, rgba(253, 224, 71, 0.38) 0%, transparent 65%)",
    label: "BRIDAL",
    sub: "ENTRY MIX",
  },
  latenight: {
    bg: "linear-gradient(145deg, #1E6BFF 0%, #0EA5E9 45%, #030712 100%)",
    glow: "radial-gradient(circle at 60% 30%, rgba(100, 210, 255, 0.45) 0%, transparent 65%)",
    label: "LATE NIGHT",
    sub: "OPUS SESSION",
  },
};

export default function MockAlbumArt({
  variant,
  className = "w-11 h-11 rounded-lg",
  showTitle = false,
}: MockAlbumArtProps) {
  const art = ART_STYLES[variant];

  return (
    <div
      className={`relative overflow-hidden shrink-0 select-none border border-white/[0.14] ${className}`}
      style={{ background: art.bg }}
    >
      <div className="absolute inset-0" style={{ background: art.glow }} />

      {variant === "asalayavale" && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <path
            d="M15 95 V48 C15 24 36 14 50 8 C64 14 85 24 85 48 V95 Z"
            fill="rgba(255,255,255,0.14)"
            stroke="rgba(254,240,138,0.5)"
            strokeWidth="1.5"
          />
          <circle cx="38" cy="48" r="13" fill="rgba(15,23,42,0.55)" />
          <circle cx="63" cy="45" r="15" fill="rgba(15,23,42,0.72)" />
          <path d="M22 95 C26 68 74 68 78 95 Z" fill="rgba(12,14,20,0.68)" />
        </svg>
      )}

      {(variant === "veera" || variant === "bindaas") && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <polygon points="15,0 52,0 92,100 35,100" fill="rgba(255,255,255,0.12)" />
          <circle cx="52" cy="40" r="16" fill="rgba(0,0,0,0.55)" />
          <path d="M26 98 C30 66 74 66 78 98 Z" fill="rgba(0,0,0,0.72)" />
        </svg>
      )}

      {(variant === "qaafirana" || variant === "namo") && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <circle cx="50" cy="30" r="14" fill="rgba(255,255,255,0.34)" />
          <polygon points="0,100 32,48 64,100" fill="rgba(15,23,42,0.48)" />
          <polygon points="36,100 72,40 100,100" fill="rgba(9,13,26,0.72)" />
        </svg>
      )}

      {(variant === "yeshanagula" || variant === "nazar" || variant === "annakiliye") && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <circle
            cx="50"
            cy="46"
            r="26"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.5"
          />
          <circle cx="50" cy="46" r="16" fill="rgba(0,0,0,0.46)" />
          <path d="M18 100 C24 68 76 68 82 100 Z" fill="rgba(0,0,0,0.58)" />
        </svg>
      )}

      {(variant === "kollywood" || variant === "mollywood") && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <rect x="8" y="8" width="58" height="58" rx="6" fill="rgba(0,0,0,0.35)" />
          <circle cx="37" cy="34" r="14" fill="rgba(255,255,255,0.22)" />
          <path d="M16 66 C20 48 54 48 58 66 Z" fill="rgba(0,0,0,0.5)" />
          <rect x="72" y="10" width="18" height="56" rx="3" fill="rgba(255,255,255,0.16)" />
        </svg>
      )}

      {(variant === "bridal" || variant === "latenight") && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <circle cx="50" cy="46" r="24" fill="rgba(255,255,255,0.16)" />
          <circle cx="50" cy="46" r="12" fill="rgba(0,0,0,0.4)" />
          <path d="M12 86 Q50 56 88 86" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="2" />
        </svg>
      )}

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.12) 0.6px, transparent 0.6px)",
          backgroundSize: "5px 5px",
          opacity: 0.25,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-white/10 pointer-events-none" />

      {showTitle && art.label && (
        <div className="absolute inset-x-1.5 bottom-1.5 text-left pointer-events-none">
          <p className="font-heading font-extrabold text-[9.5px] leading-none tracking-tight text-white drop-shadow">
            {art.label}
          </p>
          {art.sub && (
            <p className="font-mono text-[6.5px] tracking-widest text-white/80 mt-0.5 truncate">
              {art.sub}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function PlaylistCollage2x2({
  variants,
}: {
  variants: readonly [ArtVariant, ArtVariant, ArtVariant, ArtVariant];
}) {
  return (
    <div className="grid grid-cols-2 gap-0.5 w-10 h-10 shrink-0">
      {variants.map((variant, idx) => (
        <MockAlbumArt
          key={`${variant}-${idx}`}
          variant={variant}
          className="w-[18px] h-[18px] rounded-full"
        />
      ))}
    </div>
  );
}
