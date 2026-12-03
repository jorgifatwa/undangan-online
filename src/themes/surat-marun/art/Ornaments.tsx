"use client";

import { useId } from "react";

import { u } from "../canvas";
import { linenBg } from "./textures";

/**
 * Ornamen Surat Marun (digambar ulang dari desain referensi). Warna dari token
 * --inv-* agar varian bekerja.
 */
const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Kartu krem berjahit (quilted): linen + garis jahitan putus-putus di dalam tepi.
 * `stitch: false` → jahitan digambar terpisah oleh <StitchFrame> (beranimasi).
 */
export const quiltCard = (inset = 10, stitch = true): React.CSSProperties => ({
  ...linenBg("#efece6"),
  boxShadow: `0 6px 18px rgb(0 0 0 / 0.35), inset 0 0 0 ${inset}px #efece6, inset 0 0 0 ${inset + 1}px rgb(120 110 100 / 0.25)`,
  ...(stitch && {
    outline: "1.5px dashed rgb(150 140 130 / 0.55)",
    outlineOffset: `-${inset + 5}px`,
  }),
});

/**
 * Garis jahitan putus-putus yang "dijahit" berkeliling saat kartu masuk layar:
 * empat sisi terbuka bergantian (atas → kanan → bawah → kiri) lewat clip-path
 * (.sm-stitch, theme.css). Induk harus position: relative.
 */
export function StitchFrame({ inset = 14 }: { inset?: number }) {
  const line = "1.5px dashed rgb(150 140 130 / 0.6)";
  const side = (i: number, s: React.CSSProperties) => (
    <span
      className="sm-stitch"
      data-side={i}
      style={{ position: "absolute", ["--i" as string]: i, ...s }}
    />
  );
  return (
    <span aria-hidden style={{ position: "absolute", inset, pointerEvents: "none" }}>
      {side(0, { left: 0, right: 0, top: 0, borderTop: line })}
      {side(1, { top: 0, bottom: 0, right: 0, borderRight: line })}
      {side(2, { left: 0, right: 0, bottom: 0, borderBottom: line })}
      {side(3, { top: 0, bottom: 0, left: 0, borderLeft: line })}
    </span>
  );
}

/**
 * Amplop marun terbuka berisi SURAT (kartu krem) yang tertarik keluar ke atas.
 * Lapisan: badan + tutup belakang (SVG) → kartu (anak, tinggi mengikuti isi,
 * bagian bawahnya terselip) → kantong depan (SVG) → segel di ujung V.
 * Kartu naik dari dalam amplop saat grup masuk layar (.sm-letter, theme.css);
 * area kartu dipotong di dasar amplop agar tidak terlihat di bawahnya.
 * Lebar 300 (satuan kanvas); amplop viewBox 300 × 260.
 */
export function EnvelopeLetter({
  children,
  seal,
  width = 300,
}: {
  children: React.ReactNode;
  seal?: React.ReactNode;
  width?: number;
}) {
  const id = useId().replace(/:/g, "");
  const m = "var(--inv-maroon-light, #6e2a30)";
  const md = "var(--inv-maroon, #45171a)";
  const k = (v: number) => u((v * width) / 300);
  const svg: React.CSSProperties = {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: "100%",
    height: k(260),
  };
  const tex = (
    <pattern id={`${id}-t`} width="4" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 0L4 4M4 0L0 4" stroke="#fff" strokeOpacity="0.05" strokeWidth="0.6" />
    </pattern>
  );
  return (
    <div style={{ position: "relative", width: k(300), margin: "0 auto", paddingBottom: k(10) }}>
      <svg viewBox="0 0 300 260" style={svg} aria-hidden>
        <defs>
          <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={m} />
            <stop offset="1" stopColor={md} />
          </linearGradient>
          {tex}
        </defs>
        <path d="M14 110 L150 6 L286 110 V250 H14Z" fill={`url(#${id}-b)`} />
        <path d="M14 110 L150 6 L286 110 V250 H14Z" fill={`url(#${id}-t)`} />
        <path d="M14 110 L150 6 L286 110" fill="none" stroke="rgb(0 0 0 / 0.18)" />
      </svg>
      {/* kartu: dasar area ini = dasar kantong (y 250) → kartu tidak tembus ke bawah */}
      <div
        style={{
          position: "relative",
          clipPath: `inset(-200% -20% 0 -20%)`,
          paddingTop: k(10),
        }}
      >
        <div className="sm-letter" style={{ ["--from" as string]: k(150) }}>
          {children}
        </div>
        <div style={{ height: k(44) }} />
      </div>
      <svg viewBox="0 0 300 260" style={svg} aria-hidden>
        <defs>{tex}</defs>
        <path d="M14 110 L150 196 L286 110 V250 H14Z" fill={md} />
        <path
          d="M14 110 L150 196 L286 110"
          fill="none"
          stroke="rgb(0 0 0 / 0.25)"
          strokeWidth={1.5}
        />
        <path d="M14 250 L150 160 L286 250Z" fill={m} opacity={0.92} />
        <path d="M14 110 L150 196 L286 110 V250 H14Z" fill={`url(#${id}-t)`} />
      </svg>
      {seal && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: k(64 - 30),
            width: k(60),
            height: k(60),
            transform: "translate(-50%, 0)",
            filter: `drop-shadow(0 ${k(3)} ${k(5)} rgb(0 0 0 / 0.45))`,
          }}
        >
          {/* segel "ditekan" lebih dulu, baru surat naik (theme.css) */}
          <div className="sm-seal" style={{ position: "absolute", inset: 0 }}>
            {seal}
          </div>
        </div>
      )}
    </div>
  );
}

/** Penjepit kertas emas. viewBox 24 × 64. */
export function Paperclip({
  style,
  className = "sm-clip",
}: {
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 64" className={className} style={style} aria-hidden>
      <path
        d="M16 20 V50 C16 58 4 58 4 50 V10 C4 2 20 2 20 10 V46 C20 50 12 50 12 46 V18"
        fill="none"
        stroke="#b7a56b"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Sketsa rumah garis (kirim kado). viewBox 120 × 90. */
export function House({ style }: { style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 120 90"
      style={style}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      strokeLinejoin="round"
    >
      <path d="M8 86 H112" />
      <path d="M18 86 V44 L48 18 L78 44 V86" />
      <path d="M78 44 L92 32 H54 M92 32 L106 46 V86" />
      <path d="M12 48 L48 14 L84 48" />
      <path d="M72 24 V12 H80 V30" />
      <rect x={38} y={58} width={20} height={28} />
      <path d="M48 58 V86" />
      <rect x={24} y={52} width={10} height={12} />
      <path d="M29 52 V64 M24 58 H34" />
      <rect x={86} y={52} width={12} height={12} />
      <path d="M92 52 V64 M86 58 H98" />
      <circle cx={48} cy={36} r={5} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${10 + i * 2} ${86 - i * 3} q4 -4 8 0`} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={`r${i}`} d={`M${100 + i * 2} ${86 - i * 3} q4 -4 8 0`} />
      ))}
    </svg>
  );
}

/**
 * Monogram inisial bergaya bordir silang (cross-stitch), otomatis dari huruf
 * depan nama panggilan: huruf skrip diisi pola "x" kecil berkisi seperti
 * jahitan benang (referensi), bukan garis tepi.
 */
export function Monogram({ a, b, style }: { a: string; b: string; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const c = "var(--inv-text-muted, #c9b7b2)";
  const text = (ch: string, x: number, y: number) => (
    <text
      x={x}
      y={y}
      fontFamily="var(--sm-script), 'Pinyon Script', cursive"
      fontSize={120}
      fill={`url(#${id}-x)`}
      stroke={c}
      strokeWidth={0.35}
      strokeOpacity={0.35}
    >
      {ch}
    </text>
  );
  return (
    <svg viewBox="0 0 220 170" style={style} aria-hidden>
      <defs>
        <pattern id={`${id}-x`} width="2.6" height="2.6" patternUnits="userSpaceOnUse">
          <path
            d="M0.45 0.45 L2.15 2.15 M2.15 0.45 L0.45 2.15"
            stroke={c}
            strokeWidth={0.62}
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      {text(a, 24, 96)}
      {text(b, 100, 156)}
    </svg>
  );
}

/** Kartu krem bergaris tipis (kartu kertas "The Bride", "Thank You"). */
export const paperCard = (): React.CSSProperties => ({
  ...linenBg("#f0ede3"),
  boxShadow: "0 6px 16px rgb(0 0 0 / 0.35)",
});

export { r2 };
