import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { TabInner, tabClass } from "@/components/marketing/catalog/chips";
import { catalogEvents } from "@/components/marketing/catalog/data";
import { ScrollRow } from "@/components/marketing/catalog/ScrollRow";
import { Button } from "@/components/ui/button";
import { business } from "@/config/business";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { THEME_MANIFESTS } from "@/themes/registry";

import { PhoneThumb } from "./PhoneThumb";

/** Tiga tema asli di bingkai HP: kiri, tengah (andalan), kanan. */
const HERO_THEMES = ["tirai-beludru", "kayon-jawi", "nampan-sangjit"];

/**
 * Hero satu layar: judul singkat, harga mulai, "Undangan untuk acara apa?"
 * (chip → katalog terfilter), dua tombol, lalu tiga tema asli di bingkai HP.
 * Tanpa tirai pembuka/animasi judul agar konten & LCP tidak tertunda.
 */
export function Hero() {
  const words = business.tagline.split(" ");
  const min = Math.min(...THEME_MANIFESTS.map((m) => m.price));
  const phones = HERO_THEMES.map((id) => THEME_MANIFESTS.find((m) => m.id === id)).filter(
    (m): m is (typeof THEME_MANIFESTS)[number] => !!m,
  );
  const events = catalogEvents();
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-6 sm:px-6 md:pt-14 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:pb-14">
        <div className="min-w-0">
          <h1 className="font-heading text-[2.35rem] leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-[4.4rem]">
            {words.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className={cn(i >= words.length - 2 && "text-primary font-normal italic")}
              >
                {w}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-3 text-[15px] sm:mt-5 sm:text-lg" data-hero-price>
            <span className="font-semibold">Mulai {formatRupiah(min)}</span>
            <span className="text-muted-foreground"> · bayar sekali, tanpa langganan</span>
          </p>

          <p className="text-muted-foreground mt-4 text-xs font-semibold tracking-[0.18em] uppercase sm:mt-7">
            Undangan untuk acara apa?
          </p>
          <ScrollRow
            label="Pilih jenis acara"
            role="group"
            className="-mx-4 mt-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {events.map((e) => (
              <Link
                key={e.slug}
                href={e.type === "WEDDING" ? "/tema" : `/tema?acara=${e.slug}`}
                className={tabClass(false)}
                data-hero-event={e.slug}
              >
                <TabInner type={e.type} label={e.label} active={false} />
              </Link>
            ))}
          </ScrollRow>

          <div className="mt-5 flex gap-2.5 sm:mt-8">
            <Button
              asChild
              size="lg"
              className="h-12 flex-1 rounded-full px-5 text-[15px] shadow-[0_12px_30px_-12px_rgb(110_20_35/0.5)] sm:flex-none sm:px-6"
            >
              <Link href="/tema">
                Pilih tema <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 flex-1 rounded-full bg-transparent px-4 text-[15px] sm:flex-none sm:px-6"
            >
              <Link href="/#demo">Coba dengan namamu</Link>
            </Button>
          </div>
        </div>

        {/* Tiga tema asli; di HP terpotong di bawah agar hero tetap satu layar */}
        <Link
          href="/tema"
          aria-label="Lihat semua tema"
          className="bg-sand paper relative -mx-4 flex h-[300px] items-end justify-center gap-0 overflow-hidden rounded-t-[28px] border-x border-t sm:mx-0 sm:h-[420px] sm:rounded-[32px] sm:border lg:h-[560px]"
          data-hero-phones
        >
          {phones.map((m, i) => (
            <PhoneThumb
              key={m.id}
              theme={m}
              priority
              sizes="(max-width: 640px) 160px, 240px"
              className={cn(
                "relative shrink-0",
                i === 1
                  ? "z-[2] mb-[-110px] w-[158px] sm:mb-[-120px] sm:w-[220px] lg:mb-[-80px] lg:w-[240px]"
                  : "z-[1] mb-[-150px] w-[128px] sm:mb-[-170px] sm:w-[180px] lg:mb-[-130px] lg:w-[190px]",
                i === 0 && "-mr-6 -rotate-6 sm:-mr-8",
                i === 2 && "-ml-6 rotate-6 sm:-ml-8",
              )}
            />
          ))}
        </Link>
      </div>
    </section>
  );
}
