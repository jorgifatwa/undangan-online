"use client";

import type { InvitationEvent } from "@/schemas/common";
import { safeHref } from "@/lib/links";

import { useInvitation } from "../../_shared/runtime/context";
import { HeadingNote } from "../art/HeadingNote";
import { MaskingTape } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";
import { timeLabel } from "./Event";

/**
 * Lokasi (Kliping Merah): catatan "DIRECTION / TO VENUE", lalu tiap tempat
 * unik = TIKET kertas (miring bergantian): bagian atas berisi nama tempat
 * (huruf tangan merah) & alamat (mesin ketik); garis sobek putus-putus dengan
 * lekukan setengah lingkaran di kiri-kanan; potongan bawah berisi acara di
 * tempat itu + jam dan tombol merah BUKA PETA. Tanpa peta tersemat (iframe
 * berat & tidak senada). Dress code → kartu catatan berselotip.
 * Animasi: tiket disodorkan dari samping lalu potongannya bergoyang di garis
 * sobek; kartu Catatan jatuh lalu selotipnya ditekan.
 */
const red = "var(--inv-red)";
const ink = "#2a2a2a";
const faint = "#8a8580";
const rule = "rgb(0 0 0 / 0.3)";
const type = (size: number, o: Parameters<typeof txt>[3] = {}) =>
  txt(F.type, size, 1.45, { color: ink, ...o });

/** Lekukan tiket: lingkaran r 9 dipotong di dua sudut sisi `edge` (top/bottom). */
const notch = (edge: "top" | "bottom"): React.CSSProperties => {
  const y = edge === "top" ? "0" : "100%";
  const r = u(9);
  const hole = (x: string) =>
    `radial-gradient(circle at ${x} ${y}, transparent ${r}, #000 calc(${r} + 0.5px))`;
  return {
    maskImage: `${hole("0")}, ${hole("100%")}`,
    WebkitMaskImage: `${hole("0")}, ${hole("100%")}`,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
  };
};

function Ticket({ events, tilt }: { events: InvitationEvent[]; tilt: number }) {
  const e = events[0];
  const query = [e.venueName, e.address].filter(Boolean).join(", ");
  const href =
    safeHref(e.mapsUrl, "maps") ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const paper = paperBg("#f3f0e8");
  return (
    <div
      style={{
        width: u(330),
        margin: "0 auto",
        transform: `rotate(${tilt}deg)`,
        filter: `drop-shadow(0 ${u(3)} ${u(5)} rgb(0 0 0 / 0.16))`,
      }}
    >
      {/* bagian utama tiket */}
      <div style={{ ...paper, ...notch("bottom"), padding: `${u(26)} ${u(26)} ${u(20)}` }}>
        <p style={{ ...type(9, { color: faint, ls: 2.2 }) }}>— LOKASI ACARA —</p>
        {e.venueName && (
          <p
            style={{
              ...txt(F.hand, 19, 1.25, { color: red, ls: 1.2 }),
              textTransform: "uppercase",
              marginTop: u(10),
              overflowWrap: "anywhere",
            }}
          >
            {e.venueName}
          </p>
        )}
        {e.address && (
          <p style={{ ...type(11.5, { color: "#555" }), marginTop: u(8), textWrap: "balance" }}>
            {e.address}
          </p>
        )}
      </div>
      {/* potongan tiket: garis sobek, acara + jam, tombol peta */}
      <div
        className="km-wiggle"
        style={{
          ["--d" as string]: "0.85s",
          ...paper,
          ...notch("top"),
          padding: `${u(16)} ${u(26)} ${u(22)}`,
          backgroundImage: `linear-gradient(90deg, ${rule} 50%, transparent 50%), ${paper.backgroundImage}`,
          backgroundSize: `${u(8)} 1px, ${paper.backgroundSize}`,
          backgroundRepeat: "repeat-x, repeat",
          backgroundPosition: `0 0, 0 0`,
          backgroundBlendMode: `normal, ${paper.backgroundBlendMode}`,
        }}
      >
        {events.map((ev) => {
          const t = timeLabel(ev);
          return (
            <div
              key={ev.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: u(10),
                marginTop: u(4),
              }}
            >
              <span
                style={{
                  ...type(10.5, { weight: 700, ls: 1.2, align: "left" }),
                  textTransform: "uppercase",
                }}
              >
                {ev.name}
              </span>
              {t && <span style={type(10.5, { align: "right" })}>{t}</span>}
            </div>
          );
        })}
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: u(6),
            height: u(36),
            marginTop: u(16),
            borderRadius: u(3),
            background: red,
            ...type(11, { color: "#fff", weight: 700, ls: 2.5 }),
            textDecoration: "none",
            boxShadow: `0 ${u(2)} ${u(4)} rgb(0 0 0 / 0.2)`,
            pointerEvents: "auto",
          }}
        >
          BUKA PETA
          <svg aria-hidden viewBox="0 0 12 12" style={{ width: u(9), height: u(9) }}>
            <path
              d="M4 2h6v6M10 2 2.5 9.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </div>
  );
}

export function KlipingMerahMaps() {
  const { inv } = useInvitation();
  const dc = inv.data.dressCode;
  // kelompokkan acara per tempat (akad & resepsi di tempat sama → satu tiket)
  const groups = new Map<string, InvitationEvent[]>();
  for (const e of inv.data.events) {
    if (!e.venueName && !e.address && !e.mapsUrl) continue;
    const k = `${e.venueName ?? ""}|${e.address ?? ""}`;
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  const places = [...groups.values()];
  if (!places.length && !dc?.text) return null;

  return (
    <Section id="maps" style={{ paddingBottom: u(74) }}>
      <HeadingNote lines={["DIRECTION", "TO VENUE"]} />
      <div style={{ marginTop: u(80), display: "grid", gap: u(40) }}>
        {places.map((evs, i) => (
          <Anim key={evs[0].id} kind="group">
            {/* tiket disodorkan dari samping (kanan/kiri bergantian) */}
            <div className="km-offer" style={{ ["--dir" as string]: i % 2 ? -1 : 1 }}>
              <Ticket events={evs} tilt={i % 2 ? 1.2 : -1.2} />
            </div>
          </Anim>
        ))}
        {dc?.text && (
          <Anim kind="group">
            <div
              className="km-drop"
              style={{ position: "relative", width: u(330), margin: "0 auto" }}
            >
              <div
                style={{
                  ...paperBg("#f3f0e8"),
                  boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.14)`,
                  padding: `${u(32)} ${u(26)} ${u(26)}`,
                }}
              >
                <p style={type(13, { weight: 700, ls: 2 })}>* CATATAN *</p>
                <div style={{ borderTop: `1px dashed ${rule}`, margin: `${u(12)} 0 ${u(14)}` }} />
                <p style={{ ...type(11.5, { color: "#555" }), whiteSpace: "pre-line" }}>
                  {dc.text}
                </p>
                {dc.colors.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      gap: u(8),
                      marginTop: u(14),
                    }}
                  >
                    {dc.colors.map((c) => (
                      <span
                        key={c}
                        style={{
                          width: u(16),
                          height: u(16),
                          borderRadius: "50%",
                          background: c,
                          boxShadow: "0 0 0 1px rgb(0 0 0 / 0.15)",
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <MaskingTape
                tone="yellow"
                className="km-tape"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: u(-12),
                  width: u(84),
                  height: u(26),
                  transform: "translateX(-50%) rotate(-3deg)",
                  ["--d" as string]: "0.75s",
                }}
              />
            </div>
          </Anim>
        )}
      </div>
    </Section>
  );
}
