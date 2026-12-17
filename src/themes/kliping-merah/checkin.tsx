"use client";

import type { CheckinSkin } from "../types";
import { CrumpledTape, HandOval, MaskingTape } from "./art/Ornaments";
import { paperBg } from "./art/textures";

/**
 * Kartu QR check-in Kliping Merah: selembar kertas catatan bertekstur yang
 * sedikit miring (seperti kartu Lokasi/Catatan), ditempel selotip kuning di
 * tepi atas & selotip bening kusut di sudut kiri atas/kanan bawah. Judul huruf
 * tangan merah kapital dilingkari oval spidol merah, garis sobek putus-putus
 * seperti tiket, ubin QR krem ditandai kotak coretan spidol merah, tombol
 * merah mesin ketik seperti "BUKA PETA". Merah dari --inv-red → ikut varian.
 */

const red = "var(--inv-red)";

function Underlay() {
  // tepi kertas sedikit menguning (kertas lama)
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        boxShadow: "inset 0 0 36px rgb(120 96 60 / 0.14)",
      }}
    />
  );
}

function Ornaments() {
  return (
    <>
      <CrumpledTape
        seed={3}
        style={{
          position: "absolute",
          left: -26,
          top: -10,
          width: 70,
          height: 36,
          transform: "rotate(-35deg)",
        }}
      />
      <CrumpledTape
        seed={9}
        style={{
          position: "absolute",
          right: -24,
          bottom: -12,
          width: 70,
          height: 36,
          transform: "rotate(-35deg)",
        }}
      />
      <MaskingTape
        tone="yellow"
        style={{
          position: "absolute",
          left: "50%",
          top: -13,
          width: 92,
          height: 26,
          transform: "translateX(-50%) rotate(-3deg)",
          filter: "drop-shadow(0 1px 1px rgb(0 0 0 / 0.12))",
        }}
      />
      {/* oval spidol mengelilingi judul "QR CHECK-IN" (posisi judul tetap) */}
      <HandOval
        width={1.6}
        style={{
          position: "absolute",
          left: "50%",
          top: 50,
          width: "min(272px, calc(100% - 8px))",
          height: 66,
          transform: "translateX(-50%) rotate(-1.5deg)",
          opacity: 0.85,
        }}
      />
    </>
  );
}

/** Garis sobek putus-putus seperti potongan tiket di section Lokasi. */
function Divider() {
  return (
    <div
      aria-hidden
      style={{
        margin: "16px -4px 12px",
        height: 1,
        backgroundImage: "linear-gradient(90deg, rgb(0 0 0 / 0.3) 50%, transparent 50%)",
        backgroundSize: "8px 1px",
      }}
    />
  );
}

/** Kotak coretan spidol merah di luar ubin QR (tidak menyentuh modul). */
function QrFrame() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        inset: -10,
        width: "calc(100% + 20px)",
        height: "calc(100% + 20px)",
        overflow: "visible",
      }}
    >
      <path
        d="M3 4.5 C30 2.6 70 3.4 97.5 2.2 M96.2 1 C97.6 30 96.4 70 97.8 97 M99 96 C70 97.8 30 96.6 2.6 98 M4 99 C2.4 70 3.6 30 1.8 3"
        fill="none"
        stroke={red}
        strokeWidth={1.6}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity={0.85}
      />
    </svg>
  );
}

/** Latar layar mode kiosk: kertas kraft papan kliping dengan selotip di sudut layar. */
function Backdrop() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        ...paperBg("color-mix(in srgb, var(--inv-bg) 62%, #7a6040)"),
      }}
    >
      <MaskingTape
        style={{
          position: "absolute",
          left: "4%",
          top: "6%",
          width: 120,
          transform: "rotate(-14deg)",
        }}
      />
      <MaskingTape
        tone="clear"
        style={{
          position: "absolute",
          right: "5%",
          bottom: "8%",
          width: 130,
          transform: "rotate(-8deg)",
        }}
      />
      <CrumpledTape
        seed={6}
        style={{
          position: "absolute",
          right: "6%",
          top: "10%",
          width: 84,
          transform: "rotate(18deg)",
        }}
      />
      <CrumpledTape
        seed={2}
        style={{
          position: "absolute",
          left: "6%",
          bottom: "12%",
          width: 76,
          transform: "rotate(-24deg)",
        }}
      />
    </div>
  );
}

export const KLIPING_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    ...paperBg("var(--inv-ck-card)"),
    borderRadius: 2,
    border: "none",
    boxShadow: "0 3px 6px rgb(0 0 0 / 0.18), 0 22px 44px rgb(0 0 0 / 0.32)",
    transform: "rotate(-1deg)",
  },
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  padTop: 8,
  kicker: "— Buku Tamu —",
  kickerStyle: {
    fontSize: 10,
    letterSpacing: "0.24em",
    color: "#8a8580",
    opacity: 1,
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    lineHeight: "38px",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  name: { fontSize: 21, fontWeight: 400, letterSpacing: "0.04em", color: "#2a2a2a" },
  button: {
    borderRadius: 3,
    fontSize: 12.5,
    fontWeight: 700,
    letterSpacing: "0.22em",
    textTransform: "uppercase",
    boxShadow: "0 2px 4px rgb(0 0 0 / 0.2)",
  },
};
