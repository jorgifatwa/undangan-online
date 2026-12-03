"use client";

import Image from "next/image";

import { eventStart, firstEvent } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { InvitationEvent } from "@/schemas/common";
import type { AnyInvitationData } from "@/schemas/sections";

import { useCountdown } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { Anim, F, Section, txt, u } from "../canvas";
import { timeLabel } from "./Event";

/**
 * Lokasi (Klise Hitam): satu blok berlatar foto hitam-putih besar bersudut
 * atas membulat. Judul "Location" serif, lalu tiap tempat unik = panel gelap
 * transparan (nama tempat miring tebal, alamat, acara + jam bila tempatnya
 * dipakai lebih dari satu acara) dan tombol krem "Buka Google Maps" — tanpa
 * peta tersemat. Hitung mundur (4 kotak putih susu) dan Dress Code ikut di
 * blok ini seperti referensi; hitung mundur hanya tampil bila section
 * "hitungMundur" aktif (bila Lokasi disembunyikan, Countdown.tsx tampil sendiri).
 * Animasi: foto memudar-fokus, judul naik, panel & tombol naik bergiliran.
 */
export function venueGroups(inv: AnyInvitationData): InvitationEvent[][] {
  const groups = new Map<string, InvitationEvent[]>();
  for (const e of inv.data.events) {
    if (!e.venueName && !e.address && !e.mapsUrl) continue;
    const k = `${e.venueName ?? ""}|${e.address ?? ""}`;
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  return [...groups.values()];
}

const panel: React.CSSProperties = {
  background: "rgb(0 0 0 / 0.62)",
  borderRadius: u(6),
  padding: `${u(16)} ${u(18)} ${u(18)}`,
  backdropFilter: "blur(2px)",
};
const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");

export function CountdownBoxes() {
  const { inv } = useInvitation();
  const cd = useCountdown(eventStart(firstEvent(inv.data.events)));
  const live = cd.ready && !cd.done;
  const cells = [
    [cd.days, "Hari"],
    [cd.hours, "Jam"],
    [cd.minutes, "Menit"],
    [cd.seconds, "Detik"],
  ] as const;
  return (
    <div
      role="timer"
      aria-label="Hitung mundur menuju acara"
      style={{ display: "flex", justifyContent: "center", gap: u(4) }}
    >
      {cells.map(([v, l], i) => (
        <div
          key={l}
          className="kh-rise"
          style={{
            width: u(48),
            height: u(52),
            borderRadius: u(8),
            background: "rgb(244 242 236 / 0.82)",
            boxShadow: `0 ${u(2)} ${u(6)} rgb(0 0 0 / 0.25)`,
            display: "grid",
            alignContent: "center",
            justifyItems: "center",
            gap: u(3),
            overflow: "hidden",
            ["--d" as string]: `${i * 0.08}s`,
          }}
        >
          <span
            key={live ? v : "x"}
            className="kh-tick"
            style={{
              ...txt(F.sans, 17, 1, { color: "#3a3a3a", weight: 700 }),
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {live ? (i === 0 ? v : pad(v)) : "0"}
          </span>
          <span style={txt(F.sans, 8.5, 1, { color: "#555" })}>{l}</span>
        </div>
      ))}
    </div>
  );
}

function Place({ events, d }: { events: InvitationEvent[]; d: number }) {
  const e = events[0];
  const query = [e.venueName, e.address].filter(Boolean).join(", ");
  const href =
    safeHref(e.mapsUrl, "maps") ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  return (
    <Anim>
      <div className="kh-rise" style={{ ...panel, ["--d" as string]: `${d}s` }}>
        {e.venueName && (
          <h3 style={{ ...txt(F.sans, 17, 1.3, { weight: 700, italic: true }) }}>{e.venueName}</h3>
        )}
        {e.address && (
          <p
            style={{
              ...txt(F.sans, 12.5, 1.6, { color: "rgb(244 242 236 / 0.9)" }),
              marginTop: u(10),
              whiteSpace: "pre-line",
            }}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              style={{
                display: "inline-block",
                width: u(12),
                height: u(12),
                marginRight: u(4),
                verticalAlign: "-0.1em",
              }}
            >
              <path
                fill="#e0453a"
                d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
              />
            </svg>
            {e.address}
          </p>
        )}
        {events.length > 1 &&
          events.map((x) => (
            <p key={x.id} style={{ ...txt(F.sans, 11.5, 1.5), marginTop: u(6) }}>
              <b style={{ fontWeight: 700 }}>{x.name}</b>
              {timeLabel(x) ? ` · ${timeLabel(x)}` : ""}
            </p>
          ))}
      </div>
      <p style={{ textAlign: "center", marginTop: u(16) }}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="kh-rise"
          style={{
            display: "inline-block",
            padding: `${u(12)} ${u(20)}`,
            background: "var(--inv-paper)",
            borderRadius: u(2),
            ...txt(F.sans, 12.5, 1, { color: "var(--inv-ink)", weight: 500 }),
            pointerEvents: "auto",
            ["--d" as string]: `${d + 0.15}s`,
          }}
        >
          Buka Google Maps
        </a>
      </p>
    </Anim>
  );
}

export function KliseHitamMaps() {
  const { inv, sections } = useInvitation();
  const places = venueGroups(inv);
  const dc = inv.data.dressCode;
  if (!places.length && !dc?.text) return null;
  const withCountdown = sections?.includes("hitungMundur") ?? true;
  const d = inv.eventType === "WEDDING" ? inv.data : null;
  const bg = d ? (d.gallery[1] ?? d.gallery[0] ?? d.photos.cover) : inv.data.gallery[0];
  return (
    <Section id="maps" style={{ padding: `${u(220)} ${u(15)} ${u(230)}`, overflow: "hidden" }}>
      {/* foto latar besar, sudut atas membulat */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: `${u(14)} ${u(14)} 0 0`,
          overflow: "hidden",
          background: "#1a1a1a",
        }}
      >
        {bg && (
          <Image
            src={bg.url}
            alt=""
            fill
            sizes="(max-width: 440px) 100vw, 440px"
            style={{
              objectFit: "cover",
              objectPosition: `${bg.focusX ?? 50}% ${bg.focusY ?? 25}%`,
              filter: "grayscale(1) brightness(0.8)",
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgb(0 0 0 / 0.05) 0%, rgb(0 0 0 / 0.25) 35%, rgb(0 0 0 / 0.35) 75%, rgb(0 0 0 / 0.1) 100%)",
          }}
        />
      </div>
      <div style={{ position: "relative" }}>
        <Anim>
          <h2
            className="kh-rise"
            style={{
              ...txt(F.serif, 40, 1),
              textShadow: "0 2px 14px rgb(0 0 0 / 0.5)",
              marginBottom: u(22),
            }}
          >
            Location
          </h2>
        </Anim>
        <div style={{ display: "grid", gap: u(30) }}>
          {places.map((evs) => (
            <Place key={evs[0].id} events={evs} d={0.15} />
          ))}
        </div>
        {withCountdown && (
          <Anim style={{ marginTop: u(56) }}>
            <CountdownBoxes />
          </Anim>
        )}
        {dc?.text && (
          <Anim style={{ marginTop: u(54) }}>
            <div className="kh-rise" style={panel}>
              <h3 style={txt(F.sans, 17, 1.3, { weight: 700, italic: true })}>Dress Code</h3>
              <p
                style={{
                  ...txt(F.sans, 12.5, 1.6, { color: "rgb(244 242 236 / 0.9)" }),
                  marginTop: u(10),
                  whiteSpace: "pre-line",
                }}
              >
                {dc.text}
              </p>
              {dc.colors.length > 0 && (
                <div
                  style={{ display: "flex", justifyContent: "center", gap: u(8), marginTop: u(12) }}
                >
                  {dc.colors.map((c) => (
                    <span
                      key={c}
                      style={{
                        width: u(18),
                        height: u(18),
                        borderRadius: "50%",
                        background: c,
                        boxShadow: "0 0 0 1px rgb(255 255 255 / 0.5)",
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </Anim>
        )}
      </div>
    </Section>
  );
}
