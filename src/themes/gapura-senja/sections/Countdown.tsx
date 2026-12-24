"use client";

import { eventDateLabel, eventStart, firstEvent } from "@/lib/datetime";

import { useCountdown } from "../../_shared/hooks";
import { Reveal } from "../../_shared/motion/Reveal";
import { useInvitation } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { CalendarButton, CheckinLinkButton } from "../../_shared/sections/Event";
import { SectionTitle } from "../../_shared/sections/ui";

/**
 * Hitung mundur dengan angka yang membalik (rotateX) tiap kali nilainya
 * berubah: elemen angka di-mount ulang lewat `key`, animasinya CSS (gs-flip).
 */
export function GapuraHitungMundur() {
  const { inv } = useInvitation();
  const first = firstEvent(inv.data.events);
  const target = eventStart(first);
  const c = useCountdown(target);
  const items = [
    { v: c.days, l: "Hari" },
    { v: c.hours, l: "Jam" },
    { v: c.minutes, l: "Menit" },
    { v: c.seconds, l: "Detik" },
  ];
  return (
    <SectionShell id="hitungMundur" className="px-6 py-20 text-center">
      <SectionTitle
        kicker={eventDateLabel(first)}
        title={c.done ? "Hari Bahagia Telah Tiba" : "Menuju Hari Bahagia"}
      />
      {!c.done && (
        <Reveal variant="flip">
          <div className="grid grid-cols-4 gap-2.5" aria-live="off">
            {items.map((it) => {
              const text = c.ready ? String(it.v).padStart(2, "0") : "--";
              return (
                <div key={it.l} className="gs-flip-box">
                  <div className="gs-flip-num">
                    <span key={text} className="gs-flip">
                      {text}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[10px] tracking-[0.2em] uppercase opacity-70">
                    {it.l}
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      )}
      <Reveal variant="fade" className="mt-8 flex flex-wrap justify-center gap-3">
        <CalendarButton />
        <CheckinLinkButton />
      </Reveal>
    </SectionShell>
  );
}
