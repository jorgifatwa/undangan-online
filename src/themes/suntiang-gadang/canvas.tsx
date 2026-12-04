"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useId, useRef } from "react";

import { cn } from "@/lib/utils";
import type { SectionId } from "@/schemas/sections";

import { useInvitation } from "../_shared/runtime/context";
import { SectionShell } from "../_shared/runtime/SectionShell";

/*
 * Kanvas Suntiang Gadang: pembungkus section, pemicu animasi masuk, dan
 * ornamen kecil yang dipakai berulang (judul per kata, label kapital,
 * pembatas songket, elang, kilau, kabut). Markup & kelas mengikuti
 * referensi janiva minangkabau-royal.
 */

export function Section({
  id,
  className,
  style,
  children,
}: {
  id: SectionId;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <SectionShell id={id} className={cn("relative overflow-x-clip", className)} style={style}>
      {children}
    </SectionShell>
  );
}

/** Pasang .sg-on sekali saat elemen masuk layar (setelah undangan dibuka). */
export function useReveal<T extends HTMLElement>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const { opened } = useInvitation();
  useEffect(() => {
    const el = ref.current;
    if (!el || !opened) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("sg-on");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("sg-on");
        io.disconnect();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [opened, margin]);
  return ref;
}

type RvKind = "up" | "blur" | "tilt" | "zoom" | "left" | "right" | "line" | "drop";

/**
 * Elemen beranimasi masuk. `v` = gaya referensi:
 *  up    naik 46 px dari blur (teks, tombol)
 *  blur  memudar dari blur 14 px & skala 1,04 (blok judul)
 *  tilt  miring 3D dari bawah (kartu) — induk perlu perspective 900px
 *  zoom  membesar dari 0,82 + blur (kotak hitung, nama)
 *  left/right  geser dari samping + blur (foto, kartu kisah)
 *  line  melebar dari 0,2 (pembatas)
 *  drop  turun dari atas & membesar (foto galeri)
 */
export function Rv({
  v,
  d = 0,
  t,
  className,
  style,
  children,
}: {
  v: RvKind;
  d?: number;
  t?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn(`sg-rv-${v}`, className)}
      style={{
        ...(d ? { ["--d" as string]: `${d}s` } : null),
        ...(t ? { ["--t" as string]: `${t}s` } : null),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Judul yang naik kata per kata dari balik garis (referensi: d0 + i·step). */
export function Words({
  text,
  d0 = 0.25,
  step = 0.12,
  as: Tag = "h2",
  className,
  style,
  children,
}: {
  text: string;
  d0?: number;
  step?: number;
  as?: "h1" | "h2" | "p";
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const ref = useReveal<HTMLHeadingElement>();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag ref={ref} className={className} style={style} aria-label={text}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden pb-[0.12em] align-bottom"
        >
          <span
            className="sg-rv-word"
            style={{ ["--d" as string]: `${(d0 + i * step).toFixed(2)}s` }}
          >
            {w}
          </span>
          {i < words.length - 1 && "\u00a0"}
        </span>
      ))}
      {children}
    </Tag>
  );
}

/** Label kapital berjarak huruf lebar; jaraknya melebar saat masuk. */
export function Caps({
  children,
  ls = "0.45em",
  className,
  d,
}: {
  children: React.ReactNode;
  ls?: string;
  className?: string;
  d?: number;
}) {
  const ref = useReveal<HTMLParagraphElement>();
  return (
    <p
      ref={ref}
      className={cn("sg-rv-caps sg-font-caps text-[11px] uppercase", className)}
      style={{
        letterSpacing: ls,
        ["--ls" as string]: ls,
        ...(d ? { ["--d" as string]: `${d}s` } : null),
      }}
    >
      {children}
    </p>
  );
}

/** Pembatas songket: garis emas memudar + belah ketupat merah (SVG referensi). */
export function Divider({ className, light }: { className?: string; light?: boolean }) {
  const id = useId().replace(/:/g, "");
  const c = light ? "#e9c95a" : "#b08a1e";
  return (
    <svg viewBox="0 0 240 24" className={cn("mx-auto h-6 w-60", className)} aria-hidden>
      <defs>
        <linearGradient id={`l${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={c} stopOpacity="0" />
          <stop offset="1" stopColor={c} />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="1" x2="0">
          <stop offset="0" stopColor={c} stopOpacity="0" />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <path d="M0 12 H96" stroke={`url(#l${id})`} strokeWidth="1.2" />
      <path d="M144 12 H240" stroke={`url(#r${id})`} strokeWidth="1.2" />
      <path d="M100 12 Q106 2 112 8" stroke={c} strokeWidth="1.3" fill="none" />
      <path d="M140 12 Q134 2 128 8" stroke={c} strokeWidth="1.3" fill="none" />
      <path d="M120 3 L128 12 L120 21 L112 12 Z" fill="#9e1b22" stroke={c} strokeWidth="1.3" />
      <path d="M120 8 L124 12 L120 16 L116 12 Z" fill={c} />
    </svg>
  );
}

/** Pembatas yang melebar saat masuk (dipakai di bawah judul). */
export function RvDivider({
  d = 0.4,
  className,
  light,
}: {
  d?: number;
  className?: string;
  light?: boolean;
}) {
  return (
    <Rv v="line" d={d}>
      <Divider className={className} light={light} />
    </Rv>
  );
}

/** Gambar dekoratif (next/image, alt kosong, tidak bisa diseret). */
export function Deco({
  src,
  className,
  style,
  sizes = "480px",
  priority,
  eager,
}: {
  src: StaticImageData;
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  priority?: boolean;
  /** dimuat segera (gambar di balik cover yang tampil saat dibuka) */
  eager?: boolean;
}) {
  return (
    <Image
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      sizes={sizes}
      priority={priority}
      loading={eager && !priority ? "eager" : undefined}
      className={cn("pointer-events-none select-none", className)}
      style={style}
    />
  );
}

/** Lapisan kabut yang bergeser pelan (sg-mist). */
export function Mist({
  src,
  className,
  dur,
  dx,
  delay = 0,
  opacity,
  eager,
}: {
  src: StaticImageData;
  className?: string;
  dur: number;
  dx: number;
  delay?: number;
  opacity?: number;
  eager?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn("sg-mist pointer-events-none absolute", className)}
      style={{
        ["--dur" as string]: `${dur}s`,
        ["--dx" as string]: `${dx}px`,
        ["--delay" as string]: `${delay}s`,
        opacity,
      }}
    >
      <Deco
        src={src}
        eager={eager}
        className="h-auto w-full"
        sizes="(max-width: 480px) 180vw, 860px"
      />
    </div>
  );
}

const EAGLE =
  "M40 16 Q30 6 4 8 Q18 12 24 16 Q14 16 8 20 Q26 20 40 19 Q54 20 72 20 Q66 16 56 16 Q62 12 76 8 Q50 6 40 16 Z";

/** Elang melayang melintasi langit (posisi & durasi sama dengan referensi). */
export function Eagles({
  className,
  birds,
  fill = "#3a2a22",
}: {
  className?: string;
  birds: [top: number, width: number, dur: number, delay: number][];
  fill?: string;
}) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 h-28", className)}>
      {birds.map(([top, w, dur, delay]) => (
        <div
          key={`${top}-${w}`}
          className="sg-eagle absolute"
          style={{
            top: `${top}%`,
            width: w,
            ["--dur" as string]: `${dur}s`,
            ["--delay" as string]: `${delay}s`,
          }}
        >
          <svg viewBox="0 0 80 30" className="h-auto w-full" overflow="visible">
            <g className="sg-glide-wing" fill={fill}>
              <path d={EAGLE} />
              <path d="M36 17 Q40 13 44 17 Q42 22 40 26 Q38 22 36 17 Z" />
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}

const STAR = "M10 0 Q11 9 20 10 Q11 11 10 20 Q9 11 0 10 Q9 9 10 0 Z";

/** Kilau bintang empat sudut (sg-glint). [left%, top%, ukuran px, dur, delay]. */
export function Glints({
  items,
  fill = "#fff3c4",
}: {
  items: [left: number, top: number, size: number, dur: number, delay: number][];
  fill?: string;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {items.map(([l, t, s, dur, delay]) => (
        <svg
          key={`${l}-${t}`}
          viewBox="0 0 20 20"
          className="sg-glint absolute"
          style={{
            left: `${l}%`,
            top: `${t}%`,
            width: s,
            height: s,
            ["--dur" as string]: `${dur}s`,
            ["--delay" as string]: `${delay}s`,
          }}
        >
          <path d={STAR} fill={fill} />
        </svg>
      ))}
    </div>
  );
}

/* ───── ikon garis (lucide, 24 × 24, stroke 2) ───── */
type P = React.SVGProps<SVGSVGElement>;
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
export const IconMailOpen = (p: P) => (
  <Ico
    {...p}
    ic={
      <>
        <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z" />
        <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />
      </>
    }
  />
);
export const IconChevronDown = (p: P) => <Ico {...p} ic={<path d="m6 9 6 6 6-6" />} />;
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
export const IconPlay = (p: P) => (
  <Ico
    {...p}
    ic={
      <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
    }
  />
);

/** Kelopak bunga jatuh berputar: [left %, dur s, delay s, dx px, lebar px, warna]. */
export function Petals({
  items,
}: {
  items: [left: number, dur: number, delay: number, dx: number, w: number, fill: string][];
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map(([l, dur, delay, dx, w, fill]) => (
        <span
          key={`${l}-${delay}`}
          className="sg-petal absolute -top-6 block"
          style={{
            left: `${l}%`,
            ["--dur" as string]: `${dur}s`,
            ["--delay" as string]: `${delay}s`,
            ["--dx" as string]: `${dx}px`,
          }}
        >
          <svg viewBox="0 0 14 18" width={w} className="sg-petal-spin">
            <path d="M7 0 Q14 6 10 15 Q7 18 4 15 Q0 6 7 0 Z" fill={fill} />
            <path
              d="M7 2 Q7.6 9 7 15"
              stroke="#7a1218"
              strokeWidth="0.6"
              fill="none"
              opacity="0.5"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Kabut yang menutup sambungan dua section (pita kabut setinggi 0 di tepi atas). */
export function SeamMist({
  src,
  className,
  dur = 32,
  dx = 46,
}: {
  src: StaticImageData;
  className?: string;
  dur?: number;
  dx?: number;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 z-20 flex h-0 items-center justify-center",
        className ?? "top-0",
      )}
    >
      <div
        className="sg-mist w-[170%] shrink-0"
        style={{ ["--dur" as string]: `${dur}s`, ["--dx" as string]: `${dx}px` }}
      >
        <Deco src={src} className="h-auto w-full" sizes="(max-width: 480px) 170vw, 820px" />
      </div>
    </div>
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
      <>
        <path d="M16 19h6" />
        <path d="M16 2v4" />
        <path d="M19 16v6" />
        <path d="M21 12.598V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5" />
        <path d="M3 10h18" />
        <path d="M8 2v4" />
      </>
    }
  />
);
