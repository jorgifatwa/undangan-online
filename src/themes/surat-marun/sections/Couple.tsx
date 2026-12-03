"use client";

import Image from "next/image";

import { couple, displayFullName, parentsLines } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import type { Person } from "@/schemas/wedding";
import { instagramUrl } from "@/lib/links";
import { paperCard } from "../art/Ornaments";
import { EnterGroup, F, Section, txt, u } from "../canvas";

/**
 * Mempelai (section `profil`), mengikuti referensi: tiap orang satu PANEL
 * bersudut membulat dengan jarak marun di antaranya. Latar panel = foto
 * hitam-putih buram terang yang DIAM saat digulir (lapisan sticky setinggi
 * layar, dipotong panel) — jadi latar tidak terlihat ikut bergulir/berganti
 * di tengah; kartu bergulir di atasnya. Dua kartu tinggi berdampingan: kiri
 * kertas "The / BRIDE|GROOM" + nama besar marun + orang tua (+ Instagram),
 * kanan foto tajam berbingkai kertas.
 *
 * Catatan: `position: fixed` tidak bisa dipakai — kanvas memakai
 * container-type (containment) sehingga fixed terkunci ke kanvas; sticky +
 * `overflow: clip` (bukan hidden) tetap menempel pada area gulir.
 */
const PANEL_H = 940;
const CARD_TOP = 250;
const CARD_W = 180;
const CARD_H = 440;

function Person({ p, role }: { p: Person; role: "BRIDE" | "GROOM" }) {
  const name = displayFullName(p);
  const parents = parentsLines(
    p.childOrder,
    p.father,
    p.mother,
    role === "BRIDE" ? "Putri dari" : "Putra dari",
  );
  const ig = instagramUrl(p.instagram);
  const photo = p.photo;
  const pos = photo ? `${photo.focusX ?? 50}% ${photo.focusY ?? 30}%` : undefined;
  return (
    <div
      style={{
        position: "relative",
        height: u(PANEL_H),
        overflow: "clip",
        borderRadius: u(18),
        background: "#cfcdca",
      }}
    >
      {/* latar menempel (sticky) setinggi layar; margin negatif agar tidak memakan tempat */}
      <div
        aria-hidden
        style={{
          position: "sticky",
          top: 0,
          height: `min(100svh, ${u(PANEL_H)})`,
          marginBottom: `calc(-1 * min(100svh, ${u(PANEL_H)}))`,
          overflow: "hidden",
        }}
      >
        {photo && (
          <div
            style={{
              position: "absolute",
              inset: u(-30),
              // abu terang seperti referensi, juga untuk foto berlatar gelap
              filter: "grayscale(1) blur(11px) brightness(1.1) contrast(0.78)",
            }}
          >
            <Image
              src={photo.url}
              alt=""
              fill
              sizes="440px"
              style={{ objectFit: "cover", objectPosition: pos }}
            />
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "rgb(236 234 230 / 0.06)" }} />
      </div>

      <div
        style={{
          position: "relative",
          paddingTop: u(CARD_TOP),
          display: "flex",
          gap: u(15),
          justifyContent: "center",
        }}
      >
        {/* kartu kertas: The / BRIDE + nama + orang tua */}
        <div
          data-a="drop"
          style={{
            width: u(CARD_W),
            height: u(CARD_H),
            ...paperCard(),
            boxShadow: `0 ${u(4)} ${u(14)} rgb(0 0 0 / 0.22)`,
            padding: `${u(18)} ${u(8)} ${u(22)} ${u(8)}`,
            ["--drop-r" as string]: "-4deg",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ paddingLeft: u(6) }}>
            <p
              className="sm-write"
              style={{
                ...txt(F.script, 34, 1, { color: "var(--inv-bottle)", align: "left" }),
                marginLeft: 0,
                ["--d" as string]: "0.5s",
              }}
            >
              The
            </p>
            <p
              style={{
                ...txt(F.serif, 33, 1, { color: "var(--inv-bottle)", align: "left" }),
                marginTop: u(12),
                transform: "scaleY(1.18)",
                transformOrigin: "0 0",
              }}
            >
              {role}
            </p>
          </div>
          <div style={{ marginTop: "auto" }}>
            <h3
              style={{
                ...txt(F.serif, 23, 1.5, { color: "var(--inv-maroon)", align: "left" }),
                fontWeight: 600,
                overflowWrap: "anywhere",
                textWrap: "balance",
              }}
            >
              {name}
            </h3>
            {parents && (
              <p
                style={{
                  ...txt(F.sans, 8.4, 1.55, { color: "#4a3f3c", align: "left", ls: 0.6 }),
                  marginTop: u(16),
                  paddingLeft: u(2),
                }}
              >
                {parents.lead}
                <br />
                {parents.names}
              </p>
            )}
            {ig && (
              <a
                href={ig}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: u(10),
                  marginLeft: u(2),
                  padding: `${u(3)} ${u(10)}`,
                  border: "1px solid rgb(74 63 60 / 0.45)",
                  borderRadius: 999,
                  ...txt(F.sans, 8.4, 1.2, { color: "var(--inv-maroon)", align: "left" }),
                  textDecoration: "none",
                  pointerEvents: "auto",
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                @{p.instagram}
              </a>
            )}
          </div>
        </div>

        {/* kartu foto berbingkai kertas */}
        <div
          data-a="drop"
          style={{
            width: u(CARD_W),
            height: u(CARD_H),
            ...paperCard(),
            boxShadow: `0 ${u(4)} ${u(14)} rgb(0 0 0 / 0.22)`,
            padding: u(10),
            ["--d" as string]: "0.2s",
            ["--drop-r" as string]: "4deg",
          }}
        >
          <div
            className="sm-dev"
            style={{ position: "relative", width: "100%", height: "100%", background: "#d9d6d0" }}
          >
            {photo && (
              <Image
                src={photo.url}
                alt={photo.alt ?? name}
                fill
                // kotak tinggi-sempit: foto potret di-"cover" melebar ±2× lebar kotak
                sizes="(max-width: 440px) 84vw, 370px"
                style={{ objectFit: "cover", objectPosition: pos }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SuratMarunCouple() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const [a, b] = couple(d);
  const role = (p: typeof a) => (p === d.bride ? "BRIDE" : "GROOM");
  return (
    <Section id="profil" groups style={{ display: "flex", flexDirection: "column", gap: u(16) }}>
      <EnterGroup threshold={0.3}>
        <Person p={a} role={role(a)} />
      </EnterGroup>
      <EnterGroup threshold={0.3}>
        <Person p={b} role={role(b)} />
      </EnterGroup>
    </Section>
  );
}
