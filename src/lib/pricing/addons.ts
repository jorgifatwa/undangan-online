/**
 * ADD-ON: fitur dengan biaya nyata per pemakaian atau kapasitas tambahan,
 * dibeli terpisah PER UNDANGAN (OrderItem kind ADDON → InvitationAddon).
 * Harga null = belum dijual ("Segera hadir").
 */
export interface AddonDefinition {
  id: string;
  label: string;
  description: string;
  /** Rupiah per unit; null = belum dijual. */
  price: number | null;
  /** Satuan yang dibeli, mis. "12 foto", "100 pesan". */
  unit: string;
  /** Efek pada hak pakai per unit yang dibeli. */
  effect?: { galleryPhotos?: number; checkin?: boolean };
  /** Hanya bisa dibeli sekali per undangan (fitur, bukan kapasitas). */
  once?: boolean;
}

/** Id add-on Buku Tamu Digital (QR check-in di lokasi). */
export const CHECKIN_ADDON_ID = "checkin";

export const ADDONS: readonly AddonDefinition[] = [
  {
    id: CHECKIN_ADDON_ID,
    label: "Buku Tamu Digital (QR Check-in)",
    description:
      "QR pribadi untuk setiap tamu, halaman panitia untuk scan di lokasi (bisa beberapa HP), mode kiosk (tablet di meja, tamu scan sendiri), dan rekap kedatangan yang bisa diunduh.",
    price: 49_000,
    unit: "per undangan",
    effect: { checkin: true },
    once: true,
  },
  {
    id: "extra-gallery",
    label: "Foto galeri tambahan",
    description: "Tambah kapasitas galeri foto undangan ini.",
    price: null,
    unit: "12 foto",
    effect: { galleryPhotos: 12 },
  },
  {
    id: "wa-bulk",
    label: "Kirim WhatsApp massal",
    description: "Kirim undangan ke banyak tamu sekaligus lewat WhatsApp resmi.",
    price: null,
    unit: "100 pesan",
  },
];

export function getAddon(id: string): AddonDefinition | undefined {
  return ADDONS.find((a) => a.id === id);
}
