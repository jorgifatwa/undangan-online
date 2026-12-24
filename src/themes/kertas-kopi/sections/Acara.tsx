"use client";

import { eventDateLabel } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { InvitationEvent } from "@/schemas/common";

import { Reveal } from "../../_shared/motion/Reveal";
import { useInvitation } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { Icon } from "../../_shared/sections/ui";
import { Tear, TimelineIcon, iconFor } from "./parts";

/** Tempat unik (nama + alamat) sesuai urutan acara. */
function venues(events: InvitationEvent[]) {
  const seen = new Map<string, InvitationEvent>();
  for (const e of events) {
    if (!e.venueName && !e.address && !e.city) continue;
    const key = `${e.venueName ?? ""}|${e.address ?? e.city ?? ""}`;
    if (!seen.has(key)) seen.set(key, e);
  }
  return [...seen.values()];
}

function mapHref(e: InvitationEvent): string | undefined {
  const own = safeHref(e.mapsUrl, "maps");
  if (own) return own;
  const q = [e.venueName, e.address ?? e.city].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : undefined;
}

const timeOf = (e: InvitationEvent) => (e.startTime ? e.startTime.replace(":", ".") : "");

/**
 * Acara Kertas Kopi: kertas krem "Tempat Acara" (nama tempat, alamat, tombol
 * peta) lalu bagian gelap bertepi sobek "Susunan Acara" — garis waktu dengan
 * ikon yang dipilih dari nama acara (berlaku untuk semua jenis acara).
 */
export function KertasKopiAcara() {
  const { inv } = useInvitation();
  const events = inv.data.events;
  const places = venues(events);
  const manyDates = new Set(events.map((e) => e.date)).size > 1;
  const manyPlaces = places.length > 1;

  return (
    <SectionShell id="acara" className="kk-sec kk-cream !p-0 text-center">
      {places.length > 0 && (
        <div className="px-8 pt-20 pb-24">
          <Reveal variant="blur" as="h2" className="kk-script-title">
            Tempat Acara
          </Reveal>
          <div className="mt-7 flex flex-col gap-9">
            {places.map((e) => {
              const href = mapHref(e);
              return (
                <Reveal key={e.id} variant="rise">
                  {manyPlaces && <p className="inv-kicker kk-kicker mb-2">{e.name}</p>}
                  {e.venueName && <p className="kk-venue">«{e.venueName}»</p>}
                  {(e.address ?? e.city) && (
                    <p className="kk-small mt-2 leading-relaxed whitespace-pre-line">
                      {e.address ?? e.city}
                    </p>
                  )}
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener"
                      className="inv-btn kk-btn-sm mt-5"
                    >
                      <Icon name="map" /> Lihat Peta
                    </a>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      )}

      {/* tanpa tempat: sisa kertas tipis agar sobekan tetap di dalam section */}
      {places.length === 0 && <div className="h-10" />}
      <div className="kk-dark relative px-8 pt-16 pb-20">
        <Tear tone="dark" />
        <Reveal variant="blur" as="h2" className="kk-script-title">
          Susunan Acara
        </Reveal>
        {!manyDates && events[0] && (
          <Reveal variant="fade" as="p" className="kk-small kk-soft mt-2">
            {eventDateLabel(events[0])}
          </Reveal>
        )}
        <ol className="kk-timeline mx-auto mt-9">
          {events.map((e, i) => (
            <Reveal key={e.id} as="li" variant="left" delay={i * 0.06} className="kk-tl-item">
              <span className="kk-tl-icon">
                <TimelineIcon kind={iconFor(e.name)} className="size-7" />
              </span>
              <span className="kk-tl-text">
                {timeOf(e) && (
                  <span className="kk-tl-time">
                    {timeOf(e)}
                    {e.endTime ? ` – ${e.endTime.replace(":", ".")}` : ""}
                    {e.timezone ? ` ${e.timezone}` : ""}
                  </span>
                )}
                <span className="kk-tl-name">{e.name}</span>
                {(manyDates || manyPlaces) && (
                  <span className="kk-tl-meta">
                    {[manyDates ? eventDateLabel(e) : null, manyPlaces ? e.venueName : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </SectionShell>
  );
}
