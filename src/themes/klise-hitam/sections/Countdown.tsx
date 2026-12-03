"use client";

import { useInvitation } from "../../_shared/runtime/context";
import { Anim, F, Section, txt, u } from "../canvas";
import { CountdownBoxes, venueGroups } from "./Maps";

/**
 * Hitung mundur (Klise Hitam): di referensi hitung mundur berada di dalam
 * blok Lokasi, jadi section ini kosong selama Lokasi tampil (Maps.tsx yang
 * menggambarnya). Bila Lokasi disembunyikan / tanpa tempat, hitung mundur
 * tampil sendiri: judul serif "Counting Down" + empat kotak yang sama.
 */
export function KliseHitamCountdown() {
  const { inv, sections } = useInvitation();
  const mapsShown =
    (sections?.includes("maps") ?? true) &&
    (venueGroups(inv).length > 0 || !!inv.data.dressCode?.text);
  if (mapsShown) return null;
  return (
    <Section id="hitungMundur" style={{ padding: `${u(50)} 0 ${u(60)}` }}>
      <Anim>
        <h2 className="kh-rise" style={{ ...txt(F.serif, 34, 1), marginBottom: u(24) }}>
          Counting Down
        </h2>
        <CountdownBoxes />
      </Anim>
    </Section>
  );
}
