"use client";

import { AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { Reveal } from "../../_shared/motion/Reveal";
import { useInvitation, useLite } from "../../_shared/runtime/context";
import { SectionShell } from "../../_shared/runtime/SectionShell";
import { Lightbox } from "../../_shared/sections/Gallery";
import { FillPhoto, SectionTitle } from "../../_shared/sections/ui";

const CARD_W = 136;

/**
 * Galeri cincin 3D: foto berdiri melingkar (rotateY + translateZ) dan berputar
 * pelan sendiri saat terlihat di layar. Geser kiri/kanan untuk memutar (lembam,
 * lalu berhenti tepat di satu foto); ketuk foto untuk membuka lightbox.
 * Putaran otomatis mati di mode ringan & prefers-reduced-motion.
 */
export function GapuraGaleri() {
  const { inv } = useInvitation();
  const lite = useLite();
  const photos = inv.data.gallery;
  const n = photos.length;
  const [active, setActive] = useState<number | null>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const step = 360 / Math.max(n, 1);
  // jari-jari agar kartu bersebelahan tidak bertumpuk
  const radius = Math.max(130, n > 2 ? Math.round((CARD_W / 2 + 10) / Math.tan(Math.PI / n)) : 0);

  useEffect(() => {
    const ring = ringRef.current;
    const area = areaRef.current;
    if (!ring || !area || n < 2) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rot = 0;
    let vel = 0;
    let dragging = false;
    let visible = false;
    let idleUntil = 0;
    let raf = 0;
    let last = 0;
    let startX = 0;
    let lastX = 0;
    let moved = 0;
    const auto = !lite && !reduce;

    const paint = () => (ring.style.transform = `translateZ(${-radius}px) rotateY(${rot}deg)`);
    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (!dragging) {
        if (Math.abs(vel) > 0.02) {
          rot += vel * dt;
          vel *= Math.pow(0.94, dt / 16);
        } else if (auto && visible && t > idleUntil) {
          rot -= dt * 0.012;
        } else {
          // berhenti tepat di foto terdekat
          const target = Math.round(rot / step) * step;
          rot += (target - rot) * Math.min(1, dt / 120);
          if (Math.abs(target - rot) < 0.05 && !(auto && visible)) {
            rot = target;
            paint();
            raf = 0;
            last = 0;
            return;
          }
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(area);

    const down = (e: PointerEvent) => {
      dragging = true;
      startX = lastX = e.clientX;
      moved = 0;
      vel = 0;
      last = 0;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved = Math.max(moved, Math.abs(e.clientX - startX));
      rot += dx * 0.35;
      vel = (dx * 0.35) / 16;
      paint();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      idleUntil = performance.now() + 3500;
      start();
    };
    // ketukan tanpa geser → buka lightbox (klik dari tombol kartu)
    const click = (e: MouseEvent) => {
      if (moved > 8) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    area.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    area.addEventListener("click", click, true);
    paint();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      area.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      area.removeEventListener("click", click, true);
    };
  }, [n, radius, step, lite]);

  if (n === 0) return null;

  return (
    <SectionShell id="galeri" className="gs-gallery overflow-hidden px-4 py-20">
      <SectionTitle kicker="Momen" title="Galeri" />
      <Reveal variant="zoom">
        <div ref={areaRef} className="gs-ring-area" style={{ touchAction: "pan-y" }}>
          <div ref={ringRef} className="gs-ring">
            {photos.map((p, i) => (
              <button
                key={p.url + i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Buka foto ${i + 1}`}
                className="gs-ring-card"
                style={{
                  width: CARD_W,
                  marginLeft: -CARD_W / 2,
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                }}
              >
                <FillPhoto photo={p} sizes={`${CARD_W * 2}px`} />
              </button>
            ))}
          </div>
        </div>
      </Reveal>
      <p className="mt-2 text-center text-xs tracking-[0.14em] opacity-70">
        Geser untuk memutar · ketuk untuk memperbesar
      </p>
      <AnimatePresence>
        {active !== null && (
          <Lightbox
            photos={photos}
            index={active}
            onChange={setActive}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </SectionShell>
  );
}
