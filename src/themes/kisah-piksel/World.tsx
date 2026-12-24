"use client";

import { useEffect, useRef } from "react";

import { useInvitation, useLite, useOpened } from "../_shared/runtime/context";
import { drawSky } from "./pixel/draw";
import { addDrawer, resetGame, setFireworkColors, setOpened } from "./pixel/engine";
import { paletteFor } from "./pixel/palettes";

/** Ukuran 1 piksel game dalam px CSS (sama untuk langit & jalur tokoh). */
export const pixelScale = (width: number) => (width >= 330 ? 3 : 2);

/**
 * Latar penuh layar (Backdrop): langit piksel, awan, bukit, kembang api.
 * Kanvas beresolusi rendah diperbesar CSS (image-rendering: pixelated).
 * Komponen ini juga memulai ulang mesin game & meneruskan status `opened`.
 */
export function PixelWorld() {
  const { variant } = useInvitation();
  const lite = useLite();
  const opened = useOpened();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    resetGame({ reduce: matchMedia("(prefers-reduced-motion: reduce)").matches, lite });
  }, [lite]);

  useEffect(() => setOpened(opened), [opened]);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d", { alpha: false });
    if (!cv || !ctx) return;
    const pal = paletteFor(variant.id);
    setFireworkColors(pal.firework);
    let w = 0;
    let h = 0;
    const resize = () => {
      const scale = pixelScale(innerWidth);
      w = Math.ceil(innerWidth / scale);
      h = Math.ceil(innerHeight / scale);
      cv.width = w;
      cv.height = h;
      cv.style.width = `${w * scale}px`;
      cv.style.height = `${h * scale}px`;
    };
    resize();
    addEventListener("resize", resize);
    const off = addDrawer((s) => drawSky(ctx, w, h, s, pal));
    return () => {
      off();
      removeEventListener("resize", resize);
    };
  }, [variant.id]);

  return (
    <div className="kp-world" aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
