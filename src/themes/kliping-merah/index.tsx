"use client";
import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { KLIPING_CHECKIN } from "./checkin";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { KlipingMerahAyat } from "./sections/Ayat";
import { KlipingMerahClosing } from "./sections/Closing";
import { KlipingMerahCountdown } from "./sections/Countdown";
import { KlipingMerahCouple } from "./sections/Couple";
import { KlipingMerahCover } from "./sections/Cover";
import { KlipingMerahEvent } from "./sections/Event";
import { KlipingMerahFixedUi } from "./sections/FixedUi";
import { KlipingMerahGallery } from "./sections/Gallery";
import { KlipingMerahGift } from "./sections/Gift";
import { KlipingMerahCerita } from "./sections/Group";
import { KlipingMerahLoveStory } from "./sections/LoveStory";
import { KlipingMerahMaps } from "./sections/Maps";
import { KlipingMerahSalam } from "./sections/Salam";
import { KlipingMerahWishes } from "./sections/Wishes";
import "./theme.css";
/**
 * Kliping Merah. Section yang tidak di-override memakai section default _shared
 * (diwarnai token varian). Override per section lewat `sections`, cover
 * lewat `Cover`, kontrol musik/Top/Read lewat `MusicControl`.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: KlipingMerahCover,
  MusicControl: KlipingMerahFixedUi,
  // isi disiapkan di balik cover → membuka cover hanya menjalankan animasi
  prepareBehindCover: true,
  checkin: KLIPING_CHECKIN,
  sections: {
    ayat: KlipingMerahAyat,
    salam: KlipingMerahSalam,
    profil: KlipingMerahCouple,
    cerita: KlipingMerahCerita,
    acara: KlipingMerahEvent,
    hitungMundur: KlipingMerahCountdown,
    maps: KlipingMerahMaps,
    loveStory: KlipingMerahLoveStory,
    galeri: KlipingMerahGallery,
    ucapan: KlipingMerahWishes,
    amplop: KlipingMerahGift,
    penutup: KlipingMerahClosing,
  },
};
export default function KlipingMerahTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
