"use client";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { PaperClip } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Penutup (Klise Hitam): kartu krem tegak berpenjepit kertas — "DEAR OUR
 * FAMILY & FRIENDS", "Thank You" huruf sambung, pesan penutup di dalam
 * bingkai garis tipis — lalu di bawah kartu "WITH LOVE," dan nama pasangan
 * serif (+ keluarga bila diisi). Animasi: kartu diletakkan, penjepit
 * menjepit, "Thank You" ditulis, pesan muncul per paragraf, lalu nama
 * pasangan muncul terakhir dengan kilat kecil.
 */
const FALLBACK =
  "for celebrating our wedding day with us. It was truly the most wonderful day of our lives and it wouldn't have been the same without you!\n\nWe are incredibly grateful for your generosity, love and presence on such a special occasion.";

export function KliseHitamClosing() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const [a, b] = couple(d);
  const text = d.greeting?.closingText ?? FALLBACK;
  const paras = text.split(/\n\s*\n/).filter(Boolean);
  const ink = "var(--inv-ink)";
  const sig = d.signature;
  // jeda setelah paragraf terakhir muncul
  const end = Number((1.4 + paras.length * 0.35 + 0.2).toFixed(2));
  return (
    <Section id="penutup" style={{ padding: `${u(130)} 0 ${u(130)}` }}>
      <Anim>
        <div
          className="kh-drop"
          style={{
            position: "relative",
            width: u(300),
            margin: "0 auto",
            ["--r0" as string]: "-4deg",
          }}
        >
          <div
            style={{
              ...paperBg("var(--inv-paper)"),
              padding: `${u(40)} ${u(18)} ${u(28)}`,
              boxShadow: `0 ${u(8)} ${u(20)} rgb(0 0 0 / 0.5)`,
            }}
          >
            <p style={txt(F.sans, 7.5, 1, { color: ink, weight: 700, ls: 0.6 })}>
              DEAR OUR FAMILY &amp; FRIENDS
            </p>
            <h2
              className="kh-write"
              style={{
                ...txt(F.script, 46, 1.4, { color: ink }),
                marginTop: u(14),
                ["--d" as string]: "0.6s",
                ["--dur" as string]: "1.1s",
              }}
            >
              Thank You
            </h2>
            <div
              className="kh-fade"
              style={{
                border: "1px solid rgb(0 0 0 / 0.35)",
                margin: `${u(22)} ${u(0)} 0`,
                padding: `${u(42)} ${u(26)}`,
                display: "grid",
                gap: u(16),
                ["--d" as string]: "1.1s",
              }}
            >
              {paras.map((p, i) => (
                <p
                  key={i}
                  className="kh-rise"
                  style={{
                    ["--d" as string]: `${(1.4 + i * 0.35).toFixed(2)}s`,
                    ...txt(F.sans, 11.5, 1.45, { color: "#2c2b28", weight: 500 }),
                    whiteSpace: "pre-line",
                  }}
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
          <PaperClip
            className="kh-clip"
            style={{
              position: "absolute",
              left: u(12),
              top: u(-12),
              width: u(20),
              height: u(64),
              transform: "rotate(-3deg)",
              ["--cr" as string]: "-3deg",
              ["--d" as string]: "0.75s",
            }}
          />
        </div>
        <p
          className="kh-rise"
          style={{
            ...txt(F.sans, 8.5, 1, { weight: 700, ls: 1 }),
            marginTop: u(36),
            ["--d" as string]: `${end}s`,
          }}
        >
          WITH LOVE,
        </p>
        <p
          className="kh-rise"
          style={{
            ...txt(F.garamond, 24, 1.2, { ls: 0.5 }),
            marginTop: u(14),
            ["--d" as string]: `${end + 0.2}s`,
          }}
        >
          {/* nama pasangan muncul terakhir dengan kilat kecil sebagai penutup */}
          <span
            className="kh-glint"
            style={{ display: "inline-block", ["--d" as string]: `${end + 0.35}s` }}
          >
            {shortName(a)} &amp; {shortName(b)}
          </span>
        </p>
        {sig && (sig.text || sig.families.length > 0) && (
          <div
            className="kh-rise"
            style={{ marginTop: u(26), padding: `0 ${u(40)}`, ["--d" as string]: `${end + 0.5}s` }}
          >
            {sig.text && (
              <p style={txt(F.sans, 10.5, 1.5, { color: "rgb(244 242 236 / 0.75)" })}>{sig.text}</p>
            )}
            {sig.families.map((f, i) => (
              <p key={i} style={{ ...txt(F.sans, 11, 1.5), marginTop: u(4) }}>
                {f}
              </p>
            ))}
          </div>
        )}
      </Anim>
    </Section>
  );
}
