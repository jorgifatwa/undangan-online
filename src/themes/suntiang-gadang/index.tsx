"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { SUNTIANG_CHECKIN } from "./checkin";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { SuntiangGadangBackdrop } from "./sections/Backdrop";
import { SuntiangGadangCerita } from "./sections/Cerita";
import { SuntiangGadangClosing } from "./sections/Closing";
import { SuntiangGadangCountdown } from "./sections/Countdown";
import { SuntiangGadangCouple } from "./sections/Couple";
import { SuntiangGadangCover } from "./sections/Cover";
import { SuntiangGadangEvent } from "./sections/Event";
import { SuntiangGadangFixedUi } from "./sections/FixedUi";
import { SuntiangGadangGallery } from "./sections/Gallery";
import { SuntiangGadangGift } from "./sections/Gift";
import { SuntiangGadangLoveStory } from "./sections/LoveStory";
import { SuntiangGadangRsvp } from "./sections/Rsvp";
import { SuntiangGadangSalam } from "./sections/Salam";
import { SuntiangGadangWishes } from "./sections/Wishes";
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
    acara: SuntiangGadangEvent,
    loveStory: SuntiangGadangLoveStory,
    cerita: SuntiangGadangCerita,
    galeri: SuntiangGadangGallery,
    amplop: SuntiangGadangGift,
    rsvp: SuntiangGadangRsvp,
    ucapan: SuntiangGadangWishes,
    penutup: SuntiangGadangClosing,
  },
  MusicControl: SuntiangGadangFixedUi,
  Backdrop: SuntiangGadangBackdrop,
  checkin: SUNTIANG_CHECKIN,
};

export default function SuntiangGadangTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
