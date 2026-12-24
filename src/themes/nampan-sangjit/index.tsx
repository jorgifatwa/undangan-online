"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { NAMPAN_CHECKIN } from "./checkin";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { NampanSangjitBackdrop } from "./sections/Backdrop";
import { NampanSangjitCerita } from "./sections/Cerita";
import { NampanSangjitClosing } from "./sections/Closing";
import { NampanSangjitCountdown } from "./sections/Countdown";
import { NampanSangjitCouple } from "./sections/Couple";
import { NampanSangjitCover } from "./sections/Cover";
import { NampanSangjitEvent } from "./sections/Event";
import { NampanSangjitFixedUi } from "./sections/FixedUi";
import { NampanSangjitGallery } from "./sections/Gallery";
import { NampanSangjitGift } from "./sections/Gift";
import { NampanSangjitLoveStory } from "./sections/LoveStory";
import { NampanSangjitRsvp } from "./sections/Rsvp";
import { NampanSangjitSalam } from "./sections/Salam";
import { NampanSangjitWishes } from "./sections/Wishes";
import "./theme.css";

/**
 * Nampan Sangjit (sama dengan referensi janiva barongsai-merah): cover
 * barongsai interaktif lewat `Cover`, tiap section = satu nampan seserahan,
 * tombol nomor nampan + musik lewat `MusicControl`, meja pernis lewat
 * `Backdrop`. Semua section di-override.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: NampanSangjitCover,
  MusicControl: NampanSangjitFixedUi,
  Backdrop: NampanSangjitBackdrop,
  checkin: NAMPAN_CHECKIN,
  sections: {
    salam: NampanSangjitSalam,
    profil: NampanSangjitCouple,
    loveStory: NampanSangjitLoveStory,
    cerita: NampanSangjitCerita,
    hitungMundur: NampanSangjitCountdown,
    acara: NampanSangjitEvent,
    galeri: NampanSangjitGallery,
    amplop: NampanSangjitGift,
    rsvp: NampanSangjitRsvp,
    ucapan: NampanSangjitWishes,
    penutup: NampanSangjitClosing,
  },
};

export default function NampanSangjitTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
