"use client";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { PaperClip, TagString } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, box, F, Section, txt, u } from "../canvas";

/**
 * Love Story (Klise Hitam): judul "OUR FOREVER" serif tinggi + "Begins"
 * huruf sambung di kiri, label kertas krem bergantung tali di kanan (pita
 * abu bertulisan tegak "LOVE STORY", kutipan kecil, nama pasangan,
 * penjepit kertas), lalu daftar kisah: tahun/tanggal, judul, cerita —
 * teks putih rata kiri. Animasi: label berayun dari talinya, judul naik &
 * "Begins" ditulis, tiap kisah naik bergiliran.
 */
export function KliseHitamLoveStory() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const items = d.loveStory;
  if (items.length === 0) return null;
  const [a, b] = couple(d);
  const ink = "var(--inv-ink)";
  return (
    <Section id="loveStory" style={{ padding: `${u(40)} 0 ${u(80)}` }}>
      <Anim style={{ position: "relative", height: u(330) }}>
        <h2 aria-label="Our forever begins" style={{ margin: 0 }}>
          <span
            aria-hidden
            className="kh-rise"
            style={{
              ...box(30, 72, 200),
              ...txt(F.serif, 34, 1, { ls: -0.5 }),
              transform: "scaleY(1.2)",
            }}
          >
            OUR FOREVER
          </span>
          <span
            aria-hidden
            className="kh-write"
            style={{
              ...box(70, 108, 130),
              ...txt(F.script, 38, 1.4),
              transform: "rotate(-8deg)",
              ["--d" as string]: "0.5s",
            }}
          >
            Begins
          </span>
        </h2>
        {/* label gantung */}
        <div className="kh-swing" style={{ ...box(252, -40, 130, 370), ["--d" as string]: "0.1s" }}>
          <TagString style={{ ...box(45, 0, 40, 120) }} />
          <div
            style={{
              ...box(0, 112, 126, 238),
              ...paperBg("var(--inv-paper)"),
              borderRadius: `${u(4)} ${u(4)} ${u(12)} ${u(12)}`,
              boxShadow: `0 ${u(6)} ${u(14)} rgb(0 0 0 / 0.5)`,
              transform: "rotate(1.5deg)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                ...box(60, 0, 66, 150),
                ...paperBg("var(--inv-paper-2)"),
                display: "grid",
                placeItems: "center",
              }}
            >
              <span
                style={{
                  transform: "rotate(90deg)",
                  whiteSpace: "nowrap",
                  ...txt(F.sans, 9, 1, { color: ink, weight: 700, ls: 2.6 }),
                }}
              >
                LOVE STORY
              </span>
            </div>
            <p
              style={{
                ...box(12, 160, 104),
                ...txt(F.sans, 7, 1.35, { color: ink, align: "left" }),
              }}
            >
              Love may bring you together, but commitment is what keeps you standing side by side.
            </p>
            <p
              style={{
                ...box(12, 212, 104),
                ...txt(F.sans, 7, 1.2, { color: ink, weight: 700, align: "left" }),
                textTransform: "uppercase",
              }}
            >
              {shortName(a)} &amp; {shortName(b)}
            </p>
          </div>
          <PaperClip style={{ ...box(96, 98, 18, 58), transform: "rotate(6deg)" }} />
        </div>
      </Anim>

      <div style={{ padding: `0 ${u(150)} 0 ${u(47)}`, display: "grid", gap: u(30) }}>
        {items.map((s, i) => (
          <Anim key={i}>
            <div className="kh-rise" style={{ ["--d" as string]: "0.05s" }}>
              {s.date && <p style={txt(F.sans, 14, 1.2, { ls: 1.4, align: "left" })}>{s.date}</p>}
              <p
                style={{
                  ...txt(F.sans, 12.5, 1.4, { weight: 700, ls: 0.5, align: "left" }),
                  marginTop: u(s.date ? 14 : 0),
                }}
              >
                {s.title}
              </p>
              {s.text && (
                <p
                  style={{
                    ...txt(F.sans, 12.5, 1.4, { ls: 0.5, align: "left" }),
                    marginTop: u(4),
                    whiteSpace: "pre-line",
                    overflowWrap: "break-word",
                  }}
                >
                  {s.text}
                </p>
              )}
            </div>
          </Anim>
        ))}
      </div>
    </Section>
  );
}
