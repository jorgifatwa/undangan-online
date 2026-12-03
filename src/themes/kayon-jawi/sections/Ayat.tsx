"use client";

import { useInvitation } from "../../_shared/runtime/context";
import { CornerCarve } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Ayat / kutipan (Kayon Jawi): kartu gading berbingkai garis emas dengan
 * empat sudut ukiran, teks Arab (Amiri), terjemahan, dan sumber berjarak
 * lebar. Animasi: kartu naik, sudut ukiran muncul, teks memudar berurutan.
 */
export function KayonJawiAyat() {
  const { inv } = useInvitation();
  const q = inv.data.quote;
  if (!q) return null;
  const corner = (r: number, at: React.CSSProperties) => (
    <CornerCarve
      className="kj-pop"
      style={{
        position: "absolute",
        width: u(40),
        height: u(40),
        transform: `rotate(${r}deg)`,
        ["--d" as string]: "0.4s",
        ...at,
      }}
    />
  );
  return (
    <Section id="ayat" bg={paperBg("var(--inv-paper-2)")} style={{ padding: `${u(70)} ${u(26)}` }}>
      <Anim>
        <div
          className="kj-arch"
          style={{
            position: "relative",
            padding: `${u(44)} ${u(30)} ${u(40)}`,
            background: "rgb(255 252 244 / 0.85)",
            border: "1px solid rgb(168 132 58 / 0.45)",
            borderRadius: u(6),
            boxShadow: `0 ${u(10)} ${u(26)} rgb(80 50 20 / 0.12)`,
          }}
        >
          {corner(0, { left: u(-6), top: u(-6) })}
          {corner(90, { right: u(-6), top: u(-6) })}
          {corner(180, { right: u(-6), bottom: u(-6) })}
          {corner(270, { left: u(-6), bottom: u(-6) })}
          {q.arabic && (
            <p
              className="kj-fade"
              dir="rtl"
              lang="ar"
              style={{
                ...txt(F.arabic, 21, 2, { color: "var(--inv-accent)" }),
                ["--d" as string]: "0.5s",
              }}
            >
              {q.arabic}
            </p>
          )}
          {q.translation && (
            <p
              className="kj-rise"
              style={{
                ...txt(F.serif, 13.5, 1.75, { italic: true }),
                marginTop: u(18),
                ["--d" as string]: "0.75s",
              }}
            >
              “{q.translation}”
            </p>
          )}
          {q.source && (
            <p
              className="kj-fade"
              style={{
                ...txt(F.sans, 10.5, 1, { ls: 3, weight: 600, color: "var(--inv-gold)" }),
                marginTop: u(20),
                ["--d" as string]: "1s",
              }}
            >
              {q.source.toUpperCase()}
            </p>
          )}
        </div>
      </Anim>
    </Section>
  );
}
