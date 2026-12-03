"use client";

import { firstEvent } from "@/lib/datetime";
import type { Person } from "@/schemas/wedding";

import { couple, displayFullName, parentNames } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { ThinOval } from "../art/Ornaments";
import { Anim, F, Section, txt, u } from "../canvas";
import { ordinal, parts } from "../date";

/**
 * Profil (Klise Hitam): nama mempelai pertama huruf sambung besar + orang
 * tua, garis tegak tipis, hari ("Saturday") serif, tanggal tebal di dalam
 * oval garis tipis, garis tegak, lalu mempelai kedua. Semua rata tengah.
 * Animasi: nama ditulis kiri → kanan, orang tua naik, garis tumbuh dari atas,
 * oval digambar mengelilingi tanggal.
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

export function KliseHitamCouple() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const [a, b] = couple(d);
  const ev = parts(firstEvent(d.events).date);
  return (
    <Section id="profil" style={{ padding: `${u(40)} 0 ${u(70)}` }}>
      <Name p={a} isBride={a === d.bride} />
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
            <sup style={{ fontSize: "0.6em" }}>{ordinal(ev.d)}</sup> {ev.month.toUpperCase()},{" "}
            {ev.y}
          </p>
        </div>
        <Rule d="1.1s" />
      </Anim>
      <Name p={b} isBride={b === d.bride} />
    </Section>
  );
}
