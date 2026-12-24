"use client";

import { basicTheme } from "../_shared/basic";
import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { KertasKopiAcara } from "./sections/Acara";
import { KertasKopiCover } from "./sections/Cover";
import { KertasKopiKalender } from "./sections/Kalender";
import { KertasKopiPenutup } from "./sections/Penutup";
import { KertasKopiSalam } from "./sections/Salam";
import "./theme.css";

/**
 * Kertas Kopi: kerangka Basic (section default + Reveal ringan) dengan sampul,
 * pembuka, kalender, acara (tempat + garis waktu), dan penutup sendiri.
 * Pembatas bunga Basic diganti tepi kertas sobek (theme.css).
 */
const definition = basicTheme({
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: KertasKopiCover,
  sections: {
    salam: KertasKopiSalam,
    hitungMundur: KertasKopiKalender,
    acara: KertasKopiAcara,
    penutup: KertasKopiPenutup,
  },
});

export default function KertasKopiTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
