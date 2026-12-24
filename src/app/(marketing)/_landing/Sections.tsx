import { Palette, PenLine, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/marketing/BrandIcons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { business } from "@/config/business";

import { bouquetHanging, velvetBg, waxSeal } from "./art";

/** Judul section: label kecil emas + H2 Fraunces. */
export function SectionHead({
  eyebrow,
  title,
  lead,
  center = true,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p
        className="text-gold-ink text-[11px] font-semibold tracking-[0.24em] uppercase"
        data-reveal
      >
        {eyebrow}
      </p>
      <h2
        className="font-heading mt-3 text-3xl leading-tight tracking-tight text-balance sm:text-5xl"
        data-reveal="mask"
        style={{ ["--reveal-delay" as string]: "80ms" }}
      >
        {title}
      </h2>
      {lead && (
        <p
          className="text-muted-foreground mt-4 text-pretty sm:text-lg"
          data-reveal
          style={{ ["--reveal-delay" as string]: "200ms" }}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

// ------------------------------- Cara kerja -------------------------------

const STEPS = [
  {
    icon: Palette,
    title: "Pilih & coba tema",
    body: "Coba tema mana pun dengan data contoh atau namamu — gratis, tanpa daftar.",
  },
  {
    icon: PenLine,
    title: "Isi & bayar sekali",
    body: "Isi langkah demi langkah sambil melihat pratinjau HP, lalu bayar lewat QRIS.",
  },
  {
    icon: Send,
    title: "Tayang & kirim",
    body: "Kirim lewat WhatsApp — setiap tamu disapa dengan namanya sendiri.",
  },
];

/** Cara kerja ringkas: tiga baris bernomor (HP) / tiga kolom (layar lebar). */
export function Steps() {
  return (
    <ol className="mt-6 grid gap-4 md:mt-10 md:grid-cols-3 md:gap-5">
      {STEPS.map((s, i) => (
        <li
          key={s.title}
          className="md:bg-card flex items-start gap-4 md:flex-col md:rounded-2xl md:border md:p-6"
          data-reveal
          style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
        >
          <span className="bg-sand text-primary relative grid size-11 shrink-0 place-items-center rounded-xl">
            <s.icon className="size-5" aria-hidden />
            <span className="bg-primary text-primary-foreground absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[11px] font-semibold">
              {i + 1}
            </span>
          </span>
          <span>
            <span className="font-heading block text-xl">{s.title}</span>
            <span className="text-muted-foreground mt-1 block text-sm leading-relaxed">
              {s.body}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

// ------------------------------- Testimoni --------------------------------

/** Tampil HANYA bila ada testimoni asli di config/business.ts. */
export function Testimonials() {
  if (!business.testimonials.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="testimoni">
      <SectionHead eyebrow="Kata mereka" title={<span id="testimoni">Dari pengguna kami</span>} />
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {business.testimonials.map((t) => (
          <li key={t.name} data-reveal>
            <Card className="h-full rounded-3xl p-6 shadow-none">
              <p className="leading-relaxed">“{t.quote}”</p>
              <div>
                <p className="text-sm font-medium">{t.name}</p>
                <p className="text-muted-foreground text-xs">{t.event}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ------------------------------ CTA penutup -------------------------------

export function FinalCta({ waHref }: { waHref: string | null }) {
  return (
    <section className="mx-auto max-w-[1320px] px-2 pb-6 sm:px-4">
      <div
        className="photo-panel text-primary-foreground relative overflow-hidden rounded-[32px]"
        data-reveal="curtain"
      >
        <Image src={velvetBg} alt="" fill sizes="100vw" className="object-cover" />
        <Image
          src={bouquetHanging}
          alt=""
          width={300}
          className="pointer-events-none absolute -top-4 -right-6 z-[1] hidden w-56 drop-shadow-2xl md:block lg:w-72"
        />
        <Image
          src={waxSeal}
          alt=""
          width={110}
          className="pointer-events-none absolute bottom-8 left-8 z-[1] hidden w-20 drop-shadow-xl sm:block"
        />
        <div
          className="relative z-[2] mx-auto max-w-3xl px-6 py-12 text-center sm:py-24"
          data-reveal
        >
          <p className="text-gold text-[11px] font-semibold tracking-[0.24em] uppercase">
            Mulai hari ini
          </p>
          <h2 className="font-heading mt-4 text-3xl leading-tight text-balance sm:text-6xl">
            Undangan digital pertamamu bisa siap sebelum teh hangatmu dingin.
          </h2>
          <p className="mt-4 text-sm text-white/75 sm:mt-5 sm:text-base">
            Coba tema apa pun tanpa bayar. Bayar sekali saat memesan — tanpa langganan.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-9">
            <Button
              asChild
              size="lg"
              className="bg-background text-clay hover:bg-background/90 h-12 rounded-full px-7 text-base"
            >
              <Link href="/tema">Pilih tema</Link>
            </Button>
            {waHref && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-white/30 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
              >
                <a href={waHref} target="_blank" rel="noopener">
                  <WhatsAppIcon className="size-4" /> Tanya lewat WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
