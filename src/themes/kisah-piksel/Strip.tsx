"use client";

import { useEffect, useRef } from "react";

import { isCouple } from "@/schemas/sections";

import { useInvitation } from "../_shared/runtime/context";
import { drawStrip } from "./pixel/draw";
import { addDrawer, HEARTS, jump, onScore, state, STRIP_ROWS } from "./pixel/engine";
import { paletteFor } from "./pixel/palettes";
import { buildCharacters } from "./pixel/sprites";
import { pixelScale } from "./World";

/**
 * Jalur game di dasar layar (Ambient, di atas isi undangan): pohon, penanda
 * perjalanan, tanah, hati, dan pasangan pengantin yang berjalan mengikuti
 * gulir. Tombol A / ketuk jalur → lompat mengumpulkan hati (skor di HUD).
 * Di ujung dunia muncul "LEVEL CLEAR!" & kembang api.
 */
export function PixelStrip({ opened }: { opened: boolean }) {
  const { inv, variant } = useInvitation();
  const bride = isCouple(inv) ? (inv.data.pixelBride ?? "hijab") : "hijab";
  const ref = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const clearRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d", { alpha: false });
    if (!cv || !ctx) return;
    const pal = paletteFor(variant.id);
    const sprites = buildCharacters(pal, bride);
    const root = cv.closest<HTMLElement>("[data-inv-root]");
    let w = 0;
    const resize = () => {
      const colW = cv.parentElement?.clientWidth || innerWidth;
      const scale = pixelScale(colW);
      w = Math.ceil(colW / scale);
      cv.width = w;
      cv.height = STRIP_ROWS;
      cv.style.width = `${w * scale}px`;
      cv.style.height = `${STRIP_ROWS * scale}px`;
      state.stripW = w;
      root?.style.setProperty("--kp-strip", `${STRIP_ROWS * scale}px`);
    };
    resize();
    addEventListener("resize", resize);
    const off = addDrawer((s) => drawStrip(ctx, w, s, pal, sprites));
    return () => {
      off();
      removeEventListener("resize", resize);
    };
  }, [variant.id, bride]);

  useEffect(() => {
    if (!opened) return;
    return onScore((score, atEnd) => {
      if (scoreRef.current) scoreRef.current.textContent = `${score}/${HEARTS.length}`;
      const clear = clearRef.current;
      if (clear) {
        clear.textContent = `LEVEL CLEAR! ♥ ${score}`;
        clear.toggleAttribute("data-show", atEnd);
      }
    });
  }, [opened]);

  return (
    <div className="kp-strip">
      <canvas ref={ref} aria-hidden onPointerDown={opened ? jump : undefined} />
      {opened && (
        <>
          <div className="kp-hud" aria-label="Hati terkumpul">
            ♥ <span ref={scoreRef}>0/{HEARTS.length}</span>
          </div>
          <div ref={clearRef} className="kp-clear" aria-live="polite" />
          <button
            type="button"
            className="kp-a"
            aria-label="Lompat"
            onPointerDown={(e) => {
              e.preventDefault();
              jump();
            }}
          >
            A
          </button>
        </>
      )}
    </div>
  );
}
