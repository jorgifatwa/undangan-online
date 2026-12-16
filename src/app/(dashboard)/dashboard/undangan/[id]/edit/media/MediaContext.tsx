"use client";

import { createContext, useContext } from "react";

/**
 * Jembatan field foto/musik ↔ editor:
 *  - releaseUrl: file lama (diganti/dihapus) DIHAPUS dari penyimpanan setelah
 *    data tanpa file itu tersimpan (bukan sebelumnya → halaman publik tidak rusak)
 *  - saveSoon: simpan segera (tanpa menunggu jeda 2 dtk) setelah upload/hapus
 */
export interface MediaCtx {
  invitationId: string;
  galleryLimit: number;
  /** Lagu unggahan sendiri maksimal per undangan. */
  musicLimit: number;
  releaseUrl: (url: string) => void;
  saveSoon: () => void;
  /**
   * Diisi = unggah foto/musik belum bisa (mis. form pemesanan website yang
   * hanya disimpan di browser); isian foto/musik disembunyikan dan Editor
   * menampilkan pesan ini sekali di atas langkah yang memuat foto.
   */
  uploadsDisabled?: string;
  /**
   * Form pemesanan website (belum bayar): lagu sendiri dipilih sekarang,
   * disimpan di browser per jenis acara ini, diunggah otomatis setelah bayar.
   */
  localMusicKey?: string;
  /** Link khusus: lagu pilihan saat memesan yang sedang diunggah otomatis. */
  pendingAudio?: {
    id: string;
    status: "UPLOADING" | "PROCESSING" | "READY" | "FAILED";
    url: string | null;
    error: string | null;
    title: string;
  } | null;
}

export const MediaContext = createContext<MediaCtx | null>(null);

export function useMedia(): MediaCtx {
  const c = useContext(MediaContext);
  if (!c) throw new Error("useMedia di luar editor");
  return c;
}
