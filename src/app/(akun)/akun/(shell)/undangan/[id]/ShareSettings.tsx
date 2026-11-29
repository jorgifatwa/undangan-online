"use client";

import { Check, Plus, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import {
  MediaContext,
  type MediaCtx,
} from "@/app/(dashboard)/dashboard/undangan/[id]/edit/media/MediaContext";
import { PhotoField } from "@/app/(dashboard)/dashboard/undangan/[id]/edit/media/PhotoField";
import { deleteMediaAction } from "@/app/(dashboard)/dashboard/undangan/[id]/edit/media-actions";
import { saveSharePreviewAction } from "@/app/(dashboard)/dashboard/undangan/[id]/edit/share-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_SHARE_DESC, MAX_SHARE_TITLE, type SharePreview } from "@/schemas/common";

type Cfg = {
  image: "cover" | "custom" | "none";
  photo?: { url: string; width?: number; height?: number } | null;
  title: string;
  description: string;
};

const IMAGE_OPTS: { v: Cfg["image"]; label: string; hint: string }[] = [
  { v: "cover", label: "Foto sampul", hint: "Bawaan — foto sampul undangan." },
  { v: "custom", label: "Foto khusus", hint: "Unggah foto lain khusus untuk pratinjau." },
  { v: "none", label: "Tanpa foto", hint: "Desain teks: nama, tanggal & kota." },
];

/**
 * Atur pratinjau link: gambar (foto sampul / foto khusus / tanpa foto), judul,
 * deskripsi (dengan sisipan nama tamu / nama acara / tanggal). Tersimpan
 * otomatis; setiap simpan mengembalikan versi baru gambar pratinjau.
 */
export function ShareSettings({
  invitationId,
  initial,
  autoTitle,
  onChange,
  onSaved,
}: {
  invitationId: string;
  initial: SharePreview | null;
  /** Judul otomatis (placeholder kolom judul). */
  autoTitle: string;
  /** Nilai terbaru untuk pratinjau teks (sebelum tersimpan). */
  onChange: (v: { title?: string; description?: string }) => void;
  /** Tersimpan → versi baru gambar pratinjau. */
  onSaved: (version: string) => void;
}) {
  const form = useForm<{ sharePreview: Cfg }>({
    defaultValues: {
      sharePreview: {
        image: initial?.image ?? "cover",
        photo: initial?.photo ?? null,
        title: initial?.title ?? "",
        description: initial?.description ?? "",
      },
    },
  });
  const cfg = useWatch({ control: form.control, name: "sharePreview" }) as Cfg;
  const [state, setState] = useState<"saved" | "saving" | "dirty" | "error">("saved");
  const released = useRef<string[]>([]);
  const last = useRef(JSON.stringify(form.getValues("sharePreview")));
  const titleRef = useRef<HTMLInputElement | null>(null);
  const descRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    onChange({ title: cfg.title || undefined, description: cfg.description || undefined });
  }, [cfg.title, cfg.description, onChange]);

  const save = useCallback(async () => {
    const v = form.getValues("sharePreview");
    const snap = JSON.stringify(v);
    if (snap === last.current) return setState("saved");
    setState("saving");
    const r = await saveSharePreviewAction(invitationId, {
      image: v.image,
      ...(v.photo?.url ? { photo: v.photo } : {}),
      ...(v.title.trim() ? { title: v.title.trim() } : {}),
      ...(v.description.trim() ? { description: v.description.trim() } : {}),
    });
    if (!r.ok) {
      setState("error");
      return void toast.error(r.error);
    }
    last.current = snap;
    setState("saved");
    onSaved(r.version);
    // foto khusus lama dihapus SETELAH data tanpa foto itu tersimpan
    const urls = released.current.splice(0);
    if (urls.length) void deleteMediaAction(invitationId, urls).catch(() => undefined);
  }, [form, invitationId, onSaved]);

  // simpan otomatis 0,8 dtk setelah berhenti mengubah
  const snap = JSON.stringify(cfg);
  useEffect(() => {
    if (snap === last.current) return;
    setState("dirty");
    const t = window.setTimeout(() => void save(), 800);
    return () => window.clearTimeout(t);
  }, [snap, save]);

  const media: MediaCtx = useMemo(
    () => ({
      invitationId,
      galleryLimit: 0,
      musicLimit: 0,
      releaseUrl: (url) => released.current.push(url),
      saveSoon: () => void save(),
    }),
    [invitationId, save],
  );

  const insert = (field: "title" | "description", key: string) => {
    const el = field === "title" ? titleRef.current : descRef.current;
    const cur = form.getValues(`sharePreview.${field}`) ?? "";
    const s = el?.selectionStart ?? cur.length;
    const e = el?.selectionEnd ?? cur.length;
    const max = field === "title" ? MAX_SHARE_TITLE : MAX_SHARE_DESC;
    const next = (cur.slice(0, s) + key + cur.slice(e)).slice(0, max);
    form.setValue(`sharePreview.${field}`, next, { shouldDirty: true });
    // kolom tidak terkontrol: nilai DOM sudah berubah → kursor langsung dipasang
    // tepat setelah sisipan (tidak menunggu frame berikutnya)
    el?.focus();
    el?.setSelectionRange(s + key.length, s + key.length);
  };

  const titleReg = form.register("sharePreview.title");
  const descReg = form.register("sharePreview.description");

  return (
    <FormProvider {...form}>
      <MediaContext.Provider value={media}>
        <div className="space-y-5" data-testid="share-settings">
          <div className="flex items-center justify-between">
            <p className="font-medium">Atur pratinjau</p>
            <span
              className={`inline-flex items-center gap-1 text-xs ${state === "error" ? "text-destructive" : "text-muted-foreground"}`}
              aria-live="polite"
              data-testid="share-status"
            >
              {state === "saved" && <Check className="size-3.5 text-emerald-600" />}
              {state === "saved"
                ? "Tersimpan"
                : state === "error"
                  ? "Gagal menyimpan"
                  : "Menyimpan…"}
            </span>
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-medium">Gambar</legend>
            {IMAGE_OPTS.map((o) => (
              <label
                key={o.v}
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm ${cfg.image === o.v ? "border-primary bg-primary/5" : ""}`}
              >
                <input
                  type="radio"
                  value={o.v}
                  className="accent-primary mt-1"
                  {...form.register("sharePreview.image")}
                />
                <span>
                  <span className="font-medium">{o.label}</span>
                  <span className="text-muted-foreground block text-xs">{o.hint}</span>
                </span>
              </label>
            ))}
            {cfg.image === "custom" && (
              <div className="pt-1">
                <PhotoField
                  name="sharePreview.photo"
                  slot="share"
                  label="Foto pratinjau"
                  aspect={4 / 5}
                  hint="Tampil di bingkai oval tengah; latarnya foto yang sama diburamkan."
                />
              </div>
            )}
          </fieldset>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="sp-title">Judul</Label>
              <span className="text-muted-foreground text-[11px] tabular-nums">
                {cfg.title.length}/{MAX_SHARE_TITLE}
              </span>
            </div>
            <Input
              id="sp-title"
              maxLength={MAX_SHARE_TITLE}
              placeholder={autoTitle}
              {...titleReg}
              ref={(el) => {
                titleReg.ref(el);
                titleRef.current = el;
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              <InsertBtn onClick={() => insert("title", "{nama_acara}")}>Nama mempelai</InsertBtn>
              <InsertBtn onClick={() => insert("title", "{tanggal}")}>Tanggal</InsertBtn>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="sp-desc">Deskripsi</Label>
              <span className="text-muted-foreground text-[11px] tabular-nums">
                {cfg.description.length}/{MAX_SHARE_DESC}
              </span>
            </div>
            <Textarea
              id="sp-desc"
              rows={3}
              maxLength={MAX_SHARE_DESC}
              placeholder="Kosongkan untuk deskripsi otomatis (Kepada {nama tamu}. Tanggal · kota…)"
              {...descReg}
              ref={(el) => {
                descReg.ref(el);
                descRef.current = el;
              }}
            />
            <div className="flex flex-wrap gap-1.5">
              <InsertBtn onClick={() => insert("description", "{nama_tamu}")}>Nama tamu</InsertBtn>
              <InsertBtn onClick={() => insert("description", "{nama_acara}")}>
                Nama mempelai
              </InsertBtn>
              <InsertBtn onClick={() => insert("description", "{tanggal}")}>Tanggal</InsertBtn>
            </div>
            <p className="text-muted-foreground text-[11px]">
              WhatsApp menampilkan ±60 karakter judul & ±2 baris deskripsi.
            </p>
          </div>

          <Button
            type="button"
            variant="link"
            size="xs"
            className="px-0"
            disabled={cfg.image === "cover" && !cfg.title && !cfg.description && !cfg.photo}
            onClick={() => {
              if (cfg.photo?.url) released.current.push(cfg.photo.url);
              form.reset(
                { sharePreview: { image: "cover", photo: null, title: "", description: "" } },
                { keepDefaultValues: true },
              );
            }}
          >
            <RotateCcw /> Kembalikan bawaan
          </Button>
        </div>
      </MediaContext.Provider>
    </FormProvider>
  );
}

function InsertBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <Button type="button" variant="secondary" size="xs" className="rounded-full" onClick={onClick}>
      <Plus /> {children}
    </Button>
  );
}
