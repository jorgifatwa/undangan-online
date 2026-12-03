"use client";

import Image from "next/image";

import { useInvitation } from "../../_shared/runtime/context";
import { Heading } from "../art/Heading";
import { CornerCarve } from "../art/Ornaments";
import { MELATI_VINE } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Kisah Kami (Kayon Jawi): kepala "LAKU TRESNA", lalu garis waktu tegak
 * berupa untaian melati di kiri dengan titik marun bercincin emas per
 * peristiwa; tiap peristiwa = kartu putih membulat (foto bila ada, tahun
 * emas Playfair, judul marun, cerita) dengan sudut ukiran di kanan bawah.
 * Animasi: untaian melati tumbuh dari atas, titik muncul memantul, kartu
 * masuk dari kanan.
 */
export function KayonJawiLoveStory() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING" || inv.data.loveStory.length === 0) return null;
  const items = inv.data.loveStory;
  return (
    <Section id="loveStory" style={{ padding: `${u(110)} 0 ${u(110)}` }}>
      <Anim>
        <Heading label="Laku Tresna" title="Kisah Kami" divider={false} />
      </Anim>
      <Anim style={{ position: "relative", marginTop: u(50) }}>
        <div
          aria-hidden
          className="kj-grow-y"
          style={{
            position: "absolute",
            left: u(34),
            top: 0,
            bottom: 0,
            width: u(26),
            backgroundImage: MELATI_VINE,
            backgroundSize: `${u(26)} ${u(36)}`,
            backgroundRepeat: "repeat-y",
            ["--dur" as string]: `${Math.min(2.4, 0.8 + items.length * 0.35)}s`,
          }}
        />
        <ol style={{ display: "grid", gap: u(42), listStyle: "none", margin: 0, padding: 0 }}>
          {items.map((it, i) => (
            <li key={i} style={{ position: "relative", paddingLeft: u(72), paddingRight: u(24) }}>
              <span
                aria-hidden
                className="kj-dot"
                style={{
                  position: "absolute",
                  left: u(36),
                  top: u(18),
                  width: u(22),
                  height: u(22),
                  borderRadius: "50%",
                  background: "var(--inv-accent)",
                  border: `${u(2)} solid var(--inv-gold-2)`,
                  display: "grid",
                  placeItems: "center",
                  ["--d" as string]: `${0.3 + i * 0.3}s`,
                }}
              >
                <span
                  style={{
                    width: u(7),
                    height: u(7),
                    background: "#fbf3e2",
                    transform: "rotate(45deg)",
                  }}
                />
              </span>
              <div
                className="kj-from-r"
                style={{
                  position: "relative",
                  borderRadius: u(14),
                  overflow: "hidden",
                  background: "#fffdf8",
                  border: "1px solid rgb(168 132 58 / 0.3)",
                  boxShadow: `0 ${u(10)} ${u(24)} rgb(80 50 20 / 0.1)`,
                  ["--d" as string]: `${0.4 + i * 0.3}s`,
                }}
              >
                {it.photo && (
                  <div style={{ position: "relative", aspectRatio: "334 / 208" }}>
                    <Image
                      src={it.photo.url}
                      alt={it.photo.alt ?? it.title}
                      fill
                      sizes="(max-width: 440px) 78vw, 340px"
                      style={{
                        objectFit: "cover",
                        objectPosition: `${it.photo.focusX ?? 50}% ${it.photo.focusY ?? 50}%`,
                      }}
                    />
                  </div>
                )}
                <div style={{ padding: `${u(22)} ${u(22)} ${u(26)}` }}>
                  {it.date && (
                    <p
                      style={txt(F.serif, 26, 1.1, {
                        color: "var(--inv-gold)",
                        weight: 600,
                        align: "left",
                      })}
                    >
                      {it.date}
                    </p>
                  )}
                  <h3
                    style={{
                      ...txt(F.serif, 19, 1.3, {
                        color: "var(--inv-accent)",
                        weight: 600,
                        align: "left",
                      }),
                      marginTop: u(it.date ? 6 : 0),
                    }}
                  >
                    {it.title}
                  </h3>
                  {it.text && (
                    <p
                      style={{
                        ...txt(F.sans, 12.5, 1.65, {
                          color: "var(--inv-text-muted)",
                          align: "left",
                        }),
                        marginTop: u(8),
                        whiteSpace: "pre-line",
                      }}
                    >
                      {it.text}
                    </p>
                  )}
                </div>
                <CornerCarve
                  style={{
                    position: "absolute",
                    right: u(6),
                    bottom: u(6),
                    width: u(32),
                    height: u(32),
                    transform: "rotate(180deg)",
                    opacity: 0.9,
                  }}
                />
              </div>
            </li>
          ))}
        </ol>
      </Anim>
    </Section>
  );
}
