import type { ThemeAssets } from "./_shared/assets";
import type { CheckinSkin } from "./types";

/**
 * Kulit kartu QR check-in tiap tema (+ aset slotnya) tanpa memuat seluruh tema:
 * dipakai mode kiosk di halaman panitia (/checkin/{slug}), yang tidak dirender
 * lewat ThemeRoot. Setiap tema jadi chunk terpisah, dimuat saat kiosk dibuka.
 */
export interface LoadedCheckinSkin {
  skin: CheckinSkin;
  assets: ThemeAssets;
}

const assets = (m: { THEME_ASSETS: ThemeAssets }) => m.THEME_ASSETS;

const LOADERS: Record<string, () => Promise<LoadedCheckinSkin>> = {
  "kayon-jawi": async () => ({
    skin: (await import("./kayon-jawi/checkin")).KAYON_CHECKIN,
    assets: assets(await import("./kayon-jawi/assets/index.generated")),
  }),
  "kliping-merah": async () => ({
    skin: (await import("./kliping-merah/checkin")).KLIPING_CHECKIN,
    assets: assets(await import("./kliping-merah/assets/index.generated")),
  }),
  "klise-hitam": async () => ({
    skin: (await import("./klise-hitam/checkin")).KLISE_CHECKIN,
    assets: assets(await import("./klise-hitam/assets/index.generated")),
  }),
  lili: async () => ({
    skin: (await import("./lili/checkin")).LILI_CHECKIN,
    assets: assets(await import("./lili/assets/index.generated")),
  }),
  "nampan-sangjit": async () => ({
    skin: (await import("./nampan-sangjit/checkin")).NAMPAN_CHECKIN,
    assets: assets(await import("./nampan-sangjit/assets/index.generated")),
  }),
  "pita-krayon": async () => ({
    skin: (await import("./pita-krayon/checkin")).PITA_KRAYON_CHECKIN,
    assets: assets(await import("./pita-krayon/assets/index.generated")),
  }),
  "renda-rimba": async () => ({
    skin: (await import("./renda-rimba/checkin")).RENDA_CHECKIN,
    assets: assets(await import("./renda-rimba/assets/index.generated")),
  }),
  "suntiang-gadang": async () => ({
    skin: (await import("./suntiang-gadang/checkin")).SUNTIANG_CHECKIN,
    assets: assets(await import("./suntiang-gadang/assets/index.generated")),
  }),
  "surat-marun": async () => ({
    skin: (await import("./surat-marun/checkin")).SURAT_CHECKIN,
    assets: assets(await import("./surat-marun/assets/index.generated")),
  }),
  "tirai-beludru": async () => ({
    skin: (await import("./tirai-beludru/checkin")).TIRAI_CHECKIN,
    assets: assets(await import("./tirai-beludru/assets/index.generated")),
  }),
};

/** null: tema tanpa kulit kartu QR (kartu polos bertoken warna). */
export function loadCheckinSkin(themeId: string): Promise<LoadedCheckinSkin> | null {
  return LOADERS[themeId]?.() ?? null;
}
