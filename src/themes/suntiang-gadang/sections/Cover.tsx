"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import type { CoverProps } from "../../types";
import { IMG } from "../art/img";
import { Deco, Eagles, IconMailOpen, Mist } from "../canvas";
import { ArchPhoto, dotDate } from "./parts";

/**
 * Cover Suntiang Gadang (sama dengan referensi): puncak gunung berawan,
 * "Pulang Baralek", nama, tanggal, foto dalam bingkai lengkung songket
 * bermahkota kaluak, kartu "Kepada Yth." + "Buka Undangan".
 *
 * Membuka (±3,5 s): tiga lapis kabut naik menyapu layar, layar memutih
 * sekejap sementara lapisan puncak terangkat & membesar lalu hilang — di
 * baliknya kamera turun ke pemandangan rumah gadang (section Salam). Nilai
 * waktu & lintasan diukur dari referensi (WAAPI + sampel tiap frame).
 */

/** Waktu ketuk "Buka Undangan" (performance.now) — dibaca hero agar jedanya tepat. */
export const openClock = { at: 0 };
/** Saat layar tertutup kabut penuh → undangan dibuka di baliknya. */
export const OPEN_AT = 1550;
/** Lapisan puncak: [offset, translateY %, scale] — sampel referensi, 2,25 s. */
const RISE: [number, number, number][] = [
  [0, 0, 1],
  [0.16, -0.93, 1.003],
  [0.33, -4.3, 1.017],
  [0.49, -11.01, 1.058],
  [0.66, -22.09, 1.101],
  [0.83, -38.79, 1.116],
  [1, -62, 1.12],
];
/** Kabut tirai: [lebar %, kiri %, jeda ms, durasi ms, gambar]. */
const CLOUDS = [
  [240, -70, 0, 2100, IMG.kabut1],
  [260, -90, 330, 2440, IMG.kabut2],
  [230, -60, 630, 2840, IMG.kabut3],
] as const;

export function SuntiangGadangCover({ onOpen, startMusic }: CoverProps) {
  const { inv, guestName } = useInvitation();
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const ev = inv.data.events.length ? firstEvent(inv.data.events) : null;
  const photo = d
    ? (d.photos?.cover ?? d.bride.photo ?? d.groom.photo)
    : isCouple(inv)
      ? undefined
      : (inv.data.celebrant.photo ?? inv.data.gallery[0]);
  const { kicker, title } = useInvitationTitle();
  const label =
    inv.eventType === "WEDDING"
      ? "Pulang Baralek"
      : inv.eventType === "LAMARAN"
        ? "Maminang"
        : inv.eventType === "REUNI"
          ? "Pulang Basamo"
          : kicker;
  const [go, setGo] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const rootEl = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const clouds = useRef<(HTMLDivElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const start = () => {
    if (done.current) return;
    done.current = true;
    startMusic();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen();
      return;
    }
    setGo(true);
    openClock.at = performance.now();
    const H = layer.current?.clientHeight ?? window.innerHeight;
    clouds.current.forEach((el, i) => {
      if (!el) return;
      const [, , delay, duration] = CLOUDS[i];
      el.animate([{ transform: `translateY(${H * 1.1}px)` }, { transform: "translateY(-150%)" }], {
        delay,
        duration,
        easing: "cubic-bezier(0.42, 0, 0.58, 1)",
        fill: "both",
      });
    });
    flash.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 750,
      duration: 800,
      easing: "ease-in",
      fill: "forwards",
    });
    flash.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: 1900,
      duration: 1500,
      easing: "ease-out",
      fill: "forwards",
      composite: "replace",
    });
    layer.current?.animate(
      RISE.map(([offset, y, s]) => ({ offset, transform: `translateY(${y}%) scale(${s})` })),
      { duration: 2250, easing: "linear", fill: "forwards" },
    );
    layer.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: 1350,
      duration: 500,
      easing: "ease-out",
      fill: "forwards",
    });
    timers.current.push(
      window.setTimeout(() => {
        // halaman dibuka di balik kabut: lapisan bawah cover tak boleh menutupinya
        under.current?.style.setProperty("visibility", "hidden");
        rootEl.current?.style.setProperty("background", "transparent");
        onOpen();
      }, OPEN_AT),
    );
  };

  return (
    <motion.div
      ref={rootEl}
      className="pointer-events-auto absolute inset-0 overflow-hidden bg-[#cfe0ea]"
      // tetap terpasang sampai kabut terakhir lewat (±3,5 s sejak ketuk)
      exit={{ opacity: 0.999, transition: { duration: 1.95, ease: "linear" } }}
      style={{ pointerEvents: go ? "none" : undefined }}
    >
      {/* pemandangan di bawah (sawah, keadaan awal kamera) */}
      <div
        ref={under}
        className="absolute inset-[-3%]"
        style={{ transformOrigin: "50% 55%", transform: "translateY(-6%) scale(1.32)" }}
      >
        <Deco
          src={IMG.sawah}
          className="h-full w-full object-cover"
          style={{ objectPosition: "50% 62%" }}
          sizes="(max-width: 480px) 106vw, 510px"
        />
      </div>

      {/* lapisan puncak */}
      <div
        ref={layer}
        className="sg-cover-in absolute inset-0 z-10"
        style={{ transformOrigin: "50% 50%" }}
      >
        <div className="absolute inset-0">
          <div className="absolute inset-[-3%]">
            <Deco
              src={IMG.puncak}
              priority
              className="h-full w-full object-cover"
              style={{ objectPosition: "50% 6%" }}
              sizes="(max-width: 480px) 106vw, 510px"
            />
          </div>
          <div className="sg-float absolute top-[calc(50%-5rem)] left-[calc(50%-5rem)] h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,236,170,0.7),rgba(255,214,140,0)_100%)]" />
          <Eagles
            className="top-[30%]"
            fill="#5b4636"
            birds={[
              [0.05, 30, 52.57, -34.6],
              [19.37, 49.29, 56.32, -41.46],
            ]}
          />
          <Mist
            src={IMG.kabut2}
            className="bottom-[-6%] left-[-35%] w-[170%]"
            dur={34}
            dx={50}
            opacity={0.85}
          />
          <Mist
            src={IMG.kabut1}
            className="bottom-[-12%] left-[-30%] w-[160%]"
            dur={42}
            dx={-46}
            opacity={0.95}
          />
        </div>

        <div className="absolute inset-x-0 top-[7%] flex flex-col items-center px-6 text-center">
          <p className="sg-cv-caps sg-font-caps text-[11px] text-[var(--sg-red-2)] uppercase">
            {label}
          </p>
          {a && b ? (
            <h1 className="sg-cv-name sg-font-display mt-3 text-[3rem] leading-[0.95] font-semibold text-[var(--sg-ink)] [text-shadow:0_2px_18px_rgba(255,246,220,0.9)]">
              {shortName(a)}
              <span className="sg-font-display mx-2 align-middle text-[2.2rem] font-normal text-[var(--sg-red)] italic">
                &amp;
              </span>
              {shortName(b)}
            </h1>
          ) : (
            <h1 className="sg-cv-name sg-font-display mt-3 line-clamp-2 text-[2.3rem] leading-[1] font-semibold text-balance text-[var(--sg-ink)] [text-shadow:0_2px_18px_rgba(255,246,220,0.9)]">
              {title}
            </h1>
          )}
          {ev && (
            <p className="sg-cv-date sg-font-caps mt-3 text-[12px] tracking-[0.32em] text-[var(--sg-ink)]">
              {dotDate(ev.date)}
            </p>
          )}
        </div>

        <div className="absolute inset-x-0 top-[25%] flex h-[41%] justify-center">
          <div className="sg-cv-arch h-full">
            <ArchPhoto
              photo={photo}
              priority
              className="h-full"
              fallback={d ? undefined : IMG.halaman}
              alt={d ? undefined : title}
            />
          </div>
        </div>

        <div className="absolute inset-x-8 bottom-[8%] flex justify-center">
          <div className="sg-cv-card relative w-full max-w-[300px] overflow-hidden rounded-[14px] bg-[rgb(var(--sg-paper-rgb)/0.94)] text-center shadow-[0_18px_30px_-12px_rgba(60,30,10,0.45)]">
            <div
              className="sg-songket h-3 w-full"
              style={{ boxShadow: "inset 0 -1.5px 0 #c9a227" }}
            />
            <div className="px-6 pt-3.5 pb-5">
              <p className="sg-font-caps text-[9.5px] tracking-[0.3em] text-[var(--sg-ink-2)] uppercase">
                Kepada Yth.
              </p>
              <p className="sg-font-display mt-1 line-clamp-2 text-[20px] leading-tight font-semibold text-[var(--sg-ink)]">
                {guestName || "Tamu Undangan"}
              </p>
              <button
                type="button"
                onClick={start}
                className="sg-font-body group mt-3.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--sg-red)] px-6 text-[12.5px] font-bold text-[var(--sg-paper)] shadow-[0_8px_18px_-8px_rgba(122,18,24,0.8)] ring-1 ring-[var(--sg-gold)] transition hover:bg-[var(--sg-red-2)] active:scale-95"
              >
                <IconMailOpen className="h-3.5 w-3.5 transition group-hover:-rotate-12" />
                Buka Undangan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* tirai kabut + kilau kertas */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {CLOUDS.map(([w, l, , , src], i) => (
          <div
            key={src.src}
            ref={(el) => {
              clouds.current[i] = el;
            }}
            className="absolute top-0"
            style={{ width: `${w}%`, left: `${l}%`, transform: "translateY(-150%)" }}
          >
            <Image
              src={src}
              alt=""
              draggable={false}
              loading="eager"
              sizes="(max-width: 480px) 260vw, 1250px"
              className="h-auto w-full"
            />
          </div>
        ))}
        <div ref={flash} className="absolute inset-0 bg-[#f6f1e6]" style={{ opacity: 0 }} />
      </div>
    </motion.div>
  );
}
