import { CalendarCheck, Gift, MessageCircle, Music, PenLine, Users } from "lucide-react";

const ITEMS = [
  {
    icon: PenLine,
    title: "Isi sendiri, lihat langsung",
    body: "Form bertahap dengan pratinjau HP, tersimpan otomatis.",
  },
  {
    icon: Users,
    title: "Link personal per tamu",
    body: "Tempel daftar tamu, setiap tamu disapa dengan namanya.",
  },
  {
    icon: MessageCircle,
    title: "Kirim lewat WhatsApp",
    body: "Template pesan sopan & tanda terkirim otomatis.",
  },
  {
    icon: CalendarCheck,
    title: "RSVP & ucapan",
    body: "Rekap hadir, ragu, jumlah orang; unduh ke CSV.",
  },
  { icon: Gift, title: "Amplop digital", body: "Rekening, e-wallet, dan alamat kirim hadiah." },
  {
    icon: Music,
    title: "Musik & galeri",
    body: "Lagu bawaan atau unggah sendiri, plus galeri foto.",
  },
];

/** Fitur utama: grid ikon 2 kolom (HP) / 3 kolom (layar lebar). */
export function Features() {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 md:mt-10 md:grid-cols-3 md:gap-x-8 md:gap-y-10">
      {ITEMS.map((it, i) => (
        <li
          key={it.title}
          data-reveal
          style={{ ["--reveal-delay" as string]: `${(i % 3) * 80}ms` }}
        >
          <span className="bg-sand text-primary grid size-9 place-items-center rounded-xl sm:size-10">
            <it.icon className="size-[18px] sm:size-5" aria-hidden />
          </span>
          <p className="mt-2.5 text-[15px] leading-snug font-medium">{it.title}</p>
          <p className="text-muted-foreground mt-1 text-[13px] leading-relaxed sm:text-sm">
            {it.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
