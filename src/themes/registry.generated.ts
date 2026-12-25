// FILE DIBUAT OTOMATIS oleh scripts/themes-sync.ts — jangan diedit manual.
import type { ThemeManifest } from "./types";
import { manifest as gapuraSenja } from "./gapura-senja/manifest";
import { manifest as kayonJawi } from "./kayon-jawi/manifest";
import { manifest as kertasKopi } from "./kertas-kopi/manifest";
import { manifest as kisahPiksel } from "./kisah-piksel/manifest";
import { manifest as klipingMerah } from "./kliping-merah/manifest";
import { manifest as kliseHitam } from "./klise-hitam/manifest";
import { manifest as lenteraKecil } from "./lentera-kecil/manifest";
import { manifest as lili } from "./lili/manifest";
import { manifest as nampanSangjit } from "./nampan-sangjit/manifest";
import { manifest as pitaKrayon } from "./pita-krayon/manifest";
import { manifest as rantingTeduh } from "./ranting-teduh/manifest";
import { manifest as rendaRimba } from "./renda-rimba/manifest";
import { manifest as ronaCatAir } from "./rona-cat-air/manifest";
import { manifest as suntiangGadang } from "./suntiang-gadang/manifest";
import { manifest as suratMarun } from "./surat-marun/manifest";
import { manifest as temuRiang } from "./temu-riang/manifest";
import { manifest as tiraiBeludru } from "./tirai-beludru/manifest";
import { manifest as untaiKelopak } from "./untai-kelopak/manifest";

export const THEME_MANIFESTS: readonly ThemeManifest[] = [gapuraSenja, kayonJawi, kertasKopi, kisahPiksel, klipingMerah, kliseHitam, lenteraKecil, lili, nampanSangjit, pitaKrayon, rantingTeduh, rendaRimba, ronaCatAir, suntiangGadang, suratMarun, temuRiang, tiraiBeludru, untaiKelopak];

export type ThemeId = "gapura-senja" | "kayon-jawi" | "kertas-kopi" | "kisah-piksel" | "kliping-merah" | "klise-hitam" | "lentera-kecil" | "lili" | "nampan-sangjit" | "pita-krayon" | "ranting-teduh" | "renda-rimba" | "rona-cat-air" | "suntiang-gadang" | "surat-marun" | "temu-riang" | "tirai-beludru" | "untai-kelopak";

/** Thumbnail screenshot cover (pnpm themes:thumbs); tema tanpa file memakai gradien manifest. */
export const THEME_THUMBS: Record<string, string> = {
  "gapura-senja": "/theme-thumbs/gapura-senja.webp?v=my2f8d7q",
  "kayon-jawi": "/theme-thumbs/kayon-jawi.webp?v=my2f8g2i",
  "kertas-kopi": "/theme-thumbs/kertas-kopi.webp?v=my2f88nb",
  "kisah-piksel": "/theme-thumbs/kisah-piksel.webp?v=my2f854l",
  "kliping-merah": "/theme-thumbs/kliping-merah.webp?v=my2f826u",
  "klise-hitam": "/theme-thumbs/klise-hitam.webp?v=my2f88ml",
  "lentera-kecil": "/theme-thumbs/lentera-kecil.webp?v=mxwpcn0r",
  "lili": "/theme-thumbs/lili.webp?v=my2f9jdv",
  "nampan-sangjit": "/theme-thumbs/nampan-sangjit.webp?v=my2f96rq",
  "pita-krayon": "/theme-thumbs/pita-krayon.webp?v=mxobovzd",
  "ranting-teduh": "/theme-thumbs/ranting-teduh.webp?v=my2f90mp",
  "renda-rimba": "/theme-thumbs/renda-rimba.webp?v=my2f9ecj",
  "rona-cat-air": "/theme-thumbs/rona-cat-air.webp?v=my2f9737",
  "suntiang-gadang": "/theme-thumbs/suntiang-gadang.webp?v=my2f9jfm",
  "surat-marun": "/theme-thumbs/surat-marun.webp?v=my2f8ujr",
  "temu-riang": "/theme-thumbs/temu-riang.webp?v=my1fp2z8",
  "tirai-beludru": "/theme-thumbs/tirai-beludru.webp?v=my2f9uq0",
  "untai-kelopak": "/theme-thumbs/untai-kelopak.webp?v=my2f9e9f",
};
