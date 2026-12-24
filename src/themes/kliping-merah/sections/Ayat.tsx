"use client";
import Image from "next/image";
import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../../_shared/runtime/context";
import { HandOval, MaskingTape, TornPolaroid } from "../art/Ornaments";
import { Anim, box, F, Section, txt, u } from "../canvas";
/**
 * Ayat (Kliping Merah): polaroid kertas sobek berisi foto hitam-putih dengan
 * selotip kuning, lalu terjemahan ayat bergaya mesin ketik dan sumbernya
 * dilingkari oval coretan merah. Animasi (bukan dari referensi — di sana
 * statis): polaroid jatuh & mendarat, selotip ditekan, ayat naik pelan,
 * oval digambar seperti coretan spidol — total ±1,5 dtk.
 */
export function KlipingMerahAyat() {
  const { inv } = useInvitation();
  const d = inv.data;
  // reuni/komunitas: foto kelompok atau foto galeri pertama
  const photo = isCouple(inv) ? inv.data.photos.cover : (inv.data.celebrant.photo ?? d.gallery[0]);
  const q = d.quote;
  // singkat: teks naik setelah polaroid mendarat, oval digoreskan sesudahnya
  const textAt = photo ? 0.7 : 0.1;
  const ovalAt = textAt + 0.6;
  return (
    <Section id="ayat" minHeight={644} style={{ paddingBottom: u(22) }}>
      <Anim kind="group">
        {photo && (
          <div style={{ position: "relative", height: u(455) }}>
            <div className="km-drop" style={{ position: "absolute", inset: 0 }}>
              <TornPolaroid style={box(82, 43, 265, 362)} />
              <div style={{ ...box(99, 58, 231, 332), filter: "grayscale(1)" }}>
                <Image
                  src={photo.url}
                  alt={photo.alt ?? ""}
                  fill
                  sizes="(max-width: 440px) 54vw, 240px"
                  style={{ objectFit: "cover" }}
                />
              </div>
            </div>
            <MaskingTape
              tone="yellow"
              className="km-tape"
              style={{
                ...box(193, 359, 40, 65),
                transform: "rotate(8deg)",
                ["--d" as string]: "0.85s",
              }}
            />
          </div>
        )}
        {q?.translation && (
          <p
            className="km-rise"
            style={{
              ["--d" as string]: `${textAt}s`,
              ...txt(F.type, 11.5, 18, { ls: 2, align: "left" }),
              padding: `${photo ? 0 : u(60)} ${u(55)} 0 ${u(58)}`,
              overflowWrap: "break-word",
            }}
          >
            &ldquo;{q.translation}&rdquo;
          </p>
        )}
        {q?.source && (
          <p style={{ padding: `${u(37)} ${u(40)} 0 ${u(62)}`, textAlign: "left" }}>
            <span
              style={{
                ...txt(F.type, 10, 1.4, { ls: 1.9, align: "left" }),
                position: "relative",
                display: "inline-block",
              }}
            >
              <HandOval
                draw
                style={{
                  ["--d" as string]: `${ovalAt.toFixed(2)}s`,
                  position: "absolute",
                  left: u(-5),
                  top: u(-15),
                  width: `calc(100% + ${u(13)})`,
                  height: `calc(100% + ${u(30)})`,
                }}
              />
              <span
                className="km-fade"
                style={{ ["--d" as string]: `${(ovalAt - 0.2).toFixed(2)}s` }}
              >
                {q.source}
              </span>
            </span>
          </p>
        )}
      </Anim>
    </Section>
  );
}
