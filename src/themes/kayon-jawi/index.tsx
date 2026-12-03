"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { KayonJawiAyat } from "./sections/Ayat";
import { KayonJawiCouple } from "./sections/Couple";
import { KayonJawiCover } from "./sections/Cover";
import { KayonJawiLoveStory } from "./sections/LoveStory";
import { KayonJawiSalam } from "./sections/Salam";
import "./theme.css";

/**
 * Kayon Jawi. Section yang tidak di-override memakai section default _shared
 * (diwarnai token varian). Override per section lewat `sections`, cover
 * lewat `Cover`.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: KayonJawiCover,
  // isi disiapkan di balik cover → membuka cover hanya menjalankan animasi
  prepareBehindCover: true,
  sections: {
    salam: KayonJawiSalam,
    ayat: KayonJawiAyat,
    profil: KayonJawiCouple,
    loveStory: KayonJawiLoveStory,
  },
};

export default function KayonJawiTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
