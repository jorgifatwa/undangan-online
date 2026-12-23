"use client";

import { basicTheme } from "../_shared/basic";
import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import "./theme.css";

/** Ranting Teduh: kerangka Basic (cover, ranting di sudut, pembatas bunga kecil) + section default. */
const definition = basicTheme({ manifest, fontClassName, assets: THEME_ASSETS });

export default function RantingTeduhTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
