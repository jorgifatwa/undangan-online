import type { Metadata } from "next";

import { VisitBeacon } from "@/components/analytics/VisitBeacon";
import { catalogEvents, sortThemes, toCardData } from "@/components/marketing/catalog/data";
import { business, waLink } from "@/config/business";
import { FAQ, INCLUDED } from "@/lib/marketing/content";
import { landingJsonLd } from "@/lib/marketing/jsonld";
import { siteConfig } from "@/lib/site";
import { THEME_MANIFESTS } from "@/themes/registry";

import { Demo, type DemoTheme } from "./_landing/Demo";
import { Features } from "./_landing/Features";
import { Hero } from "./_landing/Hero";
import { HomeThemes } from "./_landing/HomeThemes";
import { Faq } from "./_landing/Faq";
import { FinalCta, SectionHead, Steps, Testimonials } from "./_landing/Sections";
import { StickyCta } from "./_landing/StickyCta";
import { TierPrices } from "./_landing/TierPrices";
import { TrustStrip } from "./_landing/TrustStrip";

const TITLE = `${business.name} — Undangan Pernikahan Online & Undangan Digital Ulang Tahun`;
const DESCRIPTION =
  "Buat undangan pernikahan online, undangan ulang tahun online, serta undangan lamaran, aqiqah, khitanan, syukuran, reuni & event komunitas yang hangat dan personal. Nama tamu di setiap link, RSVP & ucapan, kirim lewat WhatsApp. Coba gratis.";

/** Gambar pratinjau website (src/app/opengraph-image.tsx); objek openGraph di
 *  halaman ini menimpa gambar bawaan, jadi dicantumkan eksplisit. */
const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${business.name} — ${business.tagline}`,
};

/** Landing page diindeks mesin pencari (berbeda dengan halaman undangan). */
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "undangan pernikahan online",
    "undangan digital",
    "undangan ulang tahun online",
    "undangan aqiqah online",
    "undangan reuni online",
    "undangan event komunitas",
    "undangan lamaran online",
    "undangan syukuran online",
    "undangan khitanan online",
    "undangan pernikahan digital",
    "undangan online WhatsApp",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: business.name,
    url: siteConfig.appUrl,
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

export default function HomePage() {
  // urutan "Terpopuler" (tema andalan dulu) untuk tema pilihan & demo
  const cards = sortThemes(THEME_MANIFESTS.map(toCardData), "populer");
  const demoThemes: DemoTheme[] = cards.map((c) => ({
    id: c.id,
    name: c.name,
    eventType: c.eventTypes[0],
    thumb: c.thumb,
    background: c.background,
  }));
  const wa = waLink(`Halo ${business.name}, saya ingin bertanya tentang undangan digital.`);
  return (
    <main>
      <script
        type="application/ld+json"

        dangerouslySetInnerHTML={{
          __html: JSON.stringify(landingJsonLd()).replace(/</g, "\\u003c"),
        }}
      />
      <div id="hero">
        <Hero />
      </div>

      <section
        id="tema"
        className="mx-auto max-w-6xl scroll-mt-16 px-4 pt-10 pb-12 sm:px-6 sm:py-20"
      >
        <SectionHead
          center={false}
          eyebrow="Tema pilihan"
          title="Temukan tema untuk acaramu"
          lead={`${THEME_MANIFESTS.length} tema, semua bisa dicoba gratis dengan data contoh atau namamu sendiri.`}
        />
        <HomeThemes events={catalogEvents()} themes={cards} />
      </section>

      <section id="demo" className="bg-sand paper scroll-mt-16 border-y">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <Demo
            themes={demoThemes}
            head={
              <SectionHead
                center={false}
                eyebrow="Coba sekarang"
                title="Ketik namamu, lihat undanganmu"
                lead="Tanpa daftar — namamu langsung tampil di cover tema asli."
              />
            }
          />
        </div>
      </section>

      <section
        id="cara-kerja"
        className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12 sm:px-6 sm:py-20"
      >
        <SectionHead center={false} eyebrow="Cara kerja" title="Tiga langkah, dari HP saja" />
        <Steps />
      </section>

      <section id="harga" className="bg-sand/40 scroll-mt-16 border-y">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <SectionHead
            center={false}
            eyebrow="Harga"
            title="Bayar sekali, sesuai kelas tema"
            lead="Tanpa paket, tanpa langganan — semua fitur inti sudah termasuk."
          />
          <div className="mt-6 sm:mt-10">
            <TierPrices included={INCLUDED} />
          </div>
          <div className="mt-6 sm:mt-8">
            <TrustStrip />
          </div>
        </div>
      </section>

      <section id="fitur" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12 sm:px-6 sm:py-20">
        <SectionHead
          center={false}
          eyebrow="Di balik layar"
          title="Semua yang Anda kelola, di satu tempat"
        />
        <Features />
      </section>

      <section id="faq" className="bg-sand paper scroll-mt-16 border-y">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionHead
              center={false}
              eyebrow="FAQ"
              title="Pertanyaan yang sering diajukan"
              lead="Belum terjawab? Tanya langsung lewat WhatsApp."
            />
          </div>
          <Faq items={FAQ} />
        </div>
      </section>

      <Testimonials />

      <div id="cta-akhir" className="pt-12">
        <FinalCta waHref={wa} />
      </div>
      <StickyCta />
      <VisitBeacon k="landing" />
    </main>
  );
}
