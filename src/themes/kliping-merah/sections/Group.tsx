"use client";

import { isCouple } from "@/schemas/sections";

import { whatsappLink } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { HeadingNote } from "../art/HeadingNote";
import { MaskingTape } from "../art/Ornaments";
import { paperBg } from "../art/textures";
import { Anim, F, Section, txt, u } from "../canvas";
import { occasionDecor } from "../occasion";
import { Polaroid } from "./Couple";

/**
 * Section acara kelompok (reuni & komunitas) Kliping Merah, memakai bahasa
 * visual tema: catatan judul berselotip, polaroid hitam-putih yang dilempar,
 * nama huruf tangan merah, teks mesin ketik, dan tombol merah bergaya
 * "BUKA PETA" untuk WhatsApp panitia.
 */
const red = "var(--inv-red)";

/** Tombol merah WhatsApp (gaya tombol BUKA PETA). */
export function WaButton({ c }: { c: { name: string; phone: string } }) {
  return (
    <a
      href={whatsappLink(c.phone)}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: u(8),
        minHeight: u(36),
        padding: `${u(6)} ${u(14)}`,
        borderRadius: u(3),
        background: red,
        ...txt(F.type, 11, 1.3, { color: "#fff", weight: 700, ls: 1.2 }),
        textDecoration: "none",
        boxShadow: `0 ${u(2)} ${u(4)} rgb(0 0 0 / 0.2)`,
        overflowWrap: "anywhere",
      }}
    >
      <svg aria-hidden viewBox="0 0 24 24" style={{ width: u(13), height: u(13), flexShrink: 0 }}>
        <path
          fill="currentColor"
          d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.6 11.6 0 0 1-4.6-4c-.3-.5-1-1.5-1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z"
        />
      </svg>
      {c.name}
    </a>
  );
}

/** Profil penyelenggara: polaroid foto kelompok, nama, dan kontak panitia. */
export function KlipingMerahHosts() {
  const { inv } = useInvitation();
  if (isCouple(inv)) return null;
  const decor = occasionDecor(inv);
  const c = inv.data.celebrant;
  const organizers = decor.group ? decor.organizers : [];
  return (
    <Section id="profil" style={{ paddingBottom: u(60) }}>
      <HeadingNote lines={["HOSTED BY"]} top={50} />
      <Anim kind="group">
        {c.photo && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: u(50) }}>
            <Polaroid p={c} tilt={-2} name={c.name} dir={1} />
          </div>
        )}
        <h3
          className="km-write"
          style={{
            ["--d" as string]: c.photo ? "0.6s" : "0.2s",
            ["--dur" as string]: "1.4s",
            ...txt(F.hand, 22, 1.5, { color: red, ls: 2 }),
            textTransform: "uppercase",
            margin: `${u(c.photo ? 24 : 50)} ${u(40)} 0`,
            overflowWrap: "break-word",
          }}
        >
          {c.name}
        </h3>
        <p
          className="km-pop"
          style={{
            ["--d" as string]: "1.4s",
            ...txt(F.mono, 8.5, 1.6, { color: red, ls: 1.5 }),
            marginTop: u(14),
          }}
        >
          {decor.kicker}
        </p>
      </Anim>
      {organizers.length > 0 && (
        <Anim kind="group">
          <div
            className="km-drop"
            style={{
              position: "relative",
              width: u(320),
              margin: `${u(44)} auto 0`,
              ...paperBg("#f3f0e8"),
              boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.14)`,
              padding: `${u(28)} ${u(24)} ${u(24)}`,
              ["--r0" as string]: "-3deg",
            }}
          >
            <MaskingTape
              tone="yellow"
              className="km-tape"
              style={{
                position: "absolute",
                left: "50%",
                top: u(-18),
                width: u(36),
                height: u(58),
                marginLeft: u(-18),
                transform: "rotate(84deg)",
                ["--d" as string]: "0.5s",
              }}
            />
            <p style={txt(F.type, 11, 1.5, { color: "var(--inv-ink)", ls: 1 })}>
              Info &amp; konfirmasi panitia:
            </p>
            <div style={{ display: "grid", gap: u(10), marginTop: u(14) }}>
              {organizers.map((o) => (
                <WaButton key={o.phone} c={o} />
              ))}
            </div>
          </div>
        </Anim>
      )}
    </Section>
  );
}

/** Cerita (reuni & komunitas): catatan "OUR STORY" + kertas berselotip bergaya mesin ketik. */
export function KlipingMerahCerita() {
  const { inv } = useInvitation();
  if (isCouple(inv) || !inv.data.story?.text.trim()) return null;
  const s = inv.data.story;
  return (
    <Section id="cerita" style={{ paddingBottom: u(50) }}>
      <HeadingNote lines={["OUR STORY"]} top={50} />
      <Anim kind="group">
        <div
          className="km-drop"
          style={{
            position: "relative",
            width: u(330),
            margin: `${u(48)} auto 0`,
            ...paperBg("#f3f0e8"),
            boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.14)`,
            padding: `${u(34)} ${u(28)} ${u(30)}`,
            ["--r0" as string]: "3deg",
          }}
        >
          <MaskingTape
            tone="yellow"
            className="km-tape"
            style={{
              position: "absolute",
              right: u(18),
              top: u(-22),
              width: u(34),
              height: u(56),
              transform: "rotate(30deg)",
              ["--d" as string]: "0.5s",
            }}
          />
          {s.title && (
            <p
              style={{
                ...txt(F.hand, 17, 1.3, { color: red, ls: 1.5 }),
                textTransform: "uppercase",
                marginBottom: u(14),
              }}
            >
              {s.title}
            </p>
          )}
          <p
            className="km-rise"
            style={{
              ["--d" as string]: "0.3s",
              ...txt(F.type, 11.5, 19, { color: "var(--inv-ink)", ls: 1, align: "left" }),
              whiteSpace: "pre-line",
              overflowWrap: "break-word",
            }}
          >
            {s.text}
          </p>
        </div>
      </Anim>
    </Section>
  );
}
