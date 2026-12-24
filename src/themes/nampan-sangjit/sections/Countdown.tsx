"use client";

import { googleCalendarUrl } from "@/lib/calendar";
import { eventDateLabel, eventStart, firstEvent } from "@/lib/datetime";
import { isGroupEvent } from "@/lib/event-types";

import { useCountdown } from "../../_shared/hooks";
import { QrIcon, useCheckinOpen } from "../../_shared/runtime/CheckinPass";
import { useInvitation } from "../../_shared/runtime/context";
import { useSaveToCalendar, useCalendarLabel } from "../../_shared/sections/Event";
import { IMG } from "../art/img";
import { Deco, IconCalendarPlus, Steam } from "../art/Ornaments";
import { RoundFan, TeaBowl } from "../art/Svg.generated";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Hari baik (sama dengan referensi): kipas bundar & jeruk-lilin di
 * kepala nampan; tanggal huruf miring, empat mangkuk teh berisi hitungan
 * (Hari/Jam/Menit/Detik) dengan uap mengepul, tombol "Simpan ke kalender"
 * (+ "QR Check-in" pil gading bila Buku Tamu Digital aktif).
 */
export function NampanSangjitCountdown() {
  const { inv } = useInvitation();
  const calendarLabel = useCalendarLabel();
  const ev = firstEvent(inv.data.events);
  const cd = useCountdown(eventStart(ev));
  const onCalendar = useSaveToCalendar();
  const openCheckin = useCheckinOpen();
  if (inv.data.events.length === 0) return null;
  const cells: [number, string][] = [
    [cd.days, "Hari"],
    [cd.hours, "Jam"],
    [cd.minutes, "Menit"],
    [cd.seconds, "Detik"],
  ];
  return (
    <Nampan
      id="hitungMundur"
      header={
        <>
          <RoundFan style={{ ...ORN, left: 28, top: 28, width: 84, transform: "rotate(-28deg)" }} />
          <Deco
            src={IMG.jerukLilin}
            sizes="160px"
            style={{ ...ORN, right: 0, top: 20, width: 160 }}
          />
        </>
      }
    >
      <Reveal style={{ textAlign: "center" }}>
        <TrayHeading
          title={
            isGroupEvent(inv.eventType)
              ? cd.ready && cd.done
                ? "Saatnya berkumpul!"
                : "Sampai jumpa lagi"
              : "Menunggu hari baik"
          }
          tone="giok"
        />
        <p
          className="ns-font-name"
          style={{
            marginTop: 16,
            fontSize: "1.5rem",
            fontWeight: 600,
            fontStyle: "italic",
            color: "var(--acc)",
          }}
        >
          {eventDateLabel(ev)}
        </p>
        <div
          style={{
            maxWidth: 310,
            margin: "40px auto 0",
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            columnGap: 20,
            rowGap: 36,
          }}
        >
          {cells.map(([v, l], i) => (
            <div
              key={l}
              className="ns-zoom"
              style={{
                position: "relative",
                margin: "0 auto",
                aspectRatio: "1",
                width: "100%",
                maxWidth: 132,
                ["--d" as string]: `${i * 0.12}s`,
              }}
            >
              <TeaBowl
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  filter: "drop-shadow(0 8px 8px rgb(0 0 0 / 0.45))",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff4e2",
                }}
              >
                <span
                  className="ns-font-body ns-num"
                  style={{ fontSize: "1.75rem", fontWeight: 800, lineHeight: 1 }}
                >
                  {cd.ready ? (i === 0 ? v : String(v).padStart(2, "0")) : "–"}
                </span>
                <span
                  className="ns-font-body"
                  style={{ marginTop: 4, fontSize: 11.5, fontWeight: 800 }}
                >
                  {l}
                </span>
              </div>
              <Steam
                style={{
                  pointerEvents: "none",
                  position: "absolute",
                  left: "50%",
                  top: "-22%",
                  height: "46%",
                  width: "40%",
                  transform: "translateX(-50%)",
                }}
              />
            </div>
          ))}
        </div>
        {(!(cd.ready && cd.done) || openCheckin) && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 12,
              marginTop: 36,
            }}
          >
            {!(cd.ready && cd.done) && (
              <a
                href={googleCalendarUrl(calendarLabel, ev)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onCalendar}
                className="ns-btn ns-font-body"
              >
                <IconCalendarPlus style={{ width: 16, height: 16 }} /> Simpan ke kalender
              </a>
            )}
            {/* Buku Tamu Digital: QR untuk penerima tamu (tetap ada di hari acara) */}
            {openCheckin && (
              <button
                type="button"
                onClick={openCheckin}
                data-inv-checkin-inline
                className="ns-btn ns-font-body"
                style={{ cursor: "pointer", background: "#fbf3e6", color: "var(--ns-red-deep)" }}
              >
                <QrIcon style={{ width: 17, height: 17 }} /> QR Check-in
              </button>
            )}
          </div>
        )}
      </Reveal>
    </Nampan>
  );
}
