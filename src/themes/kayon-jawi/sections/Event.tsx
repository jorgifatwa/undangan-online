"use client";

import { eventDateLabel, eventTimeLabel } from "@/lib/datetime";
import { safeHref } from "@/lib/links";
import type { InvitationEvent } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Deco, IconClock, IconMapPin, IconShirt } from "../art/Ornaments";
import { Anim, Batik, F, Heading, Section, txt, u } from "../canvas";

/**
 * Rangkaian Acara (Kayon Jawi, sama dengan referensi): kepala "Wekdal &
 * Panggenan", lalu tiap acara = kartu lengkung (atas membulat 140 px) putih
 * transparan bergaris emas, mahkota ukiran emas berkilau di puncaknya,
 * ukiran sudut di kaki; label Jawa kecil (Ijab Kabul / Pawiwahan / …),
 * nama acara, garis emas, tanggal, jam, tempat, alamat, dress code (kartu
 * terakhir), tombol "Petunjuk Lokasi". Kembar mayang di kedua tepi.
 * Kartu terangkat dari bawah (rotateX) saat terlihat.
 */
function sublabel(name: string): string | null {
  const n = name.toLowerCase();
  if (/akad|ijab/.test(n)) return "Ijab Kabul";
  if (/lamar|tunangan|peningset/.test(n)) return "Peningsetan";
  if (/resepsi|walimah/.test(n)) return "Pawiwahan";
  if (/ngunduh/.test(n)) return "Ngunduh Mantu";
  if (/pemberkatan|holy|matrimony/.test(n)) return "Pemberkatan";
  if (/siraman/.test(n)) return "Siraman";
  if (/midodareni/.test(n)) return "Midodareni";
  if (/temu|panggih/.test(n)) return "Panggih";
  return null;
}

function Card({ e, dress }: { e: InvitationEvent; dress?: string | null }) {
  const sub = sublabel(e.name);
  const time = eventTimeLabel(e);
  const maps = safeHref(e.mapsUrl, "maps");
  return (
    <Anim innerStyle={{ perspective: u(900) }}>
      <div className="kj-lift" style={{ position: "relative" }}>
        <div
          className="kj-gleam"
          style={{
            position: "absolute",
            top: u(-36),
            left: "50%",
            width: u(160),
            marginLeft: u(-80),
            zIndex: 10,
          }}
        >
          <Deco
            src={IMG.ukiranCrest}
            sizes="160px"
            style={{ width: "100%", filter: "drop-shadow(0 4px 10px rgb(122 82 20 / 0.25))" }}
          />
          <div className="kj-gleam-hi">
            <Deco
              src={IMG.ukiranCrest}
              sizes="160px"
              style={{
                width: "100%",
                filter: "brightness(1.14) drop-shadow(0 0 14px rgb(236 196 96 / 0.55))",
              }}
            />
          </div>
        </div>
        <article
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: `${u(140)} ${u(140)} ${u(24)} ${u(24)}`,
            border: "1px solid rgb(184 145 47 / 0.45)",
            background: "rgb(255 255 255 / 0.8)",
            padding: `${u(64)} ${u(24)} ${u(32)}`,
            textAlign: "center",
            boxShadow: "0 24px 40px -26px rgb(61 26 29 / 0.65)",
          }}
        >
          <Deco
            src={IMG.ukiranCorner}
            sizes="48px"
            style={{
              position: "absolute",
              left: u(4),
              bottom: u(4),
              width: u(48),
              transform: "rotate(-90deg)",
              opacity: 0.8,
            }}
          />
          <Deco
            src={IMG.ukiranCorner}
            sizes="48px"
            style={{
              position: "absolute",
              right: u(4),
              bottom: u(4),
              width: u(48),
              transform: "rotate(180deg)",
              opacity: 0.8,
            }}
          />
          {sub && (
            <p
              style={{
                ...txt(F.sans, 10, 1.4, { color: "var(--inv-gold)" }),
                letterSpacing: "0.4em",
                textTransform: "uppercase",
              }}
            >
              {sub}
            </p>
          )}
          <h3
            style={{
              ...txt(F.serif, 30, 1.2, { color: "var(--inv-accent)", weight: 600 }),
              marginTop: u(4),
            }}
          >
            {e.name}
          </h3>
          <div
            style={{
              width: u(96),
              height: 1,
              margin: `${u(16)} auto`,
              background: "linear-gradient(90deg, transparent, var(--inv-gold), transparent)",
            }}
          />
          <p style={txt(F.serif, 18, 1.5, { color: "var(--inv-accent-2)" })}>{eventDateLabel(e)}</p>
          {time && (
            <p
              style={{
                ...txt(F.sans, 13, 1.5, { color: "var(--inv-ink-2)" }),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: u(6),
                marginTop: u(8),
              }}
            >
              <IconClock style={{ width: u(14), height: u(14) }} />
              {time}
            </p>
          )}
          {e.venueName && (
            <p style={{ ...txt(F.serif, 20, 1.4, { weight: 600 }), marginTop: u(16) }}>
              {e.venueName}
            </p>
          )}
          {e.address && (
            <p
              style={{
                ...txt(F.sans, 12.5, 1.625, { color: "var(--inv-ink-2)" }),
                maxWidth: u(260),
                margin: `${u(4)} auto 0`,
                whiteSpace: "pre-line",
              }}
            >
              {e.address}
            </p>
          )}
          {dress && (
            <p
              style={{
                ...txt(F.sans, 11, 1.4, { color: "var(--inv-accent)" }),
                display: "inline-flex",
                alignItems: "center",
                gap: u(6),
                marginTop: u(12),
                padding: `${u(4)} ${u(12)}`,
                borderRadius: 9999,
                background: "var(--inv-paper-2)",
              }}
            >
              <IconShirt style={{ width: u(14), height: u(14), flex: "none" }} />
              Dress Code: {dress}
            </p>
          )}
          {maps && (
            <div style={{ marginTop: u(20) }}>
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: u(8),
                  minHeight: u(44),
                  padding: `0 ${u(20)}`,
                  borderRadius: 9999,
                  border: "1px solid var(--inv-accent)",
                  ...txt(F.sans, 12, 1, { color: "var(--inv-accent)", weight: 500 }),
                  textDecoration: "none",
                }}
              >
                <IconMapPin style={{ width: u(16), height: u(16) }} />
                Petunjuk Lokasi
              </a>
            </div>
          )}
        </article>
      </div>
    </Anim>
  );
}

export function KayonJawiEvent() {
  const { inv } = useInvitation();
  const events = inv.data.events;
  if (events.length === 0) return null;
  const dress = inv.data.dressCode?.text ?? null;
  return (
    <Section id="acara" style={{ padding: `${u(112)} ${u(24)}`, overflow: "hidden" }}>
      <Batik src={IMG.batikTruntum} size={220} opacity={0.045} />
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: u(-16),
          top: "30%",
          width: u(40),
          opacity: 0.6,
          pointerEvents: "none",
          ["--par" as string]: "70px",
        }}
      >
        <Deco src={IMG.mayang} sizes="56px" className="kj-sway" style={{ width: "100%" }} />
      </div>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          right: u(-16),
          top: "60%",
          width: u(40),
          opacity: 0.6,
          pointerEvents: "none",
          ["--par" as string]: "90px",
        }}
      >
        <Deco src={IMG.mayang} sizes="56px" className="kj-sway-slow" style={{ width: "100%" }} />
      </div>
      <Anim style={{ position: "relative" }}>
        <Heading label="Wekdal & Panggenan" title="Rangkaian Acara" />
      </Anim>
      <div style={{ position: "relative", marginTop: u(64), display: "grid", gap: u(56) }}>
        {events.map((e, i) => (
          <Card key={e.id} e={e} dress={i === events.length - 1 ? dress : null} />
        ))}
      </div>
    </Section>
  );
}
