"use client";

import Image from "next/image";

import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { paperBg } from "../art/textures";
import { Anim, box, F, Section, txt, u } from "../canvas";

/**
 * Galeri (Kliping Merah): satu kolase scrapbook hitam-putih — foto lanskap
 * berbingkai, foto tegak dengan catatan tulisan tangan miring di sampingnya,
 * kartu buku besar "WE ARE GETTING MARRIED", lalu dua foto bertumpuk dengan
 * pil tanggal dan kutipan QS Az-Zariyat 49. Seluruh kolase berayun masuk.
 * Empat slot foto diisi galeri berurutan; bila kurang, dilengkapi foto lain
 * undangan (sampul, strip, penutup) tanpa mengulang selama masih ada.
 */
const NOTE =
  "This chapter feels really good. Every day, we continue to love each other more and more. Making memories with you is my favorite thing to do. Thank you for being my home.";
const QUOTE =
  "“Dan segala sesuatu Kami ciptakan berpasang-pasangan supaya kamu mengingat kebesaran Allah.”";
const QUOTE_SRC = "Surat Az-Dzariyyah, ayat 49";

function Shot({
  p,
  rect,
  sizes,
  z,
}: {
  p?: Photo;
  rect: [number, number, number, number];
  sizes: string;
  z?: number;
}) {
  return (
    <div style={{ ...box(...rect), overflow: "hidden", background: "#2a2a2a", zIndex: z }}>
      {p && (
        <Image
          src={p.url}
          alt={p.alt ?? ""}
          fill
          sizes={sizes}
          style={{
            objectFit: "cover",
            objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 40}%`,
            filter: "grayscale(1)",
          }}
        />
      )}
    </div>
  );
}

/** Kartu buku besar (ledger) bergaris tipis. Koordinat relatif kartu 326 × 254. */
function LedgerCard({ date, names }: { date: string; names: string }) {
  const rule = (top: number): React.CSSProperties => ({
    ...box(20, top, 286, 0),
    borderTop: `${u(0.6)} solid #bdbdbd`,
  });
  const label = txt(F.mono, 6, 1, { color: "#777", ls: 0.6, align: "left" });
  const red = "var(--inv-red)";
  return (
    <div
      style={{
        ...box(52, 516, 326, 254),
        ...paperBg("var(--inv-paper-note, #efeee9)"),
        boxShadow: `0 ${u(1)} ${u(3)} rgb(0 0 0 / 0.06)`,
      }}
    >
      <span aria-hidden style={rule(21)} />
      <span style={{ ...box(20, 24), ...label }}>THE</span>
      <span style={{ ...box(225, 24), ...label }}>WEDDING</span>
      <span aria-hidden style={rule(44)} />
      <span style={{ ...box(20, 48), ...label }}>OF</span>
      <span aria-hidden style={rule(68)} />
      <p style={{ ...box(0, 46, 326), ...txt(F.hand, 21, 1, { color: red, ls: 1.5 }) }}>{date}</p>
      {/* tabel dalam dengan dua garis tegak */}
      <div aria-hidden style={{ ...box(20, 88, 286, 144), border: `${u(0.6)} solid #bdbdbd` }} />
      <span aria-hidden style={{ ...box(66, 88, 0, 144), borderLeft: `${u(0.6)} solid #bdbdbd` }} />
      <span
        aria-hidden
        style={{ ...box(225, 88, 0, 144), borderLeft: `${u(0.6)} solid #bdbdbd` }}
      />
      <p style={{ ...box(66, 100, 159), ...txt(F.mono, 6, 1, { color: "#777", ls: 0.8 }) }}>
        {names}
      </p>
      <p
        style={{
          ...box(0, 140, 326),
          ...txt(F.hand, 20, 33, { color: red, ls: 1.5 }),
          transform: "rotate(-4deg)",
        }}
      >
        WE ARE GETTING
        <br />
        MARRIED
      </p>
    </div>
  );
}

export function KlipingMerahGallery() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  if (d.gallery.length === 0) return null;
  // urutan: galeri dulu, lalu foto lain undangan; buang duplikat URL
  const pool: Photo[] = [];
  for (const p of [...d.gallery, d.photos.cover, ...d.photos.strip, d.photos.closing]) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  const pick = (i: number) => pool[i % pool.length];
  const [a, b] = couple(d);
  const [y, m, day] = firstEvent(d.events).date.split("-");
  const date = `${day}.${m}.${y.slice(2)}`;
  const names = `${shortName(a)} & ${shortName(b)}`.toUpperCase();
  const script = (size: number) => txt(F.script, size, 1.45, { color: "#333", align: "left" });

  return (
    <Section id="galeri" height={1295}>
      <Anim kind="swing" style={{ position: "absolute", inset: 0 }} innerStyle={{ height: "100%" }}>
        {/* 1. foto lanskap dalam bingkai krem */}
        <div
          style={{
            ...box(62, 55, 308, 167),
            background: "#e9e5dd",
            borderRadius: u(6),
            boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.18)`,
          }}
        />
        <Shot p={pick(0)} rect={[75, 66, 280, 145]} sizes="(max-width: 440px) 66vw, 290px" />
        {/* 2. foto tegak + catatan tulisan tangan diputar (dibaca dari bawah ke atas) */}
        <Shot p={pick(1)} rect={[62, 240, 234, 242]} sizes="(max-width: 440px) 55vw, 240px" />
        <p
          style={{
            ...box(206, 330, 248, 60),
            ...txt(F.script, 10.6, 15, { color: "#333", align: "left" }),
            transform: "rotate(-90deg)",
          }}
        >
          {NOTE}
        </p>
        {/* 3. kartu buku besar */}
        <LedgerCard date={date} names={names} />
        {/* 4. dua foto bertumpuk + pil tanggal + kutipan */}
        <Shot p={pick(2)} rect={[46, 803, 224, 224]} sizes="(max-width: 440px) 53vw, 230px" />
        <Shot
          p={pick(3)}
          rect={[160, 906, 223, 330]}
          sizes="(max-width: 440px) 53vw, 230px"
          z={1}
        />
        <span
          style={{
            ...box(349, 806, 34, 13),
            borderRadius: 999,
            background: "var(--inv-red)",
            display: "grid",
            placeItems: "center",
            ...txt(F.mono, 6, 1, { color: "#fff" }),
          }}
        >
          {date}
        </span>
        <div style={{ ...box(50, 1045, 100) }}>
          <p style={script(11)}>{QUOTE}</p>
          <p style={{ ...script(11), marginTop: u(14) }}>{QUOTE_SRC}</p>
        </div>
      </Anim>
    </Section>
  );
}
