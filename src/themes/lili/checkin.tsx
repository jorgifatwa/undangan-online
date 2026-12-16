"use client";

import Image from "next/image";

import type { CheckinSkin } from "../types";
import laceBand from "./art/lace-band.webp";
import lilyBouquet from "./art/lily-bouquet.webp";
import orchid from "./art/orchid.webp";
import { paperBg } from "./art/textures";
import waxSeal from "./art/wax-seal.webp";

/**
 * Kartu QR check-in Lili: kertas cat air krem (tekstur tema), renda di tepi
 * atas, segel lilin putih berlili di tepi atas, buket lili merah muda di sudut
 * kiri atas & anggrek di kanan bawah (seperti bunga di section acara), judul
 * serif miring tebal, tombol pil gelap seperti "Lihat Lokasi".
 */

function Underlay() {
  return (
    <div
      style={{
        position: "absolute",
        left: -30,
        right: -30,
        top: -18,
        height: 96,
        transform: "scaleY(-1)",
        opacity: 0.85,
      }}
    >
      <Image src={laceBand} alt="" fill sizes="420px" style={{ objectFit: "cover" }} />
    </div>
  );
}

function Ornaments() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          width: 118,
          height: 118,
          left: -26,
          top: -50,
          transform: "rotate(-12deg)",
        }}
      >
        <Image src={lilyBouquet} alt="" fill sizes="120px" />
      </div>
      <div
        style={{
          position: "absolute",
          width: 104,
          height: 85,
          right: -36,
          bottom: -40,
          transform: "rotate(14deg)",
        }}
      >
        <Image src={orchid} alt="" fill sizes="104px" />
      </div>
      <div
        style={{
          position: "absolute",
          width: 60,
          height: 60,
          left: "50%",
          top: -30,
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 3px 5px rgb(59 63 46 / 0.3))",
        }}
      >
        <Image src={waxSeal} alt="" fill sizes="60px" />
      </div>
    </>
  );
}

function Divider() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 14"
      className="mx-auto mt-1 mb-3 block"
      style={{ width: 120, height: 14 }}
    >
      <path d="M4 7h42M74 7h42" stroke="var(--inv-ink)" strokeWidth="0.8" opacity="0.5" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="60"
          cy="3.6"
          rx="2.2"
          ry="3.6"
          fill="var(--inv-pink)"
          transform={`rotate(${a} 60 7)`}
        />
      ))}
      <circle cx="60" cy="7" r="1.6" fill="var(--inv-ink)" opacity="0.7" />
    </svg>
  );
}

/** Jahitan merah muda putus-putus di luar ubin QR. */
function QrFrame() {
  return (
    <div
      style={{
        position: "absolute",
        inset: -6,
        borderRadius: 12,
        border: "1.2px dashed var(--inv-pink)",
      }}
    />
  );
}

export const LILI_CHECKIN: CheckinSkin = {
  card: paperBg(),
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  padTop: 22,
  title: { fontSize: 32, fontStyle: "italic", fontWeight: 700 },
  name: { fontSize: 22, fontStyle: "italic", fontWeight: 600 },
  button: { borderRadius: 9999, fontWeight: 600, fontSize: 14.5 },
};
