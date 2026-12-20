/**
 * KELAS PRODUK tema — penentu rentang harga (sumbu terpisah dari kategori gaya
 * & jenis acara). Harga pasti tetap di manifest tema (`price`), tapi wajib
 * masuk rentang kelasnya: scripts/themes-sync.ts menggagalkan dev/build bila
 * tidak. File ini sengaja tanpa import agar bisa dibaca script build.
 */
export const THEME_TIERS = ["basic", "premium", "unique", "3d", "game"] as const;

export type ThemeTier = (typeof THEME_TIERS)[number];

export interface TierInfo {
  label: string;
  /** Kalimat singkat untuk katalog. */
  description: string;
  /** Rentang harga (rupiah, inklusif). */
  price: readonly [min: number, max: number];
  /**
   * Foto galeri per undangan (sebelum add-on). Foto cover, profil, strip &
   * penutup tidak dihitung. Tamu hanya melihat sebanyak ini (ThemeRoot).
   */
  galleryPhotos: number;
}

export const TIER_INFO: Record<ThemeTier, TierInfo> = {
  basic: {
    label: "Basic",
    description: "Ringkas dan ringan: sedikit foto, animasi secukupnya.",
    // Panduan desain: animasi ringan saja (fade/geser singkat), tanpa efek
    // partikel/parallax berat — harus mulus di HP murah.
    price: [20_000, 25_000],
    galleryPhotos: 6,
  },
  premium: {
    label: "Premium",
    description: "Banyak foto dan animasi.",
    price: [35_000, 50_000],
    galleryPhotos: 12,
  },
  unique: {
    label: "Unique",
    description: "Konsep dan tema tersendiri.",
    price: [65_000, 100_000],
    galleryPhotos: 12,
  },
  "3d": {
    label: "3D",
    description: "Seperti video: banyak animasi bergerak.",
    price: [100_000, 150_000],
    galleryPhotos: 12,
  },
  game: {
    label: "Game",
    description: "Undangan berupa game pixel.",
    price: [100_000, 150_000],
    galleryPhotos: 12,
  },
};

/**
 * SEMENTARA: harga uji pembayaran QRIS Midtrans production. Selama ini
 * berlaku, tema boleh berharga ini walau di luar rentang kelasnya. Hapus
 * (beserta pengecualiannya di themes-sync) setelah uji selesai.
 */
export const QRIS_TEST_PRICE = 1_000;

/** Batas foto galeri kelas ini, sebelum add-on "Foto galeri tambahan". */
export function tierGalleryLimit(tier: ThemeTier): number {
  return TIER_INFO[tier].galleryPhotos;
}

export function priceFitsTier(tier: ThemeTier, price: number): boolean {
  const [min, max] = TIER_INFO[tier].price;
  return price === QRIS_TEST_PRICE || (price >= min && price <= max);
}
