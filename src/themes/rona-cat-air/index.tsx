"use client";

import { basicTheme } from "../_shared/basic";
import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import "./theme.css";

/** Rona Cat Air: kerangka Basic mode gambar (bunga cat air per varian) + section default. */
const definition = basicTheme({
  manifest,
  fontClassName,
  assets: THEME_ASSETS,
  ornament: "image",
});

export default function RonaCatAirTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
