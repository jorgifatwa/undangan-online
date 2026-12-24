"use client";

import { useLayoutEffect, useRef } from "react";

import { firstEvent } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { isCouple } from "@/schemas/sections";
import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { useInvitationTitle } from "../../_shared/sections/Cover";
import { IMG } from "../art/img";
import {
  Deco,
  Divider,
  Eagles,
  Glints,
  IconChevronDown,
  Mist,
  Rv,
  Section,
  through,
  useScrollFx,
  Words,
} from "../canvas";
import { openClock } from "./Cover";
import { dotDate, Flag } from "./parts";

/**
 * Section Salam (sama dengan referensi): lanjutan cover — kamera turun ke
 * rumah gadang di tengah sawah (kabut di atap tersibak, kilau di gonjong,
 * umbul-umbul berkibar, pita songket bermahkota suntiang berisi nama,
 * pengantin berdiri di pematang), lalu "Salamaik Datang" & kartu ayat di
 * Ngarai Sianok berlatar sticky.
 *
 * Animasi pembuka hero diputar saat undangan dibuka (kelas .sg-go); jedanya
 * = jeda referensi sejak tirai kabut + 0,37 s (cover memanggil onOpen lebih
 * awal, saat layar tertutup kabut).
 */

/** Gumpalan kabut di gonjong: [left %, top %]. */
const PUFFS: [number, number][] = [
  [5.1, -6.3],
  [94.9, -6.2],
  [16.9, -0.9],
  [83.1, 0],
  [27.5, 4],
  [72.7, 4.8],
];
/** Kilau di ujung gonjong: [left %, top %, jeda s, kilau di dalam kotak]. */
const GONJONG: [number, number, number, [number, number, number, number, number]][] = [
  [5.1, 2.7, 1.8, [23.73, 85.4, 9.58, 3.68, -2.84]],
  [16.9, 8.1, 2.44, [47.35, 69.92, 9.58, 3.15, -3.07]],
  [27.5, 13, 3.08, [70.96, 54.45, 9.58, 2.62, -3.3]],
  [72.7, 13.8, 3.4, [94.58, 38.98, 9.58, 4.7, -3.53]],
  [83.1, 9, 2.76, [18.19, 23.51, 9.58, 4.17, -3.76]],
  [94.9, 2.8, 2.12, [41.8, 8.04, 9.58, 3.64, -3.99]],
];
/** Hero mulai 1,92 s sejak ketuk (referensi); --h0 = sisa waktu saat .sg-go dipasang. */
const HERO_AT = 1.92;
const dl = (s: number) => ({ ["--d" as string]: `calc(var(--h0, 0.37s) + ${s}s)` });

function Hero() {
  const { inv, opened } = useInvitation();
  const root = useRef<HTMLDivElement>(null);
  // .sg-go dipasang langsung (bukan lewat render) bersama --h0 yang dihitung
  // dari waktu ketuk → urutan pembuka tetap sinkron walau render tertunda.
  useLayoutEffect(() => {
    const el = root.current;
    if (!opened || !el) return;
    const since = openClock.at ? (performance.now() - openClock.at) / 1000 : HERO_AT;
    el.style.setProperty("--h0", `${Math.max(0, HERO_AT - since).toFixed(3)}s`);
    el.classList.add("sg-go");
  }, [opened]);
  const d = isCouple(inv) ? inv.data : null;
  const [a, b] = d ? couple(d) : [null, null];
  const { kicker, title } = useInvitationTitle();
  const ev = inv.data.events.length ? firstEvent(inv.data.events) : null;
  // pernikahan: pengantin bersuntiang; lamaran (maminang) & acara kelompok: carano
  const wedding = inv.eventType === "WEDDING";
  const label = wedding
    ? "Baralek Gadang"
    : inv.eventType === "LAMARAN"
      ? "Maminang"
      : inv.eventType === "REUNI"
        ? "Pulang Basamo"
        : kicker;
  return (
    <div
      ref={root}
      className="sg-hero relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#cfe0ea]"
    >
      <div className="sg-h-zoom absolute inset-0">
        <div className="absolute inset-[-3%]">
          <Deco
            eager
            src={IMG.sawah}
            className="h-full w-full object-cover"
            style={{ objectPosition: "50% 62%" }}
            sizes="(max-width: 480px) 106vw, 510px"
          />
        </div>
        <div className="absolute inset-0">
          <Mist
            eager
            src={IMG.kabut3}
            className="bottom-[34%] left-[-40%] w-[180%]"
            dur={46}
            dx={60}
            opacity={0.75}
          />
        </div>
        <div className="absolute bottom-[36.5%] left-[14%] w-[72%]">
          <div className="relative">
            <Deco
              eager
              src={IMG.rumahDay}
              className="h-auto w-full drop-shadow-[0_10px_14px_rgba(40,40,20,0.35)]"
              sizes="(max-width: 480px) 72vw, 346px"
            />
            <div className="sg-h-roofmist absolute inset-x-[-12%] top-[-18%] h-[70%]">
              <Deco eager src={IMG.kabut1} className="h-full w-full object-fill" sizes="420px" />
            </div>
            {PUFFS.map(([l, t], i) => (
              <div
                key={l}
                className="absolute h-[42%] w-[19%] -translate-x-1/2"
                style={{ left: `${l}%`, top: `${t}%` }}
              >
                <div
                  className="sg-h-puff h-full w-full rounded-full"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgb(248,244,234) 0%, rgba(248,244,234,0.92) 45%, rgba(248,244,234,0) 100%)",
                    ...dl(0.9 + i * 0.32),
                  }}
                />
              </div>
            ))}
            {GONJONG.map(([l, t, delay, g]) => (
              <div
                key={l}
                className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${l}%`, top: `${t}%` }}
              >
                <div className="sg-h-glint relative h-full w-full" style={dl(delay)}>
                  <Glints items={[g]} fill="#ffe9a0" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute bottom-[31%] left-[2%] h-[22%]">
          <Flag delay="0s" />
        </div>
        <div className="absolute right-[2%] bottom-[31%] h-[22%]">
          <Flag flip delay="-1.3s" />
        </div>
        <Eagles
          className="top-[28%]"
          birds={[
            [0.12, 38.08, 44.65, -29.51],
            [23.79, 27.22, 51.99, -8.63],
          ]}
        />
        {wedding ? (
          <div className="absolute bottom-[6%] left-[38.5%] w-[23%]">
            <div className="sg-h-couple" style={dl(3.1)}>
              <Deco
                eager
                src={IMG.pengantinFront}
                className="h-auto w-full drop-shadow-[0_12px_14px_rgba(30,30,10,0.45)]"
                sizes="(max-width: 480px) 23vw, 110px"
              />
            </div>
          </div>
        ) : (
          <div className="absolute bottom-[8%] left-[40%] w-[20%]">
            <div className="sg-h-couple" style={dl(3.1)}>
              <Deco
                eager
                src={IMG.carano}
                className="h-auto w-full drop-shadow-[0_12px_14px_rgba(30,30,10,0.45)]"
                sizes="(max-width: 480px) 20vw, 96px"
              />
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-[-2%]">
          <Mist
            eager
            src={IMG.kabut2}
            className="bottom-[-30%] left-[-30%] w-[160%]"
            dur={38}
            dx={-50}
            opacity={0.5}
          />
        </div>
        <div className="absolute inset-x-0 top-[6%] z-10 flex flex-col items-center px-3 text-center">
          <div
            className={cn("sg-h-crown relative z-10", wedding ? "-mb-5 w-[30%]" : "-mb-4 w-[22%]")}
            style={dl(2.2)}
          >
            <Deco
              eager
              src={wedding ? IMG.suntiang : IMG.kaluakCrest}
              className="h-auto w-full drop-shadow-[0_6px_10px_rgba(80,40,0,0.45)]"
              sizes="(max-width: 480px) 30vw, 144px"
            />
            {wedding && (
              <Glints
                items={[
                  [7.65, 92.37, 5.55, 2.54, -3.75],
                  [93.12, 20.53, 7.89, 3.72, -1.14],
                  [59.15, 67.57, 9.47, 2.92, -1.69],
                  [80.46, 38.87, 12.45, 3.42, -3.16],
                  [74.09, 28.36, 7.61, 3.19, -1.27],
                ]}
              />
            )}
          </div>
          <div className="sg-h-band relative w-full" style={dl(1.4)}>
            <Deco
              eager
              src={IMG.songketBentang}
              className="h-auto w-full drop-shadow-[0_14px_18px_rgba(60,10,10,0.45)]"
              sizes="(max-width: 480px) 100vw, 480px"
            />
            <div className="absolute inset-x-[20%] inset-y-[14%] flex flex-col items-center justify-center">
              <p
                className="sg-h-fade sg-font-caps text-[9.5px] tracking-[0.42em] text-[var(--sg-gold-3)] uppercase"
                style={dl(2.6)}
              >
                {label}
              </p>
              {a && b ? (
                <h1
                  className="sg-h-name sg-font-display mt-0.5 text-[clamp(1.5rem,7.4vw,2.15rem)] leading-none font-semibold whitespace-nowrap text-[var(--sg-paper)] [text-shadow:0_2px_10px_rgba(40,0,0,0.55)]"
                  style={dl(2.8)}
                >
                  {shortName(a)}
                  <span className="mx-1.5 align-middle text-[0.8em] font-normal text-[var(--sg-gold-3)] italic">
                    &amp;
                  </span>
                  {shortName(b)}
                </h1>
              ) : (
                <h1
                  className="sg-h-name sg-font-display mt-0.5 line-clamp-2 text-[clamp(1.3rem,6.4vw,1.9rem)] leading-[1.05] font-semibold text-balance text-[var(--sg-paper)] [text-shadow:0_2px_10px_rgba(40,0,0,0.55)]"
                  style={dl(2.8)}
                >
                  {title}
                </h1>
              )}
            </div>
          </div>
          {ev && (
            <div className="sg-h-date mt-2" style={dl(3.2)}>
              <p className="sg-font-caps rounded-full bg-[rgb(var(--sg-black-rgb)/0.45)] px-4 py-1 text-[12px] tracking-[0.32em] text-[var(--sg-paper)]">
                {dotDate(ev.date)}
              </p>
            </div>
          )}
        </div>
        <div
          className="sg-h-fade absolute inset-x-0 bottom-3 z-10 flex flex-col items-center text-[var(--sg-paper)]"
          style={{ ...dl(4), ["--t" as string]: "1s" }}
        >
          <span className="sg-font-caps text-[9px] tracking-[0.4em] uppercase [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]">
            Gulir
          </span>
          <IconChevronDown className="sg-bob h-5 w-5 drop-shadow" />
        </div>
      </div>
    </div>
  );
}

export function SuntiangGadangSalam() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("opening");
  const islami = inv.data.greeting?.style === "islami";
  const opening = inv.data.greeting?.openingText ?? fallback;
  const pair = isCouple(inv);
  // acara kelompok tanpa kutipan: kartu kutipan tidak ditampilkan
  const quote =
    inv.data.quote?.translation ??
    (!pair
      ? null
      : "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.");
  const source = inv.data.quote?.translation ? inv.data.quote.source : "QS. Ar-Rum : 21";
  // bibir tebing naik 90 → −40 px selama section melintasi layar (referensi)
  const rim = useRef<HTMLDivElement>(null);
  const ngaraiSec = useScrollFx<HTMLElement>((top, h, vh) => {
    if (rim.current)
      rim.current.style.transform = `translateY(${(90 - 130 * through(top, h, vh)).toFixed(1)}px)`;
  });
  return (
    <Section id="salam">
      <Hero />
      <section ref={ngaraiSec} className="relative min-h-[165svh] overflow-x-clip">
        {/* latar Ngarai Sianok (sticky) */}
        <div
          aria-hidden
          className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
        >
          <Deco
            src={IMG.ngarai}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: "50% 40%" }}
            sizes="(max-width: 480px) 100vw, 480px"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(rgba(251,243,228,0.62) 0%, rgba(251,243,228,0.18) 38%, rgba(0,0,0,0) 55%)",
            }}
          />
          <Mist
            src={IMG.kabut3}
            className="top-[52%] left-[-40%] w-[180%]"
            dur={40}
            dx={60}
            opacity={0.85}
          />
          <Mist
            src={IMG.kabut2}
            className="top-[66%] left-[-30%] w-[160%]"
            dur={52}
            dx={-50}
            opacity={0.6}
          />
          <Eagles
            className="top-[30%]"
            birds={[
              [0.36, 40.35, 42.9, -31.67],
              [39.26, 27.95, 62.84, -33.72],
            ]}
          />
          <div ref={rim} className="absolute inset-x-[-12%] bottom-[-4%]">
            <Deco
              src={IMG.ngaraiRim}
              className="h-auto w-full"
              sizes="(max-width: 480px) 124vw, 600px"
            />
          </div>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-0 items-center justify-center"
        >
          <div
            className="sg-mist w-[170%] shrink-0"
            style={{ ["--dur" as string]: "32s", ["--dx" as string]: "46px" }}
          >
            <Deco
              src={IMG.kabut1}
              className="h-auto w-full"
              sizes="(max-width: 480px) 170vw, 820px"
            />
          </div>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-40"
          style={{
            background:
              "linear-gradient(0deg, rgb(251,243,228) 0%, rgba(251,243,228,0.8) 25%, rgba(251,243,228,0.4) 55%, transparent 100%)",
          }}
        />

        <div className="relative z-10 px-6 pt-[18svh] text-center">
          <Rv v="blur">
            <p className="sg-font-caps text-[11px] tracking-[0.45em] text-[var(--sg-red)] uppercase">
              {islami || !inv.data.greeting ? "Assalamualaikum" : "Salam bahagia"}
            </p>
          </Rv>
          <Words
            text="Salamaik Datang"
            d0={0.4}
            step={0.3}
            className="sg-font-display mt-2 block text-[2.9rem] leading-none font-semibold text-[var(--sg-ink)] italic [text-shadow:0_2px_16px_rgba(255,246,220,0.9)]"
          />
          <Rv v="up" d={0.2}>
            <p className="sg-font-display mx-auto mt-4 max-w-[300px] text-[15px] leading-snug text-[var(--sg-red-2)] italic [text-shadow:0_1px_10px_rgba(255,246,220,0.95)]">
              “Satinggi-tinggi tabangnyo bangau, baliaknyo ka kubangan juo.”
            </p>
          </Rv>
          <Rv v="up" d={0.3}>
            <p className="sg-font-body mx-auto mt-5 max-w-[330px] rounded-2xl bg-[rgb(var(--sg-paper-rgb)/0.82)] px-5 py-4 text-[13.5px] leading-relaxed font-medium whitespace-pre-line text-[var(--sg-ink)] shadow-[0_12px_24px_-16px_rgba(40,20,10,0.6)]">
              {opening}
            </p>
          </Rv>
        </div>

        <div className="relative z-10 px-6 pt-[42svh] pb-[34svh]">
          <div style={{ perspective: 900, visibility: quote ? undefined : "hidden" }}>
            <Rv v="tilt" t={2}>
              <div className="relative rounded-[18px] bg-[rgb(var(--sg-paper-rgb)/0.93)] px-7 pt-10 pb-8 text-center shadow-[0_24px_40px_-24px_rgba(40,20,10,0.7)]">
                <div className="sg-songket absolute inset-x-0 top-0 h-2.5 rounded-t-[18px]" />
                <Deco
                  src={IMG.kaluakCorner}
                  sizes="64px"
                  className="absolute -top-3 -left-3 h-auto w-16"
                />
                <Deco
                  src={IMG.kaluakCorner}
                  sizes="64px"
                  className="absolute -top-3 -right-3 h-auto w-16 -scale-x-100"
                />
                <Deco src={IMG.kaluakCrest} sizes="96px" className="mx-auto -mt-2 h-auto w-24" />
                {inv.data.quote?.arabic && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="mt-3 text-[1.35rem] leading-loose text-[var(--sg-ink)]"
                    style={{ fontFamily: "var(--inv-font-arabic)" }}
                  >
                    {inv.data.quote.arabic}
                  </p>
                )}
                <blockquote className="sg-font-display mt-3 text-[1.08rem] leading-relaxed text-[var(--sg-ink)] italic">
                  “{quote}”
                </blockquote>
                <Rv v="line" d={0.3}>
                  <Divider className="mt-5" />
                </Rv>
                {source && (
                  <p className="sg-font-caps mt-3 text-[11px] tracking-[0.35em] text-[var(--sg-gold-2)] uppercase">
                    {source}
                  </p>
                )}
              </div>
            </Rv>
          </div>
        </div>
      </section>
    </Section>
  );
}
