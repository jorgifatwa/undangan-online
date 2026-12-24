"use client";

import Image from "next/image";

import type { Person } from "@/schemas/wedding";
import { isCouple } from "@/schemas/sections";

import { couple, displayFullName, parentNames } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { Anim, F, Section, txt, u } from "../canvas";
import { KlipingMerahHosts } from "./Group";

/**
 * Profil (Kliping Merah): dua blok asimetris. Mempelai pertama: nama lengkap
 * merah bergaya huruf tangan di kiri + orang tua (rata kanan), polaroid miring
 * hitam-putih di kanan — bergeser masuk dari kiri. "&" skrip merah. Mempelai
 * kedua dicerminkan (polaroid kiri, teks rata kiri). Animasi: polaroid
 * "dilempar" ke meja dari sisinya, nama ditulis bertahap, orang tua menyusul,
 * "&" digoreskan.
 */
const red = "var(--inv-red)";

export function Polaroid({
  p,
  tilt,
  name,
  dir,
}: {
  p: Pick<Person, "photo">;
  tilt: number;
  name: string;
  /** arah datang lemparan: 1 = dari kanan, -1 = dari kiri */
  dir: 1 | -1;
}) {
  const photo = p.photo;
  return (
    <div className="km-toss" style={{ ["--dir" as string]: dir, flexShrink: 0 }}>
      <div
        style={{
          width: u(165),
          padding: `${u(4)} ${u(4)} ${u(48)}`,
          background: "#f7f7f5",
          boxShadow: `0 ${u(4)} ${u(12)} rgb(0 0 0 / 0.25)`,
          transform: `rotate(${tilt}deg)`,
          flexShrink: 0,
        }}
      >
        <div style={{ position: "relative", width: "100%", height: u(182), background: "#222" }}>
          {photo && (
            <Image
              src={photo.url}
              alt={photo.alt ?? name}
              fill
              sizes="(max-width: 440px) 40vw, 180px"
              style={{
                objectFit: "cover",
                objectPosition: `${photo.focusX ?? 50}% ${photo.focusY ?? 30}%`,
                filter: "grayscale(1)",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Info({
  p,
  role,
  align,
  isBride,
}: {
  p: Person;
  role: "a" | "b";
  align: "left" | "right";
  isBride: boolean;
}) {
  // nama kapital seperti referensi; gelar tetap ditulis apa adanya (S.Ds., bukan S.DS.)
  const full = displayFullName({ ...p, title: undefined }).toUpperCase();
  const name = p.title ? `${full}, ${p.title}` : full;
  const names = parentNames(p.father, p.mother);
  // Short Stack lebar: kata > 7 huruf tidak muat di kolom 121 px → kecilkan agar
  // kata utuh (tidak dipotong di tengah); pemotongan kata hanya cadangan terakhir.
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  const size = longest > 7 ? Math.max(14, (22 * 7.5) / longest) : 22;
  const lead = p.childOrder ? `${p.childOrder} dari` : isBride ? "Putri dari" : "Putra dari";
  return (
    // blok kiri: nama & orang tua rata kanan, berakhir ±30 px sebelum polaroid (referensi x 188)
    <div style={{ width: u(role === "a" ? 150 : 160), paddingRight: role === "a" ? u(29) : 0 }}>
      <h3
        className="km-write"
        style={{
          ["--d" as string]: "0.55s",
          ["--dur" as string]: "1.4s",
          ...txt(F.hand, size, (40 * size) / 22, { color: red, ls: (2 * size) / 22, align }),
          overflowWrap: "break-word",
        }}
      >
        {name}
      </h3>
      {names.length > 0 && (
        <p
          className="km-pop"
          style={{
            ["--d" as string]: "1.6s",
            ...txt(F.mono, 8.5, 19, { color: red, align }),
            marginTop: u(42),
          }}
        >
          {lead}
          <br />
          {names[0]}
          {names[1] && (
            <>
              <br />
              &amp; {names[1]}
            </>
          )}
        </p>
      )}
    </div>
  );
}

export function KlipingMerahCouple() {
  const { inv } = useInvitation();
  if (!isCouple(inv)) return <KlipingMerahHosts />;
  const d = inv.data;
  const [a, b] = couple(d);
  return (
    <Section id="profil" style={{ paddingBottom: u(40) }}>
      <Anim kind="group">
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            padding: `${u(30)} ${u(45)} 0 ${u(67)}`,
          }}
        >
          <div style={{ paddingTop: u(32) }}>
            <Info p={a} role="a" align="right" isBride={a === d.bride} />
          </div>
          <Polaroid p={a} tilt={2} name={displayFullName(a)} dir={1} />
        </div>
      </Anim>

      <Anim kind="group">
        <p
          aria-hidden
          className="km-write"
          style={{
            ...txt(F.script, 34, 1, { color: red }),
            margin: `${u(26)} auto ${u(18)}`,
            width: "fit-content",
            ["--d" as string]: "0.2s",
            ["--dur" as string]: "0.7s",
          }}
        >
          &amp;
        </p>
      </Anim>

      <Anim kind="group">
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: u(38),
            padding: `0 ${u(20)} 0 ${u(45)}`,
          }}
        >
          <Polaroid p={b} tilt={-1.2} name={displayFullName(b)} dir={-1} />
          <div style={{ paddingTop: u(36) }}>
            <Info p={b} role="b" align="left" isBride={b === d.bride} />
          </div>
        </div>
      </Anim>
    </Section>
  );
}
