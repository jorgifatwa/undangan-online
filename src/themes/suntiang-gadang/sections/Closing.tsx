"use client";

import { useRef } from "react";

import { siteConfig } from "@/lib/site";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { IMG } from "../art/img";
import {
  clamp01,
  Deco,
  Fade,
  Fireflies,
  Glints,
  Mist,
  Rv,
  RvDivider,
  SeamMist,
  Section,
  useScrollFx,
  Words,
} from "../canvas";
import { ArchPhoto } from "./parts";

/**
 * Section Penutup (sama dengan referensi): danau senja berlatar sticky
 * (kilau di air, kabut, rumah gadang berlampu & kunang-kunang, pengantin
 * dari belakang yang menjauh saat digulir), "Tarimo Kasih" / "Terima
 * Kasih", ucapan, nama pasangan & foto dalam bingkai lengkung songket.
 * Ditutup kredit di atas pita songket.
 */

const GLINTS: [number, number, number, number, number][] = [
  [88.36, 18.82, 4.59, 4.76, -3.16],
  [91.92, 24.03, 7.28, 4.76, -3.1],
  [9.54, 99.63, 7.58, 3.93, -3.46],
  [28.15, 93.22, 4.75, 3.17, -2.42],
  [49.77, 91.38, 5.24, 2.86, -2.23],
  [54.56, 57.44, 9.83, 4.48, -3.38],
  [40.7, 80.21, 11.68, 3.88, -3.71],
  [58.98, 43.63, 9.99, 2.68, -1.1],
  [95.29, 12.36, 11.05, 4.22, -3.42],
  [3.38, 29.6, 9.27, 4.22, -1.75],
  [48.42, 55.04, 4.98, 2.67, -3.44],
  [10.19, 36.72, 5.12, 3.11, -3.5],
  [1.05, 25.25, 6.03, 3.7, -1.18],
  [52.4, 63.6, 9.28, 2.49, -1.24],
];
const FLIES_HOUSE: [number, number, number, number, number][] = [
  [0.14, 88.76, 7.85, -6.44, 6.04],
  [9.89, 18.58, 5.73, -1.58, 4.1],
  [72.94, 37.84, 8.53, -0.12, -5.93],
  [16.78, 78, 7.04, -5.71, 3.92],
  [64.26, 49.85, 7.89, -7.17, -8.01],
  [68.56, 0.19, 9.69, -3.07, -14.79],
];
const FLIES_SHORE: [number, number, number, number, number][] = [
  [2.76, 6.53, 9.65, -0.94, 3.08],
  [48.8, 97.34, 5.21, -4.46, 2.9],
  [99.53, 50.1, 8.87, -7.76, 3.38],
  [78.23, 81.5, 5.96, -5.52, 9.58],
  [89.05, 93.41, 10.46, -4.64, -6.7],
  [0.47, 45.21, 5.16, -5.17, 9.01],
  [61.19, 3.47, 10.6, -3.64, 11.91],
  [1.03, 94.89, 8.7, -3.04, 12.44],
  [55.32, 43.74, 8.28, -6.72, 1.73],
  [43.58, 40.73, 6.48, -0.97, 4.78],
  [19.36, 43.77, 10.21, -6.97, -0.39],
  [43.74, 43.33, 10.59, -5.49, 5.13],
  [61.61, 95.68, 7.87, -4.39, 11.2],
  [74.97, 95.78, 5.63, -5.7, -9.4],
  [49.46, 25.35, 8.27, -7.58, 13.46],
  [56.49, 77.73, 9.18, -4.98, -6.55],
];

export function SuntiangGadangClosing() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("closing");
  const walk = useRef<HTMLDivElement>(null);
  // pengantin menjauh: translateY 24 → −24 px, skala 1,05 → 0,82 (referensi)
  const sec = useScrollFx<HTMLDivElement>((top, h, vh) => {
    const p = clamp01((vh * 0.513 - top) / (h + vh * 0.513));
    if (walk.current)
      walk.current.style.transform = `translateY(${(24 - 48 * p).toFixed(2)}px) scale(${(1.05 - 0.23 * p).toFixed(4)})`;
  });
  const d = inv.data;
  const pair = isCouple(inv);
  const [a, b] = isCouple(inv) ? couple(inv.data) : [null, null];
  const photo = isCouple(inv)
    ? (inv.data.photos?.closing ??
      inv.data.photos?.cover ??
      inv.data.bride.photo ??
      inv.data.groom.photo)
    : (inv.data.closingPhoto ?? inv.data.celebrant.photo ?? d.gallery[0]);
  return (
    <>
      <Section id="penutup" className="min-h-[115svh] bg-[#2a1420] py-16">
        <div ref={sec} aria-hidden className="pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
        >
          <Deco
            src={IMG.danau}
            className="absolute inset-0 h-full w-full object-cover"
            sizes="(max-width: 480px) 100vw, 480px"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(rgba(20,8,24,0.55) 0%, rgba(20,8,24,0.15) 34%, rgba(0,0,0,0) 50%)",
            }}
          />
          <div className="pointer-events-none absolute inset-x-[4%] top-[47%] h-[16%]">
            <Glints items={GLINTS} />
          </div>
          <Mist
            src={IMG.kabut3}
            className="top-[44%] left-[-40%] w-[180%]"
            dur={48}
            dx={40}
            opacity={0.35}
          />
          <div className="absolute right-[-8%] bottom-[24%] w-[50%]">
            <Deco
              src={IMG.rumahLit}
              className="h-auto w-full drop-shadow-[0_0_18px_rgba(255,170,80,0.35)]"
              sizes="(max-width: 480px) 50vw, 240px"
            />
            <Fireflies items={FLIES_HOUSE} className="inset-0 -top-6" />
          </div>
          {/* pengantin berbaju adat hanya untuk pernikahan */}
          {inv.eventType === "WEDDING" && (
            <div className="absolute bottom-[17%] left-[36%] w-[19%]">
              <div
                ref={walk}
                style={{ transformOrigin: "50% 100%", transform: "translateY(24px) scale(1.05)" }}
              >
                <Deco
                  src={IMG.pengantinBack}
                  className="h-auto w-full"
                  sizes="(max-width: 480px) 19vw, 92px"
                  style={{
                    filter:
                      "brightness(0.62) saturate(0.82) drop-shadow(rgba(255,190,100,0.55) 0px 0px 5px)",
                  }}
                />
              </div>
            </div>
          )}
          <Fireflies items={FLIES_SHORE} className="inset-0 top-[55%]" />
        </div>
        <Fade side="top" rgb="243,230,207" className="h-44" />
        <SeamMist src={IMG.kabut1} />
        <Fade side="bottom" rgb="30,22,18" className="h-16" />
        <div className="relative z-10 px-8 pt-[16svh] pb-[38svh] text-center">
          <Rv v="blur" t={2}>
            <p className="sg-font-caps text-[11px] tracking-[0.5em] text-[var(--sg-gold-3)] uppercase">
              Tarimo Kasih
            </p>
          </Rv>
          <Words
            text="Terima Kasih"
            d0={0.3}
            step={0.3}
            className="sg-font-display mt-2 block text-[3.2rem] leading-none font-semibold text-[var(--sg-paper)] italic [text-shadow:0_2px_18px_rgba(40,0,20,0.7)]"
          />
          <Rv v="up" d={0.2}>
            <p className="sg-font-body mx-auto mt-5 max-w-xs text-[13.5px] leading-relaxed whitespace-pre-line text-[rgb(var(--sg-paper-rgb)/0.92)] [text-shadow:0_1px_10px_rgba(30,0,20,0.8)]">
              {d.greeting?.closingText ?? fallback}
            </p>
          </Rv>
          <RvDivider light d={0.2} className="mt-5" />
          <Rv v="zoom" d={0.4} t={2}>
            <p className="sg-font-caps mt-5 text-[10px] tracking-[0.45em] text-[var(--sg-gold-3)] uppercase">
              {pair ? "Kami yang berbahagia" : "Salam hangat, panitia"}
            </p>
            <p className="sg-font-display mt-1 text-4xl font-semibold text-[var(--sg-paper)] [text-shadow:0_2px_14px_rgba(40,0,20,0.7)]">
              {a && b ? (
                <>
                  {shortName(a)}{" "}
                  <span className="font-normal text-[var(--sg-gold-3)] italic">&amp;</span>{" "}
                  {shortName(b)}
                </>
              ) : (
                !isCouple(inv) && (inv.data.celebrant.nickname ?? inv.data.celebrant.name)
              )}
            </p>
          </Rv>
          {photo && (
            <div className="mt-14">
              <Rv v="up" d={0.3} t={2}>
                <ArchPhoto
                  photo={photo}
                  className="mx-auto w-[58%] max-w-[250px]"
                  sizes="(max-width: 480px) 58vw, 250px"
                />
              </Rv>
            </div>
          )}
        </div>
      </Section>
      <footer className="relative bg-[var(--sg-black)] px-6 pt-12 pb-10 text-center">
        {/* pita di dalam alur (referensi: kelas relative mengalahkan absolute) */}
        <div
          aria-hidden
          className="sg-songket relative h-3"
          style={{ boxShadow: "inset 0 2px 0 #c9a227, inset 0 -2px 0 #c9a227" }}
        />
        <p className="sg-font-body text-[11px] tracking-wide text-[rgb(var(--sg-gold-3-rgb)/0.8)]">
          Undangan digital dibuat dengan 🤍 di
        </p>
        <a
          href={siteConfig.appUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="sg-font-display mt-1 inline-block text-2xl text-[var(--sg-paper)]"
        >
          {siteConfig.name}
        </a>
        <p className="sg-font-body mt-2 text-[11px] text-[rgb(var(--sg-paper-rgb)/0.5)]">
          Tema Suntiang Gadang
        </p>
      </footer>
    </>
  );
}
