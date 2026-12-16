"use client";

import { useEffect, useState } from "react";
import type { UseFormReturn, FieldValues } from "react-hook-form";

import { uploadErrorMessage, uploadMusic } from "@/lib/upload/client";
import {
  deletePendingMusic,
  findPendingMusicByOrder,
  isBlobUrl,
  pendingUrl,
  readPendingMusic,
} from "@/lib/upload/pending-music";

import { mediaStatusAction } from "../media-actions";
import type { MediaCtx } from "./MediaContext";

type Pending = NonNullable<MediaCtx["pendingAudio"]> & { progress?: number };

/**
 * Lagu pilihan pemesan website (lihat lib/upload/pending-music):
 *  - local (form /pesan): blob URL di draf mati setelah muat ulang → dibuat lagi
 *    dari file di browser (atau dibuang bila file-nya sudah tidak ada).
 *  - claim (link khusus pesanan website): lagu pesanan ini diunggah otomatis,
 *    dipilih begitu siap, lalu file di browser dihapus.
 */
export function usePendingMusic({
  form,
  invitationId,
  localKey,
  orderId,
  saveSoon,
}: {
  form: UseFormReturn<FieldValues>;
  invitationId: string;
  /** Mode local: jenis acara pemesanan. */
  localKey?: string;
  /** Mode claim: pesanan website milik link ini. */
  orderId?: string | null;
  saveSoon: () => void;
}): Pending | null {
  const [pending, setPending] = useState<Pending | null>(null);

  // local: pulihkan blob URL
  useEffect(() => {
    if (!localKey) return;
    const url = form.getValues("music.tracks.0.url");
    if (!isBlobUrl(url)) return;
    let alive = true;
    void readPendingMusic(localKey).then((m) => {
      if (!alive) return;
      form.setValue(
        "music",
        m ? { tracks: [{ url: pendingUrl(m), title: m.title }], autoplay: true } : undefined,
        { shouldDirty: true },
      );
    });
    return () => {
      alive = false;
    };
  }, [form, localKey]);

  // claim: unggah otomatis
  useEffect(() => {
    if (!orderId) return;
    let alive = true;
    let timer = 0;
    void (async () => {
      const m = await findPendingMusicByOrder(orderId);
      if (!m || !alive) return;
      const base = { id: "", url: null, error: null, title: m.title };
      setPending({ ...base, status: "UPLOADING", progress: 0 });
      let id: string;
      try {
        const file = new File([m.file], `${m.title}`, { type: m.file.type || "audio/mpeg" });
        id = await uploadMusic(invitationId, file, true, (p) => {
          if (alive) setPending((x) => (x ? { ...x, progress: p } : x));
        });
      } catch (e) {
        if (alive) setPending({ ...base, status: "FAILED", error: uploadErrorMessage(e).message });
        return;
      }
      // sudah di server → salinan di browser tidak dibutuhkan lagi
      await deletePendingMusic(m.eventType);
      if (!alive) return;
      setPending({ ...base, id, status: "PROCESSING" });
      const poll = async () => {
        const r = await mediaStatusAction(id);
        if (!alive) return;
        if (r.ok && r.media.status === "READY" && r.media.url) {
          setPending({ ...base, id, status: "READY", url: r.media.url });
          form.setValue(
            "music",
            { tracks: [{ url: r.media.url, title: m.title }], autoplay: true },
            { shouldDirty: true },
          );
          saveSoon();
          return;
        }
        if (r.ok && r.media.status === "FAILED") {
          setPending({ ...base, id, status: "FAILED", error: r.media.error });
          return;
        }
        timer = window.setTimeout(poll, 2000);
      };
      timer = window.setTimeout(poll, 1500);
    })();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
    // saveSoon berubah saat save berubah; cukup sekali per pesanan
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, invitationId, form]);

  return pending;
}
