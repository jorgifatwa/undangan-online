"use client";

import { firstEvent } from "@/lib/datetime";
import type { InvitationEvent } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { HeartOutline } from "../art/Ornaments";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Acara (Kliping Merah): nama bulan bergaya huruf tangan, deret lima tanggal
 * (dua di kiri/kanan memudar, tanggal acara di dalam hati merah), tahun, lalu
 * tiap acara: nama merah, jam bergaya mono, garis abu. Seluruh blok tumbuh
 * (Anim grow) seperti referensi.
 */
const MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

/** "08.00 - 10.00 WIB" / "11.00 - Selesai WIB" seperti referensi. */
export function timeLabel(e: InvitationEvent): string | null {
  if (!e.startTime) return null;
  const s = e.startTime.replace(":", ".");
  if (e.untilFinished) return `${s} - Selesai ${e.timezone}`;
  if (e.endTime) return `${s} - ${e.endTime.replace(":", ".")} ${e.timezone}`;
  return `${s} ${e.timezone}`;
}

function DayBox({ n, near }: { n: number; near: boolean }) {
  const size = near ? 50 : 40;
  return (
    <span
      style={{
        width: u(size),
        height: u(size),
        display: "grid",
        placeItems: "center",
        borderRadius: u(7),
        border: `${u(1.3)} solid ${near ? "#555" : "#c4c4c4"}`,
        ...txt(F.sans, near ? 17 : 15, 1, { color: near ? "#222" : "#b0b0b0", weight: 500 }),
      }}
    >
      {n}
    </span>
  );
}

export function KlipingMerahEvent() {
  const { inv } = useInvitation();
  const events = inv.data.events;
  const ev = firstEvent(events);
  const [y, m, d] = ev.date.split("-").map(Number);
  // tanggal tetangga lewat Date.UTC agar pergantian bulan tetap benar
  const near = (k: number) => new Date(Date.UTC(y, m - 1, d + k)).getUTCDate();

  return (
    <Section id="acara" minHeight={512} style={{ paddingBottom: u(36) }}>
      <Anim kind="grow">
        <h2
          style={{
            ...txt(F.hand, 22, 1, { color: "#111", ls: 3 }),
            paddingTop: u(25),
          }}
        >
          {MONTHS[m - 1]}
        </h2>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: u(21),
            marginTop: u(34),
          }}
        >
          <DayBox n={near(-2)} near={false} />
          <DayBox n={near(-1)} near />
          <span
            style={{
              position: "relative",
              width: u(72),
              height: u(64),
              display: "grid",
              placeItems: "center",
            }}
          >
            <HeartOutline style={{ position: "absolute", inset: 0 }} />
            <span
              style={{
                position: "relative",
                ...txt(F.sans, 22, 1, { color: "#111", weight: 500 }),
                marginTop: u(4),
              }}
            >
              {d}
            </span>
          </span>
          <DayBox n={near(1)} near />
          <DayBox n={near(2)} near={false} />
        </div>
        <p style={{ ...txt(F.sans, 25, 1, { color: "#111", weight: 500 }), marginTop: u(40) }}>
          {y}
        </p>

        <div style={{ marginTop: u(56) }}>
          {events.map((e, i) => {
            const t = timeLabel(e);
            return (
              <div key={e.id} style={{ marginTop: i ? u(50) : 0 }}>
                <h3
                  style={{
                    ...txt(F.hand, 18, 1.2, { color: "var(--inv-red)", ls: 1.5 }),
                    textTransform: "uppercase",
                  }}
                >
                  {e.name}
                </h3>
                {t && (
                  <p
                    style={{ ...txt(F.mono, 15, 1.2, { color: "#111", ls: 1 }), marginTop: u(22) }}
                  >
                    {t}
                  </p>
                )}
                <span
                  aria-hidden
                  style={{
                    display: "block",
                    height: 1,
                    background: "#9a9a9a",
                    margin: `${u(14)} ${u(64)} 0`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </Anim>
    </Section>
  );
}
