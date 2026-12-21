"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { EVENT_INFO, type SupportedEvent } from "@/lib/event-types";
import { cn } from "@/lib/utils";

interface Props {
  themeId: string;
  themeName: string;
  variants: { id: string; name: string; swatch: string[] }[];
  eventTypes: SupportedEvent[];
  current: { variantId: string; eventType: SupportedEvent; guest: string; lite: boolean };
}

/**
 * Panel kontrol preview. Sengaja berada DI LUAR wrapper tema (gaya website,
 * bukan token --inv-*). Semua pilihan disimpan di URL supaya bisa dibagikan.
 */
export function PreviewToolbar({ themeId, themeName, variants, eventTypes, current }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [guest, setGuest] = useState(current.guest);
  const [pending, startTransition] = useTransition();

  /** Kembali ke halaman sebelumnya di situs ini (mis. /tema, landing, pesan);
   * bila preview dibuka langsung (tanpa riwayat situs), ke galeri /tema. */
  const back = () => {
    const sameSite = document.referrer && new URL(document.referrer).origin === location.origin;
    if (sameSite && window.history.length > 1) router.back();
    else router.push("/tema");
  };

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  return (
    <div className="fixed top-3 left-3 z-[200] font-sans text-sm">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={back}
          aria-label="Kembali"
          className="bg-background/90 text-foreground flex items-center gap-1.5 rounded-full border px-3.5 py-2 shadow-lg backdrop-blur"
        >
          <span aria-hidden>←</span>
          <span className="font-medium">Kembali</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="bg-background/90 text-foreground flex items-center gap-2 rounded-full border px-3.5 py-2 shadow-lg backdrop-blur"
        >
          <span aria-hidden>🎨</span>
          <span className="font-medium">{open ? "Tutup" : "Preview"}</span>
          {pending && <span className="text-muted-foreground text-xs">…</span>}
        </button>
        {/* Pesan tema ini: isi form (disimpan di browser) → bayar */}
        <Link
          href={`/pesan/${themeId}?${new URLSearchParams({
            ...(current.eventType !== "WEDDING"
              ? { acara: EVENT_INFO[current.eventType].slug }
              : {}),
            variant: current.variantId,
          }).toString()}`}
          className="bg-primary text-primary-foreground flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium shadow-lg"
          data-testid="order-theme"
        >
          Pesan tema ini
        </Link>
      </div>

      {open && (
        <div className="bg-background text-foreground mt-2 w-72 rounded-2xl border p-4 shadow-xl">
          <p className="font-heading text-lg">{themeName}</p>
          <Link href="/tema" className="text-muted-foreground text-xs underline underline-offset-2">
            ← Semua tema
          </Link>

          <p className="mt-4 mb-2 text-xs font-semibold tracking-wide uppercase">Varian warna</p>
          <div className="flex flex-col gap-1.5">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => update({ variant: v.id })}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                  v.id === current.variantId ? "border-primary bg-primary/5" : "hover:bg-muted"
                }`}
              >
                <span className="flex -space-x-1.5">
                  {v.swatch.map((c) => (
                    <span
                      key={c}
                      className="size-5 rounded-full border-2 border-white"
                      style={{ background: c }}
                    />
                  ))}
                </span>
                {v.name}
              </button>
            ))}
          </div>

          {eventTypes.length > 1 && (
            <>
              <p className="mt-4 mb-2 text-xs font-semibold tracking-wide uppercase">Jenis acara</p>
              <div className="grid grid-cols-2 gap-1.5">
                {eventTypes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update({ acara: EVENT_INFO[t].slug })}
                    className={cn(
                      "rounded-lg border px-3 py-2",
                      t === current.eventType ? "border-primary bg-primary/5" : "hover:bg-muted",
                    )}
                  >
                    {EVENT_INFO[t].label}
                  </button>
                ))}
              </div>
            </>
          )}

          <form
            className="mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              update({ to: guest.trim() || null, k: String(Date.now()), open: null });
            }}
          >
            <label className="text-xs font-semibold tracking-wide uppercase" htmlFor="pv-guest">
              Nama tamu (?to=)
            </label>
            <div className="mt-2 flex gap-1.5">
              <input
                id="pv-guest"
                value={guest}
                onChange={(e) => setGuest(e.target.value)}
                placeholder="Bapak Budi"
                className="min-w-0 flex-1 rounded-lg border px-3 py-2"
              />
              <button type="submit" className="bg-primary text-primary-foreground rounded-lg px-3">
                OK
              </button>
            </div>
          </form>

          <label className="mt-4 flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={current.lite}
              onChange={(e) => update({ lite: e.target.checked ? "1" : null })}
              className="size-4"
            />
            Paksa mode ringan (?lite=1)
          </label>

          <div className="mt-4 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => update({ k: String(Date.now()), open: null })}
              className="hover:bg-muted rounded-lg border px-3 py-2"
            >
              ↺ Ulangi cover
            </button>
            <button
              type="button"
              onClick={() => update({ open: "1", k: String(Date.now()) })}
              className="hover:bg-muted rounded-lg border px-3 py-2"
            >
              Lewati cover
            </button>
          </div>

          <a
            href={`${pathname}?${(() => {
              const q = new URLSearchParams(params.toString());
              for (const k of ["k", "open", "lite"]) q.delete(k);
              q.set("rekam", "1");
              return q.toString();
            })()}`}
            target="_blank"
            rel="noopener"
            className="hover:bg-muted mt-1.5 block rounded-lg border px-3 py-2 text-center"
            data-testid="record-mode"
          >
            ● Mode rekam video
          </a>
          <p className="text-muted-foreground mt-1.5 text-xs leading-snug">
            Tanpa panel ini; buka sampul lalu halaman bergulir sendiri. Ketuk untuk jeda. Atur
            kecepatan dengan &kecepatan=40–150.
          </p>
        </div>
      )}
    </div>
  );
}
