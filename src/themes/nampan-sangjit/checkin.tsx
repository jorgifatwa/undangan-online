"use client";

import { useId } from "react";

import type { CheckinSkin } from "../types";
import { Deco, Divider as RuyiDivider, Ruyi, Shuangxi } from "./art/Ornaments";
import { IMG } from "./art/img";
import "./checkin.css";

/**
 * Kartu QR check-in Nampan Sangjit = satu nampan seserahan kecil: bingkai
 * pernis berbintik (.ns-rim) bergaris emas, alas gading (.ns-floor) dengan
 * pita awan ruyi giok di tepi atas, kenop tutup nampan bergambar 囍 di tengah
 * atas, peoni & jeruk-lilin di sudut bawah, label pil "Buku Tamu" seperti
 * label nampan, pembatas ruyi emas, ubin QR gading berbingkai pernis, tombol
 * pil merah bergaris emas seperti .ns-btn. Warna pernis/merah ikut varian.
 */

const GOLD_RING = "0 0 0 1.5px var(--ns-gold)";

function Underlay() {
  const id = `ns-ck-ruyi-${useId().replace(/:/g, "")}`;
  return (
    <>
      <div className="ns-rim" style={{ position: "absolute", inset: 0 }} />
      <div
        className="ns-tone-gading ns-floor"
        style={{
          position: "absolute",
          inset: 10,
          overflow: "hidden",
          borderRadius: 15,
          boxShadow: `inset 0 14px 26px -12px rgb(20 4 6 / 0.5), inset 0 0 18px rgb(20 4 6 / 0.18), ${GOLD_RING}`,
        }}
      >
        <Ruyi id={id} />
      </div>
    </>
  );
}

function Ornaments() {
  return (
    <>
      {/* kenop tutup nampan 囍 */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -24,
          width: 52,
          height: 52,
          transform: "translateX(-50%)",
          display: "grid",
          placeItems: "center",
          borderRadius: 9999,
          background: "radial-gradient(circle at 40% 32%, var(--ns-red), var(--ns-red-deep) 75%)",
          boxShadow: `0 6px 12px rgb(20 4 6 / 0.45), inset 0 0 0 3px var(--ns-lacquer), ${GOLD_RING}`,
        }}
      >
        <Shuangxi color="#ecd09a" style={{ width: 27 }} />
      </div>
      <Deco
        src={IMG.peoni}
        sizes="110px"
        style={{
          position: "absolute",
          // layar sempit: lebih kecil agar tidak menutupi teks yang digulir
          width: "min(108px, 27vw)",
          left: -44,
          bottom: -66,
          transform: "rotate(-14deg)",
          filter: "drop-shadow(0 8px 7px rgb(40 8 10 / 0.45))",
        }}
      />
      <Deco
        src={IMG.jerukLilin}
        sizes="110px"
        style={{
          position: "absolute",
          width: "min(100px, 25vw)",
          right: -36,
          bottom: -62,
          filter: "drop-shadow(0 8px 7px rgb(40 8 10 / 0.45))",
        }}
      />
    </>
  );
}

function Divider() {
  return (
    <RuyiDivider
      color="#c99a4b"
      style={{
        display: "block",
        height: 22,
        width: 190,
        maxWidth: "100%",
        margin: "6px auto 10px",
      }}
    />
  );
}

/** Bingkai pernis bergaris emas di luar ubin QR (seperti bingkai nampan). */
function QrFrame() {
  return (
    <div
      className="ns-rim"
      style={{
        position: "absolute",
        inset: -9,
        padding: 7,
        borderRadius: 16,
        boxShadow: `${GOLD_RING}, 0 10px 18px -10px rgb(20 4 6 / 0.7)`,
        // hanya cincinnya: bagian tengah (ubin QR) dibiarkan terbuka
        mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        WebkitMask: "linear-gradient(#000 0 0) content-box xor, linear-gradient(#000 0 0)",
      }}
    />
  );
}

/** Latar layar mode kiosk (seperti latar desktop undangan): meja pernis bersulam bunga, cahaya merah lembut. */
function Backdrop() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Deco
        src={IMG.meja}
        sizes="100vw"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 50% at 50% 45%, rgb(165 21 42 / 0.34), transparent 75%)",
        }}
      />
    </div>
  );
}

export const NAMPAN_CHECKIN: CheckinSkin = {
  Backdrop,
  card: {
    background: "var(--ns-rim)",
    borderRadius: 24,
    border: "none",
    boxShadow: `0 28px 50px -14px rgb(0 0 0 / 0.85), inset 0 3px 0 #4a1a1e, ${GOLD_RING}`,
  },
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  kicker: "Buku Tamu",
  kickerStyle: {
    display: "inline-block",
    marginBottom: 10,
    padding: "5px 14px",
    borderRadius: 9999,
    background: "#fbf3e6",
    color: "var(--ns-red-deep)",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: "0.16em",
    opacity: 1,
    boxShadow: GOLD_RING,
  },
  padTop: 22,
  close: { top: 42, right: 18, color: "var(--ns-red-deep)", opacity: 0.85 },
  title: { fontSize: 31, fontWeight: 400, lineHeight: 1.12 },
  name: { fontSize: 25, fontWeight: 700, fontStyle: "italic", color: "var(--ns-red-deep)" },
  button: {
    borderRadius: 9999,
    border: "1.5px solid var(--ns-gold)",
    fontWeight: 800,
    letterSpacing: "0.02em",
    boxShadow: "0 10px 18px -10px rgb(60 6 14 / 0.7)",
  },
};
