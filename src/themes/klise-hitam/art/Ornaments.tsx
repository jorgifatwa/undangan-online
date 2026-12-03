import { paperBg } from "./textures";

/**
 * Ornamen Klise Hitam, digambar ulang (SVG/CSS) dari desain referensi:
 * penjepit kertas logam, piring oval berkilap, amplop krem, label gantung
 * bertali, dan oval garis tipis. Semua ukuran lewat `style` (satuan kanvas).
 */

/** Penjepit kertas logam (viewBox 20 × 64), kilap abu-perunggu. */
export function PaperClip({
  style,
  className,
}: {
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 20 64" className={className} style={style}>
      <defs>
        <linearGradient id="kh-clip-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f6a5f" />
          <stop offset="0.45" stopColor="#d9d5cb" />
          <stop offset="1" stopColor="#8a8476" />
        </linearGradient>
      </defs>
      <path
        d="M6 22 V8.5 a4 4 0 0 1 8 0 V50 a6 6 0 0 1 -12 0 V14 M10 16 V46"
        fill="none"
        stroke="rgb(0 0 0 / 0.25)"
        strokeWidth="2.4"
        strokeLinecap="round"
        transform="translate(0.8 1)"
      />
      <path
        d="M6 22 V8.5 a4 4 0 0 1 8 0 V50 a6 6 0 0 1 -12 0 V14 M10 16 V46"
        fill="none"
        stroke="url(#kh-clip-metal)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Piring oval berkilap (nampan perunggu) di bawah kartu acara: bentuk
 * organik sedikit tak simetris, bibir terang, cekungan gelap.
 */
export function OvalPlate({
  style,
  className,
}: {
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 220 300"
      className={className}
      style={style}
      preserveAspectRatio="none"
    >
      <defs>
        <radialGradient id="kh-plate-in" cx="0.45" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#4a443c" />
          <stop offset="0.7" stopColor="#2a2622" />
          <stop offset="1" stopColor="#141210" />
        </radialGradient>
        <linearGradient id="kh-plate-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d8cdb8" />
          <stop offset="0.35" stopColor="#7d7262" />
          <stop offset="0.6" stopColor="#c9bca2" />
          <stop offset="1" stopColor="#5a5145" />
        </linearGradient>
      </defs>
      <path
        d="M110 6 C178 4 214 52 212 118 C210 168 190 190 196 232 C202 276 160 296 108 294 C52 292 12 262 10 206 C8 160 30 138 22 92 C14 40 50 8 110 6 Z"
        fill="url(#kh-plate-rim)"
      />
      <path
        d="M110 20 C168 18 198 60 196 118 C194 166 176 188 182 228 C186 266 152 280 108 278 C60 276 28 252 26 204 C24 160 44 138 38 94 C32 50 60 22 110 20 Z"
        fill="url(#kh-plate-in)"
      />
      <path
        d="M58 40 C80 26 120 22 150 32"
        fill="none"
        stroke="rgb(255 255 255 / 0.35)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Oval garis tipis (tanggal di Profil). path pathLength=1 → bisa digambar (kh-draw). */
export function ThinOval({
  style,
  className,
}: {
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 80"
      preserveAspectRatio="none"
      className={className}
      style={{ overflow: "visible", ...style }}
    >
      <path
        d="M100 2 C155 2 198 19 198 40 C198 61 155 78 100 78 C45 78 2 61 2 40 C2 19 45 2 100 2 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
      />
    </svg>
  );
}

/**
 * Amplop krem terbuka: lapisan belakang + tutup segitiga terbuka ke atas
 * (`Back`) dan kantong depan dengan lipatan V (`Front`). Foto diletakkan di
 * antara keduanya sehingga tampak keluar dari amplop.
 */
export function EnvelopeBack({ style }: { style?: React.CSSProperties }) {
  return (
    <div aria-hidden style={style}>
      {/* tutup terbuka (segitiga ke atas) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "-22%",
          height: "40%",
          clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
          background: "linear-gradient(180deg, #d6d3cb, #c9c5bc)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "18% 0 0",
          background: "linear-gradient(180deg, #c4c0b6, #d9d6ce)",
        }}
      />
    </div>
  );
}

export function EnvelopeFront({
  style,
  children,
}: {
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div style={{ ...style, filter: "drop-shadow(0 -0.5cqw 0.9cqw rgb(0 0 0 / 0.18))" }}>
      {/* sisi kiri & kanan */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)",
          ...paperBg("#e6e4de"),
        }}
      />
      {/* lipatan bawah (sedikit lebih terang) */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(0 100%, 50% 40%, 100% 100%)",
          background: "linear-gradient(180deg, #f1efea, #e9e7e1)",
        }}
      />
      {children}
    </div>
  );
}

/** Tali gantungan (simpul di atas) untuk label love story. viewBox 40 × 120. */
export function TagString({ style }: { style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 40 120" style={style}>
      <path
        d="M20 0 C18 30 22 50 20 70 C17 84 13 92 16 100 C19 108 26 106 24 98 C22 90 20 96 20 120"
        fill="none"
        stroke="#3a3733"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M20 0 C18 30 22 50 20 70 C23 84 27 92 24 100"
        fill="none"
        stroke="#57524b"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
