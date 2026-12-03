"use client";

import { useEffect, useMemo, useRef } from "react";

import type { SectionId } from "@/schemas/sections";

import { useInvitation } from "../_shared/runtime/context";
import { SectionShell } from "../_shared/runtime/SectionShell";
import { IMG } from "./art/img";
import { Deco, Divider, Papercut, Ruyi, Shuangxi, Tassel } from "./art/Ornaments";

/*
 * Kanvas Nampan Sangjit. Ukuran mengikuti referensi (px pada kolom ≤ 560 px):
 * kolom undangan kita ≤ 440 px sehingga tata letak sama persis pada ponsel.
 */

export const F = {
  head: "var(--ns-head), Georgia, serif",
  name: "var(--ns-name), Georgia, serif",
  body: "var(--ns-body), system-ui, sans-serif",
};

/** Nada alas nampan (kelas .ns-tone-* di theme.css). */
export type Tone = "gading" | "mawar" | "giok" | "merah" | "pernis";

/** Nampan tiap section: label menu + nada alas (urutan nada = referensi). */
export const NAMPAN: Partial<Record<SectionId, { label: string; tone: Tone }>> = {
  salam: { label: "Sapaan", tone: "pernis" },
  profil: { label: "Mempelai", tone: "gading" },
  loveStory: { label: "Kisah", tone: "mawar" },
  hitungMundur: { label: "Hari baik", tone: "giok" },
  acara: { label: "Acara", tone: "merah" },
  galeri: { label: "Galeri", tone: "pernis" },
  amplop: { label: "Angpau", tone: "mawar" },
  rsvp: { label: "Kehadiran", tone: "giok" },
  ucapan: { label: "Ucapan", tone: "gading" },
  penutup: { label: "Penutup", tone: "pernis" },
};

/**
 * Daftar nampan yang benar-benar tampil (urutan undangan, section kosong
 * dilewati) → nomor "Nampan N" & menu daftar nampan.
 */
export function useNampanList(): { id: SectionId; label: string; tone: Tone }[] {
  const { inv, sections } = useInvitation();
  return useMemo(() => {
    const d = inv.data;
    const wedding = inv.eventType === "WEDDING";
    const has: Partial<Record<SectionId, boolean>> = {
      salam: true,
      profil: wedding,
      loveStory: wedding && inv.eventType === "WEDDING" && inv.data.loveStory.length > 0,
      hitungMundur: d.events.length > 0,
      acara: d.events.length > 0,
      galeri: d.gallery.length > 0,
      amplop: !!d.gift && (d.gift.accounts.length > 0 || !!d.gift.physical),
      rsvp: wedding,
      ucapan: wedding,
      penutup: wedding,
    };
    return (sections ?? [])
      .filter((id) => NAMPAN[id] && has[id])
      .map((id) => ({ id, ...NAMPAN[id]! }));
  }, [inv, sections]);
}

/** Section polos selebar kolom (latar malam dari ThemeRoot). */
export function Section({
  id,
  style,
  children,
}: {
  id: SectionId;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <SectionShell
      id={id}
      className="ns-sec"
      style={{
        position: "relative",
        width: "100%",
        containerType: "inline-size",
        overflowX: "clip",
        ...style,
      }}
    >
      {children}
    </SectionShell>
  );
}

/**
 * Pemicu animasi masuk: kelas `ns-on` dipasang SEKALI saat elemen masuk
 * layar (setelah cover dibuka). Anak berkelas .ns-up/.ns-from-l/.ns-from-r/
 * .ns-zoom/.ns-head-drum beranimasi dengan jedanya sendiri (`--d`).
 */
export function Reveal({
  className,
  style,
  children,
  as: Tag = "div",
}: {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  as?: "div" | "li";
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const { opened } = useInvitation();
  useEffect(() => {
    const el = ref.current;
    if (!el || !opened) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("ns-on");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("ns-on");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [opened]);
  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}

/* ───────────── penggerak gulir (satu listener untuk semua nampan) ───────────── */

type Tick = (vh: number) => void;
const ticks = new Set<Tick>();
let raf = 0;
function run() {
  raf = 0;
  const vh = window.innerHeight;
  ticks.forEach((t) => t(vh));
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(run);
}
export function useScrollTick(tick: Tick) {
  const cb = useRef(tick);
  cb.current = tick;
  useEffect(() => {
    const t: Tick = (vh) => cb.current(vh);
    ticks.add(t);
    if (ticks.size === 1) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    schedule();
    return () => {
      ticks.delete(t);
      if (ticks.size === 0) {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    };
  }, []);
}
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Kemajuan 0→1 saat `top` bergerak dari `from` ke `to` (pecahan tinggi layar). */
const prog = (top: number, vh: number, from: number, to: number) =>
  clamp01((from * vh - top) / ((from - to) * vh));

/* ───────────── nampan ───────────── */

/** Jumbai + judul nampan "ditabuh" + pembatas (judul tiap nampan). */
export function TrayHeading({ title, tone }: { title: string; tone: Tone }) {
  const dark = tone === "giok" || tone === "merah" || tone === "pernis";
  return (
    <div style={{ position: "relative", padding: "0 36px", textAlign: "center" }}>
      <Tassel
        className="ns-head-quiver"
        fill="var(--jumbai)"
        style={{ position: "absolute", left: 0, top: 0, height: 78, width: 20 }}
      />
      <Tassel
        className="ns-head-quiver"
        fill="var(--jumbai)"
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          height: 78,
          width: 20,
          animationDelay: "0.08s",
        }}
      />
      <h2
        className="ns-font-head ns-head-drum"
        style={{
          marginTop: 6,
          fontSize: "1.85rem",
          fontWeight: 400,
          lineHeight: 1.14,
          color: "var(--ink)",
        }}
      >
        {title}
      </h2>
      <Divider
        color={dark ? "#ecd09a" : "#c99a4b"}
        style={{ display: "block", height: 24, width: 220, maxWidth: "100%", margin: "8px auto 0" }}
      />
    </div>
  );
}

const PILL: React.CSSProperties = {
  borderRadius: 9999,
  background: "#fbf3e6",
  padding: "6px 14px",
  fontSize: 11.5,
  fontWeight: 800,
  letterSpacing: "0.06em",
  color: "#7d0d1e",
  boxShadow: "0 0 0 1.5px var(--ns-gold)",
};

/**
 * Satu nampan seserahan (section 2 dst. referensi): kertas gunting berputar di
 * atasnya, bingkai pernis berbintik, alas bernada, kepala nampan (ornamen +
 * label "Nampan N · …"), isi, dan tutup nampan bergambar 囍 yang bergeser ke
 * samping saat digulir. Semua gerak terikat posisi gulir (sama referensi).
 */
export function Nampan({
  id,
  header,
  children,
  bodyStyle,
  plain,
}: {
  id: SectionId;
  /** Ornamen kepala nampan (posisi absolut di area 148 px). */
  header?: React.ReactNode;
  children: React.ReactNode;
  bodyStyle?: React.CSSProperties;
  /** Tanpa kepala & pita ruyi (nampan penutup). */
  plain?: boolean;
}) {
  const list = useNampanList();
  const idx = list.findIndex((n) => n.id === id);
  const n = idx + 1;
  const meta = NAMPAN[id]!;
  const tone = meta.tone;
  const right = n % 2 === 0;
  const tray = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const cutG = useRef<SVGGElement>(null);
  const cutC = useRef<SVGCircleElement>(null);
  const sec = useRef<HTMLDivElement>(null);
  const reduce = useRef(false);
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useScrollTick((vh) => {
    const el = sec.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top > vh * 1.6 || top < -vh * 1.2) return;
    const still = reduce.current;
    // naik 70 px saat tepi atas nampan 0,965 → 0,686 tinggi layar
    const pr = still ? 1 : prog(top, vh, 0.965, 0.686);
    if (tray.current)
      tray.current.style.transform = pr >= 1 ? "none" : `translateY(${70 * (1 - pr)}px)`;
    // tutup bergeser 108% & miring 9° saat tepi atas 0,744 → 0,151
    const pl = still ? 1 : prog(top, vh, 0.744, 0.151);
    if (lid.current) {
      const s = right ? 1 : -1;
      lid.current.style.transform =
        pl <= 0 ? "none" : `translateX(${s * 108 * pl}%) rotate(${s * 9 * pl}deg)`;
      lid.current.style.visibility = pl >= 1 ? "hidden" : "visible";
    }
    // kertas gunting: putar -17,5° → 22,5°, skala 0,82 → 1 (tepi atas 1,28 → 0,465)
    const pc = still ? 1 : prog(top, vh, 1.28, 0.465);
    cutG.current?.setAttribute(
      "transform",
      `rotate(${(-17.5 + 40 * pc).toFixed(2)}) scale(${(0.82 + 0.18 * pc).toFixed(3)})`,
    );
    cutC.current?.setAttribute("r", (186 * pc).toFixed(1));
  });
  if (idx < 0) return null;
  return (
    <>
      {n > 1 && (
        <div
          aria-hidden
          style={{
            pointerEvents: "none",
            position: "relative",
            zIndex: 0,
            // -40 px: ruang 80 px di bawah section sebelumnya (lihat paddingBottom)
            margin: "-40px auto -168px",
            height: 400,
            width: "100%",
          }}
        >
          <Papercut tone={tone} gRef={cutG} cRef={cutC} />
        </div>
      )}
      {/* paddingBottom: ruang bayangan & nampan yang masih turun 70 px —
          section memakai content-visibility (paint containment) */}
      <Section id={id} style={{ zIndex: 1, padding: "0 12px 80px" }}>
        <div
          ref={sec}
          data-nampan={n}
          data-nampan-label={meta.label}
          style={{ position: "relative" }}
        >
          <div ref={tray} style={{ position: "relative", transform: "translateY(70px)" }}>
            <div
              className="ns-rim"
              style={{
                borderRadius: 30,
                padding: 15,
                boxShadow:
                  "0 34px 50px -18px rgb(0 0 0 / 0.9), inset 0 3px 0 #4a1a1e, 0 0 0 1.5px var(--ns-gold)",
              }}
            >
              <div
                className={`ns-tone-${tone} ns-floor`}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 18,
                  boxShadow:
                    "inset 0 14px 26px -12px rgb(20 4 6 / 0.65), inset 0 0 22px rgb(20 4 6 / 0.28), 0 0 0 1.5px var(--ns-gold)",
                }}
              >
                {!plain && (
                  <>
                    <Ruyi id={`ns-ruyi-${id}`} />
                    <div
                      style={{
                        position: "relative",
                        display: "flex",
                        height: 148,
                        alignItems: "flex-end",
                        justifyContent: "center",
                        borderBottom: "7px solid #270c10",
                        boxShadow: "0 1.5px 0 var(--ns-gold), 0 14px 18px -12px rgb(20 4 6 / 0.6)",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: "rgb(42 15 18 / 0.14)",
                        }}
                      />
                      {header}
                      <div style={{ position: "relative", marginBottom: 12, textAlign: "center" }}>
                        <span className="ns-font-body" style={PILL}>
                          Nampan {n} · {meta.label}
                        </span>
                      </div>
                    </div>
                  </>
                )}
                <div
                  style={{
                    position: "relative",
                    padding: plain ? 0 : "36px 20px 40px",
                    ...bodyStyle,
                  }}
                >
                  {children}
                </div>
              </div>
            </div>
            <div
              ref={lid}
              aria-hidden
              className="ns-lid"
              style={{
                pointerEvents: "none",
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                zIndex: 20,
                aspectRatio: "1",
                borderRadius: "7%",
                boxShadow: "0 26px 40px -10px rgb(0 0 0 / 0.85)",
              }}
            >
              <Deco
                src={IMG.tutupNampan}
                sizes="(max-width: 440px) 100vw, 440px"
                style={{ width: "100%", height: "100%" }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "48.3%",
                  width: "21%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <Shuangxi color="#ecd09a" style={{ width: "100%" }} />
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

/** Gaya teks bersama. */
export const T = {
  eyebrow: {
    fontFamily: F.body,
    fontSize: 12,
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.18em",
  } satisfies React.CSSProperties,
};

/** Ornamen kepala nampan (posisi absolut + bayangan jatuh). */
export const ORN: React.CSSProperties = {
  position: "absolute",
  pointerEvents: "none",
  filter: "drop-shadow(0 8px 7px rgb(40 8 10 / 0.45))",
};
