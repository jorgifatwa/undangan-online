"use client";

import Image from "next/image";

import { eventStart, firstEvent } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { InvitationEvent } from "@/schemas/common";
import type { AnyInvitationData } from "@/schemas/sections";
import { isCouple } from "@/schemas/sections";

import { useCountdown } from "../../_shared/hooks";
import { QrIcon, useCheckinOpen } from "../../_shared/runtime/CheckinPass";
import { useInvitation } from "../../_shared/runtime/context";
import { PaperClip } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, Curtain, F, Section, txt, u } from "../canvas";
import { parts } from "../date";
import { timeLabel } from "./Event";

/**
 * Lokasi (Klise Hitam), bahasa visual yang sama dengan cover & penutup:
 *  - "— WHERE TO GO —" + "Location" serif tinggi, lalu foto hitam-putih di
 *    bingkai krem miring (seperti bingkai cover);
 *  - tiap tempat unik = kartu krem berpenjepit yang menumpuk di bawah
 *    bingkai: acara + jam di tempat itu (label kapital kecil), nama tempat
 *    serif besar, alamat, tombol hitam "Buka Google Maps" — tanpa peta
 *    tersemat; acara di tempat sama digabung satu kartu;
 *  - hitung mundur = strip film negatif (klise) berlubang sproket, angka
 *    serif di tiap frame — hanya bila section "hitungMundur" aktif (bila
 *    Lokasi disembunyikan, Countdown.tsx menampilkannya sendiri);
 *  - Dress Code = kartu krem berpenjepit, judul huruf sambung, contoh warna.
 * Animasi: judul naik dari balik garis, foto "dicuci", kartu diletakkan lalu
 * penjepitnya menjepit, strip film bergulir masuk seperti di proyektor,
 * angka berganti turun.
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

const ink = "var(--inv-ink)";
const soft = "#55524c";
const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");

/** Lubang sproket film di tepi atas/bawah strip. */
const sprockets = (edge: "top" | "bottom"): React.CSSProperties => ({
  position: "absolute",
  left: 0,
  right: 0,
  [edge]: u(5),
  height: u(7),
  backgroundImage: `repeating-linear-gradient(90deg, transparent 0 ${u(6)}, #d9d6cc ${u(6)} ${u(14)}, transparent ${u(14)} ${u(20)})`,
  borderRadius: u(1.5),
  opacity: 0.85,
});

/**
 * Hitung mundur: strip film negatif dengan 4 frame (hari, jam, menit, detik).
 * Buku Tamu Digital aktif → pil krem "QR Check-in" di bawah tanggal (juga di
 * hari acara); ikut tampil di Countdown.tsx bila Lokasi disembunyikan.
 */
export function CountdownBoxes() {
  const { inv } = useInvitation();
  const openCheckin = useCheckinOpen();
  const ev = firstEvent(inv.data.events);
  const cd = useCountdown(eventStart(ev));
  const live = cd.ready && !cd.done;
  const p = parts(ev.date);
  const cells = [
    [cd.days, "HARI"],
    [cd.hours, "JAM"],
    [cd.minutes, "MENIT"],
    [cd.seconds, "DETIK"],
  ] as const;
  return (
    <div>
      <p className="kh-rise" style={txt(F.sans, 10, 1, { ls: 3, color: "rgb(244 242 236 / 0.7)" })}>
        COUNTING THE DAYS
      </p>
      <div
        className="kh-reel"
        role="timer"
        aria-label="Hitung mundur menuju acara"
        style={{
          position: "relative",
          margin: `${u(22)} ${u(-6)} 0`,
          padding: `${u(20)} ${u(16)}`,
          background: "#141414",
          boxShadow: `0 ${u(6)} ${u(18)} rgb(0 0 0 / 0.6), inset 0 0 0 1px rgb(255 255 255 / 0.06)`,
          transform: "rotate(-2deg)",
          ["--rot" as string]: "-2deg",
          ["--d" as string]: "0.15s",
        }}
      >
        <span aria-hidden style={sprockets("top")} />
        <span aria-hidden style={sprockets("bottom")} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: u(6) }}>
          {cells.map(([v, l]) => (
            <div
              key={l}
              style={{
                height: u(86),
                background: "linear-gradient(180deg, #2b2a27, #1f1e1c)",
                border: "1px solid rgb(244 242 236 / 0.12)",
                display: "grid",
                alignContent: "center",
                justifyItems: "center",
                gap: u(6),
                overflow: "hidden",
              }}
            >
              <span
                key={live ? v : "x"}
                className="kh-tick"
                style={{
                  ...txt(F.serif, 38, 1),
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {live ? pad(v) : "00"}
              </span>
              <span style={txt(F.sans, 8, 1, { ls: 2, color: "rgb(244 242 236 / 0.6)" })}>{l}</span>
            </div>
          ))}
        </div>
      </div>
      <p
        className="kh-fade"
        style={{
          ...txt(F.garamond, 17, 1, { ls: 0.4, color: "rgb(244 242 236 / 0.85)" }),
          marginTop: u(26),
          ["--d" as string]: "0.5s",
        }}
      >
        until {p.day}, {p.d} {p.month} {p.y}
      </p>
      {openCheckin && (
        <p
          className="kh-fade"
          style={{ marginTop: u(26), textAlign: "center", ["--d" as string]: "0.7s" }}
        >
          <button
            type="button"
            onClick={openCheckin}
            data-inv-checkin-inline
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: u(8),
              height: u(38),
              padding: `0 ${u(22)}`,
              border: "none",
              borderRadius: 999,
              background: "var(--inv-paper)",
              cursor: "pointer",
              ...txt(F.sans, 12, 1, { color: "#1c1c1c", weight: 700, ls: 0.4 }),
              boxShadow: `0 ${u(6)} ${u(16)} rgb(0 0 0 / 0.5)`,
              pointerEvents: "auto",
            }}
          >
            <QrIcon style={{ width: u(15), height: u(15) }} />
            QR Check-in
          </button>
        </p>
      )}
    </div>
  );
}

/** Kartu krem berpenjepit (dipakai kartu tempat & dress code). */
function PaperCard({ i, children }: { i: number; children: React.ReactNode }) {
  const tilt = i % 2 ? 1.2 : -1.2;
  return (
    <div
      className="kh-drop"
      style={{
        position: "relative",
        width: u(330),
        margin: "0 auto",
        transform: `rotate(${tilt}deg)`,
        ["--r0" as string]: `${tilt * 4}deg`,
        ["--d" as string]: "0.1s",
      }}
    >
      <div
        style={{
          ...paperBg("var(--inv-paper)"),
          padding: `${u(30)} ${u(26)} ${u(24)}`,
          boxShadow: `0 ${u(8)} ${u(20)} rgb(0 0 0 / 0.55)`,
        }}
      >
        {children}
      </div>
      {/* penjepit "menjepit" setelah kartu mendarat */}
      <PaperClip
        className="kh-clip"
        style={{
          position: "absolute",
          right: u(i % 2 ? 64 : 30),
          top: u(-15),
          width: u(18),
          height: u(58),
          transform: `rotate(${i % 2 ? -5 : 5}deg)`,
          ["--cr" as string]: `${i % 2 ? -5 : 5}deg`,
          ["--d" as string]: "0.8s",
        }}
      />
    </div>
  );
}

function Place({ events, i }: { events: InvitationEvent[]; i: number }) {
  const e = events[0];
  const query = [e.venueName, e.address].filter(Boolean).join(", ");
  const href =
    safeHref(e.mapsUrl, "maps") ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  return (
    <Anim>
      <PaperCard i={i}>
        {/* acara di tempat ini */}
        <div style={{ display: "grid", gap: u(4) }}>
          {events.map((x) => (
            <p
              key={x.id}
              style={{
                ...txt(F.sans, 9.5, 1.35, { color: soft, weight: 700, ls: 1.8, align: "left" }),
                textTransform: "uppercase",
              }}
            >
              {x.name}
              {timeLabel(x) ? ` · ${timeLabel(x)}` : ""}
            </p>
          ))}
        </div>
        {e.venueName && (
          <h3
            style={{
              ...txt(F.serif, 27, 1.1, { color: ink, align: "left" }),
              marginTop: u(14),
              overflowWrap: "break-word",
            }}
          >
            {e.venueName}
          </h3>
        )}
        <span
          aria-hidden
          style={{
            display: "block",
            height: 1,
            background: "rgb(0 0 0 / 0.2)",
            margin: `${u(14)} 0`,
          }}
        />
        {e.address && (
          <p
            style={{
              ...txt(F.sans, 12, 1.6, { color: soft, align: "left" }),
              whiteSpace: "pre-line",
              overflowWrap: "break-word",
            }}
          >
            {e.address}
          </p>
        )}
        <p style={{ textAlign: "right", marginTop: u(18) }}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: u(6),
              height: u(34),
              padding: `0 ${u(18)}`,
              borderRadius: 999,
              background: "#1c1c1c",
              ...txt(F.sans, 11.5, 1, { color: "#f4f2ec", weight: 700, ls: 0.4 }),
              pointerEvents: "auto",
            }}
          >
            Buka Google Maps
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              style={{ display: "inline-block", width: u(12), height: u(12) }}
            >
              <path
                d="M7 17 17 7M9 7h8v8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </p>
      </PaperCard>
    </Anim>
  );
}

export function KliseHitamMaps() {
  const { inv, sections } = useInvitation();
  const places = venueGroups(inv);
  const dc = inv.data.dressCode;
  if (!places.length && !dc?.text) return null;
  const withCountdown = sections?.includes("hitungMundur") ?? true;
  const d = isCouple(inv) ? inv.data : null;
  const photo = d ? (d.gallery[1] ?? d.gallery[0] ?? d.photos.cover) : inv.data.gallery[0];
  return (
    <Section id="maps" style={{ padding: `${u(60)} ${u(24)} ${u(90)}` }}>
      <Anim>
        <p
          className="kh-rise"
          style={txt(F.sans, 10, 1, { ls: 3, color: "rgb(244 242 236 / 0.7)" })}
        >
          — WHERE TO GO —
        </p>
        <h2
          style={{
            ...txt(F.serif, 52, 1),
            marginTop: u(16),
            transform: "scaleY(1.15)",
          }}
        >
          <Curtain d={0.1}>Location</Curtain>
        </h2>
        {photo && (
          <div
            className="kh-fade"
            style={{
              position: "relative",
              width: u(300),
              height: u(210),
              margin: `${u(30)} auto 0`,
              background: "#e9e7e0",
              padding: u(7),
              boxShadow: `0 ${u(6)} ${u(18)} rgb(0 0 0 / 0.5)`,
              transform: "rotate(2deg)",
              ["--d" as string]: "0.25s",
            }}
          >
            <div
              className="kh-dev"
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                background: "#222",
                ["--d" as string]: "0.45s",
              }}
            >
              <Image
                src={photo.url}
                alt=""
                fill
                sizes="(max-width: 440px) 68vw, 300px"
                style={{
                  objectFit: "cover",
                  objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 40}%`,
                  filter: "grayscale(1) contrast(1.05)",
                }}
              />
            </div>
          </div>
        )}
      </Anim>

      {/* kartu tempat menumpuk sedikit di atas bingkai */}
      <div
        style={{
          position: "relative",
          display: "grid",
          gap: u(34),
          marginTop: photo ? u(-34) : u(30),
        }}
      >
        {places.map((evs, i) => (
          <Place key={evs[0].id} events={evs} i={i} />
        ))}
      </div>

      {withCountdown && (
        <Anim style={{ marginTop: u(80) }}>
          <CountdownBoxes />
        </Anim>
      )}

      {dc?.text && (
        <Anim style={{ marginTop: u(70) }}>
          <PaperCard i={places.length}>
            <h3 style={txt(F.script, 34, 1.3, { color: ink })}>Dress Code</h3>
            <p
              style={{
                ...txt(F.sans, 12, 1.6, { color: soft }),
                marginTop: u(8),
                whiteSpace: "pre-line",
              }}
            >
              {dc.text}
            </p>
            {dc.colors.length > 0 && (
              <div
                style={{ display: "flex", justifyContent: "center", gap: u(10), marginTop: u(16) }}
              >
                {dc.colors.map((c) => (
                  <span
                    key={c}
                    style={{
                      width: u(24),
                      height: u(24),
                      borderRadius: "50%",
                      background: c,
                      boxShadow: `0 0 0 ${u(3)} #fff, 0 ${u(2)} ${u(6)} rgb(0 0 0 / 0.3)`,
                    }}
                  />
                ))}
              </div>
            )}
          </PaperCard>
        </Anim>
      )}
    </Section>
  );
}
