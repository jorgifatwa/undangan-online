"use client";

import { firstEvent } from "@/lib/datetime";
import type { InvitationEvent } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { OvalPlate } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";
import { ordinal, parts } from "../date";

/**
 * Acara (Klise Hitam): kartu krem tegak bertuliskan tiap acara (nama
 * kapital tebal + jam) diletakkan di atas piring oval perunggu yang miring.
 * Acara di tanggal lain dari acara pertama diberi baris tanggal.
 * Animasi: piring muncul dengan kilap cahaya melintas, lalu kartu
 * diletakkan sambil sedikit berputar.
 */
export function timeLabel(e: InvitationEvent): string | null {
  if (!e.startTime) return null;
  const s = e.startTime.replace(":", ".");
  if (e.untilFinished) return `${s} - Selesai ${e.timezone}`;
  if (e.endTime) return `${s} - ${e.endTime.replace(":", ".")} ${e.timezone}`;
  return `${s} ${e.timezone}`;
}

export function KliseHitamEvent() {
  const { inv } = useInvitation();
  const events = inv.data.events;
  const first = firstEvent(events).date;
  const ink = "var(--inv-ink)";
  return (
    <Section id="acara" style={{ padding: `${u(50)} 0 ${u(80)}` }}>
      <Anim>
        <div style={{ position: "relative", width: u(196), margin: "0 auto" }}>
          {/* piring + kilap cahaya yang melintas sekali */}
          <div
            aria-hidden
            className="kh-fade"
            style={{
              position: "absolute",
              left: u(-14),
              right: u(-14),
              top: u(-30),
              bottom: u(-30),
              transform: "rotate(-11deg)",
              borderRadius: "50%",
              overflow: "clip",
            }}
          >
            <OvalPlate style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
            <span
              className="kh-shine"
              style={{
                position: "absolute",
                top: "-20%",
                bottom: "-20%",
                left: "20%",
                width: "35%",
                background:
                  "linear-gradient(90deg, transparent, rgb(255 248 230 / 0.35), transparent)",
                ["--d" as string]: "0.3s",
              }}
            />
          </div>
          <div
            className="kh-drop"
            style={{
              position: "relative",
              ...paperBg("#eceae3"),
              minHeight: u(270),
              padding: `${u(56)} ${u(14)}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: u(38),
              boxShadow: `0 ${u(6)} ${u(14)} rgb(0 0 0 / 0.45)`,
              transform: "rotate(-1.5deg)",
              ["--d" as string]: "0.6s",
              ["--r0" as string]: "-16deg",
            }}
          >
            {events.map((e) => {
              const t = timeLabel(e);
              const p = parts(e.date);
              return (
                <div key={e.id}>
                  <h3
                    style={{
                      ...txt(F.sans, 13.5, 1.3, { color: ink, weight: 700 }),
                      textTransform: "uppercase",
                      overflowWrap: "break-word",
                    }}
                  >
                    {e.name}
                  </h3>
                  {e.date !== first && (
                    <p style={{ ...txt(F.sans, 11, 1.4, { color: ink }), marginTop: u(2) }}>
                      {p.day}, {p.d}
                      <sup style={{ fontSize: "0.65em" }}>{ordinal(p.d)}</sup> {p.month} {p.y}
                    </p>
                  )}
                  {t && (
                    <p
                      style={{
                        ...txt(F.sans, 13.5, 1.3, { color: ink, weight: 700 }),
                        marginTop: u(2),
                      }}
                    >
                      {t}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Anim>
    </Section>
  );
}
