"use client";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Deco } from "../art/Ornaments";
import { Anim, Batik, F, Section, txt, u } from "../canvas";

/**
 * Ayat / kutipan (Kayon Jawi; tidak ada di referensi, digaya serupa kartu
 * acara): kartu putih transparan bergaris emas dengan ukiran sudut di kaki,
 * teks Arab Amiri, terjemahan Playfair miring, sumber berjarak lebar.
 */
export function KayonJawiAyat() {
  const { inv } = useInvitation();
  const q = inv.data.quote;
  if (!q) return null;
  return (
    <Section
      id="ayat"
      bg="var(--inv-paper-2)"
      style={{ padding: `${u(80)} ${u(24)}`, overflow: "hidden" }}
    >
      <Batik size={180} opacity={0.04} />
      <Anim style={{ position: "relative" }} innerStyle={{ perspective: u(900) }}>
        <div
          className="kj-lift"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: u(24),
            border: "1px solid rgb(184 145 47 / 0.45)",
            background: "rgb(255 255 255 / 0.8)",
            padding: `${u(40)} ${u(24)} ${u(44)}`,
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
          {q.arabic && (
            <p dir="rtl" lang="ar" style={txt(F.arabic, 22, 2, { color: "var(--inv-accent)" })}>
              {q.arabic}
            </p>
          )}
          {q.translation && (
            <p
              style={{
                ...txt(F.serif, 14, 1.7, { italic: true, color: "var(--inv-ink-2)" }),
                marginTop: u(16),
              }}
            >
              “{q.translation}”
            </p>
          )}
          {q.source && (
            <p
              style={{
                ...txt(F.sans, 10, 1, { color: "var(--inv-gold)" }),
                letterSpacing: "0.4em",
                textTransform: "uppercase",
                marginTop: u(18),
              }}
            >
              {q.source}
            </p>
          )}
        </div>
      </Anim>
    </Section>
  );
}
