"use client";

import type { CheckinSkin } from "../types";
import { PaperClip } from "./art/Ornaments";

/**
 * Kartu QR check-in Klise Hitam: kartu = potongan strip film negatif (klise)
 * berdiri — gelap bergradasi (ikut --inv-dark varian) dengan lubang sproket
 * krem di tepi kiri & kanan dan cetakan tepi film tipis, dijepit penjepit
 * kertas logam di tepi atas seperti kartu Lokasi. QR = cetakan foto krem
 * berbingkai lebar (seperti bingkai foto cover) dengan penjepit kecil di
 * bingkainya. Judul serif tinggi seperti "Location", tombol pil krem
 * (kebalikan pil hitam "Buka Google Maps").
 */

const cream = "#d9d6cc";
const svg = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
/** Lubang sproket membulat, satu per 22 px (diulang vertikal). */
const HOLE = svg(
  `<svg xmlns="http://www.w3.org/2000/svg" width="9" height="22"><rect x="0" y="6" width="9" height="10" rx="2" fill="${cream}"/></svg>`,
);

function Sprockets({ side }: { side: "left" | "right" }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 4,
        bottom: 4,
        [side]: 7,
        width: 9,
        backgroundImage: HOLE,
        backgroundRepeat: "repeat-y",
        backgroundPosition: "center",
        opacity: 0.8,
      }}
    />
  );
}

/** Cetakan tepi film (nomor frame), tegak di samping sproket. */
function EdgePrint({ side, top, text }: { side: "left" | "right"; top: string; text: string }) {
  return (
    <span
      style={{
        position: "absolute",
        top,
        [side]: 17,
        writingMode: "vertical-rl",
        transform: side === "left" ? "rotate(180deg)" : undefined,
        fontSize: 7.5,
        lineHeight: 1,
        letterSpacing: "0.3em",
        color: "rgb(244 242 236 / 0.32)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </span>
  );
}

function Underlay() {
  return (
    <>
      <Sprockets side="left" />
      <Sprockets side="right" />
      <EdgePrint side="left" top="22%" text="KLISE 400 ▸ 24" />
      <EdgePrint side="right" top="58%" text="▸ 24A" />
      {/* kilap tipis dari atas seperti permukaan film */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(165deg, rgb(255 255 255 / 0.06), transparent 40%)",
        }}
      />
    </>
  );
}

function Ornaments() {
  return (
    <PaperClip
      style={{
        position: "absolute",
        left: 44,
        top: -18,
        width: 18,
        height: 58,
        transform: "rotate(-6deg)",
        filter: "drop-shadow(0 2px 2px rgb(0 0 0 / 0.5))",
      }}
    />
  );
}

/** Garis tipis dengan bingkai frame kecil di tengah. */
function Divider() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 10"
      className="mx-auto mt-3 mb-3 block"
      style={{ width: 120, height: 10, color: "rgb(244 242 236 / 0.45)" }}
    >
      <path d="M4 5h44M72 5h44" stroke="currentColor" strokeWidth="1" />
      <rect x="53" y="1" width="14" height="8" rx="1" fill="none" stroke="currentColor" />
    </svg>
  );
}

/** Bayangan cetakan foto + penjepit kecil di bingkai atas (tidak sampai modul QR). */
function QrFrame() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 2,
          boxShadow: "0 8px 22px rgb(0 0 0 / 0.55)",
        }}
      />
      <PaperClip
        style={{
          position: "absolute",
          right: 22,
          top: -24,
          width: 13,
          height: 42,
          transform: "rotate(7deg)",
          filter: "drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.45))",
        }}
      />
    </>
  );
}

/** Latar layar mode kiosk: ruang gelap, dua potongan film tegak di tepi kiri & kanan. */
function Backdrop() {
  const strip = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    bottom: 0,
    [side]: "3vmin",
    width: 46,
    background: "#0b0b0a",
    boxShadow: "0 0 0 1px rgb(255 255 255 / 0.04)",
    opacity: 0.85,
  });
  const holes = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    bottom: 0,
    [side]: 6,
    width: 9,
    backgroundImage: HOLE,
    backgroundRepeat: "repeat-y",
    opacity: 0.35,
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--inv-bg) 70%, #3a3936), var(--inv-bg) 78%)",
      }}
    >
      {(["left", "right"] as const).map((side) => (
        <div key={side} style={strip(side)}>
          <div style={holes("left")} />
          <div style={holes("right")} />
        </div>
      ))}
    </div>
  );
}

export const KLISE_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    background:
      "linear-gradient(180deg, color-mix(in srgb, var(--inv-dark) 40%, #1f1e1c), color-mix(in srgb, var(--inv-dark) 55%, #0f0f0e))",
    borderRadius: 3,
    boxShadow: "0 24px 60px rgb(0 0 0 / 0.7), inset 0 0 0 1px rgb(255 255 255 / 0.06)",
  },
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  padTop: 6,
  kicker: "— Buku Tamu —",
  kickerStyle: { fontSize: 10, letterSpacing: "0.3em", opacity: 0.7, marginBottom: 12 },
  title: { fontSize: 46, lineHeight: 1, transform: "scaleY(1.12)" },
  name: { fontSize: 27, fontWeight: 400, letterSpacing: "0.01em" },
  button: { borderRadius: 9999, fontSize: 13, fontWeight: 700, letterSpacing: "0.03em" },
};
