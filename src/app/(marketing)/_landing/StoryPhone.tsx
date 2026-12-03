"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * "HP BERCERITA": HP menempel di layar saat digulir; isinya berganti mengikuti
 * langkah yang sedang dibaca (gambar layar tema asli Tirai Beludru,
 * pnpm landing:record & landing:story) — layar lebar. Di HP: carousel geser
 * (StoryCarousel), tanpa HP mengambang.
 * Ringan: satu IntersectionObserver, tanpa scroll handler.
 */
const STEPS = [
  {
    img: "/landing/hero.webp",
    eyebrow: "Sampul",
    title: "Disambut dengan namanya sendiri",
    body: "Setiap tamu melihat namanya di sampul. Ketuk amplop bersegel lilin, tirai beludru pun tersibak.",
  },
  {
    img: "/landing/story-profil.webp",
    eyebrow: "Mempelai",
    title: "Perkenalkan kalian berdua",
    body: "Foto, nama lengkap, dan orang tua — ditata seperti undangan cetak yang dirancang khusus.",
  },
  {
    img: "/landing/story-acara.webp",
    eyebrow: "Acara",
    title: "Waktu & tempat yang jelas",
    body: "Akad dan resepsi, hitung mundur, peta lokasi, sampai simpan ke kalender — sekali ketuk.",
  },
  {
    img: "/landing/story-ucapan.webp",
    eyebrow: "RSVP & ucapan",
    title: "Kehadiran & doa langsung terkumpul",
    body: "Tamu mengonfirmasi kehadiran dan menulis ucapan. Rekapnya muncul di dashboard Anda.",
  },
  {
    img: "/landing/story-galeri.webp",
    eyebrow: "Galeri",
    title: "Kenangan yang ikut dibagikan",
    body: "Hingga 12 foto dengan tata letak yang rapi — tetap tajam dan ringan dibuka di HP.",
  },
];

function Cta({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="font-heading text-2xl leading-tight sm:text-3xl">
        Jatuh hati dengan Tirai Beludru?
      </p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <Button asChild size="lg" className="h-11 rounded-full px-6">
          <Link href="/pesan/tirai-beludru">Pesan Tirai Beludru</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-11 rounded-full bg-transparent px-6"
        >
          <Link href="/preview/tirai-beludru">Coba dulu</Link>
        </Button>
      </div>
    </div>
  );
}

/**
 * HP: carousel geser (scroll-snap) — satu langkah per slide: HP berukuran wajar
 * (±60% lebar layar) + judul & penjelasan di bawahnya, titik penanda posisi.
 * Tanpa HP mengambang / gambar mini yang janggal.
 */
function StoryCarousel() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement | null>(null);
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const w = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
    setActive(Math.max(0, Math.min(STEPS.length - 1, Math.round(el.scrollLeft / (w + 16)))));
  };
  const go = (i: number) => {
    const slide = track.current?.children[i] as HTMLElement | undefined;
    slide?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };
  return (
    <div className="md:hidden">
      <div
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6"
        aria-label="Bagian-bagian undangan (geser)"
        data-testid="story-carousel"
      >
        {STEPS.map((s, i) => (
          <figure key={s.img} className="w-[78%] max-w-[300px] shrink-0 snap-center">
            <div className="phone mx-auto w-[min(60vw,240px)]">
              <div className="screen aspect-[540/1168]">
                {/* eslint-disable-next-line @next/next/no-img-element -- gambar layar statis */}
                <img
                  src={s.img}
                  alt={`Contoh bagian ${s.eyebrow} undangan tema Tirai Beludru`}
                  width={540}
                  height={1168}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            </div>
            <figcaption className="mt-6 text-center">
              <p className="text-gold-ink text-[11px] font-semibold tracking-[0.24em] uppercase">
                {String(i + 1).padStart(2, "0")} · {s.eyebrow}
              </p>
              <h3 className="font-heading mt-2 text-2xl leading-tight tracking-tight">{s.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{s.body}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-1 flex justify-center gap-1.5">
        {STEPS.map((s, i) => (
          <button
            key={s.img}
            type="button"
            onClick={() => go(i)}
            aria-label={`Lihat bagian ${s.eyebrow}`}
            aria-current={i === active ? "step" : undefined}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === active ? "bg-primary w-6" : "bg-foreground/15 w-1.5",
            )}
          />
        ))}
      </div>
      <p className="text-muted-foreground mt-2 text-center text-xs">
        Geser untuk melihat bagian lain
      </p>
      <Cta className="mt-10 text-center [&>div]:justify-center" />
    </div>
  );
}

export function StoryPhone() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <StoryCarousel />
      {/* Layar lebar: HP menempel di kanan, isinya berganti mengikuti langkah */}
      <div className="hidden md:grid md:grid-cols-[1fr_340px] md:gap-x-16 lg:grid-cols-[1fr_380px]">
        <div className="sticky top-[calc(50vh-300px)] z-[1] order-last mx-auto w-[290px] self-start lg:w-[300px]">
          <div className="phone">
            <div className="screen aspect-[540/1168]">
              {STEPS.map((s, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- gambar layar statis, ukuran tetap
                <img
                  key={s.img}
                  src={s.img}
                  alt={i === active ? `Contoh bagian ${s.eyebrow} undangan tema Tirai Beludru` : ""}
                  width={540}
                  height={1168}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className={cn(
                    "story-screen absolute inset-0 h-full w-full object-cover",
                    i === active ? "is-active" : i < active ? "is-past" : "",
                  )}
                />
              ))}
            </div>
          </div>
          <ol className="mt-4 flex justify-center gap-1.5" aria-hidden>
            {STEPS.map((s, i) => (
              <li
                key={s.img}
                className={cn(
                  "h-1 rounded-full transition-all duration-500",
                  i === active ? "bg-primary w-6" : "bg-foreground/15 w-1.5",
                )}
              />
            ))}
          </ol>
        </div>

        <ol className="relative">
          {STEPS.map((s, i) => (
            <li
              key={s.img}
              data-step={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className="flex min-h-[82vh] items-center"
            >
              <div
                className={cn(
                  "max-w-md transition-all duration-700",
                  i === active ? "opacity-100" : "translate-y-2 opacity-30",
                )}
              >
                <p className="text-gold-ink text-[11px] font-semibold tracking-[0.24em] uppercase">
                  {String(i + 1).padStart(2, "0")} · {s.eyebrow}
                </p>
                <h3 className="font-heading mt-3 text-4xl leading-tight tracking-tight">
                  {s.title}
                </h3>
                <p className="text-muted-foreground mt-3 text-base leading-relaxed">{s.body}</p>
              </div>
            </li>
          ))}
          <li className="flex min-h-[50vh] items-center">
            <Cta className="max-w-md" />
          </li>
        </ol>
      </div>
    </>
  );
}
