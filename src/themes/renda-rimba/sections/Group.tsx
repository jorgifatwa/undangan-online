"use client";

import { isGroupEvent, storyTitle } from "@/lib/event-types";
import { isCouple } from "@/schemas/sections";

import { whatsappLink } from "../../_shared/hooks";
import { Anthurium, Lily } from "../../_shared/ornaments";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { F, Fleuron, Pic, Section, txt, u } from "../canvas";
import { useLaceBorder } from "./Couple";

/**
 * Versi acara kelompok (reuni & komunitas) Renda Rimba — tinggi mengikuti isi:
 *  - RendaHost (section `profil`): kartu renda seperti kartu mempelai —
 *    salam Arab (islami), kalimat pembuka, "Penyelenggara", nama kelompok,
 *    tombol WhatsApp panitia; bunga anthurium & lili tetap.
 *  - RendaStory (section `cerita`): judul skrip + cerita di atas latar daun.
 */
const SALAM = "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ";
const MAROON = "var(--inv-ink-dark)";

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden style={{ width: u(11), height: u(11) }}>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"
      />
    </svg>
  );
}

export function RendaHost() {
  const { inv } = useInvitation();
  const lace = useLaceBorder(48);
  const fallback = useThemeCopy("opening");
  if (isCouple(inv)) return null;
  const c = inv.data.celebrant;
  const organizers = isGroupEvent(inv.eventType) ? inv.data.organizers : [];
  const islami = inv.data.greeting?.style === "islami";
  const opening = inv.data.greeting?.openingText ?? fallback;

  return (
    <Section id="profil" z={2} threshold={0.2} style={{ padding: `${u(58)} ${u(30)} ${u(48)}` }}>
      <Pic
        slot="anthurium"
        l={300}
        t={-36}
        w={136}
        ratio={799 / 343}
        flip
        rotate={-8}
        a="soft"
        d={0.3}
        sway="hang"
        z={4}
        fallback={<Anthurium slot={false} className="h-full w-full" />}
      />

      <div
        data-a="unfold"
        style={{
          position: "relative",
          boxSizing: "border-box",
          width: u(340),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: `${u(20)} ${u(4)}`,
          filter: "drop-shadow(0 6px 14px rgb(0 0 0 / .35))",
          zIndex: 3,
          ...lace,
        }}
      >
        {islami && (
          <p
            lang="ar"
            dir="rtl"
            data-a="up"
            style={{
              ...txt(F.arabic, 22, 1.5, { color: "var(--inv-arabic)" }),
              ["--d" as string]: "0.55s",
            }}
          >
            {SALAM}
          </p>
        )}
        <p
          data-a="up"
          style={{
            ...txt(F.body, 10, 1.65, { color: "var(--inv-ink)" }),
            margin: `${u(14)} 0 ${u(30)}`,
            whiteSpace: "pre-line",
            ["--d" as string]: "0.75s",
          }}
        >
          {opening}
        </p>
        <p
          data-a="up"
          style={{
            ...txt(F.sans, 10, 1.4, { weight: 400, color: "var(--inv-ink)" }),
            letterSpacing: u(2),
            textTransform: "uppercase",
            ["--d" as string]: "0.9s",
          }}
        >
          Penyelenggara
        </p>
        <h3
          style={{
            ...txt(F.script, 33, 1.3, { color: MAROON }),
            marginTop: u(6),
            textWrap: "balance",
          }}
        >
          <span data-a="write" style={{ display: "inline-block", ["--d" as string]: "1s" }}>
            {c.name}
          </span>
        </h3>
        {organizers.length > 0 && (
          <div data-a="up" style={{ marginTop: u(6), ["--d" as string]: "1.4s" }}>
            <Fleuron color={MAROON} line="rgb(122 100 80 / .55)" width={80} dotted margin={8} />
            <p style={txt(F.sans, 10, 1.45, { weight: 300, color: "var(--inv-ink)" })}>
              Info &amp; konfirmasi panitia:
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: u(6),
                marginTop: u(8),
              }}
            >
              {organizers.map((o) => (
                <a
                  key={o.phone}
                  href={whatsappLink(o.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: u(5),
                    minHeight: 40,
                    padding: `${u(3)} ${u(12)}`,
                    borderRadius: 999,
                    border: "1px solid rgb(122 100 80 / .6)",
                    textDecoration: "none",
                    pointerEvents: "auto",
                    ...txt(F.body, 10, 1.2, { color: "var(--inv-ink)" }),
                  }}
                >
                  <WaIcon /> {o.name}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <Pic
        slot="lily"
        l={344}
        t={0}
        style={{ top: "auto", bottom: u(6) }}
        w={88}
        ratio={737 / 799}
        rotate={-14}
        a="bloom"
        d={1.2}
        sway="stand"
        z={5}
        fallback={<Lily slot={false} className="h-full w-full" />}
      />
    </Section>
  );
}

export function RendaStory() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const story = inv.data.story;

  return (
    <Section id="cerita" z={1} threshold={0.15} style={{ padding: `${u(40)} ${u(36)} ${u(48)}` }}>
      <h2 data-a="up" style={txt(F.script, 40, 1.25)}>
        {story.title ?? storyTitle(inv.eventType)}
      </h2>
      <Fleuron
        color="var(--inv-gold)"
        line="rgb(246 239 228 / .35)"
        width={80}
        dotted
        margin={10}
      />
      <p
        data-a="up"
        style={{
          ...txt(F.body, 12.5, 1.7, { italic: true, color: "rgb(246 239 228 / .92)" }),
          marginTop: u(14),
          whiteSpace: "pre-line",
          ["--d" as string]: "0.2s",
        }}
      >
        {story.text}
      </p>
    </Section>
  );
}
