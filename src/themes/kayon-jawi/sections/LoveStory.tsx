"use client";

import Image from "next/image";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Bird, Deco, Diamond } from "../art/Ornaments";
import { Anim, F, Fade, Heading, IVORY2, Section, txt, u } from "../canvas";

/**
 * Kisah Kami (Kayon Jawi, sama dengan referensi): kepala "Laku Tresna",
 * burung melintas di atas, lalu garis waktu berupa untaian melati panjang di
 * kiri; tiap peristiwa = titik marun berbelah ketupat + kartu putih membulat
 * (foto 16:10 bila ada, tahun emas, judul marun, cerita, ukiran sudut).
 * Kartu bergantian masuk dari kanan / terangkat dari bawah.
 */
export const BIRDS_STORY = [
  { top: 8, dur: 23.8, delay: -5.4, s: 0.82 },
  { top: 8.6, dur: 34, delay: -18.7, s: 0.79 },
  { top: 16, dur: 35.6, delay: -15.9, s: 1.3 },
];

export function Birds({ list, bottom }: { list: typeof BIRDS_STORY; bottom: string }) {
  return (
    <div
      style={{ position: "absolute", inset: 0, bottom, overflow: "hidden", pointerEvents: "none" }}
    >
      {list.map((b, i) => (
        <div
          key={i}
          className="kj-bird"
          style={{
            top: `${b.top}%`,
            ["--dur" as string]: `${b.dur}s`,
            ["--delay" as string]: `${b.delay}s`,
            ["--s" as string]: b.s,
          }}
        >
          <Bird style={{ width: 24, height: 12 }} />
        </div>
      ))}
    </div>
  );
}

export function KayonJawiLoveStory() {
  const { inv } = useInvitation();
  if (!isCouple(inv) || inv.data.loveStory.length === 0) return null;
  const items = inv.data.loveStory;
  return (
    <Section id="loveStory" style={{ padding: `${u(112)} ${u(24)}`, overflow: "hidden" }}>
      <Fade edge="top" h={96} color={IVORY2} />
      <Birds list={BIRDS_STORY} bottom="72%" />
      <Anim style={{ position: "relative" }}>
        <Heading label="Laku Tresna" title="Kisah Kami" divider={false} />
      </Anim>
      <div style={{ position: "relative", marginTop: u(56), paddingLeft: u(48) }}>
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: u(12),
            top: 0,
            bottom: 0,
            width: u(20),
            backgroundImage: `url(${IMG.roncenPanjang.src})`,
            backgroundSize: "100% auto",
            backgroundRepeat: "repeat-y",
            pointerEvents: "none",
          }}
        />
        {items.map((it, i) => (
          <Anim
            key={i}
            style={{ position: "relative", marginBottom: i < items.length - 1 ? u(48) : 0 }}
            innerStyle={{ perspective: u(900) }}
          >
            <div className={i % 2 ? "kj-lift" : "kj-from-r"} style={{ position: "relative" }}>
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  left: u(-42),
                  top: u(12),
                  width: u(24),
                  height: u(24),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 9999,
                  border: `${u(2)} solid var(--inv-paper)`,
                  background: "var(--inv-accent)",
                  boxShadow: "0 1px 3px rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
                }}
              >
                <Diamond color="var(--inv-gold-3)" size={8} />
              </span>
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: u(16),
                  border: "1px solid rgb(184 145 47 / 0.35)",
                  background: "rgb(255 255 255 / 0.75)",
                  boxShadow: "0 16px 30px -20px rgb(61 26 29 / 0.55)",
                }}
              >
                {it.photo && (
                  <div style={{ position: "relative", aspectRatio: "16 / 10" }}>
                    <Image
                      src={it.photo.url}
                      alt={it.photo.alt ?? it.title}
                      fill
                      sizes="(max-width: 440px) 80vw, 340px"
                      style={{
                        objectFit: "cover",
                        objectPosition: `${it.photo.focusX ?? 50}% ${it.photo.focusY ?? 50}%`,
                      }}
                    />
                  </div>
                )}
                <div style={{ position: "relative", padding: u(20) }}>
                  <Deco
                    src={IMG.ukiranCorner}
                    sizes="40px"
                    style={{
                      position: "absolute",
                      right: u(8),
                      bottom: u(8),
                      width: u(40),
                      transform: "rotate(180deg)",
                      opacity: 0.7,
                    }}
                  />
                  {it.date && (
                    <p
                      style={txt(F.serif, 30, 1.2, {
                        color: "var(--inv-gold)",
                        weight: 600,
                        align: "left",
                      })}
                    >
                      {it.date}
                    </p>
                  )}
                  <h3
                    style={txt(F.serif, 20, 1.4, {
                      color: "var(--inv-accent)",
                      weight: 600,
                      align: "left",
                    })}
                  >
                    {it.title}
                  </h3>
                  {it.text && (
                    <p
                      style={{
                        ...txt(F.sans, 13, 1.625, { color: "var(--inv-ink-2)", align: "left" }),
                        marginTop: u(8),
                        paddingRight: u(20),
                        whiteSpace: "pre-line",
                      }}
                    >
                      {it.text}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Anim>
        ))}
      </div>
    </Section>
  );
}
