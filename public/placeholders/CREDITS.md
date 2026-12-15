# Kredit Aset Placeholder

File ini DIBUAT OTOMATIS oleh `scripts/gen-placeholders.ts` — ubah daftarnya di sana.

## Foto contoh — milik pemilik (semua tema)

Foto contoh disediakan pemilik website (2026-12-15) untuk dipakai di semua tema
(pernikahan & ulang tahun). Berkas sumber disimpan di luar repo
(`.reference/foto-contoh/`, atau `PLACEHOLDER_PHOTOS`). Jangan dipakai di luar website ini.

| File | Dipakai untuk | Sumber (.reference/foto-contoh) |
|---|---|---|
| `foto/wedding-cover.webp` | Foto cover pasangan | `pasangan-adat.png` |
| `foto/wedding-bride.webp` | Potret mempelai wanita | `wanita-adat.png` |
| `foto/wedding-groom.webp` | Potret mempelai pria | `pria-adat.png` |
| `foto/wedding-penutup.webp` | Foto penutup / polaroid | `pasangan-malam.png` |
| `foto/wedding-g1.webp` | Galeri | `pasangan-adat.png` |
| `foto/wedding-g2.webp` | Galeri | `pasangan-kasual.png` |
| `foto/wedding-g3.webp` | Galeri | `pasangan-malam.png` |
| `foto/wedding-g4.webp` | Galeri | `wanita-adat.png` |
| `foto/wedding-g5.webp` | Galeri | `pria-adat.png` |
| `foto/wedding-g6.webp` | Galeri (potongan dekat) | `pasangan-kasual.png` |
| `foto/wedding-g7.webp` | Galeri (potongan dekat) | `pasangan-malam.png` |
| `foto/wedding-g8.webp` | Galeri (potongan dekat) | `pasangan-adat.png` |
| `foto/wedding-strip1.webp` | Photo strip | `pasangan-kasual.png` |
| `foto/wedding-strip2.webp` | Photo strip | `pasangan-malam.png` |
| `foto/wedding-strip3.webp` | Photo strip | `pasangan-adat.png` |
| `foto/ultah-celebrant.webp` | Foto yang berulang tahun (Pita Krayon) | `pasangan-kasual.png` |
| `foto/ultah-g1.webp` | Galeri / foto musik / strip (Pita Krayon) | `pasangan-kasual.png` |
| `foto/ultah-g2.webp` | Galeri (Pita Krayon) | `pasangan-malam.png` |
| `foto/ultah-g3.webp` | Galeri / strip (Pita Krayon) | `pasangan-kasual.png` |
| `foto/ultah-g4.webp` | Galeri / strip (Pita Krayon) | `pasangan-adat.png` |
| `foto/ultah-g5.webp` | Galeri (Pita Krayon) | `pasangan-malam.png` |
| `foto/ultah-child-cutout.webp` | Foto stiker tanpa latar (Pita Krayon) | turunan `ultah-celebrant` (dari `pasangan-kasual.png`), latar dihapus di perangkat (Apple Vision) — `pnpm placeholders:cutout` |

## Musik (Pixabay Content License)

Lisensi: https://pixabay.com/service/license-summary/

Pixabay memakai bot-check sehingga file tidak bisa diunduh otomatis.
**Unduh manual** dari link di bawah, lalu simpan di `public/placeholders/music/`
dengan nama `<tema>.mp3`, lalu jalankan `pnpm music:optimize` (AAC 96 kbps → `<tema>.m4a`,
nama di kolom pertama). Selama file belum ada, player menampilkan "Musik belum tersedia".

| File | Tema | Judul — Artis | Sumber |
|---|---|---|---|
| `music/tirai-beludru.m4a` | Tirai Beludru | "Wedding Music" — ikoliks | [Pixabay](https://pixabay.com/music/wedding-wedding-music-329295/) |
| `music/renda-rimba.m4a` | Renda Rimba, Kliping Merah | "Romantic Wedding Acoustic Guitar" — Tunetank | [Pixabay](https://pixabay.com/music/small-emotions-romantic-wedding-acoustic-guitar-347266/) |
| `music/confetti-party.m4a` | Pita Krayon | "Kids School - Happy Birthday Music" — SigmaMusicArt | [Pixabay](https://pixabay.com/music/happy-childrens-tunes-kids-school-happy-birthday-music-246840/) |
