"use client";

import { useInvitation } from "../../_shared/runtime/context";
import { IMG } from "../art/img";
import { Deco, Divider } from "../art/Ornaments";
import { Anim, Batik, F, Fade, IVORY2, Section, txt, u, Words } from "../canvas";

/**
 * Pembuka (Kayon Jawi, sama dengan referensi): tiga untaian melati
 * sangsangan menjuntai di tepi atas, gunungan kulit besar yang bergoyang
 * pelan, basmalah + latinnya, salam per kata, pembatas, kalimat undangan,
 * dan siluet candi pagi berkabut di kaki section (latar batik truntum samar).
 */
const MIST = [
  { top: 15.4, left: -21.5, w: 60, h: 12.6, dur: 49.5, delay: -31.5, op: 0.58 },
  { top: 14.1, left: -10.5, w: 62.2, h: 20.7, dur: 37, delay: -30.4, op: 0.43 },
];

export function KayonJawiSalam() {
  const { inv } = useInvitation();
  const islami = inv.data.greeting?.style === "islami";
  const fallback =
    inv.eventType === "WEDDING"
      ? islami
        ? "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami."
        : "Dengan penuh sukacita, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami."
      : "Dengan penuh sukacita, kami mengundang Anda untuk hadir di hari bahagia ini.";
  return (
    <Section
      id="salam"
      style={{ padding: `${u(144)} ${u(32)} ${u(176)}`, overflow: "hidden", textAlign: "center" }}
    >
      <Batik src={IMG.batikTruntum} size={220} opacity={0.05} />
      <Fade edge="bottom" h={144} color={IVORY2} />
      <Anim
        style={{ position: "absolute", left: 0, right: 0, top: 0, pointerEvents: "none" }}
        innerStyle={{ display: "flex", justifyContent: "center" }}
      >
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: "38%", margin: `0 ${u(-12)}` }}>
            <div className="kj-reveal" style={{ ["--d" as string]: `${i * 0.12}s` }}>
              <Deco
                src={IMG.roncenSangsangan}
                sizes="180px"
                className="kj-hang"
                style={{ width: "100%", animationDelay: `${-1.7 * i}s` }}
              />
            </div>
          </div>
        ))}
      </Anim>
      <div
        className="kj-par"
        style={{
          position: "absolute",
          left: "-10%",
          right: "-10%",
          bottom: u(-40),
          opacity: 0.5,
          pointerEvents: "none",
          ["--par" as string]: "12px",
        }}
      >
        <Deco
          src={IMG.candiDay}
          sizes="(max-width: 440px) 120vw, 530px"
          style={{ width: "100%" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          top: "62%",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {MIST.map((m, i) => (
          <div
            key={i}
            className="kj-mist"
            style={{
              top: `${m.top}%`,
              left: `${m.left}%`,
              width: `${m.w}%`,
              height: `${m.h}%`,
              ["--dur" as string]: `${m.dur}s`,
              ["--delay" as string]: `${m.delay}s`,
              ["--op" as string]: m.op,
            }}
          />
        ))}
      </div>
      <Anim style={{ position: "relative", zIndex: 6 }}>
        <div className="kj-zoom">
          <Deco
            src={IMG.gununganKulit}
            sizes="120px"
            className="kj-kayon"
            style={{
              width: "auto",
              height: u(144),
              margin: "0 auto",
              filter: "drop-shadow(0 10px 18px rgb(61 26 29 / 0.25))",
            }}
          />
        </div>
        {islami && (
          <>
            <p
              className="kj-up"
              dir="rtl"
              lang="ar"
              style={{
                ...txt(F.arabic, 27.2, 1.625, { color: "var(--inv-accent)" }),
                marginTop: u(24),
                ["--d" as string]: "0.2s",
              }}
            >
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
            </p>
            <p
              className="kj-up"
              style={{
                ...txt(F.sans, 10, 1, { color: "var(--inv-gold)" }),
                letterSpacing: "0.4em",
                marginTop: u(4),
                ["--d" as string]: "0.3s",
              }}
            >
              BISMILLAHIRRAHMANIRRAHIM
            </p>
            <p
              aria-label="Assalamu'alaikum Warahmatullahi Wabarakatuh"
              style={{
                ...txt(F.serif, 15, 1.5, { italic: true, color: "var(--inv-accent-2)" }),
                marginTop: u(20),
              }}
            >
              <Words text="Assalamu'alaikum Warahmatullahi Wabarakatuh" d={0.4} />
            </p>
          </>
        )}
        <div className="kj-grow" style={{ margin: `${u(32)} 0`, ["--d" as string]: "0.6s" }}>
          <Divider style={{ fontSize: u(16) }} />
        </div>
        <p
          className="kj-reveal"
          style={{
            ...txt(F.serif, 17.6, 1.625),
            maxWidth: u(320),
            margin: "0 auto",
            whiteSpace: "pre-line",
            ["--d" as string]: "0.7s",
          }}
        >
          {inv.data.greeting?.openingText ?? fallback}
        </p>
      </Anim>
    </Section>
  );
}
