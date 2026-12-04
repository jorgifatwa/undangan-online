"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { SuntiangGadangCountdown } from "./sections/Countdown";
import { SuntiangGadangCouple } from "./sections/Couple";
import { SuntiangGadangCover } from "./sections/Cover";
import { SuntiangGadangSalam } from "./sections/Salam";
import "./theme.css";

/**
 * Suntiang Gadang (sama dengan referensi janiva minangkabau-royal): cover
 * puncak berawan → tirai kabut → rumah gadang (section Salam), lalu section
 * adat Minang satu per satu. Isi disiapkan di balik cover agar animasi
 * pembuka tidak tersendat oleh render besar.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  prepareBehindCover: true,
  Cover: SuntiangGadangCover,
  sections: {
    salam: SuntiangGadangSalam,
    profil: SuntiangGadangCouple,
    hitungMundur: SuntiangGadangCountdown,
  },
};

export default function SuntiangGadangTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
