"use client";

import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeDefinition, ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { PixelCover } from "./Cover";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import { PixelStrip } from "./Strip";
import "./theme.css";
import { PixelWorld } from "./World";

/**
 * Kisah Piksel (kelas Game): langit piksel = Backdrop, jalur game = Ambient
 * (di atas isi), sampul layar judul. Section default _shared bergaya kotak dialog.
 */
const definition: ThemeDefinition = {
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  Cover: PixelCover,
  Backdrop: PixelWorld,
  Ambient: PixelStrip,
  prepareBehindCover: true,
};

export default function KisahPikselTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
