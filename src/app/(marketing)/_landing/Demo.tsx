"use client";

import { useEffect, useRef, useState } from "react";

// Hanya TIPE dari protokol (tanpa Zod → bundel landing tetap kecil).
import { EVENT_INFO, isCoupleEvent, type SupportedEvent } from "@/lib/event-types";
import type { ToPreview } from "@/lib/editor/protocol";
import { cn } from "@/lib/utils";

export interface DemoTheme {
  id: string;
  name: string;
  eventType: SupportedEvent;
  thumb: string | null;
  background: string;
}

const W = 390;
const H = 844;

/**
 * Demo "coba dengan namamu": iframe /preview/{tema}?demo=1 merender komponen
 * tema ASLI; nama dikirim lewat postMessage (lihat DemoPreview). Iframe baru
 * dimuat saat section mendekati layar agar tidak membebani hero.
 */
export function Demo({ themes, head }: { themes: DemoTheme[]; head?: React.ReactNode }) {
  const [themeId, setThemeId] = useState(themes[0]?.id);
  const [primary, setPrimary] = useState("");
  const [secondary, setSecondary] = useState("");
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const theme = themes.find((t) => t.id === themeId) ?? themes[0];
  const wedding = !!theme && isCoupleEvent(theme.eventType);

  // muat iframe saat hampir terlihat
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // kirim nama (debounce) setiap berubah & setiap iframe siap
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const msg: ToPreview = {
        ns: "undangku",
        type: "names",
        primary: primary.slice(0, 40),
        secondary: wedding ? secondary.slice(0, 40) : "",
      };
      frame.current?.contentWindow?.postMessage(msg, window.location.origin);
    }, 120);
    return () => clearTimeout(t);
  }, [primary, secondary, ready, wedding]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // sama ketatnya dengan parseMessage: origin sendiri + sumber iframe ini + bentuk pesan
      const src = frame.current?.contentWindow;
      const d = event.data as { ns?: unknown; type?: unknown } | null;
      if (
        event.origin === window.location.origin &&
        src &&
        event.source === src &&
        d?.ns === "undangku" &&
        d.type === "ready"
      )
        setReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!theme) return null;
  return (
    <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
      <div className="min-w-0 space-y-5">
        {head}
        <div data-reveal>
          <p className="text-sm font-medium">Pilih tema</p>
          <div className="relative mt-2">
            <div
              className="no-scrollbar -mx-2 flex snap-x scroll-px-2 gap-3 overflow-x-auto px-2 pt-1.5 pb-2"
              role="radiogroup"
              aria-label="Tema demo"
            >
              {themes.map((t) => {
                const on = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${t.name} (${EVENT_INFO[t.eventType].label.toLowerCase()})`}
                    onClick={() => {
                      if (on) return;
                      setReady(false);
                      setThemeId(t.id);
                    }}
                    className="group w-[66px] shrink-0 snap-start text-left sm:w-[76px]"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "block h-[86px] rounded-xl border bg-cover bg-top transition sm:h-[100px]",
                        on
                          ? "ring-foreground ring-offset-background ring-2 ring-offset-2"
                          : "opacity-80 group-hover:opacity-100",
                      )}
                      style={{
                        background: t.thumb ? `top / cover url(${t.thumb})` : t.background,
                      }}
                    />
                    <span
                      className={cn(
                        "mt-2 block truncate text-xs",
                        on ? "font-medium" : "text-muted-foreground",
                      )}
                    >
                      {t.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4" data-reveal>
          <label className={cn("block min-w-0", !wedding && "col-span-2")}>
            <span className="text-sm font-medium">
              {wedding ? "Namamu" : EVENT_INFO[theme.eventType].personLabel}
            </span>
            <input
              id="demo-primary"
              value={primary}
              maxLength={24}
              onChange={(e) => setPrimary(e.target.value)}
              placeholder={wedding ? "mis. Laras" : "mis. Aira"}
              autoComplete="off"
              className="bg-card focus-visible:ring-primary/30 mt-1.5 w-full rounded-2xl border px-4 py-3 text-base outline-none focus-visible:ring-4"
            />
          </label>
          {wedding && (
            <label className="block min-w-0">
              <span className="text-sm font-medium">Nama pasangan</span>
              <input
                id="demo-secondary"
                value={secondary}
                maxLength={24}
                onChange={(e) => setSecondary(e.target.value)}
                placeholder="mis. Bima"
                autoComplete="off"
                className="bg-card focus-visible:ring-primary/30 mt-1.5 w-full rounded-2xl border px-4 py-3 text-base outline-none focus-visible:ring-4"
              />
            </label>
          )}
          <p className="text-muted-foreground col-span-2 text-xs sm:text-sm">
            Tema yang sama persis dengan undangan sungguhan — ketuk tombol di cover untuk membuka
            isinya.
          </p>
        </div>
      </div>

      <div
        ref={box}
        className="mx-auto [--s:0.5] md:sticky md:top-24 md:[--s:0.62]"
        data-reveal
        style={{ ["--reveal-delay" as string]: "120ms" }}
      >
        <div className="phone" style={{ width: `calc(${W}px * var(--s) + 18px)` }}>
          <div
            className="screen"
            style={{ width: `calc(${W}px * var(--s))`, height: `calc(${H}px * var(--s))` }}
          >
            {/* gambar tema tampil selagi iframe dimuat */}
            <div
              aria-hidden
              className={cn(
                "absolute inset-0 bg-cover bg-center transition-opacity duration-500",
                ready ? "opacity-0" : "opacity-100",
              )}
              style={{
                background: theme.thumb ? `center / cover url(${theme.thumb})` : theme.background,
              }}
            />
            {near && (
              <iframe
                key={theme.id}
                ref={frame}
                src={`/preview/${theme.id}?demo=1`}
                title={`Demo undangan tema ${theme.name}`}
                width={W}
                height={H}
                loading="lazy"
                className={cn(
                  "transition-opacity duration-500",
                  ready ? "opacity-100" : "opacity-0",
                )}
                style={{
                  width: W,
                  height: H,
                  border: 0,
                  transform: "scale(var(--s))",
                  transformOrigin: "0 0",
                }}
              />
            )}
            {near && !ready && (
              <span className="absolute inset-x-0 bottom-6 z-10 text-center text-xs text-white/80">
                Memuat tema…
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
