"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import { useCallback, useRef, useState, type ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export interface ConfirmOptions {
  title: string;
  description?: ReactNode;
  /** Teks tombol setuju (bawaan "Ya, lanjutkan"). */
  confirmText?: string;
  cancelText?: string;
  /** Aksi berbahaya (hapus) → tombol merah + ikon tempat sampah. */
  destructive?: boolean;
}

/**
 * Pengganti window.confirm() berbentuk modal (shadcn AlertDialog), konsisten
 * dengan tampilan situs & bisa dipakai di HP. Pakai:
 *
 *   const [confirm, confirmDialog] = useConfirm();
 *   if (!(await confirm({ title: "Hapus tamu?", destructive: true }))) return;
 *   …
 *   return <>{…}{confirmDialog}</>;
 */
export function useConfirm() {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  // isi terakhir tetap tampil selama animasi tutup (tidak berkedip kosong)
  const last = useRef<ConfirmOptions | null>(null);
  if (opts) last.current = opts;
  const shown = opts ?? last.current;

  const confirm = useCallback(
    (o: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        resolver.current?.(false); // dialog sebelumnya (jika ada) dianggap batal
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );

  const close = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOpts(null);
  };

  const dialog = (
    <AlertDialog open={!!opts} onOpenChange={(open) => !open && close(false)}>
      {/* z-[401]: tetap di atas panel khusus editor (Terbitkan / Link pratinjau, z-[300]) */}
      <AlertDialogContent size="sm" data-testid="confirm-dialog" className="z-[401]! shadow-xl">
        <AlertDialogHeader>
          <AlertDialogMedia
            className={
              shown?.destructive
                ? "bg-destructive/10 text-destructive"
                : "bg-amber-100 text-amber-900"
            }
          >
            {shown?.destructive ? <Trash2 /> : <AlertTriangle />}
          </AlertDialogMedia>
          <AlertDialogTitle>{shown?.title}</AlertDialogTitle>
          {shown?.description && (
            <AlertDialogDescription>{shown.description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => close(false)}>
            {shown?.cancelText ?? "Batal"}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={shown?.destructive ? "destructive" : "default"}
            onClick={() => close(true)}
          >
            {shown?.confirmText ?? (shown?.destructive ? "Hapus" : "Ya, lanjutkan")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return [confirm, dialog] as const;
}
