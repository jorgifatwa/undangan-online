"use client";

import Image from "next/image";
import { useId } from "react";

import type { CheckinSkin } from "../types";
import { quiltCard } from "./art/Ornaments";
import { linenBg } from "./art/textures";
import segelLili from "./art/segel-lili.webp";

/**
 * Kartu QR check-in Surat Marun: SURAT krem berjahit (kartu linen quilted
 * seperti kartu "We are getting married") yang baru dikeluarkan dari amplop
 * marun — tutup amplop yang terbuka mencuat di belakang tepi atas, segel lilin
 * lili putih di ujungnya (seperti amplop acara). Judul huruf sambung marun
 * seperti "Akad Nikah", pemisah garis ✦ garis, ubin QR linen berjahit, tombol
 * pil marun seperti "Lihat Peta". Warna dari token varian (--inv-maroon*).
 */

const FLAP_H = 66;

/** Tutup amplop marun yang terbuka ke atas di belakang surat (viewBox 300 × 60). */
function Flap() {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 300 60"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        top: -FLAP_H + 1,
        width: "calc(100% - 24px)",
        height: FLAP_H,
        filter: "drop-shadow(0 -3px 8px rgb(0 0 0 / 0.45))",
      }}
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--inv-maroon)" />
          <stop offset="1" stopColor="var(--inv-maroon-light)" />
        </linearGradient>
        <pattern id={`${id}-t`} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0L4 4M4 0L0 4" stroke="#fff" strokeOpacity="0.05" strokeWidth="0.6" />
        </pattern>
      </defs>
      <path d="M0 60 L138 4 Q150 -1 162 4 L300 60Z" fill={`url(#${id}-g)`} />
      <path d="M0 60 L138 4 Q150 -1 162 4 L300 60Z" fill={`url(#${id}-t)`} />
      <path
        d="M0 60 L138 4 Q150 -1 162 4 L300 60"
        fill="none"
        stroke="rgb(0 0 0 / 0.2)"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Ornaments() {
  return (
    <>
      <Flap />
      <div
        style={{
          position: "absolute",
          width: 54,
          height: 54,
          left: "50%",
          top: -FLAP_H - 10,
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 3px 5px rgb(0 0 0 / 0.45))",
        }}
      >
        <Image src={segelLili} alt="" fill sizes="56px" />
      </div>
    </>
  );
}

/** Jahitan putus-putus di dalam tepi surat (StitchFrame tanpa animasi). */
function Underlay() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 15,
        border: "1.5px dashed rgb(150 140 130 / 0.6)",
      }}
    />
  );
}

/** Garis ✦ garis marun (pemisah di surat acara). */
function Divider() {
  const rule: React.CSSProperties = {
    width: 44,
    height: 1,
    background: "color-mix(in srgb, var(--inv-maroon) 40%, transparent)",
  };
  return (
    <p
      aria-hidden
      className="mt-1.5 mb-3 flex items-center justify-center gap-2"
      style={{ color: "var(--inv-maroon)", fontSize: 9, lineHeight: 1 }}
    >
      <span style={rule} />✦<span style={rule} />
    </p>
  );
}

/** Garis tipis + jahitan putus-putus di luar ubin QR. */
function QrFrame() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: -4,
          border: "1px solid rgb(120 90 80 / 0.35)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -9,
          border: "1.2px dashed color-mix(in srgb, var(--inv-maroon) 45%, transparent)",
        }}
      />
    </>
  );
}

/** Latar layar mode kiosk: linen warna amplop (marun / varian), tepi meredup. */
function Backdrop() {
  return (
    <div style={{ position: "absolute", inset: 0, ...linenBg("var(--inv-maroon)") }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 45%, rgb(0 0 0 / 0), rgb(0 0 0 / 0.45))",
        }}
      />
    </div>
  );
}

export const SURAT_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    ...quiltCard(10, false),
    borderRadius: 2,
    border: "none",
    boxShadow: `0 22px 50px rgb(0 0 0 / 0.5), ${quiltCard(10, false).boxShadow}`,
  },
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  kicker: "Kartu Tamu",
  kickerStyle: {
    fontFamily: "var(--sm-sans), 'DM Sans', system-ui, sans-serif",
    fontSize: 10,
    letterSpacing: "0.3em",
    color: "var(--inv-ink)",
    opacity: 0.85,
  },
  padTop: 8,
  close: { top: 20, right: 20, color: "var(--inv-maroon)" },
  title: {
    fontFamily: "var(--sm-script), 'Pinyon Script', cursive",
    fontSize: 40,
    lineHeight: 1.2,
  },
  name: { fontSize: 26, fontWeight: 400, lineHeight: 1.15, color: "var(--inv-maroon)" },
  button: {
    borderRadius: 9999,
    fontWeight: 500,
    fontSize: 13,
    letterSpacing: "0.08em",
  },
};
