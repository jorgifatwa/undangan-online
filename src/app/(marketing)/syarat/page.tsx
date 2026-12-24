import type { Metadata } from "next";
import Link from "next/link";

import { LegalContact, LegalPage, type LegalSection } from "@/components/marketing/LegalPage";
import { business } from "@/config/business";
import { PAYMENT_TEXT, REFUND_TEXT, THEME_CHANGE_TEXT } from "@/lib/marketing/content";
import { LIMITS, PAID_ACTIVE } from "@/lib/pricing";
import { TIER_INFO } from "@/themes/tiers";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: `Syarat & Ketentuan penggunaan ${business.name}: akun, harga tema & masa aktif, pembayaran, pengembalian dana, dan tanggung jawab atas konten.`,
  alternates: { canonical: "/syarat" },
};

const SECTIONS: LegalSection[] = [
  {
    id: "layanan",
    title: "Tentang layanan",
    body: (
      <p>
        {business.name} adalah layanan untuk membuat, mengelola, dan membagikan undangan digital
        (pernikahan, lamaran, ulang tahun, aqiqah, khitanan, syukuran, reuni, dan event komunitas)
        beserta fitur pendukungnya seperti RSVP dan ucapan tamu. Dengan membuat akun atau memakai
        layanan, Anda menyetujui Syarat & Ketentuan ini serta{" "}
        <Link href="/privasi" className="underline">
          Kebijakan Privasi
        </Link>
        .
      </p>
    ),
  },
  {
    id: "akun",
    title: "Akun",
    body: (
      <ul>
        <li>
          Memesan undangan tidak memerlukan akun. Setelah pembayaran diterima, Anda menerima{" "}
          <strong>link khusus</strong> untuk mengisi dan menayangkan undangan; link ini berfungsi
          sebagai kunci akses, jadi jangan dibagikan.
        </li>
        <li>
          Anda mendapat <strong>akun pembeli</strong> (email & kata sandi) untuk mengelola tamu,
          ucapan, dan RSVP — dibuat otomatis saat pembayaran lunas (pesanan website) atau saat
          undangan dikonfirmasi (link khusus marketplace), lalu dikirim ke email Anda. Anda
          bertanggung jawab menjaga kerahasiaan link khusus dan kata sandi tersebut.
        </li>
        <li>
          Anda harus cakap secara hukum untuk membuat perjanjian, atau didampingi orang tua/wali.
        </li>
      </ul>
    ),
  },
  {
    id: "harga",
    title: "Harga tema, pemesanan & masa aktif",
    body: (
      <ul>
        <li>
          Harga ditetapkan per tema, sekali bayar untuk <strong>satu undangan</strong> (bukan per
          akun), sesuai harga yang tertera di halaman Harga. Satu harga sudah termasuk semua fitur
          inti undangan.
        </li>
        <li>
          <strong>Coba gratis</strong>: semua tema dapat dicoba dengan data contoh tanpa biaya dan
          tanpa akun.
        </li>
        <li>
          <strong>Pemesanan</strong>: isian undangan sebelum pembayaran disimpan di browser Anda.
          Setelah lunas, isian dipasang ke undangan Anda dan link khusus dikirim lewat email (dan
          ditampilkan di halaman pesanan). Pembelian di marketplace mendapat link khusus dari admin
          kami.
        </li>
        <li>
          <strong>Batas waktu link khusus</strong>: link berlaku sampai tanggal yang tertera saat
          link dikirim. Bila lewat dan undangan belum dikonfirmasi tayang, undangan beserta isinya
          dihapus otomatis. Hubungi kami sebelum batas waktu bila perlu perpanjangan.
        </li>
        <li>
          <strong>Konfirmasi & tayang</strong>: Anda memilih alamat undangan lalu menayangkannya.
          Setelah tayang, tema terkunci; isi undangan masih bisa diubah selama masa aktif yang
          tertera di dashboard akun Anda.
        </li>
        <li>
          <strong>Setelah tayang</strong>: {PAID_ACTIVE.long.charAt(0).toLowerCase()}
          {PAID_ACTIVE.long.slice(1)}
        </li>
        <li>
          <strong>Ganti tema</strong>: {THEME_CHANGE_TEXT}
        </li>
        <li>
          Batas per undangan: galeri hingga {LIMITS.galleryPhotos} foto (tema kelas Basic:{" "}
          {TIER_INFO.basic.galleryPhotos} foto) dan hingga {LIMITS.customMusicTracks} lagu unggahan
          sendiri. Kapasitas tambahan dan fitur yang memiliki biaya pemakaian (mis. kirim WhatsApp
          massal) dapat ditawarkan sebagai <strong>add-on</strong> terpisah.
        </li>
        <li>
          Fitur berlabel &ldquo;Segera hadir&rdquo; belum tersedia dan tidak termasuk dalam
          pembelian sampai dirilis.
        </li>
      </ul>
    ),
  },
  {
    id: "pembayaran",
    title: "Pembayaran",
    body: (
      <ul>
        <li>{PAYMENT_TEXT}</li>
        <li>
          Pembayaran online diproses oleh Midtrans. Kami tidak menerima maupun menyimpan data kartu
          atau rekening pembayaran Anda.
        </li>
        <li>
          Pesanan yang tidak dibayar dalam batas waktu pembayaran dibatalkan otomatis beserta isian
          formnya.
        </li>
        <li>Harga dalam Rupiah. Perubahan harga tidak berlaku bagi tema yang sudah dibayar.</li>
      </ul>
    ),
  },
  {
    id: "pengembalian-dana",
    title: "Pengembalian dana",
    body: (
      <>
        <p>{REFUND_TEXT}</p>
        <p>
          Permintaan diajukan melalui kontak di bawah dengan menyebutkan nomor pesanan (atau nomor
          pesanan marketplace), email, dan alamat undangan. Dana dikembalikan melalui metode
          pembayaran semula.
        </p>
      </>
    ),
  },
  {
    id: "konten",
    title: "Konten Anda: foto, musik & teks",
    body: (
      <>
        <p>
          Anda tetap pemilik konten yang Anda unggah. Anda memberi kami izin terbatas untuk
          menyimpan, memproses (mis. mengecilkan foto, mengompres musik), dan menampilkannya{" "}
          <em>hanya</em> untuk menjalankan undangan Anda.
        </p>
        <p>Dengan mengunggah konten, Anda menyatakan dan bertanggung jawab bahwa:</p>
        <ul>
          <li>
            Anda memiliki hak atau izin untuk memakai <strong>foto</strong> tersebut, dan orang yang
            tampil di dalamnya (termasuk anak, dengan izin orang tua/wali) setuju fotonya
            dipublikasikan di undangan.
          </li>
          <li>
            Anda berhak memakai <strong>musik</strong> yang diunggah (milik sendiri, berlisensi,
            atau bebas hak cipta). Tanggung jawab atas pelanggaran hak cipta musik dan foto yang
            diunggah sepenuhnya ada pada pengguna.
          </li>
          <li>
            Konten tidak melanggar hukum, tidak mengandung SARA, pornografi, ujaran kebencian,
            penipuan, atau data pribadi orang lain tanpa izin.
          </li>
        </ul>
        <p>
          Untuk mencegah penipuan: tautan di undangan hanya diterima dari layanan tepercaya (Google
          Maps untuk lokasi; Instagram untuk akun mempelai; toko daring untuk daftar kado), teks
          bebas tidak pernah dijadikan tautan, dan hanya foto serta musik yang dapat diunggah.
        </p>
        <p>
          Kami dapat menyembunyikan atau menghapus konten, atau <strong>menangguhkan</strong>{" "}
          undangan, yang melanggar ketentuan ini atau yang kami terima keluhan sah atasnya (termasuk
          klaim hak cipta dan dugaan penipuan). Undangan yang ditangguhkan tidak dapat dibuka tamu
          maupun lewat link pratinjau dan tidak dapat diterbitkan ulang; alasannya ditampilkan
          kepada pemilik di dashboard. Pemilik dapat mengajukan banding melalui kontak di bawah.
        </p>
      </>
    ),
  },
  {
    id: "tamu",
    title: "Data tamu",
    body: (
      <p>
        Nama, konfirmasi kehadiran, dan ucapan dikirim tamu melalui undangan Anda. Anda hanya
        memakai data tersebut untuk keperluan acara. Pengelolaan data oleh kami dijelaskan di{" "}
        <Link href="/privasi" className="underline">
          Kebijakan Privasi
        </Link>
        .
      </p>
    ),
  },
  {
    id: "ketersediaan",
    title: "Ketersediaan layanan",
    body: (
      <p>
        Kami berupaya agar undangan dapat diakses setiap saat, namun layanan dapat terganggu
        sementara karena pemeliharaan atau gangguan pihak ketiga (penyedia server, jaringan). Bila
        undangan tidak dapat diakses karena kesalahan layanan kami, berlaku ketentuan pengembalian
        dana di atas.
      </p>
    ),
  },
  {
    id: "tanggung-jawab",
    title: "Batasan tanggung jawab",
    body: (
      <p>
        Sejauh diizinkan hukum, tanggung jawab kami atas kerugian yang timbul dari penggunaan
        layanan dibatasi paling banyak sebesar jumlah yang Anda bayarkan untuk undangan yang
        bersangkutan. Kami tidak bertanggung jawab atas isi undangan yang dibuat pengguna.
      </p>
    ),
  },
  {
    id: "perubahan",
    title: "Perubahan syarat & hukum yang berlaku",
    body: (
      <p>
        Kami dapat memperbarui Syarat & Ketentuan ini; perubahan penting akan diberitahukan melalui
        website atau email. Syarat ini tunduk pada hukum Republik Indonesia.
      </p>
    ),
  },
  { id: "kontak", title: "Kontak", body: <LegalContact /> },
];

export default function SyaratPage() {
  return (
    <LegalPage
      title="Syarat & Ketentuan"
      updated="14 November 2026"
      intro={
        <p>
          Syarat ini mengatur penggunaan {business.name}. Mohon dibaca sebelum membuat dan
          membagikan undangan.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
