"use client";

import type { CheckinSkin } from "../types";
import { IMG } from "./art/img";
import { Deco } from "./canvas";
import "./checkin.css";

/**
 * Kartu QR check-in Suntiang Gadang, sebahasa dengan kartu acara: kertas
 * gading bertitik (.sg-paper) dengan songket balapak samar, pita songket
 * merah bergaris emas di tepi atas, mahkota suntiang emas bertengger di
 * tengah atas, ukiran kaluak di keempat sudut, pemisah carano, ubin QR
 * berbingkai songket seperti bingkai foto mempelai, tombol pil merah
 * bergaris emas seperti "Buka Undangan". Merah ikut varian (--sg-red).
 */

const GOLD = "var(--sg-gold)";

function Underlay() {
  return (
    <>
      <div className="sg-paper" style={{ position: "absolute", inset: 0 }} />
      <div className="sg-songket" style={{ position: "absolute", inset: 0, opacity: 0.05 }} />
      <div
        className="sg-songket"
        style={{
          position: "absolute",
          insetInline: 0,
          top: 0,
          height: 14,
          boxShadow: `inset 0 -1.5px 0 ${GOLD}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "22px 9px 9px",
          borderRadius: 13,
          border: `0.8px solid rgb(var(--sg-gold-rgb) / 0.55)`,
        }}
      />
    </>
  );
}

const CORNERS: React.CSSProperties[] = [
  { left: -11, top: -11 },
  { right: -11, top: -11, transform: "scaleX(-1)" },
  { left: -11, bottom: -11, transform: "scaleY(-1)" },
  { right: -11, bottom: -11, transform: "scale(-1)" },
];

function Ornaments() {
  return (
    <>
      {CORNERS.map((pos, i) => (
        <Deco
          key={i}
          src={IMG.kaluakCorner}
          sizes="64px"
          style={{ position: "absolute", width: 58, height: "auto", ...pos }}
        />
      ))}
      <Deco
        src={IMG.suntiang}
        sizes="170px"
        style={{
          position: "absolute",
          width: 152,
          height: "auto",
          left: "50%",
          top: -62,
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 6px 6px rgb(46 25 18 / 0.45))",
        }}
      />
    </>
  );
}

function Divider() {
  const line = (dir: "left" | "right") => (
    <span
      style={{
        width: 64,
        height: 1.2,
        background: `linear-gradient(to ${dir}, ${GOLD}, transparent)`,
      }}
    />
  );
  return (
    <div aria-hidden className="mt-1.5 mb-3 flex items-center justify-center gap-2">
      {line("left")}
      <Deco src={IMG.carano} sizes="40px" style={{ width: 30, height: "auto" }} />
      {line("right")}
    </div>
  );
}

/** Bingkai songket + garis emas di luar ubin QR (seperti bingkai foto mempelai). */
function QrFrame() {
  return (
    <>
      <div
        className="sg-songket"
        style={{
          position: "absolute",
          inset: -11,
          padding: 7,
          borderRadius: 9,
          backgroundSize: "48px 48px",
          // hanya cincinnya: bagian tengah (ubin QR) dibiarkan terbuka
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
          WebkitMask: "linear-gradient(#000 0 0) content-box xor, linear-gradient(#000 0 0)",
          filter: "drop-shadow(0 10px 12px rgb(46 25 18 / 0.3))",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -4,
          borderRadius: 4,
          border: `1px solid ${GOLD}`,
        }}
      />
    </>
  );
}

/** Latar layar mode kiosk (seperti latar desktop undangan): gradasi marun gelap + songket balapak samar. */
function Backdrop() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 20%, var(--inv-sg-glow, #5a1418) 0%, var(--inv-sg-glow-2, #2a0d0c) 45%, var(--inv-backdrop, #140a07) 100%)",
        }}
      />
      <div className="sg-songket" style={{ position: "absolute", inset: 0, opacity: 0.09 }} />
    </div>
  );
}

export const SUNTIANG_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    background: "var(--sg-paper)",
    border: `1px solid ${GOLD}`,
    boxShadow: "0 26px 44px -16px rgb(0 0 0 / 0.75)",
  },
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  kicker: "Buku Tamu",
  kickerStyle: {
    fontFamily: "var(--sg-caps), Georgia, serif",
    fontSize: 10.5,
    letterSpacing: "0.4em",
    color: "var(--sg-red)",
    opacity: 1,
  },
  padTop: 24,
  close: { top: 50, right: 12, color: "var(--sg-red-2)" },
  title: { fontSize: 32, fontWeight: 600, lineHeight: 1.08 },
  name: { fontSize: 22, fontWeight: 600, color: "var(--sg-red)" },
  button: {
    borderRadius: 9999,
    fontWeight: 700,
    fontSize: 13,
    boxShadow: `0 0 0 1px ${GOLD}, 0 8px 18px -8px rgb(122 18 24 / 0.8)`,
  },
};
