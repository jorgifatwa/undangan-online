// FILE DIBUAT OTOMATIS oleh scripts/themes-sync.ts — jangan diedit manual.
import type { ThemeManifest } from "./types";
import { manifest as kayonJawi } from "./kayon-jawi/manifest";
import { manifest as klipingMerah } from "./kliping-merah/manifest";
import { manifest as kliseHitam } from "./klise-hitam/manifest";
import { manifest as lili } from "./lili/manifest";
import { manifest as nampanSangjit } from "./nampan-sangjit/manifest";
import { manifest as pitaKrayon } from "./pita-krayon/manifest";
import { manifest as rendaRimba } from "./renda-rimba/manifest";
import { manifest as suntiangGadang } from "./suntiang-gadang/manifest";
import { manifest as suratMarun } from "./surat-marun/manifest";
import { manifest as tiraiBeludru } from "./tirai-beludru/manifest";

export const THEME_MANIFESTS: readonly ThemeManifest[] = [kayonJawi, klipingMerah, kliseHitam, lili, nampanSangjit, pitaKrayon, rendaRimba, suntiangGadang, suratMarun, tiraiBeludru];

export type ThemeId = "kayon-jawi" | "kliping-merah" | "klise-hitam" | "lili" | "nampan-sangjit" | "pita-krayon" | "renda-rimba" | "suntiang-gadang" | "surat-marun" | "tirai-beludru";

/** Thumbnail screenshot cover (pnpm themes:thumbs); tema tanpa file memakai gradien manifest. */
export const THEME_THUMBS: Record<string, string> = {
  "kayon-jawi": "/theme-thumbs/kayon-jawi.webp?v=mx7mcfj6",
  "kliping-merah": "/theme-thumbs/kliping-merah.webp?v=mx771yhc",
  "klise-hitam": "/theme-thumbs/klise-hitam.webp?v=mx7bamtq",
  "lili": "/theme-thumbs/lili.webp?v=mwxx9kbb",
  "nampan-sangjit": "/theme-thumbs/nampan-sangjit.webp?v=mx7ppupz",
  "pita-krayon": "/theme-thumbs/pita-krayon.webp?v=mx6zbs1q",
  "renda-rimba": "/theme-thumbs/renda-rimba.webp?v=mwxx9ax3",
  "suntiang-gadang": "/theme-thumbs/suntiang-gadang.webp?v=mx8tx5gq",
  "surat-marun": "/theme-thumbs/surat-marun.webp?v=mwxx8ovx",
  "tirai-beludru": "/theme-thumbs/tirai-beludru.webp?v=mwxx9mij",
};
