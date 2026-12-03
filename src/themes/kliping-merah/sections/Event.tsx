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

function DayBox({ n, near, d }: { n: number; near: boolean; d: number }) {
  const size = near ? 50 : 40;
  return (
    <span
      className="km-pop"
      style={{
        ["--d" as string]: `${d}s`,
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
      <Anim kind="group">
        <h2
          style={{
            ...txt(F.hand, 22, 1, { color: "#111", ls: 3 }),
            paddingTop: u(25),
          }}
        >
          {/* nama bulan ditulis tangan (bungkus inline agar lebar = teks) */}
          <span
            className="km-write"
            style={{ display: "inline-block", ["--dur" as string]: "0.9s" }}
          >
            {MONTHS[m - 1]}
          </span>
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
          <DayBox n={near(-2)} near={false} d={0.5} />
          <DayBox n={near(-1)} near d={0.62} />
          <span
            style={{
              position: "relative",
              width: u(72),
              height: u(64),
              display: "grid",
              placeItems: "center",
            }}
          >
            {/* hati dilingkari spidol setelah deret tanggal muncul */}
            <HeartOutline
              draw
              style={{
                position: "absolute",
                inset: 0,
                ["--d" as string]: "1.1s",
                ["--dur" as string]: "1.2s",
              }}
            />
            <span
              className="km-pop"
              style={{
                ["--d" as string]: "0.68s",
                position: "relative",
                ...txt(F.sans, 22, 1, { color: "#111", weight: 500 }),
                marginTop: u(4),
              }}
            >
              {d}
            </span>
          </span>
          <DayBox n={near(1)} near d={0.74} />
          <DayBox n={near(2)} near={false} d={0.86} />
        </div>
        <p
          className="km-pop"
          style={{
            ["--d" as string]: "1.3s",
            ...txt(F.sans, 25, 1, { color: "#111", weight: 500 }),
            marginTop: u(40),
          }}
        >
          {y}
        </p>

        <div style={{ marginTop: u(56) }}>
          {events.map((e, i) => {
            const t = timeLabel(e);
            return (
              <div
                key={e.id}
                style={{ marginTop: i ? u(50) : 0, ["--d" as string]: `${1.6 + i * 0.35}s` }}
              >
                <h3
                  className="km-pop"
                  style={{
                    ...txt(F.hand, 18, 1.2, { color: "var(--inv-red)", ls: 1.5 }),
                    textTransform: "uppercase",
                  }}
                >
                  {e.name}
                </h3>
                {t && (
                  <p
                    className="km-fade"
                    style={{ ...txt(F.mono, 15, 1.2, { color: "#111", ls: 1 }), marginTop: u(22) }}
                  >
                    {t}
                  </p>
                )}
                <span
                  aria-hidden
                  className="km-span"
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
