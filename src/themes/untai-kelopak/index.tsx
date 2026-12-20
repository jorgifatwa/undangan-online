"use client";

import { basicTheme } from "../_shared/basic";
import { ThemeRoot } from "../_shared/runtime/ThemeRoot";
import type { ThemeProps } from "../types";
import { THEME_ASSETS } from "./assets/index.generated";
import { fontClassName } from "./fonts";
import { manifest } from "./manifest";
import "./theme.css";

/** Untai Kelopak: kerangka Basic (cover, ornamen sudut, pembatas bunga) + section default. */
const definition = basicTheme({ manifest, fontClassName, assets: THEME_ASSETS });

export default function UntaiKelopakTheme(props: ThemeProps) {
  return <ThemeRoot theme={definition} {...props} />;
}
