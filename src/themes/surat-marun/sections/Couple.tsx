"use client";

import Image from "next/image";

import { couple, displayFullName, parentsLines } from "../../_shared/format";
import { whatsappLink } from "../../_shared/hooks";
import { useInvitation } from "../../_shared/runtime/context";
import type { Photo } from "@/schemas/common";
import type { Person } from "@/schemas/wedding";
import { instagramUrl } from "@/lib/links";
import { isCouple } from "@/schemas/sections";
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
 * Reuni & komunitas: satu panel "The / HOSTS" berisi nama kelompok, foto
 * kelompok, dan pil WhatsApp panitia.
 */
const PANEL_H = 940;
const CARD_TOP = 250;
const CARD_W = 180;
const CARD_H = 440;

function Person({ p, role }: { p: Person; role: "BRIDE" | "GROOM" }) {
  const parents = parentsLines(
    p.childOrder,
    p.father,
    p.mother,
    role === "BRIDE" ? "Putri dari" : "Putra dari",
  );
  return (
    <Panel
      label={role}
      name={displayFullName(p)}
      photo={p.photo}
      parents={parents}
      instagram={p.instagram}
    />
  );
}

/** Pil WhatsApp panitia (gaya pil Instagram kartu profil). */
export function WaPill({
  c,
  style,
}: {
  c: { name: string; phone: string };
  style?: React.CSSProperties;
}) {
  return (
    <a
      href={whatsappLink(c.phone)}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: u(5),
        padding: `${u(4)} ${u(10)}`,
        border: "1px solid rgb(74 63 60 / 0.45)",
        borderRadius: 999,
        ...txt(F.sans, 8.4, 1.2, { color: "var(--inv-maroon)", align: "left" }),
        textDecoration: "none",
        pointerEvents: "auto",
        maxWidth: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <svg aria-hidden viewBox="0 0 24 24" style={{ width: u(9), height: u(9), flexShrink: 0 }}>
        <path
          fill="currentColor"
          d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.6 11.6 0 0 1-4.6-4c-.3-.5-1-1.5-1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z"
        />
      </svg>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</span>
    </a>
  );
}

function Panel({
  label,
  name,
  photo,
  parents,
  instagram,
  contacts = [],
  single = false,
}: {
  label: string;
  name: string;
  photo?: Photo;
  parents?: { lead: string; names: string } | null;
  instagram?: string;
  contacts?: readonly { name: string; phone: string }[];
  /** satu kartu kertas lebar tanpa kartu foto (kelompok tanpa foto) */
  single?: boolean;
}) {
  const ig = instagramUrl(instagram);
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
            width: u(single ? CARD_W * 2 + 15 : CARD_W),
            height: u(CARD_H),
            ...paperCard(),
            boxShadow: `0 ${u(4)} ${u(14)} rgb(0 0 0 / 0.22)`,
            padding: single ? `${u(22)} ${u(20)} ${u(26)}` : `${u(18)} ${u(8)} ${u(22)} ${u(8)}`,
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
              {label}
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
                @{instagram}
              </a>
            )}
            {contacts.length > 0 && (
              <div style={{ marginTop: u(14) }}>
                <p
                  style={{
                    ...txt(F.sans, 7.6, 1.4, { color: "#4a3f3c", align: "left", ls: 0.6 }),
                    paddingLeft: u(2),
                  }}
                >
                  Info &amp; konfirmasi panitia:
                </p>
                <div style={{ display: "grid", gap: u(6), marginTop: u(6), justifyItems: "start" }}>
                  {contacts.map((c) => (
                    <WaPill key={c.phone} c={c} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {!single && (
          <>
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
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  background: "#d9d6d0",
                }}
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
          </>
        )}
      </div>
    </div>
  );
}

export function SuratMarunCouple() {
  const { inv } = useInvitation();
  if (!isCouple(inv)) {
    const c = inv.data.celebrant;
    const contacts =
      inv.eventType === "REUNI" || inv.eventType === "KOMUNITAS" ? inv.data.organizers : [];
    return (
      <Section id="profil" groups>
        <EnterGroup threshold={0.3}>
          <Panel
            label="HOSTS"
            name={c.name}
            photo={c.photo ?? inv.data.gallery[0]}
            contacts={contacts}
            single={!(c.photo ?? inv.data.gallery[0])}
          />
        </EnterGroup>
      </Section>
    );
  }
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
