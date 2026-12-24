"use client";

import Image from "next/image";

import { firstEvent } from "@/lib/datetime";
import { isCouple } from "@/schemas/sections";

import { couple, shortName } from "../../_shared/format";
import { useInvitation } from "../../_shared/runtime/context";
import { useThemeCopy } from "../../_shared/runtime/useThemeCopy";
import { occasionDecor } from "../occasion";
import { quiltCard, StitchFrame } from "../art/Ornaments";
import rendaOval from "../art/renda-oval.webp";
import { F, Section, txt, u } from "../canvas";

/**
 * Pembuka (section `ayat`, marun): kartu krem berjahit "WE ARE / GETTING /
 * Married" + tanggal; foto dengan keterangan kiri ("NAMA & NAMA") & kanan
 * ("LOVE LOCKED"); ayat (terjemahan); renda oval rajut (art/renda-oval.webp,
 * gambar dari pemilik, tulisan aslinya dihapus) berisi nama; "The honour of
 * your presence is requested at the wedding of".
 * Lamaran: "Engaged" & "the engagement of". Reuni & komunitas: "Together",
 * nama kelompok di renda, "Together / Again", ayat hanya bila diisi, lalu teks
 * pembuka jenis acara.
 */
const DEFAULT_AYAT =
  "And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy. Indeed in that are signs for a people who give thought.";

const caps = (size: number, ls = 2.4): React.CSSProperties => ({
  ...txt(F.sans, size, 1.55, { color: "var(--inv-cream)", ls }),
  textTransform: "uppercase",
});

export function SuratMarunOpening() {
  const { inv } = useInvitation();
  const opening = useThemeCopy("opening");
  const decor = occasionDecor(inv);
  const d = inv.data;
  const ev = firstEvent(d.events);
  const [y, m, day] = ev.date.split("-");
  let photo1, photo2;
  let names: string;
  if (isCouple(inv)) {
    const [a, b] = couple(inv.data);
    photo1 = inv.data.photos.strip[0] ?? inv.data.photos.cover;
    photo2 = inv.data.photos.strip[1] ?? inv.data.photos.cover;
    names = `${shortName(a)} & ${shortName(b)}`;
  } else {
    photo1 = inv.data.celebrant.photo ?? d.gallery[0];
    photo2 = d.gallery[1] ?? d.gallery[0] ?? inv.data.celebrant.photo;
    names = decor.group ? decor.title : inv.data.celebrant.name;
  }
  const q = d.quote;
  // ayat bawaan (QS Ar-Rum 21) khusus pasangan
  const ayat = q?.translation ?? (decor.group ? undefined : DEFAULT_AYAT);
  const word = decor.group ? "Together" : decor.lamaran ? "Engaged" : "Married";
  const of = decor.group ? `the ${decor.noun.toLowerCase()} of` : decor.kicker.toLowerCase();

  return (
    <Section id="ayat" style={{ paddingBottom: u(56) }}>
      {/* kartu "We are getting married" */}
      <div
        data-a
        style={{
          position: "relative",
          width: u(306),
          height: u(406),
          // tanpa foto kecil: isi kartu digeser ke tengah
          paddingTop: u(photo1 ? 72 : 134),
          margin: `${u(64)} auto 0`,
          ...quiltCard(10, false),
          textAlign: "center",
        }}
      >
        {/* jahitan tepi "dijahit" berkeliling saat kartu muncul */}
        <StitchFrame inset={14} />
        {photo1 && (
          <div
            className="sm-dev"
            style={{ position: "relative", width: u(90), height: u(90), margin: "0 auto" }}
          >
            <Image
              src={photo1.url}
              alt={photo1.alt ?? ""}
              fill
              sizes="100px"
              style={{
                objectFit: "cover",
                objectPosition: `${photo1.focusX ?? 50}% ${photo1.focusY ?? 30}%`,
              }}
            />
          </div>
        )}
        <p
          style={{
            ...txt(F.sans, 9, 1.4, { color: "var(--inv-ink)", ls: 1.4 }),
            marginTop: u(34),
            fontWeight: 600,
          }}
        >
          WE ARE
        </p>
        <p
          style={{
            ...txt(F.serif, 38, 1, { color: "var(--inv-ink)" }),
            marginTop: u(14),
            transform: "scaleY(1.15)",
          }}
        >
          GETTING
        </p>
        <p
          className="sm-write"
          style={{
            ...txt(F.script, 34, 1, { color: "var(--inv-ink)" }),
            marginTop: u(-2),
            transform: "rotate(-8deg)",
            ["--d" as string]: "0.5s",
          }}
        >
          {word}
        </p>
        <p
          style={{
            ...txt(F.sans, 8.5, 1.4, { color: "var(--inv-ink)", ls: 0.6 }),
            marginTop: u(16),
          }}
        >
          {day}.{m}.{y.slice(2)}
        </p>
      </div>

      {/* foto berketerangan */}
      {photo2 && (
        <div data-a style={{ position: "relative", height: u(240), marginTop: u(70) }}>
          <p
            style={{
              ...caps(6.5, 0.6),
              position: "absolute",
              left: u(36),
              top: u(110),
              width: u(70),
              lineHeight: 1.3,
            }}
          >
            {names}
          </p>
          <div
            className="sm-dev"
            style={{ position: "absolute", left: u(132), top: 0, width: u(166), height: u(240) }}
          >
            <Image
              src={photo2.url}
              alt={photo2.alt ?? ""}
              fill
              sizes="(max-width: 440px) 40vw, 180px"
              style={{
                objectFit: "cover",
                objectPosition: `${photo2.focusX ?? 50}% ${photo2.focusY ?? 40}%`,
              }}
            />
          </div>
          <p
            style={{
              ...caps(6.5, 0.6),
              position: "absolute",
              right: u(36),
              top: u(110),
              width: u(70),
              lineHeight: 1.3,
            }}
          >
            {decor.group ? "Together" : "Love"}
            <br />
            {decor.group ? "Again" : "Locked"}
          </p>
        </div>
      )}

      {ayat && (
        <p
          data-a
          style={{
            ...txt(F.serif, 12.4, 1.55, { italic: true, color: "var(--inv-cream)" }),
            margin: `${u(36)} ${u(70)} 0`,
            ["--d" as string]: "0.1s",
          }}
        >
          &ldquo;{ayat}&rdquo;
          {q?.source && (
            <>
              <br />
              <span style={{ fontStyle: "normal", fontSize: "0.85em" }}>— {q.source}</span>
            </>
          )}
        </p>
      )}

      {/* renda oval rajut (foto, latar transparan) berisi nama */}
      <div
        data-a
        style={{
          position: "relative",
          width: u(300),
          aspectRatio: `${rendaOval.width} / ${rendaOval.height}`,
          margin: `${u(36)} auto 0`,
          filter: `drop-shadow(0 ${u(4)} ${u(10)} rgb(0 0 0 / 0.35))`,
        }}
      >
        <Image src={rendaOval} alt="" fill sizes="(max-width: 440px) 70vw, 300px" />
        {/* isi di dalam kain oval (±62% × 52% lebar/tinggi gambar) */}
        <div
          style={{
            position: "absolute",
            left: "19%",
            right: "19%",
            top: "24%",
            bottom: "24%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <p
            style={{
              ...txt(F.serif, 9, 1.3, { color: "#5b4b49", ls: 1.6 }),
              textTransform: "uppercase",
            }}
          >
            {of}
          </p>
          <p
            style={{
              ...txt(F.script, 26, 1.15, { color: "#3f3433" }),
              marginTop: u(2),
              maxWidth: "100%",
              overflowWrap: "anywhere",
            }}
          >
            {names}
          </p>
        </div>
      </div>

      <p data-a style={{ ...caps(9.5, 3), marginTop: u(44), ["--d" as string]: "0.1s" }}>
        The honour of
        <br />
        your presence is requested
        <br />
        at {of}
      </p>
      {decor.group && (
        <p
          data-a
          style={{
            ...txt(F.serif, 12.4, 1.6, { italic: true, color: "var(--inv-cream)" }),
            margin: `${u(26)} ${u(56)} 0`,
            whiteSpace: "pre-line",
            ["--d" as string]: "0.2s",
          }}
        >
          {d.greeting?.openingText ?? opening}
        </p>
      )}
    </Section>
  );
}
