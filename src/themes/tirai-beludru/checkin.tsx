"use client";

import { AssetImg, useSlotAsset } from "../_shared/assets";
import { Sparkles } from "../_shared/ornaments/Objects";
import type { CheckinSkin } from "../types";

/**
 * Kartu QR check-in Tirai Beludru — sama dengan dialog undangan referensi
 * (kartu suede hijau bergradasi, judul huruf sambung krem, ubin QR krem,
 * tombol marun; warna di tokens.ts → --inv-ck-*), ditambah ornamen tema:
 * segel lilin di tepi atas seperti amplop cover, buket di sudut kiri atas &
 * kanan bawah, kilau, dan tekstur suede tipis. Varian warna lewat token.
 */

function Img({ slot, style, sizes }: { slot: string; style: React.CSSProperties; sizes: string }) {
  const img = useSlotAsset(undefined, slot);
  if (!img) return null;
  return <AssetImg image={img} sizes={sizes} style={{ position: "absolute", ...style }} />;
}

function Underlay() {
  const suede = useSlotAsset(undefined, "suede-bg");
  return (
    <>
      {suede && (
        <AssetImg
          image={suede}
          mode="fill"
          fit="cover"
          sizes="360px"
          style={{ opacity: 0.32, mixBlendMode: "soft-light", filter: "var(--inv-filter-suede)" }}
        />
      )}
      {/* garis emas tipis di dalam tepi kartu */}
      <div
        style={{
          position: "absolute",
          inset: 7,
          borderRadius: 11,
          border: "1px solid color-mix(in srgb, var(--inv-gold) 45%, transparent)",
        }}
      />
    </>
  );
}

function Ornaments() {
  return (
    <>
      <Img
        slot="bouquet-accent"
        sizes="130px"
        style={{ width: 128, left: -50, top: -62, transform: "rotate(-8deg)" }}
      />
      <Img
        slot="bouquet-accent"
        sizes="130px"
        style={{ width: 118, right: -40, bottom: -84, transform: "scaleX(-1) rotate(-4deg)" }}
      />
      <Img
        slot="wax-seal"
        sizes="64px"
        style={{
          width: 62,
          left: "50%",
          top: -31,
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 4px 6px rgb(0 0 0 / 0.35))",
        }}
      />
      <Sparkles
        style={{ position: "absolute", right: 22, top: 58, width: 30, height: 42, opacity: 0.9 }}
      />
      <Sparkles
        style={{ position: "absolute", left: 16, bottom: 84, width: 24, height: 34, opacity: 0.7 }}
      />
    </>
  );
}

function Divider() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 10"
      className="mx-auto mt-1 mb-3 block"
      style={{ width: 120, height: 10, color: "var(--inv-gold)" }}
    >
      <path d="M2 5h46M72 5h46" stroke="currentColor" strokeWidth="1" />
      <path d="M60 1l4 4-4 4-4-4z" fill="currentColor" />
      <circle cx="51" cy="5" r="1.2" fill="currentColor" />
      <circle cx="69" cy="5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Bingkai emas tipis di luar ubin QR (tidak menyentuh modul). */
function QrFrame() {
  return (
    <div
      style={{
        position: "absolute",
        inset: -6,
        borderRadius: 15,
        border: "1px solid color-mix(in srgb, var(--inv-gold) 70%, transparent)",
      }}
    />
  );
}

/** Latar layar mode kiosk: tirai beludru di belakang kartu (warna varian lewat filter). */
function Backdrop() {
  const drape = useSlotAsset(undefined, "drape-bg");
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--inv-drape-dark)" }}>
      {drape && (
        <AssetImg
          image={drape}
          mode="fill"
          fit="cover"
          sizes="100vw"
          style={{ filter: "var(--inv-filter-drape)" }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 50% 45%, rgb(0 0 0 / 0.05), rgb(0 0 0 / 0.55))",
        }}
      />
    </div>
  );
}

export const TIRAI_CHECKIN: CheckinSkin = {
  Backdrop,
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  padTop: 22,
  title: { fontSize: 40, lineHeight: "52px" },
  name: { fontSize: 19, fontWeight: 700, letterSpacing: "0.04em" },
  button: { borderRadius: 6, fontSize: 16, fontWeight: 400, letterSpacing: "0.02em" },
};
