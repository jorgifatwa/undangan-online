"use client";

import { eventDateLabel, eventTimeLabel } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { InvitationEvent } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Deco, IconCalendarDays, IconClock, IconMapPin, IconShirt, Steam } from "../art/Ornaments";
import { Nampan, ORN, Reveal, TrayHeading } from "../canvas";

/**
 * Nampan Acara (sama dengan referensi): teko berasap & peoni di kepala
 * nampan; tiap acara = kartu (judul, keterangan singkat, gambar hantaran
 * bergiliran jeruk-lilin/teko/peoni), pita bergaris giok-merah muda, daftar
 * tanggal/jam/tempat/busana berikon, tombol "Buka peta".
 */
const ART = [IMG.jerukLilin, IMG.teko, IMG.peoni];

function subtitle(name: string): string | null {
  const n = name.toLowerCase();
  if (/sangjit/.test(n)) return "Seserahan dua keluarga";
  if (/tea ?pai|teapai|teh/.test(n)) return "Menyajikan teh untuk orang tua dan sesepuh";
  if (/akad|ijab/.test(n)) return "Ikrar suci di hadapan keluarga";
  if (/pemberkatan|holy|matrimony/.test(n)) return "Ikrar kudus di hadapan Tuhan";
  if (/resepsi|walimah|dinner|jamuan/.test(n)) return "Jamuan bersama keluarga dan sahabat";
  if (/ngunduh/.test(n)) return "Menyambut di rumah keluarga";
  if (/lamar|tunangan/.test(n)) return "Dua keluarga bertemu dan bersepakat";
  if (/reuni|temu kangen/.test(n)) return "Berkumpul kembali bersama kawan lama";
  if (/halal ?bihalal/.test(n)) return "Saling memaafkan, mempererat silaturahmi";
  return null;
}

const ICON = { width: 16, height: 16, display: "block" } as const;

function Row({
  icon,
  label,
  color = "var(--card-acc)",
  children,
}: {
  icon: React.ReactNode;
  label: string;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
      <dt style={{ marginTop: 2, flexShrink: 0, color }} title={label}>
        {icon}
        <span className="sr-only">{label}</span>
      </dt>
      <dd style={{ minWidth: 0, margin: 0 }}>{children}</dd>
    </div>
  );
}

function Card({ e, i, dress }: { e: InvitationEvent; i: number; dress: string | null }) {
  const sub = subtitle(e.name);
  const time = eventTimeLabel(e);
  const maps = safeHref(e.mapsUrl, "maps");
  const place = e.address ?? e.city;
  return (
    <Reveal>
      <article
        className={`ns-card ${i % 2 ? "ns-from-r" : "ns-from-l"}`}
        style={{ padding: "20px 20px 28px" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3
              className="ns-font-head"
              style={{
                overflowWrap: "anywhere",
                fontSize: "1.6rem",
                fontWeight: 400,
                lineHeight: 1.25,
                color: "var(--card-acc)",
              }}
            >
              {e.name}
            </h3>
            {sub && (
              <p
                className="ns-font-body"
                style={{
                  marginTop: 4,
                  fontSize: 13.5,
                  lineHeight: 1.375,
                  color: "var(--card-ink2)",
                }}
              >
                {sub}
              </p>
            )}
          </div>
          <Deco
            src={ART[i % ART.length]}
            sizes="118px"
            style={{
              margin: "-36px -12px 0 0",
              height: 118,
              width: 118,
              flexShrink: 0,
              objectFit: "contain",
              filter: "drop-shadow(0 8px 8px rgb(50 10 10 / 0.35))",
            }}
          />
        </div>
        <div
          aria-hidden
          style={{
            margin: "16px 0",
            height: 6,
            borderRadius: 9999,
            background:
              "repeating-linear-gradient(90deg, #2f8f83 0 10px, #e9a6a6 10px 14px, #f6ebdd 14px 16px)",
          }}
        />
        <dl
          className="ns-font-body"
          style={{ display: "grid", gap: 12, fontSize: 14.5, margin: 0 }}
        >
          <Row icon={<IconCalendarDays style={ICON} />} label="Tanggal">
            <span style={{ fontWeight: 700 }}>{eventDateLabel(e)}</span>
          </Row>
          {time && (
            <Row icon={<IconClock style={ICON} />} label="Waktu">
              <span className="ns-num">{time}</span>
            </Row>
          )}
          {(e.venueName || place) && (
            <Row icon={<IconMapPin style={ICON} />} label="Lokasi">
              {e.venueName && <p style={{ fontWeight: 700 }}>{e.venueName}</p>}
              {place && (
                <p
                  style={{
                    marginTop: 2,
                    whiteSpace: "pre-line",
                    fontSize: 13.5,
                    lineHeight: 1.625,
                    color: "var(--card-ink2)",
                  }}
                >
                  {place}
                </p>
              )}
            </Row>
          )}
          {dress && (
            <Row icon={<IconShirt style={ICON} />} label="Busana" color="var(--ns-jade-deep)">
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ns-jade-deep)" }}>
                Busana: {dress}
              </span>
            </Row>
          )}
        </dl>
        {maps && (
          <a
            href={maps}
            target="_blank"
            rel="noopener noreferrer"
            className="ns-btn ns-font-body"
            style={{ marginTop: 24 }}
          >
            <IconMapPin style={{ width: 16, height: 16 }} /> Buka peta
          </a>
        )}
      </article>
    </Reveal>
  );
}

export function NampanSangjitEvent() {
  const { inv } = useInvitation();
  const events = inv.data.events;
  if (events.length === 0) return null;
  const dress = inv.data.dressCode?.text ?? null;
  return (
    <Nampan
      id="acara"
      header={
        <>
          <Deco src={IMG.teko} sizes="140px" style={{ ...ORN, left: 8, top: 16, width: 140 }} />
          <Steam
            style={{
              position: "absolute",
              pointerEvents: "none",
              left: 46,
              top: 0,
              height: 64,
              width: 54,
            }}
          />
          <Deco
            src={IMG.peoni}
            sizes="172px"
            style={{ ...ORN, right: -24, top: 12, width: 172, transform: "scaleX(-1)" }}
          />
        </>
      }
    >
      <Reveal>
        <TrayHeading title="Rangkaian acara" tone="merah" />
      </Reveal>
      <div style={{ marginTop: 40, display: "grid", gap: 32 }}>
        {events.map((e, i) => (
          <Card key={e.id} e={e} i={i} dress={i === events.length - 1 ? dress : null} />
        ))}
      </div>
    </Nampan>
  );
}
