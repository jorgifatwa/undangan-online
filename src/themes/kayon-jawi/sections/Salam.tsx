"use client";

import { useInvitation } from "../../_shared/runtime/context";
import { Candi, Divider, Gunungan, MelatiGarland } from "../art/Ornaments";
import { Anim, F, Section, txt, u } from "../canvas";

/**
 * Pembuka (Kayon Jawi): untaian melati menjuntai di tepi atas, gunungan
 * emas besar, basmalah (Amiri) + latinnya berjarak lebar, salam miring,
 * pembatas ulir, kalimat undangan Playfair, dan siluet kompleks candi samar
 * di kaki section.
 * Animasi: gunungan bergoyang sekali, basmalah memudar, teks naik berurutan,
 * candi muncul pelan.
 */
export function KayonJawiSalam() {
  const { inv } = useInvitation();
  const islami = inv.data.greeting?.style === "islami";
  const wedding = inv.eventType === "WEDDING";
  const fallback = wedding
    ? islami
      ? "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami."
      : "Dengan penuh sukacita, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami."
    : "Dengan penuh sukacita, kami mengundang Anda untuk hadir di hari bahagia ini.";
  return (
    <Section id="salam" style={{ padding: `${u(130)} 0 ${u(190)}`, overflow: "clip" }}>
      <MelatiGarland
        style={{ position: "absolute", left: 0, top: 0, width: "100%", height: u(84) }}
      />
      <Anim>
        <Gunungan
          className="kj-sway"
          style={{
            display: "block",
            width: u(70),
            height: u(98),
            margin: "0 auto",
            filter: `drop-shadow(0 ${u(6)} ${u(8)} rgb(0 0 0 / 0.25))`,
          }}
        />
        {islami && (
          <>
            <p
              className="kj-fade"
              dir="rtl"
              lang="ar"
              style={{
                ...txt(F.arabic, 30, 1.6, { color: "var(--inv-accent)" }),
                marginTop: u(20),
                ["--d" as string]: "0.4s",
              }}
            >
              بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
            </p>
            <p
              className="kj-fade"
              style={{
                ...txt(F.sans, 10, 1, { ls: 3.4, color: "var(--inv-gold)" }),
                marginTop: u(12),
                ["--d" as string]: "0.6s",
              }}
            >
              BISMILLAHIRRAHMANIRRAHIM
            </p>
            <p
              className="kj-rise"
              style={{
                ...txt(F.serif, 14.5, 1.5, { italic: true, color: "var(--inv-accent)" }),
                marginTop: u(28),
                ["--d" as string]: "0.75s",
              }}
            >
              Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
            </p>
          </>
        )}
        <Divider
          className="kj-grow-x"
          style={{
            display: "block",
            width: u(200),
            height: u(16),
            margin: `${u(30)} auto 0`,
            ["--d" as string]: "0.9s",
          }}
        />
        <p
          className="kj-rise"
          style={{
            ...txt(F.serif, 16, 1.75),
            padding: `0 ${u(58)}`,
            marginTop: u(30),
            whiteSpace: "pre-line",
            ["--d" as string]: "1s",
          }}
        >
          {inv.data.greeting?.openingText ?? fallback}
        </p>
      </Anim>
      <Anim style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(130) }}>
        <div className="kj-fade" style={{ ["--d" as string]: "0.3s", height: "100%" }}>
          <Candi
            style={{
              width: "100%",
              height: "100%",
              color: "var(--inv-gold)",
              opacity: 0.2,
              maskImage: "linear-gradient(transparent, #000 40%)",
              WebkitMaskImage: "linear-gradient(transparent, #000 40%)",
            }}
          />
        </div>
      </Anim>
    </Section>
  );
}
