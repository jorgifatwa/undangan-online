import {
  ArrowRight,
  Check,
  ClipboardList,
  KeyRound,
  QrCode,
  ScanLine,
  Smartphone,
  Tablet,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { business, waLink } from "@/config/business";
import { formatRupiah } from "@/lib/format";
import { CHECKIN_ADDON_ID, getAddon } from "@/lib/pricing/addons";
import { THEME_MANIFESTS } from "@/themes/registry";

import { PhoneThumb } from "../_landing/PhoneThumb";
import { SectionHead } from "../_landing/Sections";

const TITLE = "Buku Tamu Digital — QR Check-in Tamu Undangan";
const DESCRIPTION =
  "Tamu datang cukup menunjukkan QR dari undangannya. Panitia memindai dengan HP atau tablet mode kiosk, kehadiran tercatat otomatis dan bisa diunduh. Tampil sesuai tema undangan.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/buku-tamu" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/buku-tamu" },
};

/** Tamu contoh untuk semua tautan demo di halaman ini. */
const DEMO_GUEST = "Budi%20Santoso";
const previewHref = (theme: string) => `/preview/${theme}?checkin=1&to=${DEMO_GUEST}`;
const deskHref = (theme: string) => `/checkin/demo?tema=${theme}`;

// ------------------------------- Ilustrasi --------------------------------

/** QR sungguhan (SVG, dirender di server) — isinya alamat contoh, bukan tamu asli. */
function QrArt({ value, className }: { value: string; className?: string }) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" });
  const n = modules.size;
  let d = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (modules.get(x, y)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
  return (
    <svg
      viewBox={`0 0 ${n + 4} ${n + 4}`}
      className={className}
      shapeRendering="crispEdges"
      aria-hidden
    >
      <rect width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="#1c1917" />
    </svg>
  );
}

function PinMock() {
  return (
    <div className="bg-card w-[230px] rounded-[26px] border p-5 text-center shadow-xl">
      <KeyRound className="text-primary mx-auto size-5" aria-hidden />
      <p className="font-heading mt-2 text-base">PIN penerima tamu</p>
      <div className="mt-3 flex justify-center gap-1.5">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="bg-sand grid size-7 place-items-center rounded-md border text-sm">
            •
          </span>
        ))}
      </div>
      <p className="text-primary mt-3 text-[11px] font-medium">Kirim link ke panitia via WhatsApp</p>
    </div>
  );
}

function GuestPassMock() {
  return (
    <div className="bg-card w-[210px] rounded-[26px] border p-4 text-center shadow-xl">
      <p className="text-muted-foreground text-[10px] tracking-[0.2em] uppercase">QR Check-in</p>
      <p className="font-heading mt-1 text-lg">Budi Santoso</p>
      <QrArt value="https://contoh.id/sekar-raka?g=budi" className="mx-auto mt-3 w-36 rounded-lg" />
      <p className="text-muted-foreground mt-3 text-[11px] leading-snug">
        Tunjukkan QR ini ke penerima tamu
      </p>
    </div>
  );
}

function DeskMock() {
  return (
    <div className="bg-card w-[230px] rounded-[26px] border p-4 shadow-xl">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">Penerima tamu</span>
        <span className="bg-sand rounded-full px-2 py-0.5 font-medium tabular-nums">
          86 / 120 hadir
        </span>
      </div>
      <div className="relative mt-3 grid h-28 place-items-center overflow-hidden rounded-xl bg-stone-900">
        <span className="absolute inset-x-6 top-1/2 h-px bg-emerald-400/80 shadow-[0_0_12px_2px] shadow-emerald-400/50" />
        <ScanLine className="size-12 text-white/40" />
      </div>
      <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-emerald-950">
        <p className="flex items-center gap-1.5 text-[11px] font-medium">
          <Check className="size-3.5" /> Berhasil check-in
        </p>
        <p className="font-heading mt-0.5 text-base">Budi Santoso</p>
        <p className="text-[11px] text-emerald-900/70">Keluarga Pak Hadi · 10.42</p>
      </div>
    </div>
  );
}

function KioskMock() {
  return (
    <div className="bg-card w-full max-w-[300px] rounded-[22px] border-[6px] border-stone-800 p-5 text-center shadow-xl">
      <p className="text-muted-foreground text-[10px] tracking-[0.2em] uppercase">
        Selamat datang,
      </p>
      <p className="font-heading mt-1 text-2xl">Budi Santoso</p>
      <p className="text-muted-foreground mt-1 text-xs">Terima kasih telah hadir.</p>
      <p className="bg-sand mx-auto mt-3 w-fit rounded-full px-3 py-1 text-[11px]">
        Silakan ambil souvenir
      </p>
      <div className="bg-muted mt-4 h-1 overflow-hidden rounded-full">
        <div className="bg-primary h-full w-2/3" />
      </div>
    </div>
  );
}

function RecapMock() {
  const rows: [string, string, boolean][] = [
    ["Budi Santoso", "10.42", true],
    ["Keluarga Pak RT", "10.39", true],
    ["Siti Rahma (dadakan)", "10.35", true],
    ["Dewi Lestari", "—", false],
  ];
  return (
    <div className="bg-card w-[260px] rounded-2xl border p-4 shadow-xl">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Rekap kedatangan</span>
        <span className="text-primary font-medium">Unduh CSV</span>
      </div>
      <ul className="mt-2">
        {rows.map(([name, time, here]) => (
          <li
            key={name}
            className="flex items-center justify-between border-b py-2 text-xs last:border-0"
          >
            <span>{name}</span>
            <span
              className={
                here
                  ? "rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-900 tabular-nums"
                  : "text-muted-foreground"
              }
            >
              {here ? time : "belum"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// -------------------------------- Konten ---------------------------------

const STEPS = [
  {
    icon: KeyRound,
    title: "Aktifkan & atur PIN",
    body: "Aktifkan add-on dari halaman undangan di akun Anda (atau minta saat memesan lewat WhatsApp). Buat PIN 6 angka untuk panitia, lalu kirim link halaman penerima tamu ke mereka.",
    art: <PinMock />,
  },
  {
    icon: QrCode,
    title: "Tamu mendapat QR di undangannya",
    body: "Tombol QR muncul di undangan. Tamu dengan link pribadi langsung melihat QR atas namanya; tamu dari link grup atau umum cukup mengetik nama. QR juga ditawarkan setelah tamu mengisi RSVP Hadir, dan bisa disimpan ke galeri.",
    art: <GuestPassMock />,
  },
  {
    icon: ScanLine,
    title: "Hari H: pindai di meja tamu",
    body: "Panitia membuka link di HP, memasukkan PIN, lalu memindai QR tamu dengan kamera — atau pasang tablet dalam mode kiosk agar tamu memindai sendiri. Tamu tanpa QR dicari namanya; tamu yang tidak terdaftar dicatat sebagai tamu dadakan.",
    art: <DeskMock />,
  },
  {
    icon: ClipboardList,
    title: "Rekap kehadiran otomatis",
    body: "Siapa yang sudah datang, jam berapa, dan siapa yang belum — terlihat langsung di akun Anda. Unduh rekapnya ke CSV untuk arsip atau ucapan terima kasih.",
    art: <RecapMock />,
  },
];

const MODES = [
  {
    icon: Smartphone,
    title: "HP panitia",
    lead: "Penerima tamu memindai QR dengan HP masing-masing.",
    points: [
      "Bisa beberapa HP sekaligus — misalnya meja keluarga pria & wanita",
      "Masuk dengan PIN; ganti PIN dan HP lama otomatis keluar",
      "Pop-up jelas: berhasil, sudah check-in (beserta jamnya), atau QR undangan lain",
      "Cari nama tamu, batalkan check-in yang keliru, catat tamu dadakan",
    ],
    art: <DeskMock />,
  },
  {
    icon: Tablet,
    title: "Mode kiosk",
    lead: "Tablet di meja tamu; tamu menunjukkan QR ke kamera depan sendiri.",
    points: [
      "Tamu disambut namanya: “Selamat datang, … Terima kasih telah hadir”",
      "Opsional pesan “Silakan ambil souvenir”",
      "Layar penuh & layar tetap menyala; di iPhone/iPad lewat Tambahkan ke Layar Utama",
      "Hanya bisa keluar dari mode kiosk dengan PIN panitia",
    ],
    art: <KioskMock />,
  },
];

const FAQ = [
  {
    q: "Apakah tamu perlu memasang aplikasi?",
    a: "Tidak. QR ada di dalam undangan yang dibuka tamu di browser HP, dan halaman penerima tamu juga cukup dibuka di browser HP atau tablet panitia.",
  },
  {
    q: "Bagaimana kalau tamu lupa membawa QR atau HP-nya mati?",
    a: "Penerima tamu cukup mencari nama tamu di halaman panitia lalu menandainya hadir. Tamu yang tidak ada di daftar bisa dicatat sebagai tamu dadakan.",
  },
  {
    q: "Bagaimana kalau QR yang sama dipindai dua kali?",
    a: "Check-in hanya tercatat sekali. Pemindaian berikutnya menampilkan keterangan “sudah check-in” beserta jam kedatangannya, jadi panitia langsung tahu.",
  },
  {
    q: "Bagaimana dengan undangan grup, misalnya satu link untuk satu keluarga?",
    a: "Setiap anggota grup mengetik namanya dan mendapat QR pribadi, tercatat sebagai bagian dari grup tersebut. Pemilik undangan tetap bisa melihat dan menghapusnya.",
  },
  {
    q: "Apakah halaman penerima tamu aman?",
    a: "Halaman panitia dilindungi PIN 6 angka yang Anda atur sendiri dan dikunci sementara bila PIN salah berkali-kali. Mengganti PIN membuat semua HP panitia lama keluar. Halaman ini tidak diindeks mesin pencari.",
  },
  {
    q: "Apakah perlu koneksi internet di lokasi?",
    a: "Ya, HP atau tablet panitia perlu koneksi internet (data seluler cukup) agar check-in tersimpan dan terlihat di semua HP panitia serta di akun Anda.",
  },
  {
    q: "Apakah tampilannya mengikuti tema undangan?",
    a: "Ya. Tombol & kartu QR tamu, halaman penerima tamu, dan mode kiosk memakai warna dan huruf tema undangan Anda. Coba sendiri lewat demo di halaman ini.",
  },
];

// --------------------------------- Halaman ---------------------------------

export default function BukuTamuPage() {
  const addon = getAddon(CHECKIN_ADDON_ID);
  const price = addon?.price ?? 0;
  const wa = waLink(`Halo ${business.name}, saya ingin bertanya tentang Buku Tamu Digital.`);
  const themes = [...THEME_MANIFESTS].sort(
    (a, b) => Number(b.id === "tirai-beludru") - Number(a.id === "tirai-beludru"),
  );
  const first = themes[0]?.id ?? "lili";

  return (
    <main data-buku-tamu>
      {/* Pembuka */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="text-gold-ink text-[11px] font-semibold tracking-[0.24em] uppercase">
            Add-on · {formatRupiah(price)} sekali bayar per undangan
          </p>
          <h1 className="font-heading mt-3 text-4xl leading-tight tracking-tight text-balance sm:text-6xl">
            Buku Tamu Digital: tamu datang, cukup tunjukkan QR
          </h1>
          <p className="text-muted-foreground mt-6 max-w-xl text-lg leading-relaxed">
            Tidak ada lagi antre menulis di buku tamu. Setiap tamu mendapat QR pribadi di
            undangannya, panitia memindainya di pintu masuk, dan Anda melihat siapa saja yang sudah
            hadir — langsung dari HP.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-11 rounded-full px-6">
              <Link href={deskHref(first)} data-hero-demo>
                Coba halaman penerima tamu <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 rounded-full px-6">
              <Link href={previewHref(first)}>Lihat QR di undangan</Link>
            </Button>
          </div>
          <p className="text-muted-foreground mt-4 text-sm">
            Demo memakai data contoh — tidak ada yang tersimpan.
          </p>
        </div>
        <div className="bg-sand paper relative flex min-h-[380px] items-center justify-center gap-4 overflow-hidden rounded-[32px] border p-6">
          <div className="-rotate-3">
            <GuestPassMock />
          </div>
          <div className="hidden translate-y-8 rotate-2 sm:block">
            <DeskMock />
          </div>
        </div>
      </section>

      {/* Alur */}
      <section id="cara-kerja" className="bg-sand paper scroll-mt-16 border-y">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <SectionHead
            center={false}
            eyebrow="Cara kerja"
            title="Empat langkah, dari undangan sampai rekap"
            lead="Semua lewat browser — tamu dan panitia tidak perlu memasang aplikasi."
          />
          <ol className="mt-12 divide-y border-y" data-buku-tamu-steps>
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="grid items-center gap-6 py-10 md:grid-cols-[90px_1fr_300px]"
                data-reveal
              >
                <span className="font-heading text-gold-ink text-xl tabular-nums">
                  [{String(i + 1).padStart(2, "0")}]
                </span>
                <div>
                  <h3 className="font-heading flex items-center gap-3 text-3xl tracking-tight">
                    <s.icon className="text-primary size-6 shrink-0" aria-hidden />
                    {s.title}
                  </h3>
                  <p className="text-muted-foreground mt-3 max-w-xl leading-relaxed">{s.body}</p>
                </div>
                <div className="flex justify-start md:justify-end">{s.art}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Dua cara di meja tamu */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHead
          eyebrow="Di meja penerima tamu"
          title="Dipindai panitia, atau tamu memindai sendiri"
          lead="Pakai salah satu, atau keduanya sekaligus di pintu yang berbeda."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2" data-buku-tamu-modes>
          {MODES.map((m) => (
            <article key={m.title} className="bg-card rounded-3xl border p-6 sm:p-8" data-reveal>
              <div className="bg-sand paper flex min-h-[260px] items-center justify-center rounded-2xl p-4 sm:p-6">
                {m.art}
              </div>
              <h3 className="font-heading mt-6 flex items-center gap-3 text-2xl">
                <m.icon className="text-primary size-6" aria-hidden />
                {m.title}
              </h3>
              <p className="text-muted-foreground mt-2">{m.lead}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {m.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Demo per tema */}
      <section id="demo" className="bg-sand paper scroll-mt-16 border-y">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <SectionHead
            center={false}
            eyebrow="Coba sendiri"
            title="Sesuai tema undangan Anda"
            lead="QR tamu, halaman penerima tamu, dan mode kiosk memakai warna & huruf tema. Buka QR di HP, lalu pindai dengan halaman penerima tamu di perangkat lain."
          />
          <ul
            className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
            data-buku-tamu-themes
          >
            {themes.map((t) => (
              <li key={t.id} className="bg-card overflow-hidden rounded-3xl border">
                <div
                  className="flex h-40 items-end justify-center overflow-hidden"
                  style={{ background: t.thumbnail.background }}
                >
                  <PhoneThumb theme={t} sizes="140px" className="mb-[-60px] w-[120px]" />
                </div>
                <div className="p-4">
                  <p className="font-heading text-lg leading-tight">{t.name}</p>
                  <div className="mt-2 grid gap-1 text-sm">
                    <Link
                      href={previewHref(t.id)}
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      QR tamu
                    </Link>
                    <Link
                      href={deskHref(t.id)}
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      Penerima tamu & kiosk
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionHead
            center={false}
            eyebrow="Tanya jawab"
            title="Yang sering ditanyakan"
            lead="Belum terjawab? Tanya langsung lewat WhatsApp."
          />
        </div>
        <Accordion type="single" collapsible className="border-y">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`bt-${i}`}>
              <AccordionTrigger className="py-5 text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-[15px] leading-relaxed">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Ajakan */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="bg-card rounded-[32px] border p-8 text-center sm:p-12">
          <p className="text-gold-ink text-[11px] font-semibold tracking-[0.24em] uppercase">
            {formatRupiah(price)} · sekali bayar per undangan
          </p>
          <h2 className="font-heading mt-3 text-3xl text-balance sm:text-4xl">
            Tambahkan Buku Tamu Digital ke undangan Anda
          </h2>
          <p className="text-muted-foreground mx-auto mt-3 max-w-xl">
            Sudah punya undangan? Aktifkan dari menu Check-in di halaman undangan pada akun Anda.
            Belum? Pilih tema dulu — add-on bisa ditambahkan kapan saja sebelum hari H.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-11 rounded-full px-6">
              <Link href="/tema">Pilih tema</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 rounded-full px-6">
              <Link href="/harga">Lihat harga</Link>
            </Button>
            {wa && (
              <Button asChild size="lg" variant="ghost" className="h-11 rounded-full px-6">
                <a href={wa} target="_blank" rel="noopener">
                  Tanya lewat WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
