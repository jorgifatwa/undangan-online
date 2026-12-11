import { Mail, MapPin } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { business, hasContact, instagramLink, waLink } from "@/config/business";

import { InstagramIcon, WhatsAppIcon } from "./BrandIcons";

const LINKS = [
  { href: "/tema", label: "Tema" },
  { href: "/harga", label: "Harga" },
  { href: "/buku-tamu", label: "Buku Tamu Digital" },
  { href: "/tentang", label: "Tentang kami" },
  { href: "/syarat", label: "Syarat & Ketentuan" },
  { href: "/privasi", label: "Kebijakan Privasi" },
  { href: "/lisensi", label: "Lisensi" },
];

/** Footer semua halaman website. Kontak yang belum diisi (null) tidak tampil. */
export function SiteFooter() {
  const wa = waLink(`Halo ${business.name}, saya ingin bertanya tentang undangan digital.`);
  const ig = instagramLink();
  return (
    <footer className="bg-sand paper border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo variant="tagline" className="h-14" />
          <p className="text-muted-foreground mt-2 max-w-sm text-sm">{business.tagline}.</p>
          {business.about && (
            <p className="text-muted-foreground mt-3 max-w-sm text-sm">{business.about}</p>
          )}
        </div>
        <nav aria-label="Tautan footer">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted-foreground hover:text-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {(hasContact() || business.city) && (
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase">Hubungi kami</p>
            <ul className="mt-3 space-y-2 text-sm">
              {wa && (
                <li>
                  <Button
                    asChild
                    className="rounded-full bg-[#1f9d55] text-white hover:bg-[#1f9d55]/90"
                  >
                    <a href={wa} target="_blank" rel="noopener">
                      <WhatsAppIcon className="size-4" /> Chat WhatsApp
                    </a>
                  </Button>
                </li>
              )}
              {business.email && (
                <li>
                  <a
                    href={`mailto:${business.email}`}
                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2"
                  >
                    <Mail className="size-4" /> {business.email}
                  </a>
                </li>
              )}
              {ig && (
                <li>
                  <a
                    href={ig}
                    target="_blank"
                    rel="noopener"
                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2"
                  >
                    <InstagramIcon className="size-4" /> @{business.instagram}
                  </a>
                </li>
              )}
              {business.city && (
                <li className="text-muted-foreground inline-flex items-center gap-2">
                  <MapPin className="size-4" /> {business.city}
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
      <div className="mx-auto max-w-6xl overflow-hidden px-4 sm:px-6" aria-hidden>
        <p className="font-heading text-foreground/[0.07] -mb-[0.18em] text-[17vw] leading-none tracking-tight whitespace-nowrap lg:text-[11rem]">
          {business.name}
          <span className="text-gold/30">.</span>
        </p>
      </div>
      <Separator />
      <div>
        <p className="text-muted-foreground mx-auto max-w-6xl px-4 py-5 text-xs sm:px-6">
          © {new Date().getFullYear()} {business.name}. Undangan pernikahan online & undangan ulang
          tahun digital.
        </p>
      </div>
    </footer>
  );
}
