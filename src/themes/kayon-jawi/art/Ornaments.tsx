import Image, { type StaticImageData } from "next/image";

/**
 * Ornamen kecil Kayon Jawi (SVG, sama dengan desain referensi) + ikon garis
 * bergaya lucide + pembungkus gambar dekoratif.
 */
type P = { className?: string; style?: React.CSSProperties };

/** Gambar hiasan (aset asli): alt kosong, tidak bisa diseret/dipilih. */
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

/** Pembatas: garis memudar — daun — belah ketupat — daun — garis memudar. */
export function Divider({ light, ...p }: P & { light?: boolean }) {
  const c = light ? "var(--inv-gold-3)" : "var(--inv-gold)";
  const hole = light ? "var(--inv-accent-2)" : "var(--inv-paper)";
  const line = (dir: number) => (
    <span
      style={{
        height: 1,
        width: "4em",
        background: `linear-gradient(${dir}deg, transparent, ${c})`,
      }}
    />
  );
  return (
    <div
      aria-hidden
      {...p}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.5em",
        ...p.style,
      }}
    >
      {line(90)}
      <svg viewBox="0 0 64 16" style={{ width: "4em", height: "1em" }}>
        <path
          d="M2 8C10 2 18 2 24 8 18 6 12 6 2 8ZM62 8C54 2 46 2 40 8 46 6 52 6 62 8Z"
          fill={c}
          opacity="0.8"
        />
        <path d="M32 1 39 8 32 15 25 8Z" fill={c} />
        <path d="M32 4.5 35.5 8 32 11.5 28.5 8Z" fill={hole} />
      </svg>
      {line(270)}
    </div>
  );
}

/** Belah ketupat kecil (pengapit "&", titik garis waktu, tombol musik). */
export function Diamond({
  color = "var(--inv-gold)",
  size = 8,
  ...p
}: P & { color?: string; size?: number }) {
  return (
    <svg viewBox="0 0 10 10" width={size} height={size} aria-hidden {...p}>
      <path d="M5 0 10 5 5 10 0 5Z" fill={color} />
      <path
        d="M5 2.4 7.6 5 5 7.6 2.4 5Z"
        fill="none"
        stroke="#fdf8ee"
        strokeWidth="0.6"
        opacity="0.6"
      />
    </svg>
  );
}

/** Siku bingkai tipis bergaris ganda (kotak hitung mundur, foto galeri). */
export function BoxCorner({ color = "var(--inv-gold)", ...p }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden {...p}>
      <path d="M2 38V8Q2 2 8 2H38" fill="none" stroke={color} strokeWidth="1.4" />
      <path d="M7 34V12Q7 7 12 7H34" fill="none" stroke={color} strokeWidth="0.7" opacity="0.6" />
      <path d="M2 2H7V7H2Z" fill={color} />
    </svg>
  );
}

/** Burung kecil mengepak (melintas di langit). */
export function Bird(p: P) {
  return (
    <svg viewBox="0 0 40 20" aria-hidden {...p}>
      <path className="kj-wing kj-wing-l" d="M20 12Q12 4 2 6 12 8 20 13Z" fill="#4f4338" />
      <path className="kj-wing kj-wing-r" d="M20 12Q28 4 38 6 28 8 20 13Z" fill="#4f4338" />
      <ellipse cx="20" cy="12.5" rx="2.2" ry="1.3" fill="#4f4338" />
    </svg>
  );
}

/* ───── ikon garis (24 × 24, stroke 2, gaya lucide) ───── */
function Ico({ d, ...p }: P & { d: React.ReactNode }) {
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
      {d}
    </svg>
  );
}
export const IconMailOpen = (p: P) => (
  <Ico
    {...p}
    d={
      <>
        <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
        <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
      </>
    }
  />
);
export const IconInstagram = (p: P) => (
  <Ico
    {...p}
    d={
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
    d={
      <>
        <path d="M8 2v4M16 2v4M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8M3 10h18M16 19h6M19 16v6" />
      </>
    }
  />
);
export const IconClock = (p: P) => (
  <Ico
    {...p}
    d={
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
    d={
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
    d={
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
    }
  />
);
export const IconCopy = (p: P) => (
  <Ico
    {...p}
    d={
      <>
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      </>
    }
  />
);
export const IconGift = (p: P) => (
  <Ico
    {...p}
    d={
      <>
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
        <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
      </>
    }
  />
);
export const IconHeart = (p: P) => (
  <Ico
    {...p}
    d={
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    }
  />
);
export const IconPause = (p: P) => (
  <Ico
    {...p}
    d={
      <>
        <rect x="14" y="4" width="4" height="16" rx="1" />
        <rect x="6" y="4" width="4" height="16" rx="1" />
      </>
    }
  />
);
export const IconPlay = (p: P) => <Ico {...p} d={<polygon points="6 3 20 12 6 21 6 3" />} />;
