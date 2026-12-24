// FILE DIBUAT OTOMATIS oleh scripts/themes-sync.ts — jangan diedit manual.
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import type { ThemeProps } from "./types";

/** Komponen tema dimuat lazy: JS, CSS, dan font tema lain tidak ikut terunduh. */
export const THEME_COMPONENTS: Record<string, ComponentType<ThemeProps>> = {
  "gapura-senja": dynamic(() => import("./gapura-senja")),
  "kayon-jawi": dynamic(() => import("./kayon-jawi")),
  "kertas-kopi": dynamic(() => import("./kertas-kopi")),
  "kisah-piksel": dynamic(() => import("./kisah-piksel")),
  "kliping-merah": dynamic(() => import("./kliping-merah")),
  "klise-hitam": dynamic(() => import("./klise-hitam")),
  "lentera-kecil": dynamic(() => import("./lentera-kecil")),
  "lili": dynamic(() => import("./lili")),
  "nampan-sangjit": dynamic(() => import("./nampan-sangjit")),
  "pita-krayon": dynamic(() => import("./pita-krayon")),
  "ranting-teduh": dynamic(() => import("./ranting-teduh")),
  "renda-rimba": dynamic(() => import("./renda-rimba")),
  "rona-cat-air": dynamic(() => import("./rona-cat-air")),
  "suntiang-gadang": dynamic(() => import("./suntiang-gadang")),
  "surat-marun": dynamic(() => import("./surat-marun")),
  "temu-riang": dynamic(() => import("./temu-riang")),
  "tirai-beludru": dynamic(() => import("./tirai-beludru")),
  "untai-kelopak": dynamic(() => import("./untai-kelopak")),
};
