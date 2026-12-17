"use client";

import Image, { type StaticImageData } from "next/image";

import type { CheckinSkin } from "../types";
import anthurium from "./assets/anthurium.webp";
import laceCard from "./assets/lace-card.webp";
import leafBg from "./assets/leaf-bg.webp";
import lily from "./assets/lily.webp";
import sparkleStar from "./assets/sparkle-star.webp";
import waxSealGold from "./assets/wax-seal-gold.webp";

/**
 * Kartu QR check-in Renda Rimba: kartu renda krem (aset renda yang sama dengan
 * kartu mempelai & konfirmasi kehadiran, lewat border-image), segel lilin emas
 * di tepi atas, anthurium menjuntai di sudut kiri atas & lili merah muda di
 * kanan bawah, kilau bintang, judul huruf sambung cokelat tua seperti
 * "Sekar & Raka", pemisah ❦ bertitik, ubin QR berbingkai emas, tombol pil marun
 * seperti "Kirim". Warna dari token varian (--inv-maroon / --inv-gold-dark).
 */

// Irisan 112 px pada file 800 px desain asli (sama dengan useLaceBorder).
const SLICE = Math.round((112 * laceCard.width) / 800);
const LACE = 26;

function Pic({
  src,
  style,
  sizes,
}: {
  src: StaticImageData;
  style: React.CSSProperties;
  sizes: string;
}) {
  return (
    <div style={{ position: "absolute", ...style }}>
      <Image src={src} alt="" fill sizes={sizes} />
    </div>
  );
}

function Ornaments() {
  return (
    <>
      <Pic
        src={anthurium}
        sizes="90px"
        style={{
          width: 84,
          height: (84 * anthurium.height) / anthurium.width,
          left: -34,
          top: -44,
          transform: "rotate(-8deg)",
          transformOrigin: "50% 0",
          filter: "drop-shadow(0 6px 8px rgb(0 0 0 / 0.35))",
        }}
      />
      <Pic
        src={lily}
        sizes="100px"
        style={{
          width: 96,
          height: (96 * lily.height) / lily.width,
          right: -34,
          bottom: -26,
          transform: "rotate(18deg)",
          filter: "drop-shadow(0 6px 8px rgb(0 0 0 / 0.35))",
        }}
      />
      <Pic
        src={waxSealGold}
        sizes="64px"
        style={{
          width: 60,
          height: (60 * waxSealGold.height) / waxSealGold.width,
          left: "50%",
          top: -28,
          transform: "translateX(-50%) rotate(-6deg)",
          filter: "drop-shadow(0 4px 6px rgb(0 0 0 / 0.4))",
        }}
      />
      <Pic src={sparkleStar} sizes="40px" style={{ width: 38, height: 38, right: 30, top: -14 }} />
      <Pic
        src={sparkleStar}
        sizes="30px"
        style={{ width: 26, height: 26, left: 40, bottom: -10 }}
      />
    </>
  );
}

/** ❦ di antara dua garis bertitik (Fleuron konfirmasi kehadiran, dalam px). */
function Divider() {
  const rule: React.CSSProperties = {
    width: 64,
    borderTop: "1px dotted rgb(122 100 80 / 0.6)",
  };
  return (
    <p
      aria-hidden
      className="mt-1 mb-2.5 flex items-center justify-center gap-2"
      style={{ color: "var(--inv-maroon)", fontSize: 14, lineHeight: 1 }}
    >
      <span style={rule} />❦<span style={rule} />
    </p>
  );
}

/** Bingkai emas ganda di luar ubin QR (seperti tepi tombol "Petunjuk Lokasi"). */
function QrFrame() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: -5,
          borderRadius: 10,
          border: "1.5px solid var(--inv-gold-dark)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -9,
          borderRadius: 13,
          border: "0.8px solid color-mix(in srgb, var(--inv-gold-dark) 55%, transparent)",
        }}
      />
    </>
  );
}

/** Latar layar mode kiosk: rimbun daun gelap (warna varian lewat filter), tepi meredup. */
function Backdrop() {
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--inv-bg)" }}>
      <Image
        src={leafBg}
        alt=""
        fill
        sizes="100vw"
        style={{ objectFit: "cover", filter: "var(--inv-filter-leaf)" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 45%, rgb(0 0 0 / 0.05), rgb(0 0 0 / 0.5))",
        }}
      />
    </div>
  );
}

export const RENDA_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    background: "none",
    borderRadius: 0,
    border: `${LACE}px solid transparent`,
    borderImage: `url("${laceCard.src}") ${SLICE} fill / ${LACE}px round`,
    boxShadow: "none",
    filter: "drop-shadow(0 14px 26px rgb(0 0 0 / 0.5))",
  },
  Ornaments,
  Divider,
  QrFrame,
  padTop: 22,
  close: { top: 24, right: 24, color: "var(--inv-ink-dark)" },
  title: { fontFamily: "var(--rr-script), 'Great Vibes', cursive", fontSize: 40, lineHeight: 1.15 },
  name: { fontSize: 23, fontWeight: 600, color: "var(--inv-ink-dark)" },
  button: {
    borderRadius: 9999,
    fontWeight: 600,
    fontSize: 14.5,
    letterSpacing: "0.02em",
    boxShadow: "0 6px 14px rgb(91 20 32 / 0.25)",
  },
};
