"use client";

import { firstEvent } from "@/lib/datetime";
import type { Person } from "@/schemas/wedding";
import { isCouple } from "@/schemas/sections";
import Image from "next/image";

import { couple, displayFullName, parentNames } from "../../_shared/format";
import { whatsappLink } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import { occasionDecor } from "../occasion";
import { ThinOval } from "../art/Ornaments";
import { Anim, F, Section, txt, u } from "../canvas";
import { ordinal, parts } from "../date";

/**
 * Profil (Klise Hitam): nama mempelai pertama huruf sambung besar + orang
 * tua, garis tegak tipis, hari ("Saturday") serif, tanggal tebal di dalam
 * oval garis tipis, garis tegak, lalu mempelai kedua. Semua rata tengah.
 * Animasi: nama ditulis kiri → kanan, orang tua naik, garis tumbuh dari atas,
 * oval digambar mengelilingi tanggal.
 * Reuni & komunitas: "HOSTED BY", foto kelompok hitam-putih, nama kelompok
 * huruf sambung, blok tanggal yang sama, lalu tombol WhatsApp panitia.
 */
function Name({ p, isBride }: { p: Person; isBride: boolean }) {
  const names = parentNames(p.father, p.mother);
  const lead = p.childOrder ? `${p.childOrder} dari` : isBride ? "Putri dari" : "Putra dari";
  return (
    <Anim>
      <h3
        className="kh-write"
        style={{
          ...txt(F.script, 36, 1.35),
          padding: `0 ${u(24)}`,
          overflowWrap: "break-word",
          ["--dur" as string]: "1.3s",
        }}
      >
        {displayFullName(p)}
      </h3>
      {names.length > 0 && (
        <p
          className="kh-rise"
          style={{
            ...txt(F.sans, 10.5, 1.6, { color: "rgb(244 242 236 / 0.85)" }),
            marginTop: u(14),
            padding: `0 ${u(30)}`,
            ["--d" as string]: "0.7s",
          }}
        >
          {lead} {names.join(" & ")}
        </p>
      )}
    </Anim>
  );
}

function Rule({ d }: { d: string }) {
  return (
    <span
      aria-hidden
      className="kh-grow-y"
      style={{
        display: "block",
        width: 1,
        height: u(50),
        margin: `${u(34)} auto`,
        background: "rgb(244 242 236 / 0.75)",
        ["--d" as string]: d,
      }}
    />
  );
}

/** Garis · hari · tanggal dalam oval · garis. */
function DateBlock({ date }: { date: string }) {
  const ev = parts(date);
  return (
    <Anim>
      <Rule d="0s" />
      <p
        className="kh-rise"
        style={{ ...txt(F.garamond, 21, 1, { ls: 0.6 }), ["--d" as string]: "0.3s" }}
      >
        {ev.day}
      </p>
      <div
        style={{
          position: "relative",
          width: "fit-content",
          minWidth: u(166),
          height: u(66),
          padding: `0 ${u(26)}`,
          margin: `${u(22)} auto 0`,
          display: "grid",
          placeItems: "center",
        }}
      >
        <ThinOval
          className="kh-draw"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            color: "var(--inv-light)",
            ["--d" as string]: "0.5s",
          }}
        />
        <p
          className="kh-fade"
          style={{ ...txt(F.sans, 17, 1, { weight: 700 }), ["--d" as string]: "0.7s" }}
        >
          {ev.d}
          <sup style={{ fontSize: "0.6em" }}>{ordinal(ev.d)}</sup> {ev.month.toUpperCase()}, {ev.y}
        </p>
      </div>
      <Rule d="1.1s" />
    </Anim>
  );
}

/** Tombol WhatsApp panitia: pil bergaris tipis terang di atas hitam. */
export function WaPill({ c }: { c: { name: string; phone: string } }) {
  return (
    <a
      href={whatsappLink(c.phone)}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: u(8),
        minHeight: u(38),
        padding: `${u(6)} ${u(20)}`,
        borderRadius: 999,
        border: "1px solid rgb(244 242 236 / 0.7)",
        ...txt(F.sans, 11, 1.3, { color: "var(--inv-light)", weight: 700, ls: 1.4 }),
        textDecoration: "none",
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

function KliseHitamHosts() {
  const { inv } = useInvitation();
  if (isCouple(inv)) return null;
  const decor = occasionDecor(inv);
  const c = inv.data.celebrant;
  const organizers = decor.group ? decor.organizers : [];
  return (
    <Section id="profil" style={{ padding: `${u(40)} 0 ${u(70)}` }}>
      <Anim>
        <p className="kh-rise" style={txt(F.sans, 11, 1, { ls: 3.4, weight: 700 })}>
          HOSTED BY
        </p>
        {c.photo && (
          <div
            className="kh-dev"
            style={{
              position: "relative",
              width: u(200),
              height: u(240),
              margin: `${u(28)} auto 0`,
              overflow: "hidden",
              background: "#1a1a1a",
              ["--d" as string]: "0.2s",
            }}
          >
            <Image
              src={c.photo.url}
              alt={c.photo.alt ?? c.name}
              fill
              sizes="(max-width: 440px) 48vw, 210px"
              style={{
                objectFit: "cover",
                objectPosition: `${c.photo.focusX ?? 50}% ${c.photo.focusY ?? 30}%`,
                filter: "grayscale(1)",
              }}
            />
          </div>
        )}
        <h3
          className="kh-write"
          style={{
            ...txt(F.script, 36, 1.35),
            padding: `0 ${u(24)}`,
            marginTop: u(24),
            overflowWrap: "break-word",
            ["--dur" as string]: "1.3s",
            ["--d" as string]: "0.3s",
          }}
        >
          {c.name}
        </h3>
        <p
          className="kh-rise"
          style={{
            ...txt(F.sans, 10.5, 1.6, { color: "rgb(244 242 236 / 0.85)", ls: 2 }),
            marginTop: u(12),
            ["--d" as string]: "0.7s",
          }}
        >
          {decor.kicker}
        </p>
      </Anim>
      <DateBlock date={firstEvent(inv.data.events).date} />
      {organizers.length > 0 && (
        <Anim>
          <p
            className="kh-rise"
            style={{ ...txt(F.sans, 10.5, 1.6, { color: "rgb(244 242 236 / 0.85)", ls: 1 }) }}
          >
            Info &amp; konfirmasi panitia
          </p>
          <div
            className="kh-rise"
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: u(10),
              padding: `0 ${u(30)}`,
              marginTop: u(14),
              ["--d" as string]: "0.3s",
            }}
          >
            {organizers.map((o) => (
              <WaPill key={o.phone} c={o} />
            ))}
          </div>
        </Anim>
      )}
    </Section>
  );
}

export function KliseHitamCouple() {
  const { inv } = useInvitation();
  if (!isCouple(inv)) return <KliseHitamHosts />;
  const d = inv.data;
  const [a, b] = couple(d);
  return (
    <Section id="profil" style={{ padding: `${u(40)} 0 ${u(70)}` }}>
      <Name p={a} isBride={a === d.bride} />
      <DateBlock date={firstEvent(d.events).date} />
      <Name p={b} isBride={b === d.bride} />
    </Section>
  );
}
