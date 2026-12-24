"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { GapuraCover } from "./Cover";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { GapuraScene } from "./Scene";
import { GapuraHitungMundur } from "./sections/Countdown";
import { GapuraGaleri } from "./sections/Gallery";
import "./theme.css";

/**
 * Gapura Senja (kelas 3D): adegan lorong gapura CSS 3D sebagai Backdrop, sampul
 * transparan di atas adegan, kartu section melayang. Section lain default _shared.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: GapuraCover,
  Backdrop: GapuraScene,
  // isi undangan disiapkan di balik sampul → membuka hanya menjalankan animasi
  prepareBehindCover: true,
  sections: {
    galeri: GapuraGaleri,
    hitungMundur: GapuraHitungMundur,
  },
};

export default function GapuraSenjaTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
