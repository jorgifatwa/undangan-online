"use client";

import Image from "next/image";

import { firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { toAksara } from "../aksara";
import { IMG } from "../art/img";
import { Deco, Divider } from "../art/Ornaments";
import { Anim, F, Fade, IVORY, IVORY2, Section, txt, u, Words } from "../canvas";

/**
 * Penutup (Kayon Jawi, sama dengan referensi): "Matur Nuwun" beraksara Jawa
 * + huruf sambung, pesan penutup, pembatas, "Kami yang berbahagia", nama
 * pasangan (Latin & aksara Jawa), tanggal, salam penutup. Lalu panggung
 * malam: foto berdua di layar kelir (warna hangat, garis-garis kertas,
 * kunang-kunang), bingkai gebyok, debog, dan gunungan prada yang
 * "ditancapkan" dari atas — tancep kayon, tanda lakon dimulai.
 */
const FIREFLIES = [
  [64.8, 33.6, 4, 9.3, -1.1, -29, -48],
  [27.6, 80.9, 5, 6.8, -0.2, 7, -12],
  [42, 54.6, 6, 9, -2.7, 4, -21],
  [23.2, 81.5, 4, 5.8, -6.2, -4, -25],
  [37.7, 36.8, 9, 8, -1.2, -26, -30],
  [40.5, 45.8, 6, 9.6, -1, 4, -47],
  [53.2, 82.2, 6, 9.7, -1.4, -22, -32],
  [59.3, 50.2, 7, 7, -0.4, 13, -42],
  [15.4, 85, 6, 5.6, -6.3, 3, -22],
  [88.8, 36.3, 6, 5.1, -1.1, 20, -17],
];
const grad = (dir: string, size: string, edge: React.CSSProperties): React.CSSProperties => ({
  position: "absolute",
  pointerEvents: "none",
  background: `linear-gradient(${dir}, rgb(26 11 13 / 0.55), transparent)`,
  ...edge,
  ...(dir === "180deg" || dir === "0deg"
    ? { left: 0, right: 0, height: size }
    : { top: 0, bottom: 0, width: size }),
});

export function KayonJawiClosing() {
  const { inv } = useInvitation();
  const fallback = useThemeCopy("closing");
  const d = inv.data;
  const pair = isCouple(inv);
  // pasangan: dua nama panggilan; reuni/komunitas: nama kelompok
  const names = pair
    ? couple(inv.data).map(shortName)
    : [inv.data.celebrant.nickname ?? inv.data.celebrant.name];
  const jawa = names.map(toAksara);
  const islami = d.greeting?.style === "islami";
  const ev = d.events.length ? firstEvent(d.events) : null;
  const date = ev?.date ? ev.date.split("-").reverse().join(" · ") : null;
  const photo = pair
    ? (inv.data.photos.closing ?? inv.data.photos.cover ?? d.gallery[0])
    : (inv.data.closingPhoto ?? inv.data.celebrant.photo ?? d.gallery[0]);
  const sig = pair ? inv.data.signature : undefined;
  return (
    <Section id="penutup" style={{ padding: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "relative",
          zIndex: 10,
          padding: `${u(112)} ${u(32)} ${u(48)}`,
          textAlign: "center",
        }}
      >
        <Fade edge="top" h={96} color={IVORY2} />
        <Anim style={{ position: "relative", zIndex: 6 }}>
          <span
            lang="jv"
            className="kj-zoom"
            style={{
              display: "block",
              ...txt(F.jawa, 20, 1.6, { color: "var(--inv-gold)" }),
              letterSpacing: "0.2em",
            }}
          >
            ꦩꦠꦸꦂ ꦤꦸꦮꦸꦤ꧀
          </span>
          <h2
            aria-label="Matur Nuwun"
            style={{ ...txt(F.script, 72, 1, { color: "var(--inv-accent)" }), marginTop: u(8) }}
          >
            <Words text="Matur Nuwun" d={0.15} />
          </h2>
          <p
            className="kj-up"
            style={{
              ...txt(F.sans, 13, 1.625, { color: "var(--inv-ink-2)" }),
              maxWidth: u(320),
              margin: `${u(20)} auto 0`,
              whiteSpace: "pre-line",
              ["--d" as string]: "0.35s",
            }}
          >
            {d.greeting?.closingText ?? fallback}
          </p>
          <div className="kj-grow" style={{ marginTop: u(32), ["--d" as string]: "0.5s" }}>
            <Divider style={{ fontSize: u(16) }} />
          </div>
        </Anim>
        <Anim style={{ position: "relative", zIndex: 6 }}>
          <div className="kj-reveal">
            <p
              style={{
                ...txt(F.sans, 10, 1.4, { color: "var(--inv-ink-2)" }),
                letterSpacing: "0.45em",
                textTransform: "uppercase",
                marginTop: u(24),
              }}
            >
              {sig?.text ?? (pair ? "Kami yang berbahagia" : "Salam hangat, panitia")}
            </p>
            <p
              style={{
                ...txt(F.serif, 36, 1.25, { color: "var(--inv-accent-3)", weight: 500 }),
                marginTop: u(4),
              }}
            >
              {names[0]}
              {names[1] && (
                <>
                  {" "}
                  <span style={{ fontFamily: F.script, color: "var(--inv-gold)" }}>&amp;</span>{" "}
                  {names[1]}
                </>
              )}
            </p>
            {jawa.every(Boolean) && (
              <span
                lang="jv"
                style={{
                  display: "block",
                  ...txt(F.jawa, 18, 1.6, { color: "var(--inv-accent)" }),
                  marginTop: u(8),
                }}
              >
                {jawa.join(" ꧈ ")}
              </span>
            )}
            {sig?.families.map((f) => (
              <p
                key={f}
                style={{ ...txt(F.sans, 12, 1.5, { color: "var(--inv-ink-2)" }), marginTop: u(4) }}
              >
                {f}
              </p>
            ))}
            {date && (
              <p
                style={{
                  ...txt(F.serif, 14, 1.4, { color: "var(--inv-gold)" }),
                  letterSpacing: "0.3em",
                  marginTop: u(8),
                }}
              >
                {date}
              </p>
            )}
            {islami && (
              <p
                style={{
                  ...txt(F.serif, 14, 1.4, { color: "var(--inv-accent-2)" }),
                  fontStyle: "italic",
                  marginTop: u(20),
                }}
              >
                Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
              </p>
            )}
          </div>
        </Anim>
      </div>

      {/* panggung malam: tancep kayon */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          background: "var(--inv-night)",
          padding: `${u(64)} 0 ${u(40)}`,
        }}
      >
        <Fade edge="top" h={80} color={IVORY} />
        <div
          className="kj-flicker"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 80% 55% at 50% 45%, rgb(255 170 90 / 0.25) 0%, transparent 70%)",
          }}
        />
        <Anim style={{ position: "relative", width: "min(100%, 420px)", margin: "0 auto" }}>
          <div style={{ position: "relative", aspectRatio: "0.5625 / 1" }}>
            <div
              style={{
                position: "absolute",
                left: "8.98%",
                top: "22.3%",
                width: "82.02%",
                height: "59.6%",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  background: "#2a1215",
                }}
              >
                {!photo && !pair && (
                  // acara kelompok tanpa foto: kelir menyala dengan bayangan wayang (seperti sampul)
                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "radial-gradient(70% 55% at 50% 35%, #fff4dc 0%, #f1dfb8 45%, #c9a97a 100%)",
                    }}
                  >
                    {(
                      [
                        [IMG.wayangRama, { left: "4%", width: "28%" }, "kj-wayang"],
                        [IMG.gununganKulit, { left: "31%", width: "38%" }, "kj-shadow-sway"],
                        [IMG.wayangSinta, { right: "4%", width: "28%" }, "kj-wayang-alt"],
                      ] as const
                    ).map(([src, pos, cls], i) => (
                      <div
                        key={i}
                        style={{
                          position: "absolute",
                          bottom: "-2%",
                          ...pos,
                          filter: "brightness(0) blur(1.2px)",
                          opacity: 0.78,
                        }}
                      >
                        <Deco src={src} sizes="120px" className={cls} style={{ width: "100%" }} />
                      </div>
                    ))}
                  </div>
                )}
                {photo && (
                  <Image
                    src={photo.url}
                    alt={photo.alt ?? names.join(" & ")}
                    fill
                    sizes="(max-width: 440px) 80vw, 350px"
                    style={{
                      objectFit: "cover",
                      objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 35}%`,
                      filter: "sepia(0.2) saturate(0.94) contrast(0.95) brightness(0.97)",
                    }}
                  />
                )}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0.7,
                    pointerEvents: "none",
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgb(255 240 210 / 0.06) 0px, rgb(255 240 210 / 0.06) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgb(120 80 40 / 0.06) 0px, rgb(120 80 40 / 0.06) 1px, transparent 1px, transparent 4px)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgb(239 227 196 / 0.08)",
                    pointerEvents: "none",
                  }}
                />
                <div style={grad("180deg", "16%", { top: 0 })} />
                <div style={grad("90deg", "12%", { left: 0 })} />
                <div style={grad("270deg", "12%", { right: 0 })} />
                <div style={grad("0deg", "20%", { bottom: 0 })} />
                <div
                  className="kj-flicker"
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background:
                      "radial-gradient(ellipse 70% 50% at 50% 22%, rgb(255 214 150 / 0.22), transparent 70%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    boxShadow: "inset 0 0 80px rgb(40 15 10 / 0.65)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    overflow: "hidden",
                    opacity: 0.6,
                    pointerEvents: "none",
                  }}
                >
                  {FIREFLIES.map(([l, t, s, dur, delay, dx, dy], i) => (
                    <span
                      key={i}
                      className="kj-firefly"
                      style={{
                        left: `${l}%`,
                        top: `${t}%`,
                        width: s,
                        height: s,
                        ["--dur" as string]: `${dur}s`,
                        ["--delay" as string]: `${delay}s`,
                        ["--dx" as string]: `${dx}px`,
                        ["--dy" as string]: `${dy}px`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <Deco
              src={IMG.kelirFrame}
              sizes="(max-width: 440px) 100vw, 420px"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            />
            <Deco
              src={IMG.debog}
              sizes="(max-width: 440px) 170vw, 720px"
              style={{
                position: "absolute",
                bottom: "3%",
                left: "50%",
                width: "170%",
                maxWidth: "none",
                transform: "translateX(-50%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: "9%",
                left: "50%",
                width: "17%",
                transform: "translateX(-50%)",
              }}
            >
              <div className="kj-plant" style={{ ["--d" as string]: "0.4s" }}>
                <div className="kj-gleam">
                  <Deco
                    src={IMG.gununganPrada}
                    sizes="80px"
                    style={{ width: "100%", filter: "drop-shadow(0 8px 14px rgb(0 0 0 / 0.5))" }}
                  />
                  <div className="kj-gleam-hi">
                    <Deco
                      src={IMG.gununganPrada}
                      sizes="80px"
                      style={{
                        width: "100%",
                        filter: "brightness(1.14) drop-shadow(0 0 14px rgb(236 196 96 / 0.55))",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p
            className="kj-fade"
            style={{
              position: "relative",
              marginTop: u(8),
              padding: `0 ${u(64)}`,
              ...txt(F.serif, 14, 1.5, { color: "rgb(236 215 154 / 0.85)" }),
              fontStyle: "italic",
              ["--d" as string]: "1.4s",
            }}
          >
            {pair
              ? "Tancep kayon — lakon kita baru saja dimulai"
              : "Tancep kayon — sampai jumpa di hari pertemuan"}
          </p>
        </Anim>
      </div>
    </Section>
  );
}
