"use client";
import Image from "next/image";
import { useInvitation } from "../../_shared/runtime/context";
import { HandOval, MaskingTape, TornPolaroid } from "../art/Ornaments";
import { box, F, Section, txt, u } from "../canvas";
/**
 * Ayat (Kliping Merah): polaroid kertas sobek berisi foto hitam-putih dengan
 * selotip kuning, lalu terjemahan ayat bergaya mesin ketik dan sumbernya
 * dilingkari oval coretan merah. Statis (referensi tanpa animasi).
 */
export function KlipingMerahAyat() {
  const { inv } = useInvitation();
  if (inv.eventType !== "WEDDING") return null;
  const d = inv.data;
  const photo = d.photos.cover;
  const q = d.quote;
  return (
    <Section id="ayat" minHeight={644} style={{ paddingBottom: u(22) }}>
      {photo && (
        <div style={{ position: "relative", height: u(455) }}>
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
          <MaskingTape
            tone="yellow"
            style={{ ...box(193, 359, 40, 65), transform: "rotate(8deg)" }}
          />
        </div>
      )}
      {q?.translation && (
        <p
          style={{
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
              style={{
                position: "absolute",
                left: u(-5),
                top: u(-15),
                width: `calc(100% + ${u(13)})`,
                height: `calc(100% + ${u(30)})`,
              }}
            />
            {q.source}
          </span>
        </p>
      )}
    </Section>
  );
}
