"use client";

import Image from "next/image";

import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { paperBg } from "../art/textures";
import { Anim, box, F, Section, txt, u } from "../canvas";
import { occasionDecor } from "../occasion";

/**
 * Galeri (Kliping Merah): satu kolase scrapbook hitam-putih — foto lanskap
 * berbingkai, foto tegak dengan catatan tulisan tangan miring di sampingnya,
 * kartu buku besar "WE ARE GETTING MARRIED", lalu dua foto bertumpuk dengan
 * pil tanggal dan kutipan QS Az-Zariyat 49. Potongan kolase "ditempel" satu
 * per satu (jatuh miring lalu mendarat), catatan & tulisan merah ditulis
 * bertahap, pil tanggal dicap.
 * Empat slot foto diisi galeri berurutan; bila kurang, dilengkapi foto lain
 * undangan (sampul, strip, penutup) tanpa mengulang selama masih ada.
 */
const NOTE =
  "This chapter feels really good. Every day, we continue to love each other more and more. Making memories with you is my favorite thing to do. Thank you for being my home.";
const QUOTE =
  "“Dan segala sesuatu Kami ciptakan berpasang-pasangan supaya kamu mengingat kebesaran Allah.”";
const QUOTE_SRC = "Surat Az-Dzariyyah, ayat 49";
/** Catatan tulisan tangan acara kelompok (reuni & komunitas). */
const GROUP_NOTE =
  "Years have passed, yet every memory with you all still feels like yesterday. Some friendships never fade. Let's meet again, laugh again, and make new stories together.";

function Shot({
  p,
  rect,
  sizes,
  z,
  d,
  r0,
}: {
  p?: Photo;
  rect: [number, number, number, number];
  sizes: string;
  z?: number;
  /** jeda (dtk) & kemiringan awal efek "ditempel" (km-drop) */
  d: number;
  r0: number;
}) {
  return (
    <div
      className="km-drop"
      style={{
        ...box(...rect),
        overflow: "hidden",
        background: "#2a2a2a",
        zIndex: z,
        ["--d" as string]: `${d}s`,
        ["--r0" as string]: `${r0}deg`,
      }}
    >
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
function LedgerCard({
  date,
  names,
  top,
  noun,
  big,
}: {
  date: string;
  names: string;
  top: number;
  /** label tengah "WEDDING" / "ENGAGEMENT" / "REUNION" / "GATHERING" */
  noun: string;
  /** dua baris tulisan merah, mis. ["WE ARE GETTING", "MARRIED"] */
  big: [string, string];
}) {
  const rule = (top: number): React.CSSProperties => ({
    ...box(20, top, 286, 0),
    borderTop: `${u(0.6)} solid #bdbdbd`,
  });
  const label = txt(F.mono, 6, 1, { color: "#777", ls: 0.6, align: "left" });
  const red = "var(--inv-red)";
  return (
    <div
      className="km-drop"
      style={{
        ["--d" as string]: "0.1s",
        ["--r0" as string]: "5deg",
        ...box(52, top, 326, 254),
        ...paperBg("var(--inv-paper-note, #efeee9)"),
        boxShadow: `0 ${u(1)} ${u(3)} rgb(0 0 0 / 0.06)`,
      }}
    >
      <span aria-hidden style={rule(21)} />
      <span style={{ ...box(20, 24), ...label }}>THE</span>
      <span style={{ ...box(noun.length > 7 ? 205 : 225, 24), ...label }}>{noun}</span>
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
        className="km-write"
        style={{
          ...box(0, 140, 326),
          ...txt(F.hand, 20, 33, { color: red, ls: 1.5 }),
          transform: "rotate(-4deg)",
          ["--d" as string]: "0.9s",
          ["--dur" as string]: "1.3s",
        }}
      >
        {big[0]}
        <br />
        {big[1]}
      </p>
    </div>
  );
}

export function KlipingMerahGallery() {
  const { inv } = useInvitation();
  const d = inv.data;
  if (d.gallery.length === 0) return null;
  const decor = occasionDecor(inv);
  const ev = firstEvent(d.events);
  // urutan: galeri dulu, lalu foto lain undangan; buang duplikat URL
  const pool: Photo[] = [];
  const extra = isCouple(inv)
    ? [inv.data.photos.cover, ...inv.data.photos.strip, inv.data.photos.closing]
    : [inv.data.celebrant.photo, inv.data.closingPhoto];
  for (const p of [...d.gallery, ...extra]) {
    if (p && !pool.some((q) => q.url === p.url)) pool.push(p);
  }
  // bingkai pertama lanskap (280 × 145): dahulukan foto lanskap bila ada supaya
  // foto tegak tidak terpotong kepalanya
  const wideAt = pool.findIndex((p) => p.width && p.height && p.width / p.height > 1.1);
  if (wideAt > 0) pool.unshift(...pool.splice(wideAt, 1));
  const pick = (i: number) => pool[i % pool.length];
  const wideFirst = !!(pool[0]?.width && pool[0].height && pool[0].width / pool[0].height > 1.1);
  const [y, m, day] = ev.date.split("-");
  const date = `${day}.${m}.${y.slice(2)}`;
  let names: string;
  let note = NOTE;
  let quote: [string, string] = [QUOTE, QUOTE_SRC];
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    names = `${shortName(a)} & ${shortName(b)}`.toUpperCase();
  } else {
    names = (decor.group ? decor.title : inv.data.celebrant.name).toUpperCase();
    note = GROUP_NOTE;
    // kutipan pasangan (Az-Zariyat 49) diganti nama acara & tempat
    quote = [ev.name, ev.venueName ?? ""];
  }
  const big: [string, string] = decor.group
    ? ["SEE YOU", "THERE!"]
    : ["WE ARE GETTING", decor.state];
  const script = (size: number) => txt(F.script, size, 1.45, { color: "#333", align: "left" });

  return (
    <Section id="galeri" height={1295}>
      {/* tiga pita, masing-masing dipicu saat terlihat; potongan ditempel bergiliran */}
      <Anim kind="group" style={box(0, 0, 430, 500)}>
        {/* 1. foto lanskap dalam bingkai krem */}
        <div className="km-drop" style={{ ...box(0, 0, 430, 240), ["--r0" as string]: "-6deg" }}>
          <div
            style={{
              ...box(62, 55, 308, 167),
              background: "#e9e5dd",
              borderRadius: u(6),
              boxShadow: `0 ${u(3)} ${u(10)} rgb(0 0 0 / 0.18)`,
            }}
          />
          <div style={{ ...box(75, 66, 280, 145), overflow: "hidden", background: "#2a2a2a" }}>
            {pick(0) && (
              <Image
                src={pick(0).url}
                alt={pick(0).alt ?? ""}
                fill
                sizes="(max-width: 440px) 66vw, 290px"
                style={{
                  objectFit: "cover",
                  objectPosition: `${pick(0).focusX ?? 50}% ${pick(0).focusY ?? (wideFirst ? 20 : 15)}%`,
                  filter: "grayscale(1)",
                }}
              />
            )}
          </div>
        </div>
        {/* 2. foto tegak + catatan tulisan tangan diputar (dibaca dari bawah ke atas) */}
        <Shot
          p={pick(1)}
          rect={[62, 240, 234, 242]}
          sizes="(max-width: 440px) 55vw, 240px"
          d={0.4}
          r0={5}
        />
        <p
          className="km-write"
          style={{
            ...box(206, 330, 248, 60),
            ...txt(F.script, 10.6, 15, { color: "#333", align: "left" }),
            transform: "rotate(-90deg)",
            ["--d" as string]: "0.9s",
            ["--dur" as string]: "1.8s",
          }}
        >
          {note}
        </p>
      </Anim>
      {/* 3. kartu buku besar */}
      <Anim kind="group" style={box(0, 500, 430, 290)}>
        <LedgerCard date={date} names={names} top={16} noun={decor.noun} big={big} />
      </Anim>
      {/* 4. dua foto bertumpuk + pil tanggal (dicap) + kutipan */}
      <Anim kind="group" style={box(0, 790, 430, 505)}>
        <Shot
          p={pick(2)}
          rect={[46, 13, 224, 224]}
          sizes="(max-width: 440px) 53vw, 230px"
          d={0}
          r0={-6}
        />
        <Shot
          p={pick(3)}
          rect={[160, 116, 223, 330]}
          sizes="(max-width: 440px) 53vw, 230px"
          z={1}
          d={0.4}
          r0={6}
        />
        <span
          className="km-stamp"
          style={{
            ...box(349, 16, 34, 13),
            borderRadius: 999,
            background: "var(--inv-red)",
            display: "grid",
            placeItems: "center",
            ...txt(F.mono, 6, 1, { color: "#fff" }),
            ["--d" as string]: "1.1s",
            ["--r" as string]: "-4deg",
          }}
        >
          {date}
        </span>
        <div className="km-fade" style={{ ...box(50, 255, 100), ["--d" as string]: "0.9s" }}>
          <p style={script(11)}>{quote[0]}</p>
          {quote[1] && <p style={{ ...script(11), marginTop: u(14) }}>{quote[1]}</p>}
        </div>
      </Anim>
    </Section>
  );
}
