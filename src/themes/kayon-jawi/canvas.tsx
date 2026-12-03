"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useInvitation } from "../_shared/runtime/context";
import { SectionShell } from "../_shared/runtime/SectionShell";
import type { SectionId } from "@/schemas/sections";
import type { StaticImageData } from "next/image";

import { IMG } from "./art/img";
import { Deco, Divider } from "./art/Ornaments";
/**
 * Kanvas Kayon Jawi: desain referensi selebar 430 px. `u(px)` → cqw (section
 * memakai container-type: inline-size), jadi angka di file tema = px kanvas 430
 * (= px screenshot referensi).
 */
export const CANVAS_W = 430;
export const u = (px: number) => `${((px / CANVAS_W) * 100).toFixed(4)}cqw`;
export const F = {
  serif: "var(--kj-serif), 'Playfair Display', Georgia, serif",
  script: "var(--kj-script), 'Tangerine', cursive",
  sans: "var(--kj-sans), 'Plus Jakarta Sans', system-ui, sans-serif",
  jawa: "var(--kj-jawa), 'Noto Sans Javanese', serif",
  arabic: "var(--kj-arabic), 'Amiri', serif",
} as const;
/** Gaya teks dalam satuan kanvas. */
export function txt(
  font: string,
  size: number,
  lh: number | string,
  o: {
    color?: string;
    ls?: number;
    weight?: number;
    italic?: boolean;
    align?: React.CSSProperties["textAlign"];
  } = {},
): React.CSSProperties {
  return {
    fontFamily: font,
    fontSize: u(size),
    lineHeight: typeof lh === "number" ? (lh < 4 ? String(lh) : u(lh)) : lh,
    letterSpacing: o.ls ? u(o.ls) : undefined,
    fontWeight: o.weight ?? 400,
    fontStyle: o.italic ? "italic" : undefined,
    color: o.color ?? "var(--inv-ink)",
    textAlign: o.align ?? "center",
  };
}
/** Kotak absolut dalam koordinat kanvas. */
export function box(l: number, t: number, w?: number, h?: number): React.CSSProperties {
  return {
    position: "absolute",
    left: u(l),
    top: u(t),
    width: w === undefined ? undefined : u(w),
    height: h === undefined ? undefined : u(h),
  };
}
/**
 * Section kanvas (bawaan: kertas gading bermotif kawung). overflow-x: clip
 * agar elemen yang bergeser masuk tidak melebarkan halaman.
 */
export function Section({
  id,
  height,
  minHeight,
  bg = PAPER,
  z = 1,
  className,
  style,
  children,
}: {
  id: SectionId;
  height?: number;
  minHeight?: number;
  /** Warna latar, atau objek gaya latar (mis. `PAPER`). */
  bg?: string | React.CSSProperties;
  z?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <SectionShell
      id={id}
      className={`kj-sec ${className ?? ""}`}
      style={{
        position: "relative",
        width: "100%",
        height: height ? u(height) : undefined,
        minHeight: minHeight ? u(minHeight) : undefined,
        containerType: "inline-size",
        ...(typeof bg === "string" ? { background: bg } : bg),
        overflowX: "clip",
        zIndex: z,
        contentVisibility: "visible",
        ...style,
      }}
    >
      {children}
    </SectionShell>
  );
}
/**
 * `group`: pembungkus tidak bergerak; hanya memasang `kj-on` sehingga elemen di
 * dalamnya yang berkelas efek (kj-rise, kj-fade, kj-draw, …; lihat
 * theme.css) beranimasi dengan jedanya sendiri (`--d`).
 */
export type AnimKind = "group";
/**
 * Pemicu animasi masuk: kelas `kj-on` dipasang saat tepi atas elemen
 * melewati 57% tinggi layar, SEKALI per kunjungan (keputusan pemilik
 * 2026-12-03: tidak diputar ulang saat digulir kembali).
 * Tidak ada yang terpicu sebelum cover dibuka. Pembungkus luar (diamati) tidak
 * pernah ditransformasi — IntersectionObserver memakai kotak hasil transform.
 */
export function Anim({
  kind = "group",
  delay,
  style,
  innerStyle,
  className,
  children,
}: {
  kind?: AnimKind;
  /** Jeda (detik). */
  delay?: number;
  /** Gaya pembungkus luar (posisi/ukuran). */
  style?: React.CSSProperties;
  /** Gaya elemen yang beranimasi. */
  innerStyle?: React.CSSProperties;
  className?: string;
  children: React.ReactNode;
}) {
  const outer = useRef<HTMLDivElement | null>(null);
  const inner = useRef<HTMLDivElement | null>(null);
  const { opened } = useInvitation();
  useEffect(() => {
    const el = outer.current;
    const target = inner.current;
    if (!el || !target || !opened) return;
    if (!("IntersectionObserver" in window)) {
      target.classList.add("kj-on");
      return;
    }
    const enter = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        target.classList.add("kj-on");
        enter.disconnect();
      },
      { rootMargin: "0px 0px -42.86% 0px" },
    );
    enter.observe(el);
    return () => enter.disconnect();
  }, [opened]);
  return (
    <div ref={outer} className={className} style={style}>
      <div
        ref={inner}
        className="kj-a"
        data-k={kind}
        style={{
          width: "100%",
          height: "100%",
          ...(delay ? { ["--d" as string]: `${delay}s` } : null),
          ...innerStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
}
/**
 * Kecilkan teks satu baris bila lebih lebar dari kotaknya (nama panjang):
 * elemen memakai `font-size: calc(ukuran * var(--fit, 1))`, hook mengisi --fit
 * langsung di DOM, diukur ulang setelah font dimuat.
 */
export function useFit<T extends HTMLElement>(key: string, limit = 1) {
  const ref = useRef<T | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      el.style.setProperty("--fit", "1");
      const need = el.scrollWidth;
      const have = el.clientWidth * limit;
      if (need > have + 1)
        el.style.setProperty("--fit", Math.max(0.45, (have / need) * 0.98).toFixed(3));
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => undefined);
  }, [key, limit]);
  return ref;
}

/** Kertas gading bergaris serat halus (kelas .jr-paper referensi). */
export const PAPER: React.CSSProperties = {
  backgroundColor: "var(--inv-paper)",
  backgroundImage:
    "repeating-linear-gradient(93deg, rgb(122 98 72 / 0.02) 0 1px, transparent 0 4px)",
};

/** Lapisan motif batik transparan memenuhi section. */
export function Batik({
  src = IMG.batikSogan,
  size,
  opacity,
}: {
  src?: StaticImageData;
  /** Lebar ubin (px kanvas). */
  size: number;
  opacity: number;
}) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `url(${src.src})`,
        backgroundSize: `${u(size)} auto`,
        opacity,
      }}
    />
  );
}

/** Gradasi penyambung antarsection (warna → transparan) di tepi atas/bawah. */
export function Fade({
  edge,
  h,
  color,
}: {
  edge: "top" | "bottom";
  h: number;
  /** "r g b" */
  color: string;
}) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        [edge]: 0,
        height: u(h),
        zIndex: 5,
        pointerEvents: "none",
        background: `linear-gradient(${edge === "top" ? "180deg" : "0deg"}, rgb(${color}) 0%, rgb(${color} / 0.8) 25%, rgb(${color} / 0.4) 55%, transparent 100%)`,
      }}
    />
  );
}
export const IVORY = "253 248 238";
export const IVORY2 = "245 236 219";

/**
 * Teks yang muncul per kata: tiap kata naik dari balik garisnya sambil
 * memiring sedikit (kelas kj-word, jeda bertahap).
 */
export function Words({ text, d = 0, step = 0.08 }: { text: string; d?: number; step?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            display: "inline-block",
            overflow: "hidden",
            paddingBottom: "0.12em",
            verticalAlign: "bottom",
          }}
        >
          <span
            className="kj-word"
            style={{ display: "inline-block", ["--d" as string]: `${(d + i * step).toFixed(2)}s` }}
          >
            {w}
          </span>
          {i < words.length - 1 ? "\u00a0" : null}
        </span>
      ))}
    </>
  );
}

/**
 * Kepala section: gunungan kecil berputar masuk (rotateY), label berjarak
 * huruf yang melebar, judul Playfair per kata, lalu pembatas (opsional).
 * Dipakai di dalam <Anim>.
 */
export function Heading({
  label,
  title,
  light,
  divider = true,
  dividerGap = 20,
}: {
  label: string;
  title: string;
  light?: boolean;
  divider?: boolean;
  dividerGap?: number;
}) {
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: u(12),
          perspective: u(500),
        }}
      >
        <div className="kj-flipin">
          <Deco
            src={light ? IMG.gununganPrada : IMG.gununganKulit}
            sizes="64px"
            style={{
              width: "auto",
              height: u(48),
              filter: "drop-shadow(0 6px 10px rgb(61 26 29 / 0.25))",
            }}
          />
        </div>
      </div>
      <p
        className="kj-track"
        style={{
          ...txt(F.sans, 10, 1, { color: light ? "var(--inv-gold-3)" : "var(--inv-gold)" }),
          textTransform: "uppercase",
          letterSpacing: "0.4em",
          ["--d" as string]: "0.2s",
        }}
      >
        {label}
      </p>
      <h2
        aria-label={title}
        style={{
          ...txt(F.serif, 38.4, 1.05, {
            color: light ? "var(--inv-paper)" : "var(--inv-accent)",
            weight: 500,
          }),
          marginTop: u(8),
        }}
      >
        <Words text={title} d={0.3} />
      </h2>
      {divider && (
        <div className="kj-grow" style={{ marginTop: u(dividerGap), ["--d" as string]: "0.6s" }}>
          <Divider light={light} style={{ fontSize: u(16) }} />
        </div>
      )}
    </div>
  );
}
