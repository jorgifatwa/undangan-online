"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { KAYON_CHECKIN } from "./checkin";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { KayonJawiAyat } from "./sections/Ayat";
import { KayonJawiBackdrop } from "./sections/Backdrop";
import { KayonJawiCerita } from "./sections/Cerita";
import { KayonJawiClosing } from "./sections/Closing";
import { KayonJawiCountdown } from "./sections/Countdown";
import { KayonJawiCouple } from "./sections/Couple";
import { KayonJawiCover } from "./sections/Cover";
import { KayonJawiEvent } from "./sections/Event";
import { KayonJawiFixedUi } from "./sections/FixedUi";
import { KayonJawiGallery } from "./sections/Gallery";
import { KayonJawiGift } from "./sections/Gift";
import { KayonJawiLoveStory } from "./sections/LoveStory";
import { KayonJawiSalam } from "./sections/Salam";
import { KayonJawiWishes } from "./sections/Wishes";
import "./theme.css";

/**
 * Kayon Jawi. Semua section di-override (sama dengan referensi janiva
 * javanese); cover lewat `Cover`, tombol musik lewat `MusicControl`, latar
 * desktop lewat `Backdrop`.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: KayonJawiCover,
  MusicControl: KayonJawiFixedUi,
  Backdrop: KayonJawiBackdrop,
  // isi disiapkan di balik cover → membuka cover hanya menjalankan animasi
  prepareBehindCover: true,
  checkin: KAYON_CHECKIN,
  sections: {
    salam: KayonJawiSalam,
    ayat: KayonJawiAyat,
    profil: KayonJawiCouple,
    loveStory: KayonJawiLoveStory,
    cerita: KayonJawiCerita,
    hitungMundur: KayonJawiCountdown,
    acara: KayonJawiEvent,
    galeri: KayonJawiGallery,
    amplop: KayonJawiGift,
    ucapan: KayonJawiWishes,
    penutup: KayonJawiClosing,
  },
};

export default function KayonJawiTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
