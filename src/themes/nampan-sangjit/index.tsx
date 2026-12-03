"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { NampanSangjitBackdrop } from "./sections/Backdrop";
import { NampanSangjitCountdown } from "./sections/Countdown";
import { NampanSangjitCouple } from "./sections/Couple";
import { NampanSangjitCover } from "./sections/Cover";
import { NampanSangjitEvent } from "./sections/Event";
import { NampanSangjitFixedUi } from "./sections/FixedUi";
import { NampanSangjitLoveStory } from "./sections/LoveStory";
import { NampanSangjitSalam } from "./sections/Salam";
import "./theme.css";

/**
 * Nampan Sangjit (sama dengan referensi janiva barongsai-merah): cover
 * barongsai interaktif lewat `Cover`, tiap section = satu nampan seserahan,
 * tombol nomor nampan + musik lewat `MusicControl`, meja pernis lewat
 * `Backdrop`. Section yang belum di-override memakai section default _shared.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: NampanSangjitCover,
  MusicControl: NampanSangjitFixedUi,
  Backdrop: NampanSangjitBackdrop,
  sections: {
    salam: NampanSangjitSalam,
    profil: NampanSangjitCouple,
    loveStory: NampanSangjitLoveStory,
    hitungMundur: NampanSangjitCountdown,
    acara: NampanSangjitEvent,
  },
};

export default function NampanSangjitTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
