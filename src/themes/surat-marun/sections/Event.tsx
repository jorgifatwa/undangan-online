"use client";

import Image from "next/image";

import { eventStart, eventTimeLabel, firstEvent } from "@/lib/datetime";
import type { InvitationEvent } from "@/schemas/common";
import { safeHref } from "@/lib/links";

import { useCountdown } from "../../_shared/hooks";
import { QrIcon, useCheckinOpen } from "../../_shared/runtime/CheckinPass";
import { useInvitation } from "../../_shared/runtime/context";
import { EnvelopeLetter, paperCard } from "../art/Ornaments";
import crestOval from "../art/crest-oval.webp";
import crestPersegi from "../art/crest-persegi.webp";
import segelLili from "../art/segel-lili.webp";
import { EnterGroup, F, Section, txt, u } from "../canvas";

/**
 * Acara (hijau botol): nama hari + tanggal dalam tiga bingkai crest putih
 * (persegi | oval | persegi); hitung mundur dalam crest persegi kecil (+ tombol
 * "QR Check-in" bila Buku Tamu Digital aktif); lalu
 * tiap acara = SURAT dalam amplop marun bersegel lili: kartu krem naik keluar
 * dari amplop berisi nama acara, tanggal, jam, tempat, alamat, tombol peta.
 */
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const pad = (n: number) => String(n).padStart(2, "0");
const num = txt(F.serif, 30, 1, { color: "#f4f0e6" });
const ink = "#3c2a22";

/** Kotak tanggal: crest yang dibentuk ulang menjadi persegi panjang (ornamen sama). */
function DateBox({ children, delay }: { children: React.ReactNode; delay: string }) {
  return (
    <div
      data-a="crest"
      style={{
        ["--d" as string]: delay,
        position: "relative",
        width: u(92),
        aspectRatio: `${crestPersegi.width} / ${crestPersegi.height}`,
        display: "grid",
        placeItems: "center",
      }}
    >
      <Image src={crestPersegi} alt="" fill sizes="110px" />
      <span style={{ position: "relative", ...num }}>{children}</span>
    </div>
  );
}

function Countdown() {
  const { inv } = useInvitation();
  const cd = useCountdown(eventStart(firstEvent(inv.data.events)));
  if (cd.ready && cd.done) return null;
  const cells = [
    [cd.days, "Hari"],
    [cd.hours, "Jam"],
    [cd.minutes, "Menit"],
    [cd.seconds, "Detik"],
  ] as const;
  return (
    <div
      role="timer"
      aria-label="Hitung mundur"
      style={{ display: "flex", justifyContent: "center", gap: u(8), marginTop: u(30) }}
    >
      {cells.map(([v, l], i) => (
        <div
          key={l}
          style={{
            position: "relative",
            width: u(64),
            aspectRatio: `${crestPersegi.width} / ${crestPersegi.height}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Image src={crestPersegi} alt="" fill sizes="80px" />
          <span
            style={{
              position: "relative",
              ...txt(F.serif, 22, 1, { color: "#f4f0e6" }),
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {/* key = nilai → angka baru "bergulir" masuk saat berganti */}
            <span key={cd.ready ? v : "x"} className="sm-tick">
              {cd.ready ? (i === 0 ? v : pad(v)) : "–"}
            </span>
          </span>
          <span
            style={{
              position: "relative",
              ...txt(F.sans, 6.5, 1.2, { color: "rgb(244 240 230 / 0.85)", ls: 1.2 }),
              textTransform: "uppercase",
              marginTop: u(5),
            }}
          >
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Buku Tamu Digital: pil marun "QR Check-in" (seperti "Lihat Peta") di bawah
 * hitung mundur — tetap ada di hari H saat hitung mundur disembunyikan.
 */
function CheckinButton() {
  const open = useCheckinOpen();
  if (!open) return null;
  return (
    <div data-a style={{ ["--d" as string]: "0.8s", marginTop: u(28) }}>
      <button
        type="button"
        onClick={open}
        data-inv-checkin-inline
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: u(8),
          padding: `${u(10)} ${u(22)}`,
          borderRadius: 999,
          border: `1px solid rgb(244 240 230 / 0.35)`,
          background: "var(--inv-maroon)",
          boxShadow: `0 ${u(6)} ${u(14)} rgb(0 0 0 / 0.3)`,
          cursor: "pointer",
          pointerEvents: "auto",
          ...txt(F.sans, 10.5, 1, { color: "#f4f0e6", ls: 0.8 }),
        }}
      >
        <QrIcon style={{ width: u(15), height: u(15) }} />
        QR Check-in
      </button>
    </div>
  );
}

const longDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
};

/** Isi surat satu acara (kartu krem di dalam amplop). */
function Letter({ e }: { e: InvitationEvent }) {
  const map = safeHref(e.mapsUrl, "maps");
  const time = eventTimeLabel(e);
  const where = e.address ?? e.city;
  return (
    <div
      style={{
        width: u(236),
        margin: "0 auto",
        ...paperCard(),
        boxShadow: `0 ${u(-2)} ${u(10)} rgb(0 0 0 / 0.25)`,
        outline: `1px solid rgb(120 90 80 / 0.35)`,
        outlineOffset: u(-7),
        padding: `${u(26)} ${u(20)} ${u(108)}`,
        textAlign: "center",
      }}
    >
      {/* ditulis setelah surat keluar dari amplop */}
      <p
        className="sm-write"
        style={{
          ...txt(F.script, 30, 1.15, { color: "var(--inv-maroon)" }),
          ["--d" as string]: "1.7s",
        }}
      >
        {e.name}
      </p>
      <p
        style={{
          ...txt(F.sans, 8.5, 1.5, { color: ink, ls: 1.4 }),
          textTransform: "uppercase",
          marginTop: u(10),
        }}
      >
        {longDate(e.date)}
      </p>
      {time && <p style={{ ...txt(F.serif, 15, 1.3, { color: ink }), marginTop: u(4) }}>{time}</p>}
      {(e.venueName || where) && (
        <>
          <div
            aria-hidden
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: u(8),
              margin: `${u(14)} 0 ${u(12)}`,
              color: "var(--inv-maroon)",
              fontSize: u(8),
            }}
          >
            <span style={{ width: u(40), height: 1, background: "rgb(69 23 26 / 0.4)" }} />✦
            <span style={{ width: u(40), height: 1, background: "rgb(69 23 26 / 0.4)" }} />
          </div>
          {e.venueName && (
            <p style={txt(F.serif, 15, 1.3, { italic: true, color: ink })}>{e.venueName}</p>
          )}
          {where && (
            <p
              style={{
                ...txt(F.sans, 9, 1.55, { color: "#5a4a40" }),
                marginTop: u(6),
                textWrap: "balance",
              }}
            >
              {where}
            </p>
          )}
        </>
      )}
      {map && (
        <a
          href={map}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            marginTop: u(14),
            padding: `${u(8)} ${u(18)}`,
            borderRadius: 999,
            background: "var(--inv-maroon)",
            ...txt(F.sans, 9.5, 1, { color: "#f4f0e6", ls: 0.6 }),
            textDecoration: "none",
            pointerEvents: "auto",
          }}
        >
          Lihat Peta
        </a>
      )}
    </div>
  );
}

export function SuratMarunEvent() {
  const { inv } = useInvitation();
  const events = inv.data.events;
  const ev = firstEvent(events);
  const [y, m, d] = ev.date.split("-").map(Number);
  const weekday = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];

  return (
    <Section id="acara" bg="var(--inv-bottle)" groups style={{ paddingBottom: u(60) }}>
      <EnterGroup style={{ paddingTop: u(50), textAlign: "center" }}>
        <p data-a style={txt(F.serif, 17, 1.2, { color: "#ece6d6", weight: 400 })}>
          {weekday}
        </p>
        {/* tiga bingkai bergaya crest (aset pemilik, diwarnai putih): crest persegi |
            crest oval | crest persegi */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: u(12),
            marginTop: u(26),
          }}
        >
          <DateBox delay="0.15s">{pad(d)}</DateBox>
          <div
            data-a="crest"
            style={{
              ["--d" as string]: "0.3s",
              position: "relative",
              width: u(104),
              aspectRatio: `${crestOval.width} / ${crestOval.height}`,
              display: "grid",
              placeItems: "center",
            }}
          >
            <Image src={crestOval} alt="" fill sizes="120px" />
            <span style={{ position: "relative", ...num }}>{pad(m)}</span>
          </div>
          <DateBox delay="0.45s">{String(y).slice(2)}</DateBox>
        </div>
        <div data-a style={{ ["--d" as string]: "0.65s" }}>
          <Countdown />
        </div>
        <CheckinButton />
      </EnterGroup>

      {events.map((e, i) => (
        <EnterGroup key={e.id} threshold={0.25}>
          <div data-a="fade" style={{ marginTop: u(i ? 30 : 56) }}>
            <EnvelopeLetter seal={<Image src={segelLili} alt="" fill sizes="70px" />}>
              <Letter e={e} />
            </EnvelopeLetter>
          </div>
        </EnterGroup>
      ))}
    </Section>
  );
}
