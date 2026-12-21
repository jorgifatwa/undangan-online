"use client";

import { basicTheme } from "../_shared/basic";
import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import "./theme.css";

/** Lentera Kecil: kerangka Basic (cover, lentera di sudut, pembatas bulan sabit) + section default. */
const definition = basicTheme({ manifest, fontClassName, assets: THEME_ASSETS });

export default function LenteraKecilTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
