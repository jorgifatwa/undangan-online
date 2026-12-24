"use client";

import { eventDateLabel, eventStart, firstEvent } from "@/lib/datetime";
import { googleCalendarUrl } from "@/lib/calendar";
import { isGroupEvent } from "@/lib/event-types";

import { useCountdown } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { QrIcon, useCheckinOpen } from "../../_shared/runtime/CheckinPass";
import { useSaveToCalendar, useCalendarLabel } from "../../_shared/sections/Event";
import { IMG } from "../art/img";
import { BoxCorner, Deco, IconCalendarPlus } from "../art/Ornaments";
import { Anim, F, Fade, Heading, IVORY, Section, txt, u } from "../canvas";
import { Birds } from "./LoveStory";

/**
 * Menuju Hari Bahagia (Kayon Jawi, sama dengan referensi): langit siang,
 * Merapi berasap, kabut melintas, kompleks candi, beringin kiri-kanan yang
 * bergoyang, taman di kaki (lapisan parallax), burung melintas. Di atasnya
 * kepala "Dinten Ageng", tanggal, empat kotak kaca (Dinten/Jam/Menit/Detik)
 * bersiku emas, dan tombol "Simpan ke Kalender".
 */
const BIRDS = [
  { top: 8, dur: 35.6, delay: -22.8, s: 1.12 },
  { top: 20.5, dur: 35, delay: -8.4, s: 1.14 },
  { top: 29.2, dur: 22.8, delay: -27, s: 0.79 },
  { top: 24, dur: 24, delay: -26, s: 0.74 },
];
const MIST = [
  { top: 78, left: -23.3, w: 60, h: 20.6, dur: 63.7, delay: -11.4, op: 0.68 },
  { top: 23.3, left: -29.6, w: 69, h: 19, dur: 57.7, delay: -18.6, op: 0.61 },
  { top: 76.2, left: -28.7, w: 100, h: 11.4, dur: 56.5, delay: -0.1, op: 0.5 },
];
const SMOKE = [0, 1, 2, 3, 4].map((i) => ({ dur: 8 + i * 1.3, delay: -i * 1.9, dx: 18 + i * 7 }));
const pad = (n: number) => String(n).padStart(2, "0");

const PILL: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: u(8),
  minHeight: u(44),
  padding: `0 ${u(20)}`,
  borderRadius: 9999,
  border: "none",
  ...txt(F.sans, 12, 1, { weight: 500 }),
  textDecoration: "none",
  boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
};

export function KayonJawiCountdown() {
  const { inv } = useInvitation();
  const calendarLabel = useCalendarLabel();
  const ev = firstEvent(inv.data.events);
  const cd = useCountdown(eventStart(ev));
  const onCalendar = useSaveToCalendar();
  const openCheckin = useCheckinOpen();
  const cells: [number, string][] = [
    [cd.days, "Dinten"],
    [cd.hours, "Jam"],
    [cd.minutes, "Menit"],
    [cd.seconds, "Detik"],
  ];
  return (
    <Section
      id="hitungMundur"
      bg="var(--inv-paper)"
      style={{ minHeight: u(760), overflow: "hidden" }}
    >
      <Deco
        src={IMG.skyDay}
        sizes="(max-width: 440px) 100vw, 440px"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 10%",
        }}
      />
      <Fade edge="top" h={176} color={IVORY} />
      <Birds list={BIRDS} bottom="52%" />
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          bottom: "30%",
          ["--par" as string]: "24px",
        }}
      >
        <div style={{ position: "relative" }}>
          <Deco
            src={IMG.merapiDay}
            sizes="(max-width: 440px) 120vw, 530px"
            style={{ width: "100%" }}
          />
          <div style={{ position: "absolute", left: "84.7%", top: "37%", pointerEvents: "none" }}>
            {SMOKE.map((s, i) => (
              <span
                key={i}
                className="kj-smoke"
                style={{
                  ["--dur" as string]: `${s.dur}s`,
                  ["--delay" as string]: `${s.delay}s`,
                  ["--dx" as string]: `${s.dx}px`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          top: "48%",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {MIST.map((m, i) => (
          <div
            key={i}
            className="kj-mist"
            style={{
              top: `${m.top}%`,
              left: `${m.left}%`,
              width: `${m.w}%`,
              height: `${m.h}%`,
              ["--dur" as string]: `${m.dur}s`,
              ["--delay" as string]: `${m.delay}s`,
              ["--op" as string]: m.op,
            }}
          />
        ))}
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: "-14%",
          right: "-14%",
          bottom: "7%",
          ["--par" as string]: "50px",
        }}
      >
        <Deco
          src={IMG.candiDay}
          sizes="(max-width: 440px) 128vw, 560px"
          style={{ width: "100%" }}
        />
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          bottom: "2%",
          left: "-16%",
          width: "48%",
          pointerEvents: "none",
          ["--par" as string]: "110px",
        }}
      >
        <Deco
          src={IMG.beringinLeft}
          sizes="220px"
          className="kj-sway-slow"
          style={{ width: "100%" }}
        />
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          bottom: "2%",
          right: "-16%",
          width: "46%",
          pointerEvents: "none",
          ["--par" as string]: "130px",
        }}
      >
        <Deco src={IMG.beringinRight} sizes="220px" className="kj-sway" style={{ width: "100%" }} />
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: "-6%",
          right: "-6%",
          bottom: "-3%",
          ["--par" as string]: "80px",
        }}
      >
        <Deco src={IMG.taman} sizes="(max-width: 440px) 112vw, 500px" style={{ width: "100%" }} />
      </div>
      <Fade edge="bottom" h={96} color={IVORY} />

      <Anim style={{ position: "relative", zIndex: 10, padding: `${u(96)} ${u(24)} ${u(40)}` }}>
        <Heading
          label="Dinten Ageng"
          title={
            isGroupEvent(inv.eventType)
              ? cd.ready && cd.done
                ? "Saatnya Berkumpul!"
                : "Sampai Jumpa Lagi"
              : "Menuju Hari Bahagia"
          }
          divider={false}
        />
        <p
          className="kj-up"
          style={{
            ...txt(F.serif, 18, 1.5, { color: "var(--inv-accent)" }),
            marginTop: u(12),
            ["--d" as string]: "0.5s",
          }}
        >
          {eventDateLabel(ev)}
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: u(10),
            maxWidth: u(320),
            margin: `${u(32)} auto 0`,
          }}
        >
          {cells.map(([v, l], i) => (
            <div key={l} className="kj-zoom" style={{ ["--d" as string]: `${0.6 + i * 0.08}s` }}>
              <div
                className="kj-glass"
                style={{
                  position: "relative",
                  borderRadius: u(12),
                  border: "1px solid rgb(255 255 255 / 0.7)",
                  background: "rgb(255 255 255 / 0.5)",
                  padding: `${u(12)} 0`,
                  boxShadow: "0 10px 24px -14px rgb(61 26 29 / 0.6)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                }}
              >
                <BoxCorner
                  style={{
                    position: "absolute",
                    left: u(4),
                    top: u(4),
                    width: u(16),
                    height: u(16),
                  }}
                />
                <BoxCorner
                  style={{
                    position: "absolute",
                    right: u(4),
                    bottom: u(4),
                    width: u(16),
                    height: u(16),
                    transform: "rotate(180deg)",
                  }}
                />
                <p
                  style={{
                    ...txt(F.serif, 30, 1.2, { color: "var(--inv-accent)", weight: 600 }),
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {cd.ready ? (i === 0 ? v : pad(v)) : "–"}
                </p>
                <p
                  style={{
                    ...txt(F.sans, 9, 1.4, { color: "var(--inv-ink-2)" }),
                    letterSpacing: "0.25em",
                    textTransform: "uppercase",
                  }}
                >
                  {l}
                </p>
              </div>
            </div>
          ))}
        </div>
        {(!(cd.ready && cd.done) || openCheckin) && (
          <div
            className="kj-up"
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: u(10),
              marginTop: u(28),
              ["--d" as string]: "0.9s",
            }}
          >
            {!(cd.ready && cd.done) && (
              <a
                href={googleCalendarUrl(calendarLabel, ev)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onCalendar}
                style={{ ...PILL, background: "var(--inv-accent)", color: "var(--inv-paper)" }}
              >
                <IconCalendarPlus style={{ width: u(16), height: u(16) }} />
                Simpan ke Kalender
              </a>
            )}
            {/* Buku Tamu Digital: QR untuk penerima tamu (tetap ada di hari acara) */}
            {openCheckin && (
              <button
                type="button"
                onClick={openCheckin}
                data-inv-checkin-inline
                style={{
                  ...PILL,
                  cursor: "pointer",
                  background: "rgb(253 248 238 / 0.9)",
                  color: "var(--inv-accent)",
                  border: `${u(1)} solid var(--inv-gold)`,
                }}
              >
                <QrIcon style={{ width: u(16), height: u(16) }} />
                QR Check-in
              </button>
            )}
          </div>
        )}
      </Anim>
    </Section>
  );
}
