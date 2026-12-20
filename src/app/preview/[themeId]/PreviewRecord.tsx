"use client";

import { useEffect } from "react";

/**
 * MODE REKAM (?rekam=1) untuk konten video (TikTok / Reels / story):
 * tanpa toolbar & scrollbar; setelah sampul dibuka, halaman bergulir sendiri
 * dengan kecepatan tetap (?kecepatan=<px/detik>, bawaan 70) sampai akhir.
 * Ketuk area kosong → jeda / lanjut. Sampul tetap dibuka manual (ketukan itu
 * juga yang mengizinkan musik berbunyi). Tanpa sampul → mulai setelah 1,5 dtk.
 */
export function PreviewRecord({ speed }: { speed: number }) {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-preview-rekam", "");
    let raf = 0;
    let timer = 0;
    let paused = false;
    let done = false;
    let last = 0;
    let pos = 0;

    const step = (t: number) => {
      if (paused || done) return;
      const dt = last ? Math.min(t - last, 100) : 0;
      last = t;
      // posisi pecahan disimpan sendiri: scrollY dibulatkan browser
      if (Math.abs(window.scrollY - pos) > 2) pos = window.scrollY;
      pos += (speed * dt) / 1000;
      const max = root.scrollHeight - window.innerHeight;
      if (pos >= max) {
        pos = max;
        done = true;
      }
      window.scrollTo({ top: pos, behavior: "instant" });
      root.setAttribute("data-preview-rekam", done ? "selesai" : "jalan");
      if (!done) raf = requestAnimationFrame(step);
    };
    const start = () => {
      pos = window.scrollY;
      last = 0;
      raf = requestAnimationFrame(step);
    };

    // tunggu tema siap lalu sampul hilang (dibuka) → jeda sebentar agar animasi masuk terlihat
    const poll = window.setInterval(() => {
      if (!document.querySelector("[data-inv-root]")) return;
      if (document.querySelector("[data-inv-cover]")) return;
      window.clearInterval(poll);
      timer = window.setTimeout(start, 1500);
    }, 150);

    const toggle = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("a,button,input,textarea,select,label,[role=button],[data-inv-cover]"))
        return;
      if (done || !document.querySelector("[data-inv-root]")) return;
      if (document.querySelector("[data-inv-cover]")) return;
      paused = !paused;
      root.setAttribute("data-preview-rekam", paused ? "jeda" : "jalan");
      if (paused) cancelAnimationFrame(raf);
      else start();
    };
    window.addEventListener("pointerdown", toggle);
    return () => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", toggle);
      root.removeAttribute("data-preview-rekam");
    };
  }, [speed]);

  return (
    <style>{`html[data-preview-rekam]{scrollbar-width:none;scroll-behavior:auto!important}html[data-preview-rekam]::-webkit-scrollbar{display:none}`}</style>
  );
}
