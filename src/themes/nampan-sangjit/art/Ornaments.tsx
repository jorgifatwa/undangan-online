import Image, { type StaticImageData } from "next/image";
import type { SVGProps } from "react";

import { PAPERCUT_D, PAPERCUT_M } from "./Svg.generated";

/*
 * Ornamen kecil Nampan Sangjit — diporting dari markup SVG referensi
 * (.reference/janiva-barongsai/svg/), warna & ukuran sama.
 */
type P = SVGProps<SVGSVGElement>;

/** Gambar dekoratif (next/image, alt kosong, tidak bisa diseret). */
export function Deco({
  src,
  className,
  style,
  sizes = "200px",
  priority,
}: {
  src: StaticImageData;
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      sizes={sizes}
      priority={priority}
      className={className}
      style={{
        display: "block",
        height: "auto",
        pointerEvents: "none",
        userSelect: "none",
        ...style,
      }}
    />
  );
}

/** 囍 (shuangxi) garis tegas; warna lewat `color`. */
export function Shuangxi({ color = "#ecd09a", ...p }: P & { color?: string }) {
  const half = (
    <g>
      <path d="M8 13 H44 M26 4 V24 M12 24 H40" />
      <rect x="13" y="31.5" width="26" height="12" />
      <path d="M19 47 V56 M33 47 V56" />
      <rect x="10" y="68" width="32" height="23" />
    </g>
  );
  return (
    <svg
      viewBox="0 0 100 96"
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
      {...p}
    >
      {half}
      <g transform="translate(100 0) scale(-1 1)">{half}</g>
      <path d="M4 58 H96 M39 37.5 H61 M42 80 H58" />
    </svg>
  );
}

/**
 * Koin Tionghoa (bulat berlubang persegi, lambang rezeki & kebersamaan) —
 * pengganti 囍 untuk reuni & komunitas; ukuran kotak sama dengan Shuangxi.
 */
export function Koin({ color = "#ecd09a", ...p }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 96" fill="none" stroke={color} aria-hidden {...p}>
      <circle cx="50" cy="48" r="44" strokeWidth="5" />
      <circle cx="50" cy="48" r="35" strokeWidth="2" />
      <rect x="35" y="33" width="30" height="30" strokeWidth="5" />
      <path d="M50 8 V20 M50 76 V88 M10 48 H22 M78 48 H90" strokeWidth="5" strokeLinecap="square" />
    </svg>
  );
}

/** Lambang acara: 囍 untuk pasangan (pernikahan & lamaran), koin untuk acara kelompok. */
export function Emblem({ pair, ...p }: P & { pair: boolean; color?: string }) {
  return pair ? <Shuangxi {...p} /> : <Koin {...p} />;
}

/** Pembatas: garis — awan ruyi — belah ketupat — garis (220×24). */
export function Divider({ color = "#ecd09a", ...p }: P & { color?: string }) {
  return (
    <svg
      viewBox="0 0 220 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden
      {...p}
    >
      <path d="M4 12 H78 M142 12 H216" />
      <path d="M110 19 C98 19 92 13 96 8 C99 4 105 6 104 10 C103.5 12 101 12 100.5 10.5 M110 19 C122 19 128 13 124 8 C121 4 115 6 116 10 C116.5 12 119 12 119.5 10.5" />
      <path d="M110 4 l3 3 l-3 3 l-3 -3 Z" fill={color} />
      <circle cx="84" cy="12" r="1.6" fill={color} stroke="none" />
      <circle cx="136" cy="12" r="1.6" fill={color} stroke="none" />
    </svg>
  );
}

/** Jumbai: tali emas, simpul belah ketupat, manik giok, rumbai (warna `fill`). */
export function Tassel({ fill = "#2f8f83", ...p }: P & { fill?: string }) {
  return (
    <svg viewBox="0 0 24 92" aria-hidden overflow="visible" {...p}>
      <path d="M12 0 V18" stroke="#c99a4b" strokeWidth="1.6" />
      <path d="M12 12 l7 7 l-7 7 l-7 -7 Z" fill="none" stroke="#c99a4b" strokeWidth="2" />
      <circle cx="12" cy="31" r="4.6" fill="#2f8f83" stroke="#f6ebdd" strokeWidth="0.8" />
      <path d="M7 37 H17 L18 45 H6 Z" fill="#c99a4b" />
      <path d="M6 45 H18 L20.5 88 Q12 92 3.5 88 Z" fill={fill} />
      <path
        d="M8.5 46 L7 89 M12 46 V90 M15.5 46 L17 89"
        stroke="#2a0f12"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/** Kuas kaligrafi bambu berujung merah (24×154). */
export function Brush(p: P) {
  return (
    <svg viewBox="0 0 24 154" aria-hidden overflow="visible" {...p}>
      <defs>
        <linearGradient id="ns-bambu" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8a5a2c" />
          <stop offset="0.4" stopColor="#e0b777" />
          <stop offset="1" stopColor="#7a4a20" />
        </linearGradient>
      </defs>
      <path d="M12 0 V-8" stroke="#a5152a" strokeWidth="2" />
      <rect x="7.5" y="0" width="9" height="104" rx="2.5" fill="url(#ns-bambu)" />
      <path d="M7.5 34 H16.5 M7.5 70 H16.5" stroke="#7a4a20" strokeWidth="1.4" />
      <rect
        x="6"
        y="100"
        width="12"
        height="13"
        rx="2"
        fill="#2a0f12"
        stroke="#c99a4b"
        strokeWidth="1.2"
      />
      <path
        d="M6.5 113 H17.5 C20 126 16 140 12 151 C8 140 4 126 6.5 113 Z"
        fill="#f3e6d2"
        stroke="#c9b291"
        strokeWidth="0.7"
      />
      <path
        d="M4.9 127 C8 131 10 125 12 130 C14 125 17 131 19.1 126 C18.5 136 15 144 12 151 C9 144 5.5 136 4.9 127 Z"
        fill="#b3142b"
      />
    </svg>
  );
}

/** Pita awan ruyi giok di tepi atas alas nampan (tinggi 26, berulang 40 px). */
export function Ruyi({ id }: { id: string }) {
  return (
    <svg
      aria-hidden
      width="100%"
      height="26"
      style={{ position: "absolute", left: 0, right: 0, top: 0, display: "block" }}
    >
      <defs>
        <pattern id={id} width="40" height="26" patternUnits="userSpaceOnUse">
          <path
            d="M0 0 H40 V4 C39 11 33 14 28 11.5 C30 18 25 23 20 20.5 C15 23 10 18 12 11.5 C7 14 1 11 0 4 Z"
            fill="#2f8f83"
            stroke="#c99a4b"
            strokeWidth="1.1"
          />
          <path
            d="M20 5 C15.5 5 14.5 10.5 18 11.6 M20 5 C24.5 5 25.5 10.5 22 11.6"
            fill="none"
            stroke="#f6ebdd"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="15.4" r="1.7" fill="#e9a6a6" />
          <circle cx="4" cy="4.5" r="1.4" fill="#f6ebdd" />
          <circle cx="36" cy="4.5" r="1.4" fill="#f6ebdd" />
        </pattern>
      </defs>
      <rect width="100%" height="26" fill={`url(#${id})`} />
    </svg>
  );
}

/** Pita brokat belah ketupat (pengisi kepala kartu kisah). */
export function Brokat({ id, style }: { id: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden height="14" style={{ flex: 1, ...style }}>
      <pattern id={id} width="22" height="14" patternUnits="userSpaceOnUse">
        <path d="M0 7 L11 1 L22 7 L11 13 Z" fill="none" stroke="#c99a4b" strokeOpacity="0.75" />
        <circle cx="11" cy="7" r="1.8" fill="#e9a6a6" />
      </pattern>
      <rect width="100%" height="14" fill={`url(#${id})`} />
    </svg>
  );
}

/** Uap teh mengepul (tiga garis putus-putus bergerak). */
export function Steam(p: P) {
  return (
    <svg
      viewBox="0 0 60 70"
      fill="none"
      stroke="#fff8ee"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden
      overflow="visible"
      {...p}
    >
      <path className="ns-steam" d="M18 66 C8 52 28 44 18 28 C12 18 20 10 18 4" />
      <path
        className="ns-steam"
        d="M34 66 C26 54 44 44 34 30 C28 20 36 12 33 4"
        style={{ animationDelay: "-1.4s" }}
      />
      <path
        className="ns-steam"
        d="M48 66 C42 56 56 48 48 36"
        style={{ animationDelay: "-2.6s" }}
      />
    </svg>
  );
}

/**
 * Kertas gunting merah (jianzhi) bundar di antara nampan: delapan potongan
 * yang mula-mula terlipat bertumpuk lalu dibuka saat digulir (lihat
 * `foldPapercut`). `gRef` = grup yang diputar/diskalakan
 * (berisi lingkaran isi bernada nampan berikutnya).
 */
export function Papercut({ tone, gRef }: { tone: string; gRef?: React.Ref<SVGGElement> }) {
  return (
    <svg
      viewBox="-215 -215 430 430"
      className={`ns-tone-${tone}`}
      aria-hidden
      style={{
        display: "block",
        height: "100%",
        width: "auto",
        maxWidth: "100%",
        margin: "0 auto",
        overflow: "visible",
      }}
    >
      <g ref={gRef} transform="rotate(-17.5) scale(0.82)">
        {/* di atas nampan merah, isi lingkaran emas agar kertas guntingnya terbaca */}
        <circle r="0" fill={tone === "merah" ? "#ecd09a" : "var(--f)"} />
        {PAPERCUT_M.map((m, i) => (
          <path key={m} d={PAPERCUT_D} fillRule="evenodd" fill={i % 2 ? "#b81a30" : "#a5152a"} />
        ))}
      </g>
    </svg>
  );
}

const lin = (x: number, a: number, b: number) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a));
/** Jari-jari lingkaran isi (pecahan 186) terhadap kemajuan — diukur dari referensi. */
const R_KNOTS: [number, number][] = [
  [0.566, 0],
  [0.58, 0.007],
  [0.6155, 0.053],
  [0.651, 0.143],
  [0.6865, 0.277],
  [0.7223, 0.455],
  [0.7578, 0.65],
  [0.7935, 0.804],
  [0.829, 0.913],
  [0.8648, 0.978],
  [0.89, 1],
];
function rAt(pc: number) {
  if (pc <= R_KNOTS[0][0]) return 0;
  for (let i = 1; i < R_KNOTS.length; i++) {
    const [x1, y1] = R_KNOTS[i];
    if (pc <= x1) {
      const [x0, y0] = R_KNOTS[i - 1];
      return y0 + ((y1 - y0) * (pc - x0)) / (x1 - x0);
    }
  }
  return 1;
}

/**
 * Buka lipatan kertas gunting sesuai kemajuan gulir `pc` (0→1), sama dengan
 * referensi: putar −17,5° → 22,5° & skala 0,82 → 1, lalu tiga lipatan dibuka
 * berurutan seperti diputar 3D (cos θ, θ 0→π): potongan ganjil terhadap
 * diagonal (0,09–0,33), separuh kiri (0,304–0,575), separuh bawah
 * (0,545–0,856); lingkaran isi membesar di akhir.
 */
export function foldPapercut(g: SVGGElement | null, pc: number) {
  if (!g) return;
  g.setAttribute(
    "transform",
    `rotate(${(-17.5 + 40 * pc).toFixed(2)}) scale(${(0.82 + 0.18 * pc).toFixed(3)})`,
  );
  const cu = Math.cos(Math.PI * lin(pc, 0.09, 0.33));
  const u = (1 - cu) / 2;
  const cx = Math.cos(Math.PI * lin(pc, 0.304, 0.575));
  const cy = Math.cos(Math.PI * lin(pc, 0.545, 0.856));
  const kids = g.children;
  let k = 0;
  for (let i = 0; i < kids.length; i++) {
    const el = kids[i];
    if (el.tagName === "circle") {
      el.setAttribute("r", (186 * rAt(pc)).toFixed(1));
      continue;
    }
    const X = k % 4 >= 2 ? cx : 1;
    const Y = k >= 4 ? cy : 1;
    // diag(X, Y) · (ganjil ? (1−u)·I + u·D : I), D = cermin diagonal
    const [a, b, c, d] = k % 2 ? [X * (1 - u), Y * u, X * u, Y * (1 - u)] : [X, 0, 0, Y];
    el.setAttribute(
      "transform",
      `matrix(${a.toFixed(4)} ${b.toFixed(4)} ${c.toFixed(4)} ${d.toFixed(4)} 0 0)`,
    );
    k++;
  }
}

/* ───── ikon garis (24 × 24, stroke 2, gaya lucide) ───── */
function Ico({ ic, ...p }: P & { ic: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...p}
    >
      {ic}
    </svg>
  );
}
export const IconInstagram = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    }
  />
);
export const IconCalendarPlus = (p: P) => (
  <Ico
    {...p}
    ic={
      <path d="M8 2v4M16 2v4M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8M3 10h18M16 19h6M19 16v6" />
    }
  />
);
export const IconCalendarDays = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <path d="M8 2v4M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
      </>
    }
  />
);
export const IconClock = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </>
    }
  />
);
export const IconMapPin = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </>
    }
  />
);
export const IconShirt = (p: P) => (
  <Ico
    {...p}
    ic={
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
    }
  />
);
export const IconPause = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <rect x="14" y="3" width="5" height="18" rx="1" />
        <rect x="5" y="3" width="5" height="18" rx="1" />
      </>
    }
  />
);
export const IconPlay = (p: P) => <Ico {...p} ic={<polygon points="6 3 20 12 6 21 6 3" />} />;
export const IconX = (p: P) => <Ico {...p} ic={<path d="M18 6 6 18M6 6l12 12" />} />;
export const IconCopy = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      </>
    }
  />
);
export const IconSend = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
        <path d="m21.854 2.147-10.94 10.939" />
      </>
    }
  />
);
export const IconCircleCheck = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </>
    }
  />
);
export const IconCircleX = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6M9 9l6 6" />
      </>
    }
  />
);
