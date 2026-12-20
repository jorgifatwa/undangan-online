"use client";

import { cn } from "@/lib/utils";

import type { ThemeDefinition } from "../../types";
import { DefaultPenutup } from "../sections/Closing";
import { BasicCover } from "./BasicCover";
import { BasicCorner } from "./Ornament";
import "./basic.css";

export { BasicCorner, BasicDivider } from "./Ornament";

/**
 * KERANGKA TEMA BASIC (kelas Basic, src/themes/tiers.ts).
 *
 * Tema Basic memakai section default _shared + cover & ornamen kerangka ini,
 * sehingga tema baru cukup menyediakan:
 *   1. file SVG ornamen (lapisan hitam; dipakai sebagai mask) yang dipasang di
 *      theme.css lewat --b-corner-{leaf,petal,line,dot} & --b-divider-{leaf,flower};
 *   2. token varian --inv-orn-{leaf,petal,line,dot} (warna ornamen) + token biasa;
 *   3. font & manifest (tier "basic").
 * Pembatas bunga otomatis muncul di antara section (CSS), ornamen sudut di
 * cover & di bawah penutup. Animasi sengaja ringan: goyang halus ornamen
 * (mati di mode ringan / reduced motion) + Reveal bawaan section.
 */
export function basicTheme(
  def: Pick<ThemeDefinition, "manifest" | "fontClassName" | "assets"> &
    Partial<Omit<ThemeDefinition, "manifest" | "fontClassName" | "assets">> & {
      /**
       * mask  : SVG lapisan hitam diwarnai token --inv-orn-* (bawaan);
       * image : gambar jadi per sudut/varian lewat --b-img-* & --b-divider-img.
       */
      ornament?: "mask" | "image";
    },
): ThemeDefinition {
  const { ornament = "mask", ...rest } = def;
  return {
    Cover: BasicCover,
    // Section disiapkan di balik cover (Reveal bawaan menunggu `opened`), jadi
    // membuka cover hanya menjalankan animasi pudar.
    prepareBehindCover: true,
    ...rest,
    fontClassName: cn(def.fontClassName, "inv-basic", ornament === "image" && "inv-basic-img"),
    sections: { penutup: BasicPenutup, ...def.sections },
  };
}

/** Penutup default + untaian bunga di dasar undangan. */
function BasicPenutup() {
  return (
    <>
      <DefaultPenutup />
      <div className="b-footer" aria-hidden>
        <BasicCorner pos="bl" />
        <BasicCorner pos="br" />
      </div>
    </>
  );
}
