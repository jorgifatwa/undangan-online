"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { KLISE_CHECKIN } from "./checkin";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { KliseHitamAyat } from "./sections/Ayat";
import { KliseHitamCerita } from "./sections/Cerita";
import { KliseHitamClosing } from "./sections/Closing";
import { KliseHitamCountdown } from "./sections/Countdown";
import { KliseHitamCouple } from "./sections/Couple";
import { KliseHitamCover } from "./sections/Cover";
import { KliseHitamEvent } from "./sections/Event";
import { KliseHitamFixedUi } from "./sections/FixedUi";
import { KliseHitamGallery } from "./sections/Gallery";
import { KliseHitamGift } from "./sections/Gift";
import { KliseHitamLoveStory } from "./sections/LoveStory";
import { KliseHitamMaps } from "./sections/Maps";
import { KliseHitamSalam } from "./sections/Salam";
import { KliseHitamWishes } from "./sections/Wishes";
import "./theme.css";

/**
 * Klise Hitam. Section yang tidak di-override memakai section default _shared
 * (diwarnai token varian). Override per section lewat `sections`, cover
 * lewat `Cover`, tombol musik lewat `MusicControl`.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: KliseHitamCover,
  MusicControl: KliseHitamFixedUi,
  // isi disiapkan di balik cover → membuka cover hanya menjalankan animasi
  prepareBehindCover: true,
  checkin: KLISE_CHECKIN,
  sections: {
    ayat: KliseHitamAyat,
    salam: KliseHitamSalam,
    profil: KliseHitamCouple,
    cerita: KliseHitamCerita,
    acara: KliseHitamEvent,
    maps: KliseHitamMaps,
    hitungMundur: KliseHitamCountdown,
    loveStory: KliseHitamLoveStory,
    galeri: KliseHitamGallery,
    amplop: KliseHitamGift,
    ucapan: KliseHitamWishes,
    penutup: KliseHitamClosing,
  },
};

export default function KliseHitamTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
