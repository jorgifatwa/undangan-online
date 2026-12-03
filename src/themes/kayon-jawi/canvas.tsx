"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useInvitation } from "../_shared/runtime/context";
import { SectionShell } from "../_shared/runtime/SectionShell";
import type { SectionId } from "@/schemas/sections";
import { paperBg } from "./art/textures";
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
  bg = paperBg(),
  z = 1,
  className,
  style,
  children,
}: {
  id: SectionId;
  height?: number;
  minHeight?: number;
  /** Warna latar, atau objek gaya latar (mis. `paperBg()`). */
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

/**
 * Judul "tirai editorial": teks naik dari balik garis bawahnya (wadah
 * overflow: clip, isi translateY 110% → 0). Dipakai untuk judul serif besar.
 */
export function Curtain({
  children,
  d = 0,
  style,
}: {
  children: React.ReactNode;
  d?: number;
  style?: React.CSSProperties;
}) {
  return (
    <span
      style={{
        display: "block",
        overflow: "clip",
        paddingBottom: "0.1em",
        marginBottom: "-0.1em",
        ...style,
      }}
    >
      <span className="kj-curtain" style={{ display: "block", ["--d" as string]: `${d}s` }}>
        {children}
      </span>
    </span>
  );
}
