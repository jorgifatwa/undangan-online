"use client";

import { cn } from "@/lib/utils";

import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { GIF_SLOTS } from "@/lib/media/limits";
import {
  ClientUploadError,
  cropToBlob,
  isGif,
  preparePhoto,
  uploadErrorMessage,
  uploadPhoto,
} from "@/lib/upload/client";
import type { Photo } from "@/schemas";

import { CropDialog } from "./CropDialog";
import { UploadsDisabledNote, useMedia } from "./MediaContext";
import { LimitNotice } from "./LimitNotice";

/**
 * Satu foto (profil, cover, strip, penutup, …): pilih → (HEIC→JPEG) → potong
 * sesuai rasio slot → unggah dengan progres → server kompres WebP. Foto
 * penutup boleh GIF bergerak: tidak dipotong, server menjadikannya WebP
 * animasi hitam-putih. Foto lama
 * dihapus dari penyimpanan setelah data baru tersimpan.
 */
export function PhotoField({
  name,
  slot,
  label,
  aspect,
  hint,
  crop = true,
  stacked = false,
}: {
  name: string;
  slot: string;
  label: string;
  /** lebar / tinggi */
  aspect: number;
  hint?: string;
  crop?: boolean;
  /** Pratinjau di atas & tombol di bawah selebar kolom — untuk grid sempit (mis. 3 kolom). */
  stacked?: boolean;
}) {
  const media = useMedia();
  const allowGif = GIF_SLOTS.includes(slot);
  const { control, setValue } = useFormContext();
  const value = useWatch({ control, name }) as Photo | undefined;
  const input = useRef<HTMLInputElement | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const finish = async (blob: Blob) => {
    setProgress(0);
    setError(null);
    try {
      const res = await uploadPhoto(media.invitationId, slot, blob, setProgress);
      const old = value?.url;
      setValue(
        name,
        {
          url: res.url,
          width: res.width,
          height: res.height,
          ...(res.alpha ? { alpha: true } : {}),
        },
        { shouldDirty: true },
      );
      if (old && old !== res.url) media.releaseUrl(old);
      media.saveSoon();
    } catch (e) {
      setError(uploadErrorMessage(e));
    } finally {
      setProgress(null);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      if (!allowGif && (await isGif(file))) {
        setError({ message: "GIF bergerak hanya bisa untuk foto penutup. Pilih foto JPG/PNG." });
        return;
      }
      const prepared = await preparePhoto(file);
      // GIF tidak dipotong (canvas menghilangkan animasi) — posisi diatur tema.
      if (crop && !(await isGif(prepared))) setCropSrc(URL.createObjectURL(prepared));
      else await finish(prepared);
    } catch (e) {
      if (!(e instanceof ClientUploadError)) console.error("[foto]", e);
      setError({
        message:
          e instanceof ClientUploadError
            ? e.message
            : // nama error (mis. NotReadableError) membantu melacak penyebab dari laporan pengguna
              `Foto tidak bisa dibuka${e instanceof Error && e.name !== "Error" ? ` (${e.name})` : ""}. Coba foto lain.`,
      });
    }
  };

  const closeCrop = () => {
    if (cropSrc?.startsWith("blob:")) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

  if (media.uploadsDisabled)
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-medium">{label}</p>
        <UploadsDisabledNote message={media.uploadsDisabled} />
      </div>
    );
  const busy = progress !== null;
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <div className={cn("flex gap-3", stacked ? "flex-col gap-2" : "items-start")}>
        <div
          className={cn(
            "relative shrink-0 overflow-hidden rounded-lg border bg-neutral-100",
            stacked ? "w-full" : "w-24",
          )}
          style={{ aspectRatio: String(aspect) }}
        >
          {value?.url ? (
            // eslint-disable-next-line @next/next/no-img-element -- pratinjau kecil di editor
            <img src={value.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="text-muted-foreground absolute inset-0 grid place-items-center text-xs">
              Belum ada
            </span>
          )}
          {busy && (
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/20">
              <div
                className="bg-primary h-full transition-[width]"
                style={{ width: `${Math.round(progress! * 100)}%` }}
              />
            </div>
          )}
        </div>
        <div
          className={cn(
            "flex min-w-0 flex-col gap-1.5 text-sm",
            stacked ? "items-stretch" : "items-start",
          )}
        >
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label={`Pilih ${label}`}
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className={cn(
              "hover:bg-muted rounded-md border px-3 py-1.5 disabled:opacity-50",
              stacked && "w-full px-2 text-center",
            )}
          >
            {busy
              ? `Mengunggah… ${Math.round(progress! * 100)}%`
              : value?.url
                ? "Ganti foto"
                : "Unggah foto"}
          </button>
          {value?.url && !busy && (
            <div
              className={cn("flex gap-3", stacked && "flex-wrap justify-center gap-x-3 gap-y-1")}
            >
              {crop && (
                <button
                  type="button"
                  className="text-primary text-xs"
                  onClick={() => setCropSrc(value.url)}
                >
                  Atur potongan
                </button>
              )}
              <button
                type="button"
                className="text-muted-foreground hover:text-destructive text-xs"
                onClick={() => {
                  media.releaseUrl(value.url);
                  setValue(name, undefined, { shouldDirty: true });
                  media.saveSoon();
                }}
              >
                Hapus
              </button>
            </div>
          )}
          {hint && !error && <p className="text-muted-foreground text-xs">{hint}</p>}
          {allowGif && !error && (
            <p className="text-muted-foreground text-xs">
              Bisa juga GIF bergerak (maks. 8 MB) — otomatis dijadikan hitam-putih.
            </p>
          )}
        </div>
      </div>
      {error &&
        (error.code === "QUOTA" ? (
          <LimitNotice message={error.message} />
        ) : (
          <p className="text-destructive text-xs" role="alert">
            {error.message}
          </p>
        ))}
      {cropSrc && (
        <CropDialog
          src={cropSrc}
          aspect={aspect}
          title={label}
          onCancel={closeCrop}
          onDone={async (area) => {
            const src = cropSrc;
            setCropSrc(null);
            try {
              await finish(await cropToBlob(src, area));
            } catch (e) {
              setError(uploadErrorMessage(e));
            } finally {
              if (src.startsWith("blob:")) URL.revokeObjectURL(src);
            }
          }}
        />
      )}
    </div>
  );
}
