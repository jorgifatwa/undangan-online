"use client";

import { Check, Copy, Link2, MessageCircle, PenLine, Plus, RotateCcw, Share2 } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

import { WaPreviewTip } from "@/components/dashboard/WaPreviewTip";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { MAX_TEMPLATE, PLACEHOLDERS, waLink } from "@/lib/invitations/share";

/** Label sisipan dalam bahasa sehari-hari (kode {…} tidak perlu dihafal). */
const INSERT_LABEL: Record<string, string> = {
  "{nama_tamu}": "Nama tamu",
  "{link}": "Link undangan",
  "{nama_acara}": "Nama mempelai",
  "{tanggal}": "Tanggal acara",
};

/** Format WhatsApp → elemen: *tebal*, _miring_, ~coret~, link biru. Tanpa HTML mentah. */
function waFormat(text: string): ReactNode[] {
  const re = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|https?:\/\/[^\s]+)/g;
  return text.split("\n").map((line, li) => {
    const parts = line.split(re).filter((p) => p !== "");
    return (
      <Fragment key={li}>
        {li > 0 && <br />}
        {parts.map((p, i) => {
          if (/^\*[^*]+\*$/.test(p)) return <strong key={i}>{p.slice(1, -1)}</strong>;
          if (/^_[^_]+_$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
          if (/^~[^~]+~$/.test(p)) return <s key={i}>{p.slice(1, -1)}</s>;
          if (/^https?:\/\//.test(p))
            return (
              <span key={i} className="break-all text-[#027eb5] underline">
                {p}
              </span>
            );
          return <Fragment key={i}>{p}</Fragment>;
        })}
      </Fragment>
    );
  });
}

export type SaveState = "saved" | "saving" | "dirty" | "error";

/**
 * "Atur pesan" — panel samping (layar penuh di HP): template di kiri dengan
 * tombol sisip di posisi kursor, pratinjau gelembung WhatsApp di kanan memakai
 * nama tamu sungguhan, lalu link umum (tanpa nama, tidak mencatat kehadiran).
 */
export function MessageSheet({
  template,
  onChange,
  fallback,
  preview,
  sampleName,
  generalMessage,
  generalLink,
  saveState,
  canShare,
  onCopy,
}: {
  template: string;
  onChange: (t: string) => void;
  fallback: string;
  /** Pesan hasil template untuk tamu contoh. */
  preview: string;
  sampleName: string;
  generalMessage: string;
  generalLink: string;
  saveState: SaveState;
  canShare: boolean;
  onCopy: (text: string, label: string) => void;
}) {
  const ta = useRef<HTMLTextAreaElement | null>(null);
  const [caret, setCaret] = useState<number | null>(null);
  useEffect(() => {
    if (caret === null || !ta.current) return;
    ta.current.focus();
    ta.current.setSelectionRange(caret, caret);
    setCaret(null);
  }, [caret, template]);

  const insert = (key: string) => {
    const el = ta.current;
    const s = el?.selectionStart ?? template.length;
    const e = el?.selectionEnd ?? template.length;
    const next = (template.slice(0, s) + key + template.slice(e)).slice(0, MAX_TEMPLATE);
    onChange(next);
    setCaret(Math.min(next.length, s + key.length));
  };

  const status =
    saveState === "saving" || saveState === "dirty"
      ? "Menyimpan…"
      : saveState === "error"
        ? "Gagal menyimpan — periksa koneksi"
        : "Tersimpan";

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" data-testid="atur-pesan">
          <PenLine /> Atur pesan
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full! gap-0 overflow-y-auto p-0 sm:max-w-3xl!">
        <SheetHeader className="border-b px-5 py-4 sm:px-6">
          <SheetTitle className="font-heading text-2xl font-normal">Atur pesan undangan</SheetTitle>
          <SheetDescription>
            Dipakai saat mengirim ke setiap tamu. Nama & link personal terisi otomatis.
          </SheetDescription>
        </SheetHeader>

        <div className="grid gap-6 px-5 py-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Isi pesan</p>
              <span
                className={`inline-flex items-center gap-1 text-xs ${saveState === "error" ? "text-destructive" : "text-muted-foreground"}`}
                aria-live="polite"
                data-testid="template-status"
              >
                {saveState === "saved" && <Check className="size-3.5 text-emerald-600" />}
                {status}
              </span>
            </div>
            <Textarea
              ref={ta}
              rows={12}
              maxLength={MAX_TEMPLATE}
              value={template}
              onChange={(e) => onChange(e.target.value)}
              aria-label="Isi pesan undangan"
              className="text-sm leading-relaxed"
            />
            <div>
              <p className="text-muted-foreground mb-1.5 text-xs">Sisipkan di posisi kursor:</p>
              <div className="flex flex-wrap gap-1.5">
                {PLACEHOLDERS.map((p) => (
                  <Button
                    key={p.key}
                    type="button"
                    variant="secondary"
                    size="xs"
                    className="rounded-full"
                    onClick={() => insert(p.key)}
                    title={p.label}
                  >
                    <Plus /> {INSERT_LABEL[p.key] ?? p.label}
                  </Button>
                ))}
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              Format WhatsApp: <code>*tebal*</code>, <code>_miring_</code>, <code>~coret~</code>.
            </p>
            <Button
              type="button"
              variant="link"
              size="xs"
              className="px-0"
              disabled={template.trim() === fallback.trim()}
              onClick={() => onChange(fallback)}
            >
              <RotateCcw /> Kembalikan pesan bawaan
            </Button>
          </div>

          {/* Pratinjau gelembung WhatsApp */}
          <div className="space-y-2">
            <p className="text-sm font-medium">
              Pratinjau{" "}
              <span className="text-muted-foreground font-normal">· untuk {sampleName}</span>
            </p>
            <div
              className="rounded-2xl bg-[#efe7dd] p-3 shadow-inner"
              style={{
                backgroundImage:
                  "radial-gradient(rgb(0 0 0 / 0.035) 1px, transparent 1px), radial-gradient(rgb(0 0 0 / 0.035) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
                backgroundPosition: "0 0, 9px 9px",
              }}
            >
              <div
                className="relative ml-auto max-w-[95%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-2.5 pt-1.5 pb-4 text-[13px] leading-snug text-[#111b21] shadow-sm"
                data-testid="wa-bubble"
              >
                <div className="break-words">{waFormat(preview)}</div>
                <span className="absolute right-2 bottom-1 inline-flex items-center gap-0.5 text-[10px] text-[#667781]">
                  {new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                  <span className="text-[#53bdeb]">✓✓</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Link umum */}
        <div className="bg-muted/40 border-t px-5 py-5 sm:px-6">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <Link2 className="size-4" /> Link umum
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Tanpa nama tamu &amp; tidak mencatat kehadiran per tamu. Untuk grup WhatsApp, lebih baik
            tambahkan <b>Undangan grup WhatsApp</b> di daftar tamu.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onCopy(generalLink, "Link umum disalin")}
            >
              <Link2 /> Salin link
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onCopy(generalMessage, "Pesan umum disalin")}
            >
              <Copy /> Salin pesan
            </Button>
            <Button asChild size="sm" className="bg-[#1f9d55] text-white hover:bg-[#1f9d55]/90">
              <a href={waLink(generalMessage)} target="_blank" rel="noreferrer">
                <MessageCircle /> Kirim lewat WhatsApp
              </a>
            </Button>
            {canShare && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  void navigator.share({ text: generalMessage }).catch(() => undefined)
                }
              >
                <Share2 /> Bagikan…
              </Button>
            )}
          </div>
          <WaPreviewTip className="mt-2" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
