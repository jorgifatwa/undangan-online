/**
 * Buat foto placeholder dari foto milik pemilik (lokal, undangan-jorgi-estetik —
 * dengan izin) untuk SEMUA tema (pernikahan & ulang tahun); entri Unsplash (id)
 * tetap didukung bila kelak dipakai lagi. Ubah ke WebP, lalu tulis
 * public/placeholders/CREDITS.md dari daftar yang sama agar kredit selalu sinkron.
 *
 * Jalankan: pnpm placeholders  [--only=wedding-groom]
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

interface PhotoSource {
  /** Nama file output (tanpa ekstensi). */
  file: string;
  /** Id gambar di images.unsplash.com/photo-{id} (sumber Unsplash). */
  id?: string;
  page?: string;
  photographer?: string;
  /** Berkas lokal relatif ke JORGI_PHOTOS (foto milik pemilik). */
  local?: string;
  /** Potong bagian tertentu (fraksi 0–1) sebelum resize, mis. memisahkan satu orang dari foto berdua. */
  crop?: { left: number; top: number; width: number; height: number };
  /** Sisi terpanjang hasil (bawaan MAX_SIDE). */
  maxSide?: number;
  usage: string;
}

const PHOTOS: PhotoSource[] = [
  // --- Wedding: foto pernikahan MILIK PEMILIK (undangan-jorgi-estetik) --------
  // Izin: pemilik, pasangan & fotografer setuju dipakai sebagai contoh publik
  // (dikonfirmasi 2026-11-27). Foto galeri/strip memakai foto ASLI utuh (tanpa potongan); tema yang memotong
  // tampilannya lewat object-fit. Potret mempelai = bingkai dekat dari foto resolusi penuh.
  {
    file: "wedding-cover",
    local: "gallery/web/0K0A0785-Edit.webp",
    usage: "Foto cover pasangan",
  },
  {
    file: "wedding-bride",
    // foto asli resolusi penuh (3648×5472); dipotong SAMA dengan catin-wanita-oval.webp
    // (bingkai dicocokkan piksel), tapi resolusinya jauh lebih tinggi
    local: "../../_unused-assets/public/images/catin-wanita.jpg",
    crop: { left: 0.0877, top: 0.4306, width: 0.3838, height: 0.3054 },
    maxSide: 1600,
    usage: "Potret mempelai wanita",
  },
  {
    file: "wedding-groom",
    // foto asli resolusi penuh; bingkai sama dengan catin-pria-oval.webp
    local: "../../_unused-assets/public/images/catin-pria.jpg",
    crop: { left: 0.0713, top: 0.2595, width: 0.7171, height: 0.5707 },
    maxSide: 1600,
    usage: "Potret mempelai pria",
  },
  {
    file: "wedding-g1",
    local: "gallery/web/0K0A0739-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g2",
    local: "gallery/web/0K0A0741-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g3",
    local: "gallery/web/0K0A0763-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g4",
    local: "gallery/web/0K0A0757-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g5",
    local: "gallery/web/0K0A0771-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g6",
    local: "gallery/web/0K0A0776-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g7",
    local: "gallery/web/0K0A0777-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-g8",
    local: "gallery/web/0K0A0790-Edit.webp",
    usage: "Galeri",
  },
  {
    file: "wedding-strip1",
    local: "gallery/web/0K0A0758-Edit.webp",
    usage: "Photo strip",
  },
  {
    file: "wedding-strip2",
    local: "gallery/web/0K0A0775-Edit.webp",
    usage: "Photo strip",
  },
  {
    file: "wedding-strip3",
    local: "gallery/web/0K0A0779-Edit.webp",
    usage: "Photo strip",
  },
  {
    file: "wedding-penutup",
    local: "gallery/web/0K0A0797-Edit.webp",
    usage: "Foto penutup / polaroid",
  },
  // --- Ulang tahun (Pita Krayon): juga foto MILIK PEMILIK agar seragam ---------
  // (keputusan pemilik 2026-12-03 — menggantikan foto Unsplash). Potret solo
  // Nadia sebagai "yang berulang tahun"; galeri memakai foto yang menonjolkannya.
  {
    file: "ultah-celebrant",
    local: "catin-wanita-oval.webp",
    usage: "Foto yang berulang tahun (Pita Krayon)",
  },
  {
    file: "ultah-g1",
    local: "gallery/web/0K0A0764-Edit.webp",
    usage: "Galeri / foto musik / strip (Pita Krayon)",
  },
  {
    file: "ultah-g2",
    local: "gallery/web/0K0A0785-Edit.webp",
    usage: "Galeri (Pita Krayon)",
  },
  {
    file: "ultah-g3",
    local: "gallery/web/0K0A0758-Edit.webp",
    usage: "Galeri / strip (Pita Krayon)",
  },
  {
    file: "ultah-g4",
    local: "gallery/web/0K0A0797-Edit.webp",
    usage: "Galeri / strip (Pita Krayon)",
  },
  {
    file: "ultah-g5",
    local: "gallery/web/0K0A0741-Edit.webp",
    usage: "Galeri (Pita Krayon)",
  },
];

/** Musik Pixabay: TIDAK bisa diunduh otomatis (halaman memakai bot-check), unduh manual. */
const MUSIC = [
  {
    file: "tirai-beludru.m4a",
    title: "Wedding Music",
    artist: "ikoliks",
    page: "https://pixabay.com/music/wedding-wedding-music-329295/",
    theme: "Tirai Beludru",
  },
  {
    file: "renda-rimba.m4a",
    title: "Romantic Wedding Acoustic Guitar",
    artist: "Tunetank",
    page: "https://pixabay.com/music/small-emotions-romantic-wedding-acoustic-guitar-347266/",
    theme: "Renda Rimba, Kliping Merah",
  },
  {
    file: "confetti-party.m4a",
    title: "Kids School - Happy Birthday Music",
    artist: "SigmaMusicArt",
    page: "https://pixabay.com/music/happy-childrens-tunes-kids-school-happy-birthday-music-246840/",
    theme: "Pita Krayon",
  },
];

const OUT = path.join(process.cwd(), "public/placeholders");
/** Foto pernikahan milik pemilik (proyek undangan-jorgi-estetik). */
const JORGI_PHOTOS =
  process.env.JORGI_PHOTOS ?? path.join(process.cwd(), "../undangan-jorgi-estetik/public/images");
const MAX_SIDE = 1200;

async function processPhoto(p: PhotoSource): Promise<void> {
  const target = path.join(OUT, "photos", `${p.file}.webp`);
  let input: Buffer;
  if (p.local) {
    input = await fs.readFile(path.join(JORGI_PHOTOS, p.local));
  } else {
    const res = await fetch(`https://images.unsplash.com/photo-${p.id}?w=1600&q=85&fm=jpg`);
    if (!res.ok) throw new Error(`Gagal unduh ${p.file}: HTTP ${res.status}`);
    input = Buffer.from(await res.arrayBuffer());
  }

  let img = sharp(input).rotate();
  if (p.crop) {
    const meta = await sharp(input).metadata();
    const w = meta.width ?? 0;
    const h = meta.height ?? 0;
    img = img.extract({
      left: Math.round(w * p.crop.left),
      top: Math.round(h * p.crop.top),
      width: Math.round(w * p.crop.width),
      height: Math.round(h * p.crop.height),
    });
  }
  await img
    .resize({
      width: p.maxSide ?? MAX_SIDE,
      height: p.maxSide ?? MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 78 })
    .toFile(target);
  console.log(`✓ ${p.file}.webp`);
}

function credits(): string {
  const own = PHOTOS.filter((p) => p.local);
  const ownRows = own
    .map((p) => `| \`photos/${p.file}.webp\` | ${p.usage} | \`${p.local}\` |`)
    .join("\n");
  const photoRows = PHOTOS.filter((p) => !p.local)
    .map(
      (p) =>
        `| \`photos/${p.file}.webp\` | ${p.usage} | ${p.photographer} | [Unsplash](${p.page}) |`,
    )
    .join("\n");
  const musicRows = MUSIC.map(
    (m) =>
      `| \`music/${m.file}\` | ${m.theme} | "${m.title}" — ${m.artist} | [Pixabay](${m.page}) |`,
  ).join("\n");
  return `# Kredit Aset Placeholder

File ini DIBUAT OTOMATIS oleh \`scripts/gen-placeholders.ts\` — ubah daftarnya di sana.

## Foto contoh — milik pemilik (semua tema)

Foto pernikahan pribadi pemilik (proyek undangan-jorgi-estetik). Pemilik, pasangan,
dan fotografer telah mengizinkan dipakai sebagai foto contoh publik di website ini
(dikonfirmasi 2026-11-27). Sejak 2026-12-03 tema ulang tahun juga memakainya agar
seragam. Jangan dipakai di luar website ini.

| File | Dipakai untuk | Sumber (undangan-jorgi-estetik/public/images) |
|---|---|---|
${ownRows}
| \`photos/ultah-child-cutout.webp\` | Foto stiker tanpa latar (Pita Krayon) | turunan \`catin-wanita-oval.webp\`, latar dihapus di perangkat (Apple Vision) — \`pnpm placeholders:cutout\` |
${
  photoRows
    ? `
## Foto Unsplash (Unsplash License — boleh dipakai komersial, atribusi tidak wajib)

Lisensi: https://unsplash.com/license

| File | Dipakai untuk | Fotografer | Sumber |
|---|---|---|---|
${photoRows}
`
    : ""
}
## Musik (Pixabay Content License)

Lisensi: https://pixabay.com/service/license-summary/

Pixabay memakai bot-check sehingga file tidak bisa diunduh otomatis.
**Unduh manual** dari link di bawah, lalu simpan di \`public/placeholders/music/\`
dengan nama \`<tema>.mp3\`, lalu jalankan \`pnpm music:optimize\` (AAC 96 kbps → \`<tema>.m4a\`,
nama di kolom pertama). Selama file belum ada, player menampilkan "Musik belum tersedia".

| File | Tema | Judul — Artis | Sumber |
|---|---|---|---|
${musicRows}
`;
}

async function main() {
  await fs.mkdir(path.join(OUT, "photos"), { recursive: true });
  await fs.mkdir(path.join(OUT, "music"), { recursive: true });
  // --only=wedding-groom,wedding-bride → hanya unduh ulang foto tertentu
  const only = process.argv
    .find((a) => a.startsWith("--only="))
    ?.split("=")[1]
    ?.split(",");
  for (const p of PHOTOS) if (!only || only.includes(p.file)) await processPhoto(p);
  await fs.writeFile(path.join(OUT, "CREDITS.md"), credits());
  console.log("✓ CREDITS.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
