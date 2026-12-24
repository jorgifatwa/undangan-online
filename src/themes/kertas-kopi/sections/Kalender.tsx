"use client";

import { eventStart, firstEvent } from "@/lib/datetime";
import { isGroupEvent } from "@/lib/event-types";

import { useCountdown } from "../../_shared/hooks";
import { Reveal } from "../../_shared/motion/Reveal";
import { useInvitation } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { CalendarButton, CheckinLinkButton, CountdownBoxes } from "../../_shared/sections/Event";
import { HeartRing } from "./parts";

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/** Sel kalender bulan `y-m` (Senin dulu); null = sel kosong sebelum tanggal 1. */
function monthCells(y: number, m: number): (number | null)[] {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = Minggu
  const lead = (first + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

/**
 * Hitung mundur Kertas Kopi: kalender bulan acara pertama dengan tanggal
 * acara dilingkari hati (semua acara di bulan itu), lalu hitung mundur kecil
 * & tombol simpan ke kalender.
 */
export function KertasKopiKalender() {
  const { inv } = useInvitation();
  const first = firstEvent(inv.data.events);
  const target = eventStart(first);
  const c = useCountdown(target);
  const [y, m] = first.date.split("-").map(Number);
  const marked = new Set(
    inv.data.events
      .filter((e) => e.date.startsWith(first.date.slice(0, 7)))
      .map((e) => Number(e.date.slice(8, 10))),
  );
  const group = isGroupEvent(inv.eventType);
  const kicker = group
    ? c.done
      ? "Saatnya berkumpul!"
      : "Sampai jumpa lagi"
    : c.done
      ? "Hari bahagia telah tiba"
      : "Menuju hari bahagia";

  return (
    <SectionShell id="hitungMundur" className="kk-sec kk-cream px-7 py-20 text-center">
      <Reveal variant="fade" as="p" className="inv-kicker kk-kicker">
        {kicker}
      </Reveal>
      <Reveal variant="blur" as="h2" className="kk-script-title mt-2">
        {MONTHS[m - 1]} {y}
      </Reveal>
      <Reveal
        variant="rise"
        className="kk-cal mx-auto mt-7"
        aria-label={`Kalender ${MONTHS[m - 1]} ${y}`}
      >
        {DAYS.map((d) => (
          <span key={d} className="kk-cal-head">
            {d}
          </span>
        ))}
        {monthCells(y, m).map((d, i) => (
          <span key={i} className={d && marked.has(d) ? "kk-cal-day kk-cal-mark" : "kk-cal-day"}>
            {d}
            {d && marked.has(d) && <HeartRing className="kk-cal-heart" />}
          </span>
        ))}
      </Reveal>
      {!c.done && (
        <Reveal variant="fade" className="mt-9">
          <CountdownBoxes target={target} boxClassName="kk-cd" />
        </Reveal>
      )}
      <Reveal variant="fade" className="mt-8 flex flex-wrap justify-center gap-3">
        <CalendarButton />
        <CheckinLinkButton />
      </Reveal>
    </SectionShell>
  );
}
