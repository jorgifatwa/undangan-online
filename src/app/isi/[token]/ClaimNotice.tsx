"use client";

import { AlertTriangle, CheckCircle2, ChevronRight, Circle, PartyPopper } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Photo = { url?: string } | undefined;
const has = (p: Photo) => typeof p?.url === "string" && p.url.length > 0;

/** Foto utama yang belum diunggah (nama untuk ditampilkan), per jenis acara. */
function useMissingPhotos(wedding: boolean) {
  const { control } = useFormContext();
  const [cover, bride, groom, celebrant] = useWatch({
    control,
    name: ["photos.cover", "bride.photo", "groom.photo", "celebrant.photo"],
  }) as Photo[];
  if (!wedding) return has(celebrant) ? [] : ["foto yang berulang tahun"];
  return [
    !has(cover) && "foto sampul",
    !has(bride) && "foto mempelai wanita",
    !has(groom) && "foto mempelai pria",
  ].filter((x): x is string => Boolean(x));
}

function useHasExtras() {
  const { control } = useFormContext();
  const [gallery, tracks] = useWatch({ control, name: ["gallery", "music.tracks"] }) as [
    unknown[] | undefined,
    unknown[] | undefined,
  ];
  return (gallery?.length ?? 0) > 0 || (tracks?.length ?? 0) > 0;
}

/**
 * Link khusus: (1) pesanan website yang baru lunas → kotak "tinggal sedikit
 * lagi" di langkah Mempelai (isian lain sudah terisi saat memesan, foto & musik
 * baru bisa diunggah sekarang); (2) langkah Konfirmasi → pengingat bila foto
 * utama belum diunggah (tetap boleh dikonfirmasi — bagian foto itu tidak tampil).
 */
export function ClaimNotice({
  stepKey,
  goTo,
  wedding,
  fromWebsite,
}: {
  stepKey: string;
  goTo: (key: string) => void;
  wedding: boolean;
  fromWebsite: boolean;
}) {
  const missing = useMissingPhotos(wedding);
  const extras = useHasExtras();

  if (stepKey === "final") {
    if (missing.length === 0) return null;
    const list =
      missing.length > 1
        ? `${missing.slice(0, -1).join(", ")} dan ${missing[missing.length - 1]}`
        : missing[0];
    return (
      <div
        role="status"
        data-testid="claim-photo-reminder"
        className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
      >
        <AlertTriangle className="mt-0.5 size-5 shrink-0" />
        <div className="space-y-2">
          <p>
            <span className="font-semibold">
              {list.charAt(0).toUpperCase() + list.slice(1)} belum diunggah.
            </span>{" "}
            Undangan tetap bisa dikonfirmasi, tetapi bagian foto tersebut tidak akan tampil di
            undangan.
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="bg-background rounded-full"
            onClick={() => goTo("profil")}
          >
            Unggah foto
          </Button>
        </div>
      </div>
    );
  }

  if (!fromWebsite || stepKey !== "profil") return null;
  const items = [
    {
      key: "profil",
      label: wedding ? "Unggah foto mempelai" : "Unggah foto yang berulang tahun",
      done: missing.length === 0,
      current: true,
    },
    { key: "pelengkap", label: "Foto galeri & musik (opsional)", done: extras, current: false },
    { key: "final", label: "Periksa & konfirmasi", done: false, current: false },
  ];
  return (
    <div data-testid="claim-welcome" className="bg-sand/60 rounded-2xl border p-4 text-sm sm:p-5">
      <p className="flex items-center gap-2 font-semibold">
        <PartyPopper className="text-primary size-4" /> Pembayaran diterima — isian Anda sudah
        tersimpan.
      </p>
      <p className="text-muted-foreground mt-1">
        Tinggal sedikit lagi. Foto & musik baru bisa diunggah sekarang:
      </p>
      <ol className="mt-3 space-y-1">
        {items.map((it) => (
          <li key={it.key}>
            <button
              type="button"
              onClick={() => !it.current && goTo(it.key)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left",
                !it.current && "hover:bg-background/70",
              )}
              aria-current={it.current ? "step" : undefined}
            >
              {it.done ? (
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              ) : (
                <Circle className="text-muted-foreground size-4 shrink-0" />
              )}
              <span className={cn("flex-1", it.done && "text-muted-foreground line-through")}>
                {it.label}
              </span>
              {it.current ? (
                <span className="text-primary text-xs font-medium">di sini ↓</span>
              ) : (
                <ChevronRight className="text-muted-foreground size-4" />
              )}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
