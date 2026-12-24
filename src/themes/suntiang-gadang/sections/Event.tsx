"use client";

import { useRef } from "react";

import { eventDateLabel, eventTimeLabel } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { InvitationEvent } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import {
  Caps,
  clamp01,
  Deco,
  Divider,
  Fade,
  Glints,
  IconClock,
  IconMapPin,
  IconShirt,
  Rv,
  RvDivider,
  Section,
  useScrollFx,
  Words,
} from "../canvas";

/**
 * Section Acara (sama dengan referensi): pelaminan berlatar sticky dengan
 * kilau emas, tabir songket yang turun mengikuti gulir, judul "Rangkaian
 * Acara", lalu tiap acara = kartu kertas bersudut kaluak (label adat, nama,
 * tanggal, jam, tempat, alamat, busana, tombol "Buka Peta").
 */
const GLINTS: [number, number, number, number, number][] = [
  [57.76, 35.42, 5.08, 4.35, -3.96],
  [72.25, 67.05, 7.2, 3.02, -1.27],
  [47.43, 22.65, 6.24, 3.33, -0.57],
  [54.8, 10, 12.73, 2.51, -2.79],
  [4.58, 73.74, 10.93, 4.3, -0.68],
  [65.79, 94.17, 7.64, 4.46, -3.85],
  [0.38, 33.83, 7.73, 3.11, -2.96],
  [2.18, 41.06, 10.15, 3.03, -1.3],
  [10.6, 13.04, 5.92, 3.45, -3.17],
  [70.48, 73.58, 7.91, 4.47, -2.29],
];

function label(name: string): string {
  const n = name.toLowerCase();
  if (/akad|ijab/.test(n)) return "Ijab kabul";
  if (/pemberkatan|holy|matrimony/.test(n)) return "Pemberkatan";
  if (/resepsi|baralek|walimah|pesta/.test(n)) return "Resepsi adat";
  if (/ngunduh|manjapuik|japuik/.test(n)) return "Manjapuik marapulai";
  if (/lamar|pinang|tunangan/.test(n)) return "Maminang";
  if (/reuni|temu kangen/.test(n)) return "Pulang basamo";
  if (/halal ?bihalal/.test(n)) return "Halal bihalal";
  return "Acara";
}

function Card({ e, dress }: { e: InvitationEvent; dress: string | null }) {
  const time = eventTimeLabel(e);
  const maps = safeHref(e.mapsUrl, "maps");
  const place = e.address ?? e.city;
  return (
    <div style={{ perspective: 900 }}>
      <Rv v="tilt" d={0.1}>
        <article className="relative rounded-[20px] bg-[rgb(var(--sg-paper-rgb)/0.96)] px-6 pt-9 pb-8 text-center shadow-[0_26px_44px_-20px_rgba(0,0,0,0.75)] ring-1 ring-[var(--sg-gold)]">
          <div
            className="sg-songket absolute inset-x-0 top-0 h-3 rounded-t-[20px]"
            style={{ boxShadow: "inset 0 -1.5px 0 #c9a227" }}
          />
          <Deco
            src={IMG.kaluakCorner}
            sizes="56px"
            className="absolute -top-3 -left-3 h-auto w-14"
          />
          <Deco
            src={IMG.kaluakCorner}
            sizes="56px"
            className="absolute -top-3 -right-3 h-auto w-14 -scale-x-100"
          />
          <p className="sg-font-caps mt-1 text-[10px] tracking-[0.4em] text-[var(--sg-red)] uppercase">
            {label(e.name)}
          </p>
          <h3 className="sg-font-display mt-1 text-[1.9rem] font-semibold [overflow-wrap:anywhere] text-[var(--sg-ink)]">
            {e.name}
          </h3>
          <Divider className="mt-2 !h-4 !w-40" />
          <p className="sg-font-display mt-3 text-lg font-semibold text-[var(--sg-red)]">
            {eventDateLabel(e)}
          </p>
          {time && (
            <p className="sg-font-body mt-2 inline-flex items-center gap-1.5 text-[13px] text-[var(--sg-ink-2)]">
              <IconClock className="h-3.5 w-3.5" /> {time}
            </p>
          )}
          {e.venueName && (
            <p className="sg-font-display mt-4 text-xl font-semibold text-[var(--sg-ink)]">
              {e.venueName}
            </p>
          )}
          {place && (
            <p className="sg-font-body mx-auto mt-1 max-w-[260px] text-[12.5px] leading-relaxed whitespace-pre-line text-[var(--sg-ink-2)]">
              {place}
            </p>
          )}
          {dress && (
            <p className="sg-font-body mx-auto mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--sg-paper-2)] px-3 py-1 text-[11px] font-semibold text-[var(--sg-red-2)]">
              <IconShirt className="h-3.5 w-3.5" /> {dress}
            </p>
          )}
          {maps && (
            <div className="mt-5">
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-font-body inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--sg-red)] px-5 text-xs font-bold text-[var(--sg-paper)] ring-1 ring-[var(--sg-gold)] transition hover:bg-[var(--sg-red-2)]"
              >
                <IconMapPin className="h-4 w-4" /> Buka Peta
              </a>
            </div>
          )}
        </article>
      </Rv>
    </div>
  );
}

export function SuntiangGadangEvent() {
  const { inv } = useInvitation();
  const tabir = useRef<HTMLDivElement>(null);
  // tabir turun dari −100 % saat tepi atas section di 0,81 vh → 0,05 vh (referensi)
  const sec = useScrollFx<HTMLDivElement>((top, _h, vh) => {
    const p = clamp01((vh * 0.814 - top) / (vh * 0.764));
    if (tabir.current)
      tabir.current.style.transform =
        p >= 1 ? "none" : `translateY(${(-100 * (1 - p)).toFixed(2)}%)`;
  });
  const events = inv.data.events;
  if (events.length === 0) return null;
  const dress = inv.data.dressCode?.text ?? null;
  return (
    <Section
      id="acara"
      className="bg-[#3a0c10]"
      style={{ minHeight: `${100 + 52 * events.length}svh` }}
    >
      {/* pengukur posisi section (lapisan sticky tak bisa dipakai) */}
      <div ref={sec} aria-hidden className="pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] w-full overflow-hidden"
      >
        <Deco
          src={inv.eventType === "WEDDING" ? IMG.pelaminan : IMG.halaman}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "50% 45%" }}
          sizes="(max-width: 480px) 100vw, 480px"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(70% 55%, rgba(60,8,12,0.25), rgba(20,6,4,0.35) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-[8%] top-[38%] h-[30%]">
          <Glints items={GLINTS} />
        </div>
        <div
          ref={tabir}
          className="absolute inset-x-[-4%] top-[-1%]"
          style={{ transform: "translateY(-100%)" }}
        >
          <div className="sg-swag">
            <Deco
              src={IMG.tabir}
              className="h-auto w-full drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]"
              sizes="(max-width: 480px) 108vw, 520px"
            />
          </div>
        </div>
      </div>
      <Fade side="top" rgb="42,10,13" className="h-40" />
      <Fade side="bottom" rgb="243,230,207" className="h-48" />
      <div className="relative z-10 px-7 pt-[22svh] pb-[30svh]">
        <div className="text-center">
          <Caps ls="0.42em" className="text-[var(--sg-gold-3)]">
            Waktu &amp; tempat
          </Caps>
          <Words
            text="Rangkaian Acara"
            className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-paper)]"
          />
        </div>
        <RvDivider light className="mt-4" />
        <div className="mt-12 space-y-12">
          {events.map((e, i) => (
            // busana ditulis sekali, di kartu terakhir (referensi: hanya di resepsi)
            <Card key={e.id} e={e} dress={i === events.length - 1 ? dress : null} />
          ))}
        </div>
      </div>
    </Section>
  );
}
