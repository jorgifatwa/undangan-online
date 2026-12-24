import { EyeOff, MessageCircle, RotateCcw, ShieldCheck } from "lucide-react";

import { business } from "@/config/business";

/**
 * Penguat kepercayaan — HANYA fakta layanan (bukan testimoni/angka karangan):
 * pembayaran Midtrans, pengembalian dana 3 hari (lihat REFUND_TEXT), undangan
 * tidak diindeks mesin pencari, bantuan WhatsApp (bila nomornya diisi).
 * Ditampilkan di bagian harga (saat orang menimbang untuk membeli).
 */
export function TrustStrip() {
  const items = [
    {
      icon: ShieldCheck,
      t: "Pembayaran aman",
      d: "QRIS — semua e-wallet & m-banking, lewat Midtrans",
    },
    { icon: RotateCcw, t: "Uang kembali 3 hari", d: "Selama undangan belum ditayangkan" },
    { icon: EyeOff, t: "Privat untuk tamu", d: "Undangan tidak muncul di Google" },
    ...(business.whatsapp
      ? [{ icon: MessageCircle, t: "Dibantu manusia", d: "Tanya apa saja lewat WhatsApp" }]
      : []),
  ];
  return (
    <ul
      aria-label="Jaminan layanan"
      className="grid grid-cols-2 gap-x-4 gap-y-3 border-y py-4 sm:gap-y-4 sm:py-5 lg:grid-cols-4"
    >
      {items.map((it) => (
        <li key={it.t} className="flex items-center gap-2.5 sm:items-start">
          <span className="bg-sand text-primary grid size-8 shrink-0 place-items-center rounded-full">
            <it.icon className="size-4" aria-hidden />
          </span>
          <span>
            <span className="block text-sm font-medium">{it.t}</span>
            <span className="text-muted-foreground hidden text-xs leading-snug sm:block">
              {it.d}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
