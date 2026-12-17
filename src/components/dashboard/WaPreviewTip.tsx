import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Petunjuk di dekat tombol kirim WhatsApp: pratinjau link (gambar besar) dibuat
 * oleh HP pengirim — bila Kirim ditekan sebelum gambarnya muncul, tamu hanya
 * menerima kotak kecil / tanpa gambar.
 */
export function WaPreviewTip({ className }: { className?: string }) {
  return (
    <p
      className={cn("text-muted-foreground flex items-start gap-1.5 text-xs", className)}
      data-wa-preview-tip
    >
      <ImageIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      <span>
        Setelah WhatsApp terbuka, tunggu sampai gambar undangan muncul di atas kolom ketik, baru
        tekan Kirim, agar pratinjaunya tampil besar.
      </span>
    </p>
  );
}
