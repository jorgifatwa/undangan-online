"use client";

import { googleCalendarUrl } from "@/lib/calendar";
import { eventDateLabel, eventStart, firstEvent } from "@/lib/datetime";
import { isGroupEvent } from "@/lib/event-types";

import { useCountdown } from "../../_shared/hooks";
import { QrIcon, useCheckinOpen } from "../../_shared/runtime/CheckinPass";
import { useInvitation } from "../../_shared/runtime/context";
import { useSaveToCalendar, useCalendarLabel } from "../../_shared/sections/Event";
import { IMG } from "../art/img";
import {
  Caps,
  Deco,
  Eagles,
  IconCalendarPlus,
  Mist,
  Rv,
  SeamMist,
  Section,
  Words,
} from "../canvas";
import { Flag } from "./parts";

/**
 * Section Hitung mundur (sama dengan referensi): "Menuju Hari Baralek" di
 * atas sawah berlatar sticky (kabut, elang, umbul-umbul), tanggal, empat
 * kotak merah songket berisi hitungan & tombol "Simpan ke Kalender"
 * (+ "QR Check-in" pil merah bila Buku Tamu Digital aktif).
 */
export function SuntiangGadangCountdown() {
  const { inv } = useInvitation();
  const calendarLabel = useCalendarLabel();
  const ev = firstEvent(inv.data.events);
  const cd = useCountdown(eventStart(ev));
  const onCalendar = useSaveToCalendar();
  const openCheckin = useCheckinOpen();
  if (inv.data.events.length === 0) return null;
  const cells: [number, string][] = [
    [cd.days, "Hari"],
    [cd.hours, "Jam"],
    [cd.minutes, "Menit"],
    [cd.seconds, "Detik"],
  ];
  return (
    <Section id="hitungMundur" className="min-h-[125svh]">
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
      >
        <Deco
          src={IMG.sawah}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "50% 70%" }}
          sizes="(max-width: 480px) 100vw, 480px"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(rgba(251,243,228,0.55) 0%, rgba(251,243,228,0.1) 40%, rgba(0,0,0,0) 60%)",
          }}
        />
        <Mist
          src={IMG.kabut3}
          className="top-[40%] left-[-40%] w-[180%]"
          dur={44}
          dx={50}
          opacity={0.6}
        />
        <Eagles
          className="top-[22%]"
          birds={[
            [0.56, 38.58, 45.11, -16.39],
            [52.52, 39.73, 49.85, -15.23],
          ]}
        />
        <div className="absolute bottom-[26%] left-[2%] h-[24%]">
          <Flag delay="-0.6s" />
        </div>
        <div className="absolute right-[2%] bottom-[26%] h-[24%]">
          <Flag flip delay="-2s" />
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-44"
        style={{
          background:
            "linear-gradient(rgb(251,243,228) 0%, rgba(251,243,228,0.8) 25%, rgba(251,243,228,0.4) 55%, transparent 100%)",
        }}
      />
      <SeamMist src={IMG.kabut1} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-48"
        style={{
          background:
            "linear-gradient(0deg, rgb(42,10,13) 0%, rgba(42,10,13,0.8) 25%, rgba(42,10,13,0.4) 55%, transparent 100%)",
        }}
      />
      <div className="relative z-10 px-6 pt-[16svh] pb-[40svh] text-center">
        <div className="text-center">
          <Caps ls="0.42em" className="text-[var(--sg-red)]">
            Menghitung hari
          </Caps>
          <Words
            text={
              isGroupEvent(inv.eventType)
                ? cd.ready && cd.done
                  ? "Saatnya Berkumpul!"
                  : "Sampai Jumpa Lagi"
                : inv.eventType === "LAMARAN"
                  ? "Menuju Hari Maminang"
                  : "Menuju Hari Baralek"
            }
            className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-ink)]"
          />
        </div>
        <Rv v="up" d={0.2}>
          <p className="sg-font-display mt-3 text-lg font-semibold text-[var(--sg-red)] [text-shadow:0_1px_10px_rgba(255,246,220,0.9)]">
            {eventDateLabel(ev)}
          </p>
        </Rv>
        <div className="mx-auto mt-8 grid max-w-xs grid-cols-4 gap-2.5">
          {cells.map(([v, l], i) => (
            <Rv key={l} v="zoom" d={0.35 + i * 0.18}>
              <div className="relative overflow-hidden rounded-xl border border-[rgb(var(--sg-gold-rgb)/0.8)] bg-[rgb(var(--sg-red-rgb)/0.92)] py-3 shadow-[0_12px_24px_-12px_rgba(80,10,10,0.8)]">
                <div className="sg-songket absolute inset-x-0 top-0 h-1.5 opacity-90" />
                <p className="sg-font-display text-3xl font-semibold text-[var(--sg-paper)] tabular-nums">
                  {cd.ready ? String(v).padStart(2, "0") : "–"}
                </p>
                <p className="sg-font-caps text-[9px] tracking-[0.25em] text-[var(--sg-gold-3)] uppercase">
                  {l}
                </p>
              </div>
            </Rv>
          ))}
        </div>
        {(!(cd.ready && cd.done) || openCheckin) && (
          <Rv v="up" d={1.1}>
            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              {!(cd.ready && cd.done) && (
                <a
                  href={googleCalendarUrl(calendarLabel, ev)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onCalendar}
                  className="sg-font-body inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--sg-black)] px-5 text-xs font-bold text-[var(--sg-gold-3)] shadow-lg ring-1 ring-[var(--sg-gold)] transition hover:bg-[var(--sg-red-2)]"
                >
                  <IconCalendarPlus className="h-4 w-4" /> Simpan ke Kalender
                </a>
              )}
              {/* Buku Tamu Digital: QR untuk penerima tamu (tetap ada di hari acara) */}
              {openCheckin && (
                <button
                  type="button"
                  onClick={openCheckin}
                  data-inv-checkin-inline
                  className="sg-font-body inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[var(--sg-red)] px-5 text-xs font-bold text-[var(--sg-paper)] shadow-lg ring-1 ring-[var(--sg-gold)] transition hover:bg-[var(--sg-red-2)]"
                >
                  <QrIcon className="h-4 w-4" /> QR Check-in
                </button>
              )}
            </div>
          </Rv>
        )}
      </div>
    </Section>
  );
}
