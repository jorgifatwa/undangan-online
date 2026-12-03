"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useInvitation } from "../_shared/runtime/context";
import { SectionShell } from "../_shared/runtime/SectionShell";
import type { SectionId } from "@/schemas/sections";
/**
 * Kanvas Kliping Merah: desain referensi selebar 430 px. `u(px)` → cqw (section
 * memakai container-type: inline-size), jadi angka di file tema = px kanvas 430
 * (= px screenshot referensi).
 */
export const CANVAS_W = 430;
export const u = (px: number) => `${((px / CANVAS_W) * 100).toFixed(4)}cqw`;
export const F = {
  hand: "var(--km-hand), 'Short Stack', cursive",
  mono: "var(--km-mono), 'DM Mono', ui-monospace, monospace",
  type: "var(--km-type), 'Courier Prime', 'Courier New', monospace",
  script: "var(--km-script), 'Nothing You Could Do', cursive",
  serif: "var(--km-serif), Marcellus, Georgia, serif",
  alata: "var(--km-alata), Alata, system-ui, sans-serif",
  pop: "var(--km-pop), Poppins, system-ui, sans-serif",
  sans: "var(--km-sans), 'DM Sans', system-ui, sans-serif",
  arab: "var(--km-arab), Amiri, serif",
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
 * Section kanvas di atas kertas abu. overflow-x: clip agar elemen yang
 * bergeser masuk (Anim left/right) tidak melebarkan halaman.
 */
export function Section({
  id,
  height,
  minHeight,
  bg = "var(--inv-paper)",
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
      className={`km-sec ${className ?? ""}`}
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
 * `group`: pembungkus tidak bergerak; hanya memasang `km-on` sehingga elemen di
 * dalamnya yang berkelas efek (km-drop, km-tape, km-draw, km-write, km-ch, …;
 * lihat theme.css) beranimasi dengan jedanya sendiri (`--d`).
 */
export type AnimKind = "grow" | "left" | "right" | "swing" | "bounce" | "group";
/**
 * Animasi masuk per elemen seperti animation-scroll.js referensi: kelas `km-on`
 * dipasang saat tepi atas elemen melewati 57% tinggi layar
 * (scrollY + innerHeight/1.75 > offsetTop) dan dilepas lagi saat elemen
 * seluruhnya di bawah layar, jadi animasi berulang saat di-scroll kembali.
 * Tidak ada yang terpicu sebelum cover dibuka. Pembungkus luar (diamati) tidak
 * pernah ditransformasi — IntersectionObserver memakai kotak hasil transform.
 */
export function Anim({
  kind,
  delay,
  style,
  innerStyle,
  className,
  children,
}: {
  kind: AnimKind;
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
      target.classList.add("km-on");
      return;
    }
    const enter = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) target.classList.add("km-on");
      },
      { rootMargin: "0px 0px -42.86% 0px" },
    );
    const leave = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top >= (e.rootBounds?.bottom ?? innerHeight))
        target.classList.remove("km-on");
    });
    enter.observe(el);
    leave.observe(el);
    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, [opened]);
  return (
    <div ref={outer} className={className} style={style}>
      <div
        ref={inner}
        className="km-a"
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
 * Teks "diketik mesin ketik": tiap huruf muncul bergiliran (kelas km-ch) saat
 * <Anim kind="group"> induknya aktif. Pembaca layar membaca teks utuh (sr-only);
 * huruf-huruf hiasan aria-hidden. `per` = detik per huruf, `start` = jeda awal.
 * Spasi tidak diberi jeda sendiri agar ritmenya per huruf.
 */
export function Typed({
  text,
  per = 0.016,
  start = 0,
}: {
  text: string;
  per?: number;
  start?: number;
}) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).map((w, i) =>
          /^\s+$/.test(w) ? (
            w
          ) : (
            // kata tidak terputus antar baris
            <span key={i} style={{ whiteSpace: "nowrap" }}>
              {[...w].map((c, j) => (
                <span
                  key={j}
                  className="km-ch"
                  style={{ ["--d" as string]: `${(start + n++ * per).toFixed(3)}s` }}
                >
                  {c}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </>
  );
}
