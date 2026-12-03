import { paperBg } from "./textures";
/**
 * Ornamen Kliping Merah, digambar ulang (SVG/CSS) dari desain referensi:
 * kertas polaroid sobek, selotip kertas, oval coretan tangan. Warna merah dari
 * token --inv-red agar varian bekerja.
 */
const r2 = (v: number) => Math.round(v * 100) / 100;
/** Acak deterministik (sama di server & klien). */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
/**
 * Tepi kiri sobek bergerigi, tepi bawah sedikit bergelombang, sudut kanan
 * atas terpotong miring. Persen terhadap kotak kertas.
 */
const TORN_CLIP = (() => {
  const rand = rng(13);
  const pts: string[] = ["1.2% 0%", "97.4% 0%", "100% 3.2%"];
  for (let y = 8; y < 100; y += 9) pts.push(`${r2(99.4 + rand() * 0.6)}% ${y}%`);
  pts.push("99.6% 100%");
  for (let x = 94; x > 2; x -= 6) pts.push(`${x}% ${r2(99.3 + rand() * 0.7)}%`);
  pts.push("0.6% 99.6%");
  for (let y = 98; y > 1; y -= 1.4) pts.push(`${r2(rand() * 1.3)}% ${r2(y)}%`);
  return `polygon(${pts.join(",")})`;
})();
/** Kertas polaroid krem bertepi sobek dengan bayangan lembut di bawah. */
export function TornPolaroid({ style }: { style?: React.CSSProperties }) {
  return (
    <div aria-hidden style={{ ...style, filter: "drop-shadow(0 0.45cqw 0.7cqw rgb(0 0 0 / 0.2))" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: TORN_CLIP,
          ...paperBg("#ddd6ce"),
        }}
      >
        {/* lipatan/garis terang samar seperti kertas foto lama */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, transparent 30%, rgb(255 255 255 / 0.18) 32%, transparent 35%, transparent 64%, rgb(255 255 255 / 0.14) 66%, transparent 69%)",
          }}
        />
      </div>
    </div>
  );
}
/** Selotip kertas (masking tape) dengan tepi atas/bawah sobek. */
export function MaskingTape({
  tone = "yellow",
  style,
  className,
}: {
  tone?: "yellow" | "clear";
  style?: React.CSSProperties;
  className?: string;
}) {
  const color = tone === "yellow" ? "#c3a56e" : "rgb(240 238 232 / 0.6)";
  return (
    <div
      aria-hidden
      className={className}
      style={{
        ...paperBg(color),
        clipPath:
          "polygon(0% 1%, 18% 0%, 35% 1.5%, 52% 0%, 70% 1%, 86% 0%, 100% 1.5%, 100% 98.5%, 84% 100%, 66% 98.8%, 48% 100%, 30% 98.6%, 14% 100%, 0% 99%)",
        opacity: tone === "yellow" ? 0.95 : 1,
        ...style,
      }}
    />
  );
}
/**
 * Oval coretan tangan merah (garis terbuka yang menyilang di atas), dipakai
 * mengelilingi teks. Mengisi kotak induknya (preserveAspectRatio none).
 */
export function HandOval({
  style,
  width = 2,
  draw,
}: {
  style?: React.CSSProperties;
  width?: number;
  /** digambar seperti coretan spidol saat grup Anim aktif */
  draw?: boolean;
}) {
  return (
    <svg
      aria-hidden
      className={draw ? "km-draw" : undefined}
      viewBox="0 0 130 44"
      preserveAspectRatio="none"
      style={{ overflow: "visible", ...style }}
    >
      <path
        d="M104 6.5 C78 1.5 22 3 6 17 C-3 25 2 37 24 41 C50 45.5 104 42 121 32 C134 24 128 10 108 5.5 C88 1.5 58 1.8 31 7.5 M84 3.2 C86 3.6 87.2 4.6 87 6.8"
        fill="none"
        stroke="var(--inv-red)"
        strokeWidth={width}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
      />
    </svg>
  );
}

/** Hati garis merah tipis (tanggal acara). viewBox 72 × 64, mengisi kotak induk. */
export function HeartOutline({ style, draw }: { style?: React.CSSProperties; draw?: boolean }) {
  return (
    <svg
      aria-hidden
      className={draw ? "km-draw" : undefined}
      viewBox="0 0 72 64"
      preserveAspectRatio="none"
      style={style}
    >
      <path
        d="M36 61 C26 52 3 37 2 20 C1 9 9 2 19 2 C27 2 33 7 36 13 C39 7 45 2 53 2 C63 2 71 9 70 20 C69 37 46 52 36 61 Z"
        fill="none"
        stroke="var(--inv-red)"
        strokeWidth={1.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
      />
    </svg>
  );
}

/**
 * Selotip bening kusut (judul catatan): SVG tembus pandang #d9d6c8 dengan
 * lipatan dari feTurbulence + feDiffuseLighting, ujung sobek bergerigi.
 * Dirender sekali oleh browser (statis). viewBox 75 × 40, mengisi kotak induk.
 */
export function CrumpledTape({
  seed = 4,
  style,
  className,
}: {
  seed?: number;
  style?: React.CSSProperties;
  className?: string;
}) {
  const id = `kmct${seed}`;
  const rand = rng(seed * 31 + 7);
  const end = (x: number) =>
    Array.from({ length: 7 }, (_, i) => `${r2(x + (rand() - 0.5) * 4)} ${r2(i * 6.6)}`);
  const d = `M${end(3).join(" L")} L72 40 L${end(72).reverse().join(" L")} Z`;
  return (
    <svg
      aria-hidden
      className={className}
      viewBox="0 0 75 40"
      preserveAspectRatio="none"
      style={style}
    >
      <defs>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05 0.09"
            numOctaves="3"
            seed={seed}
            result="n"
          />
          <feDiffuseLighting in="n" surfaceScale="2.2" lightingColor="#fff" result="l">
            <feDistantLight azimuth="235" elevation="48" />
          </feDiffuseLighting>
          {/* lipatan dibuat samar: cahaya ditekan ke rentang 0.78–1 */}
          <feComponentTransfer in="l" result="s">
            <feFuncR type="linear" slope="0.22" intercept="0.78" />
            <feFuncG type="linear" slope="0.22" intercept="0.78" />
            <feFuncB type="linear" slope="0.22" intercept="0.78" />
          </feComponentTransfer>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="c" />
          <feBlend in="c" in2="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      <path d={d} fill="#e6e3d8" opacity={0.75} filter={`url(#${id})`} />
    </svg>
  );
}
