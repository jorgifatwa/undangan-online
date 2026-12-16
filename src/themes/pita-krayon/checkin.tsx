"use client";

import { AssetImg, useSlotAsset } from "../_shared/assets";
import type { CheckinSkin } from "../types";
import { PartyHat, Ribbon, ScallopFrame, Sparkle } from "./ornaments";

/**
 * Kartu QR check-in Pita Krayon: kertas catatan seperti kartu ucapan
 * (--inv-note) bergaris tepi coretan krayon, selotip di tepi atas, topi pesta
 * berkilau menjorok di sudut kiri atas, pita merah menjuntai di kanan bawah,
 * kilau coretan, judul huruf krayon miring, dan bingkai scallop merah (seperti
 * bingkai foto tema) di LUAR ubin QR putih. Ornamen merah diwarnai ulang per
 * varian lewat --inv-filter-tint; warna dasar di tokens.ts (--inv-ck-*).
 */

/** Ornamen dari slot aset tema (pengganti SVG coretan bila slot kosong). */
function Img({
  slot,
  w,
  ratio,
  tint,
  fit,
  style,
  fallback,
}: {
  slot: string;
  w: number;
  ratio: number;
  tint?: boolean;
  fit?: "fill";
  style: React.CSSProperties;
  fallback: React.ReactNode;
}) {
  const img = useSlotAsset(undefined, slot);
  const h = img ? (w * img.height) / img.width : w * ratio;
  return (
    <div
      style={{
        position: "absolute",
        width: w,
        height: h,
        filter: tint ? "var(--inv-filter-tint)" : undefined,
        ...style,
      }}
    >
      {img ? (
        <AssetImg image={img} mode="fill" fit={fit} sizes={`${Math.round(w * 2)}px`} />
      ) : (
        fallback
      )}
    </div>
  );
}

/** Garis tepi coretan krayon (dua goresan sedikit bergeser) di dalam tepi kartu. */
function Underlay() {
  const stroke = {
    fill: "none",
    stroke: "var(--inv-red)",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        inset: 9,
        width: "calc(100% - 18px)",
        height: "calc(100% - 18px)",
      }}
    >
      <path
        d="M1.2 1.6 C30 0.6 70 1.4 98.6 0.9 C99.4 30 98.8 70 99.2 98.8 C70 99.6 30 98.7 1 99.3 C0.5 70 1.4 30 1.2 1.6 Z"
        strokeWidth={2.2}
        opacity={0.7}
        {...stroke}
      />
      <path
        d="M0.6 2.4 C32 1.2 66 2.2 99.4 1.8 C98.6 34 99.6 66 98.4 99.4 C66 98.6 34 99.8 0.4 98.4 C1.2 64 0.2 36 0.6 2.4"
        strokeWidth={1}
        opacity={0.4}
        {...stroke}
      />
    </svg>
  );
}

function Ornaments() {
  return (
    <>
      {/* selotip seperti kartu ucapan */}
      <span
        style={{
          position: "absolute",
          top: -11,
          left: "50%",
          width: 96,
          height: 24,
          transform: "translateX(-50%) rotate(-3deg)",
          background: "color-mix(in srgb, var(--inv-accent) 40%, transparent)",
        }}
      />
      <Img
        slot="party-hat-glitter"
        w={78}
        ratio={1.36}
        tint
        style={{
          left: -28,
          top: -44,
          transform: "rotate(-24deg)",
          filter: "var(--inv-filter-tint) drop-shadow(0 4px 5px rgb(0 0 0 / 0.25))",
        }}
        fallback={<PartyHat glitter />}
      />
      <Img
        slot="ribbon-c"
        w={62}
        ratio={1.32}
        tint
        style={{ right: -22, bottom: -52, transform: "rotate(12deg)" }}
        fallback={<Ribbon />}
      />
      <Img
        slot="sparkle-pair"
        w={26}
        ratio={1.22}
        style={{ left: 22, top: 62 }}
        fallback={<Sparkle />}
      />
      <Img
        slot="sparkle-b"
        w={15}
        ratio={1.03}
        style={{ right: 26, top: 92 }}
        fallback={<Sparkle />}
      />
    </>
  );
}

/** Garis bergelombang krayon dengan kilau kecil di tengah. */
function Divider() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 132 14"
      className="mx-auto mt-1.5 mb-3 block"
      style={{ width: 132, height: 14, overflow: "visible" }}
    >
      <path
        d="M2 8 Q8 3 14 8 T26 8 T38 8 T50 8 M82 8 Q88 3 94 8 T106 8 T118 8 T130 8"
        fill="none"
        stroke="var(--inv-red)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M66 0.5 C66.6 5.5 67.4 6.6 72.5 7 C67.4 7.4 66.6 8.5 66 13.5 C65.4 8.5 64.6 7.4 59.5 7 C64.6 6.6 65.4 5.5 66 0.5 Z"
        fill="none"
        stroke="var(--inv-ink)"
        strokeWidth="1.3"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}

/** Bingkai scallop merah (aset bingkai foto tema) di luar ubin QR — tidak menyentuh modul. */
function QrFrame() {
  return (
    <Img
      slot="scallop-frame"
      w={280}
      ratio={1}
      tint
      fit="fill"
      style={{ inset: -17, width: "auto", height: "auto" }}
      fallback={<ScallopFrame />}
    />
  );
}

export const PITA_KRAYON_CHECKIN: CheckinSkin = {
  Underlay,
  Ornaments,
  Divider,
  QrFrame,
  padTop: 12,
  title: {
    fontSize: 38,
    lineHeight: "44px",
    fontWeight: 700,
    letterSpacing: "0.04em",
    transform: "rotate(-3deg)",
  },
  name: { fontSize: 25, fontWeight: 700, letterSpacing: "0.03em", lineHeight: 1.2 },
  button: { borderRadius: 10, fontSize: 18, fontWeight: 700, letterSpacing: "0.06em" },
  // bulat kertas di atas garis tepi coretan → tidak menimpa ornamen
  close: {
    top: 4,
    right: 4,
    color: "var(--inv-deep)",
    background: "var(--inv-note)",
    opacity: 1,
    fontWeight: 700,
  },
};
