"use client";

import Image from "next/image";
import { useState } from "react";

import type { Photo } from "@/schemas/common";

import { useInvitation } from "../../_shared/runtime/context";
import { Lightbox } from "../../_shared/sections/Gallery";
import { IMG } from "../art/img";
import { Caps, Deco, Fade, Rv, RvDivider, Section, Words } from "../canvas";

/**
 * Section Galeri (sama dengan referensi): papan kayu bersongket samar,
 * "Galeri"; foto pertama besar dalam bingkai lengkung songket bermahkota
 * kaluak, sisanya dua kolom berbingkai songket (pola 4:5, 1:1, 4:5) yang
 * turun saat masuk. Diketuk untuk memperbesar.
 */
const ARCH = "999px 999px 10px 10px";

function Img({ p, i, sizes }: { p: Photo; i: number; sizes: string }) {
  return (
    <Image
      src={p.url}
      alt={p.alt ?? `Foto galeri ${i + 1}`}
      fill
      sizes={sizes}
      className="object-cover transition duration-700 group-hover:scale-105"
      style={{ objectPosition: `${p.focusX ?? 50}% ${p.focusY ?? 30}%` }}
    />
  );
}

export function SuntiangGadangGallery() {
  const { inv } = useInvitation();
  const [open, setOpen] = useState<number | null>(null);
  const photos = inv.data.gallery;
  if (photos.length === 0) return null;
  const [first, ...rest] = photos;
  return (
    <Section id="galeri" className="sg-wood isolate px-5 pt-36 pb-32">
      <div aria-hidden className="sg-songket-faint" />
      <Fade side="top" rgb="243,230,207" className="h-36" />
      <div className="relative text-center">
        <div className="text-center">
          <Caps ls="0.42em" className="text-[var(--sg-gold-3)]">
            Potongan kenangan
          </Caps>
          <Words
            text="Galeri"
            className="sg-font-display mt-2 block text-[2.5rem] leading-[1.05] font-semibold text-[var(--sg-paper)]"
          />
        </div>
        <RvDivider light className="mt-5" />
      </div>
      <div className="relative mt-14">
        <Rv v="up" t={1.8}>
          <button
            type="button"
            className="group block w-full"
            aria-label="Buka foto galeri 1"
            onClick={() => setOpen(0)}
          >
            <div
              className="relative mx-auto aspect-[4/5] w-[86%]"
              style={{ filter: "drop-shadow(rgba(60,25,10,0.45) 0px 18px 24px)" }}
            >
              <div className="sg-songket absolute inset-0" style={{ borderRadius: ARCH }} />
              <div
                className="absolute inset-[6px] border-[1.5px] border-[var(--sg-gold)] bg-[var(--sg-black)]"
                style={{ borderRadius: ARCH }}
              />
              <div className="absolute inset-[10px] overflow-hidden" style={{ borderRadius: ARCH }}>
                <Img p={first} i={0} sizes="(max-width: 480px) 82vw, 400px" />
              </div>
              <Deco
                src={IMG.kaluakCrest}
                sizes="130px"
                className="absolute top-[-12%] left-[34%] h-auto w-[32%] drop-shadow-[0_4px_6px_rgba(60,20,0,0.4)]"
              />
            </div>
          </button>
        </Rv>
      </div>
      {rest.length > 0 && (
        <div className="relative mt-6 columns-2 gap-3">
          {rest.map((p, k) => {
            const i = k + 1;
            return (
              <div key={`${p.url}-${i}`} className="mb-3 break-inside-avoid">
                <Rv v="drop" d={k % 2 ? 0.15 : 0}>
                  <button
                    type="button"
                    className="group block w-full"
                    aria-label={`Buka foto galeri ${i + 1}`}
                    onClick={() => setOpen(i)}
                  >
                    <div
                      className={k % 3 === 1 ? "relative aspect-square" : "relative aspect-[4/5]"}
                      style={{ filter: "drop-shadow(rgba(0,0,0,0.5) 0px 10px 14px)" }}
                    >
                      <div className="sg-songket absolute inset-0 rounded-[6px]" />
                      <div className="absolute inset-[4px] rounded-[3px] border border-[var(--sg-gold)] bg-[var(--sg-black)]" />
                      <div className="absolute inset-[6px] overflow-hidden rounded-[2px]">
                        <Img p={p} i={i} sizes="(max-width: 480px) 44vw, 210px" />
                      </div>
                    </div>
                  </button>
                </Rv>
              </div>
            );
          })}
        </div>
      )}
      {open !== null && (
        <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </Section>
  );
}
