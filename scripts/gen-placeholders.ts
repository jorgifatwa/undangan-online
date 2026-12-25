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
  /** Berkas lokal relatif ke SOURCE_PHOTOS (foto milik pemilik). */
  local?: string;
  /** Potong bagian tertentu (fraksi 0–1) sebelum resize, mis. memisahkan satu orang dari foto berdua. */
  crop?: { left: number; top: number; width: number; height: number };
  /** Sisi terpanjang hasil (bawaan MAX_SIDE). */
  maxSide?: number;
  usage: string;
}

/** Perempuan (duduk) dari foto pasangan kasual — dipakai juga untuk stiker Pita Krayon. */
const CELEBRANT_CROP = { left: 0.54, top: 0.34, width: 0.42, height: 0.49 };

/** Pasangan duduk di studio, tanpa lampu & payung di tepi. */
const STUDIO_CROP = { left: 0.14, top: 0.32, width: 0.72, height: 0.6 };

const PHOTOS: PhotoSource[] = [
  // Pernikahan — potret & cover
  { file: "wedding-cover", local: "pasangan-adat.png", usage: "Foto cover pasangan" },
  { file: "wedding-bride", local: "wanita-adat.png", usage: "Potret mempelai wanita" },
  { file: "wedding-groom", local: "pria-adat.png", usage: "Potret mempelai pria" },
  { file: "wedding-penutup", local: "pasangan-malam.png", usage: "Foto penutup / polaroid" },
  // Galeri: 7 foto berbeda + 2 potongan dekat agar tidak terlihat berulang
  { file: "wedding-g1", local: "pasangan-adat.png", usage: "Galeri" },
  { file: "wedding-g2", local: "pasangan-kasual.png", usage: "Galeri" },
  { file: "wedding-g3", local: "pasangan-malam.png", usage: "Galeri" },
  { file: "wedding-g4", local: "putih-kotak.png", usage: "Galeri" },
  { file: "wedding-g5", local: "krem-jalan.png", usage: "Galeri" },
  {
    file: "wedding-g6",
    local: "pasangan-kasual.png",
    crop: { left: 0.25, top: 0.12, width: 0.65, height: 0.55 },
    usage: "Galeri (potongan dekat)",
  },
  {
    file: "wedding-g7",
    local: "pasangan-malam.png",
    crop: { left: 0.12, top: 0.25, width: 0.75, height: 0.55 },
    usage: "Galeri (potongan dekat)",
  },
  {
    file: "wedding-g8",
    local: "studio-duduk.png",
    crop: STUDIO_CROP,
    usage: "Galeri (potongan dekat)",
  },
  { file: "wedding-strip1", local: "putih-kotak.png", usage: "Photo strip" },
  { file: "wedding-strip2", local: "putih-bawah.png", usage: "Photo strip" },
  { file: "wedding-strip3", local: "krem-jalan.png", usage: "Photo strip" },
  // Ulang tahun (Pita Krayon) — dari foto yang sama agar seragam
  {
    file: "ultah-celebrant",
    local: "pasangan-kasual.png",
    crop: CELEBRANT_CROP,
    usage: "Foto yang berulang tahun (Pita Krayon)",
  },
  {
    file: "ultah-g1",
    local: "pasangan-kasual.png",
    usage: "Galeri / foto musik / strip (Pita Krayon)",
  },
  { file: "ultah-g2", local: "putih-kotak.png", usage: "Galeri (Pita Krayon)" },
  {
    file: "ultah-g3",
    local: "pasangan-kasual.png",
    crop: CELEBRANT_CROP,
    usage: "Galeri / strip (Pita Krayon)",
  },
  { file: "ultah-g4", local: "krem-jalan.png", usage: "Galeri / strip (Pita Krayon)" },
  {
    file: "ultah-g5",
    local: "studio-duduk.png",
    crop: STUDIO_CROP,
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
/** Foto sumber milik pemilik (tidak ikut repo, di luar public/). */
const SOURCE_PHOTOS =
  process.env.PLACEHOLDER_PHOTOS ?? path.join(process.cwd(), ".reference/foto-contoh");
const MAX_SIDE = 1200;

async function processPhoto(p: PhotoSource): Promise<void> {
  const target = path.join(OUT, "foto", `${p.file}.webp`);
  let input: Buffer;
  if (p.local) {
    input = await fs.readFile(path.join(SOURCE_PHOTOS, p.local));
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

const GEMINI = "Gemini (aplikasi Google)";
/** Model pembuat foto contoh per tema; tema yang tidak tercantum = Gemini. */
const TEMA_MODEL: Record<string, string> = {
  "suntiang-gadang": "FLUX.1-schnell (Apache-2.0)",
};

function credits(temaDirs: string[]): string {
  const own = PHOTOS.filter((p) => p.local);
  const ownRows = own
    .map((p) => `| \`foto/${p.file}.webp\` | ${p.usage} | \`${p.local}\` |`)
    .join("\n");
  const photoRows = PHOTOS.filter((p) => !p.local)
    .map(
      (p) => `| \`foto/${p.file}.webp\` | ${p.usage} | ${p.photographer} | [Unsplash](${p.page}) |`,
    )
    .join("\n");
  const musicRows = MUSIC.map(
    (m) =>
      `| \`music/${m.file}\` | ${m.theme} | "${m.title}" — ${m.artist} | [Pixabay](${m.page}) |`,
  ).join("\n");
  const temaRows = temaDirs
    .map((t) => `| \`tema/${t}/*.webp\` | ${t} | ${TEMA_MODEL[t] ?? GEMINI} |`)
    .join("\n");
  return `# Kredit Aset Placeholder

File ini DIBUAT OTOMATIS oleh \`scripts/gen-placeholders.ts\` — ubah daftarnya di sana.

## Foto contoh — milik pemilik (semua tema)

Foto contoh disediakan pemilik website (2026-12-15) untuk dipakai di semua tema
(pernikahan & ulang tahun). Berkas sumber disimpan di luar repo
(\`.reference/foto-contoh/\`, atau \`PLACEHOLDER_PHOTOS\`). Jangan dipakai di luar website ini.

| File | Dipakai untuk | Sumber (.reference/foto-contoh) |
|---|---|---|
${ownRows}
| \`foto/ultah-child-cutout.webp\` | Foto stiker tanpa latar (Pita Krayon) | turunan \`ultah-celebrant\` (dari \`pasangan-kasual.png\`), latar dihapus di perangkat (Apple Vision) — \`pnpm placeholders:cutout\` |
${
  temaRows
    ? `
## Foto contoh per tema — dibuat AI

Foto pasangan contoh yang busana & suasananya serasi dengan tema (hanya untuk
preview/demo; data pelanggan tidak tersentuh, lihat \`withSampleCouple\` di
\`src/themes/_shared/dummy/names.ts\`). Dibuat mulai 2026-12-25 dengan model
pada kolom "Model" (FLUX.1-schnell berlisensi Apache-2.0 lewat Space publik
Hugging Face; Gemini lewat aplikasi Gemini milik pemilik website — Google tidak
mengklaim kepemilikan hasilnya, gambar membawa tanda air tak terlihat SynthID).
Prompt hanya berisi deskripsi busana & latar. Gambar orisinal, **bukan orang
sungguhan**, diperiksa manual satu per satu. Nama berkas &
ukuran sama dengan \`foto/wedding-*.webp\` (tanpa awalan \`wedding-\`).
Foto-foto ini tidak dibuat ulang oleh skrip; daftar di bawah dibaca dari folder \`tema/\`.

| File | Tema | Model |
|---|---|---|
${temaRows}
`
    : ""
}${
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
  await fs.mkdir(path.join(OUT, "foto"), { recursive: true });
  await fs.mkdir(path.join(OUT, "music"), { recursive: true });
  // --only=wedding-groom,wedding-bride → hanya unduh ulang foto tertentu
  const only = process.argv
    .find((a) => a.startsWith("--only="))
    ?.split("=")[1]
    ?.split(",");
  for (const p of PHOTOS) if (!only || only.includes(p.file)) await processPhoto(p);
  const temaDirs = (await fs.readdir(path.join(OUT, "tema")).catch(() => [])).sort();
  await fs.writeFile(path.join(OUT, "CREDITS.md"), credits(temaDirs));
  console.log("✓ CREDITS.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
