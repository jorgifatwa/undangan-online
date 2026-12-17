"use client";

import type { CheckinSkin } from "../types";
import { BoxCorner, Deco } from "./art/Ornaments";
import { IMG } from "./art/img";

/**
 * Kartu QR check-in Kayon Jawi: kertas gading bermotif batik truntum tipis,
 * bingkai emas ganda, ukiran emas di keempat sudut dan mahkota ukiran di tepi
 * atas (seperti kotak hitung mundur & kelir), pemisah gunungan prada, ubin QR
 * bersiku emas, tombol marun membulat seperti "Simpan ke Kalender".
 * Warna dari token varian (--inv-accent / --inv-gold / --inv-paper).
 */

function Underlay() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${IMG.batikTruntum.src})`,
          backgroundSize: "120px 120px",
          opacity: 0.07,
        }}
      />
      <div style={{ position: "absolute", inset: 8, border: "1.4px solid var(--inv-gold)" }} />
      <div
        style={{
          position: "absolute",
          inset: 12,
          border: "0.7px solid color-mix(in srgb, var(--inv-gold) 55%, transparent)",
        }}
      />
    </>
  );
}

const CORNERS: React.CSSProperties[] = [
  { left: 3, top: 3 },
  { right: 3, top: 3, transform: "scaleX(-1)" },
  { left: 3, bottom: 3, transform: "scaleY(-1)" },
  { right: 3, bottom: 3, transform: "scale(-1)" },
];

function Ornaments() {
  return (
    <>
      {CORNERS.map((pos, i) => (
        <Deco
          key={i}
          src={IMG.ukiranCorner}
          sizes="60px"
          style={{ position: "absolute", width: 56, ...pos }}
        />
      ))}
      <Deco
        src={IMG.ukiranCrest}
        sizes="170px"
        style={{
          position: "absolute",
          width: 168,
          left: "50%",
          top: -34,
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 3px 4px rgb(61 26 29 / 0.3))",
        }}
      />
    </>
  );
}

function Divider() {
  return (
    <div aria-hidden className="mt-1.5 mb-3 flex items-center justify-center gap-2.5">
      <span style={{ width: 52, height: 1, background: "var(--inv-gold)" }} />
      <Deco src={IMG.gununganPrada} sizes="24px" style={{ width: 20 }} />
      <span style={{ width: 52, height: 1, background: "var(--inv-gold)" }} />
    </div>
  );
}

const TILE_CORNERS: React.CSSProperties[] = [
  { left: -9, top: -9 },
  { right: -9, top: -9, transform: "scaleX(-1)" },
  { left: -9, bottom: -9, transform: "scaleY(-1)" },
  { right: -9, bottom: -9, transform: "scale(-1)" },
];

/** Siku emas di luar ubin QR (seperti kotak hitung mundur). */
function QrFrame() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: -4,
          border: "0.8px solid color-mix(in srgb, var(--inv-gold) 60%, transparent)",
        }}
      />
      {TILE_CORNERS.map((pos, i) => (
        <BoxCorner key={i} style={{ position: "absolute", width: 22, height: 22, ...pos }} />
      ))}
    </>
  );
}

/** Latar layar mode kiosk (seperti latar desktop undangan): gradasi marun, batik sogan samar, dua gunungan prada. */
function Backdrop() {
  const gunungan = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    [side]: "3%",
    top: "50%",
    height: "52vh",
    width: "auto",
    transform: "translateY(-50%)",
    opacity: 0.16,
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse at center, var(--inv-accent-2) 0%, var(--inv-backdrop) 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${IMG.batikSogan.src})`,
          backgroundSize: "260px auto",
          opacity: 0.1,
        }}
      />
      <Deco src={IMG.gununganPrada} sizes="300px" style={gunungan("left")} />
      <Deco src={IMG.gununganPrada} sizes="300px" style={gunungan("right")} />
    </div>
  );
}

export const KAYON_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    background: "radial-gradient(ellipse at 50% 0%, var(--inv-paper) 45%, var(--inv-paper-2) 100%)",
  },
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  kicker: "Sugeng Rawuh",
  kickerStyle: { color: "var(--inv-gold)", opacity: 1, letterSpacing: "0.32em" },
  padTop: 20,
  close: { top: 46, right: 18, color: "var(--inv-accent)" },
  title: { fontSize: 30, fontWeight: 600 },
  name: { fontSize: 21, fontWeight: 600, color: "var(--inv-accent-2)" },
  button: {
    borderRadius: 9999,
    fontWeight: 500,
    letterSpacing: "0.04em",
    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.12), 0 4px 6px -4px rgb(0 0 0 / 0.12)",
  },
};
