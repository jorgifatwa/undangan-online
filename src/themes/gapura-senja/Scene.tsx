"use client";

import { useEffect, useMemo, useRef } from "react";

import { useLite, useOpened } from "../_shared/runtime/context";

/**
 * ADEGAN 3D Gapura Senja (dipasang sebagai Backdrop: lapisan tetap di belakang
 * kolom undangan). Murni CSS 3D — tanpa WebGL — agar ringan di HP murah:
 *
 *   .gs-stage  perspective 700px, titik hilang 50% 40% (cakrawala)
 *   └ .gs-sway   ayunan kamera halus (animasi CSS, mati di mode ringan)
 *     └ .gs-world  translateZ(kamera) — SATU transform per frame dari JS
 *       └ .gs-obj  gapura / semak / lentera / kelopak pada kedalaman --z
 *
 * Kamera: mulai jauh di belakang lalu terbang masuk saat sampul tampil, maju
 * menembus gapura pertama saat undangan dibuka, lalu maju mengikuti posisi
 * gulir (progres 0–1 → perjalanan sepanjang lorong) dengan gerak lembam.
 * Objek memudar di kejauhan (kesan kabut) & setelah terlewati kamera.
 * rAF hanya berjalan selama kamera bergerak. prefers-reduced-motion → kamera
 * langsung di posisi tujuan tanpa animasi.
 */

const GAP = 520; // jarak antar gapura (px ruang 3D)
const NEAR = 140; // kedalaman gapura pertama
const INTRO = 1100; // posisi awal kamera di belakang (terbang masuk)
const FADE_FAR = 900; // panjang pudar di kejauhan

type Kind = "arch-a" | "arch-b" | "shrub" | "lantern" | "petal";
interface Obj {
  kind: Kind;
  z: number;
  x: number; // px (gapura: 0), atau pengali sisi untuk semak/lentera (−1 / 1)
  /** Kelopak: durasi & tunda jatuh (detik). */
  dur?: number;
  delay?: number;
}

/** Acak berbenih agar render server & klien sama (tanpa mismatch hidrasi). */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function buildObjects(lite: boolean): Obj[] {
  const arches = lite ? 6 : 9;
  const list: Obj[] = [];
  for (let i = 0; i < arches; i++) {
    const z = -(NEAR + i * GAP);
    list.push({ kind: i % 2 ? "arch-b" : "arch-a", z, x: 0 });
    for (const side of [-1, 1]) {
      list.push({ kind: "shrub", z: z + 70, x: side });
      if (!lite) list.push({ kind: "shrub", z: z - GAP / 2, x: side * 1.18 });
    }
    if (!lite && i < arches - 1) list.push({ kind: "lantern", z: z - GAP / 2, x: i % 2 ? 1 : -1 });
  }
  if (!lite) {
    const rnd = seeded(7);
    for (let i = 0; i < 12; i++)
      list.push({
        kind: "petal",
        z: -(200 + rnd() * 2600),
        x: Math.round((rnd() - 0.5) * 420),
        dur: 9 + rnd() * 7,
        delay: -rnd() * 14,
      });
  }
  return list;
}

export function GapuraScene() {
  const opened = useOpened();
  const lite = useLite();
  const objects = useMemo(() => buildObjects(lite), [lite]);
  const travel = (objects.filter((o) => o.kind.startsWith("arch")).length - 2) * GAP;
  const far = NEAR + (objects.filter((o) => o.kind.startsWith("arch")).length - 1) * GAP + 300;

  const worldRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const openedRef = useRef(opened);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    openedRef.current = opened;
    kick.current();
  }, [opened]);

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shown = objects.map(() => -1);
    let cam = reduce ? 0 : -INTRO;
    let raf = 0;
    let last = 0;

    const goal = () => {
      const base = openedRef.current ? GAP * 0.8 : 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = openedRef.current && max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      return base + p * travel;
    };
    const apply = () => {
      world.style.transform = `translate3d(0,0,${cam.toFixed(1)}px)`;
      for (let i = 0; i < objects.length; i++) {
        const z = objects[i].z + cam;
        let o = 1;
        if (z > 420) o = 0;
        else if (z > 200) o = (420 - z) / 220;
        else if (z < -far) o = 0;
        else if (z < -far + FADE_FAR) o = (z + far) / FADE_FAR;
        o = Math.round(o * 40) / 40;
        if (o === shown[i]) continue;
        shown[i] = o;
        const el = nodes.current[i];
        if (!el) continue;
        el.style.opacity = String(o);
        el.style.visibility = o ? "" : "hidden";
      }
    };
    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      const g = goal();
      // terbang masuk pelan (~3 dtk), mengikuti gulir lebih sigap
      cam += (g - cam) * (1 - Math.exp(-dt / (openedRef.current ? 240 : 620)));
      if (reduce || Math.abs(g - cam) < 0.4) {
        cam = g;
        apply();
        raf = 0;
        last = 0;
        return;
      }
      apply();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    kick.current = start;
    apply();
    start();
    addEventListener("scroll", start, { passive: true });
    addEventListener("resize", start);
    return () => {
      cancelAnimationFrame(raf);
      kick.current = () => {};
      removeEventListener("scroll", start);
      removeEventListener("resize", start);
    };
  }, [objects, travel, far]);

  return (
    <div className="gs-stage" aria-hidden>
      <div className="gs-sky" />
      <div className="gs-ground" />
      <div className="gs-sway">
        <div ref={worldRef} className="gs-world">
          {objects.map((o, i) => (
            <div
              key={i}
              ref={(el) => {
                nodes.current[i] = el;
              }}
              className={`gs-obj gs-${o.kind}`}
              style={
                {
                  "--z": `${o.z}px`,
                  "--x": o.kind === "petal" ? `${o.x}px` : String(o.x),
                  "--dur": o.dur ? `${o.dur.toFixed(1)}s` : undefined,
                  "--delay": o.delay ? `${o.delay.toFixed(1)}s` : undefined,
                } as React.CSSProperties
              }
            >
              {o.kind.startsWith("arch") ? (
                <>
                  <i className="gs-l gs-fill" />
                  <i className="gs-l gs-line" />
                  <i className="gs-l gs-bloom" />
                </>
              ) : o.kind === "shrub" ? (
                <>
                  <i className="gs-l gs-fill" />
                  <i className="gs-l gs-bloom" />
                </>
              ) : (
                <i className="gs-l" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
