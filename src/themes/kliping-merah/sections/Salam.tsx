"use client";

import Image from "next/image";

import { firstEvent } from "@/lib/datetime";
import type { Photo } from "@/schemas/common";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { occasionDecor } from "../occasion";
import { Anim, box, F, Section, txt, u } from "../canvas";

/**
 * Salam (Kliping Merah): potret belah dua hitam-putih — mempelai pertama di
 * kiri, mempelai kedua di kanan, bertemu di garis tengah — dengan "THE DAY",
 * nama panggilan, "ARE TYING THE KNOT" dan tanggal di tengah; tumbuh dari
 * titik (Anim grow 2,5 s). Di bawahnya bismillah (gaya salam islami) dan
 * "We invite you to join our wedding" bergaya mesin ketik.
 * Lamaran: "are getting engaged" + "…our engagement". Reuni & komunitas: dua
 * foto galeri, nama kelompok + "let's get together", lalu teks pembuka.
 */
const BISMILLAH = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ";

function Half({
  p,
  left,
  sizes,
  className,
  h = 498,
  bg = "#1b1b1b",
}: {
  p?: Photo;
  left: number;
  sizes: string;
  className?: string;
  h?: number;
  bg?: string;
}) {
  return (
    <div
      className={className}
      style={{ ...box(left, 0, 198, h), overflow: "hidden", background: bg }}
    >
      {p && (
        <Image
          src={p.url}
          alt={p.alt ?? ""}
          fill
          sizes={sizes}
          style={{
            objectFit: "cover",
            objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%`,
            filter: "grayscale(1)",
          }}
        />
      )}
    </div>
  );
}

export function KlipingMerahSalam() {
  const { inv } = useInvitation();
  const opening = useThemeCopy("opening");
  const decor = occasionDecor(inv);
  const d = inv.data;
  const ev = firstEvent(d.events);
  const [y, m, day] = ev.date.split("-");
  const islami = d.greeting?.style === "islami";
  let pa: Photo | undefined;
  let pb: Photo | undefined;
  let who: string;
  let action: string;
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    pa = a.photo ?? inv.data.photos.strip[0] ?? inv.data.photos.cover;
    pb = b.photo ?? inv.data.photos.strip[1] ?? inv.data.photos.cover;
    who = `${shortName(a)} & ${shortName(b)}`;
    action = decor.lamaran ? "are getting engaged" : "are tying the knot";
  } else {
    const pool = [inv.data.celebrant.photo, ...inv.data.gallery].filter(Boolean) as Photo[];
    pa = pool[0];
    pb = pool[1] ?? pool[0];
    who = decor.group ? decor.title : "";
    action = "let's get together";
  }
  const white = "#ffffff";
  // kelompok tanpa foto: dua potongan kartu merah yang lebih pendek (bukan blok hitam kosong)
  const compact = decor.group && !pa;
  const H = compact ? 300 : 498;
  const bg = compact ? "var(--inv-red)" : "#1b1b1b";
  const sizes = "(max-width: 440px) 46vw, 200px";

  return (
    <Section id="salam" minHeight={compact ? 0 : 660} style={{ paddingBottom: u(40) }}>
      <Anim kind="group" style={{ position: "relative", height: u(H + 22), paddingTop: u(22) }}>
        <div
          style={{
            position: "relative",
            width: u(398),
            height: u(H),
            marginLeft: u(16),
          }}
        >
          {/* garis belah tipis abu di antara dua foto (muncul saat keduanya bertemu) */}
          <span
            aria-hidden
            className="km-fade"
            style={{
              ...box(196, 0, 6, H),
              background: compact ? "var(--inv-paper)" : "#5a5a5a",
              ["--d" as string]: "0.8s",
            }}
          />
          {/* dua potongan kliping masuk dari kiri & kanan lalu bertemu di tengah */}
          <Half p={pa} left={0} sizes={sizes} className="km-from-l" h={H} bg={bg} />
          <Half p={pb} left={200} sizes={sizes} className="km-from-r" h={H} bg={bg} />
          {/* teks di tengah, di atas garis belah */}
          <div
            className="km-pop"
            style={{
              ["--d" as string]: "1s",
              position: "absolute",
              left: 0,
              right: 0,
              top: u(H / 2 - 33),
              textAlign: "center",
              textShadow: "0 1px 6px rgb(0 0 0 / 0.45)",
            }}
          >
            <p style={{ ...txt(F.sans, 9.5, 1, { color: white, weight: 700, ls: 3.5 }) }}>
              THE DAY
            </p>
            <p
              style={{
                ...txt(F.sans, 6, 1.6, { color: white, ls: 1.5 }),
                marginTop: u(12),
                textTransform: "uppercase",
              }}
            >
              {who}
              <br />
              {action}
            </p>
            <span
              aria-hidden
              style={{
                display: "block",
                width: u(10),
                height: 1,
                background: "rgb(255 255 255 / 0.6)",
                margin: `${u(4)} auto`,
              }}
            />
            <p style={txt(F.sans, 6.5, 1.2, { color: white, ls: 1 })}>
              {day}.{m}.{y.slice(2)}
            </p>
          </div>
        </div>
      </Anim>

      {islami && (
        <p
          lang="ar"
          dir="rtl"
          style={{ ...txt(F.arab, 22, 1.6, { color: "#111" }), marginTop: u(32) }}
        >
          {BISMILLAH}
        </p>
      )}
      {decor.group ? (
        <p
          style={{
            ...txt(F.type, 11.5, 18, { ls: 1 }),
            margin: `${u(islami ? 14 : 40)} ${u(48)} 0`,
            whiteSpace: "pre-line",
          }}
        >
          {d.greeting?.openingText ?? opening}
        </p>
      ) : (
        <p
          style={{
            ...txt(F.type, 11.5, 1.4, { ls: 1 }),
            marginTop: u(islami ? 14 : 40),
          }}
        >
          We invite you to join our {decor.noun.toLowerCase()}
        </p>
      )}
    </Section>
  );
}
