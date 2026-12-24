import { occasionId, type SupportedEvent } from "@/lib/event-types";
import type { OccasionKind } from "@/schemas/birthday";
/**
 * Kutipan siap pakai untuk section Ayat/Kutipan (editor & wizard).
 *
 * SUMBER (diambil apa adanya lewat API, tidak diketik ulang — 2026-11-12):
 *  - Al-Qur'an: teks Arab rasm Mushaf Standar Indonesia + Terjemahan Kemenag RI
 *    (edisi penyempurnaan 2019) via API publik equran.id v2
 *    (https://equran.id/api/v2/surat/{n}; data bersumber dari quran.kemenag.go.id).
 *    Dicek silang: terjemahan QS. Ar-Rum: 21 sama dengan quran.nu.or.id.
 *    Semua huruf Arab berada di blok U+0600–06FF (tercakup subset Amiri).
 *  - Alkitab: Terjemahan Baru (TB) © Lembaga Alkitab Indonesia 1974, via API
 *    alkitab.sabda.org (passage.php, versi TB). Tanda kutip penutup ucapan di
 *    akhir Matius 19:6 dibuang untuk tampilan undangan; Pengkhotbah dipakai 4:9 saja.
 *    Ayat syukuran (Ibrahim 7, Al-Mu'minun 29, Al-Mujadilah 11, Al-Baqarah 197)
 *    diambil dengan cara yang sama pada 2026-12-21; ayat reuni & komunitas
 *    (Al-Hujurat 10 & 13, Ar-Ra'd 21, Ali 'Imran 134, Al-Baqarah 183) pada
 *    2026-12-24 (tanda ruku' U+08D6 di akhir Al-Hujurat 10 dibuang — di luar subset Amiri).
 *  - Umum & ucapan ulang tahun: tulisan sendiri (bebas dipakai), kecuali yang
 *    mencantumkan nama penulis (karya domain publik, terjemahan sendiri).
 * Sebelum peluncuran: cek ulang manual terhadap mushaf/Alkitab cetak (docs/TAHAP-2.md).
 */

export type QuoteGroup =
  | "islami"
  | "kristen"
  | "umum"
  | "ulangTahun"
  | "aqiqah"
  | "khitanan"
  | "syukuran"
  | "reuni"
  | "komunitas";

export interface QuotePreset {
  id: string;
  group: QuoteGroup;
  /** Label di dropdown. */
  label: string;
  arabic?: string;
  translation: string;
  source?: string;
}

export const QUOTE_GROUP_LABELS: Record<QuoteGroup, string> = {
  islami: "Islami (Al-Qur'an)",
  kristen: "Kristen/Katolik (Alkitab TB)",
  umum: "Umum",
  ulangTahun: "Ulang tahun",
  aqiqah: "Aqiqah",
  khitanan: "Khitanan",
  syukuran: "Syukuran",
  reuni: "Reuni",
  komunitas: "Komunitas",
};

const AL_FURQAN_74 = {
  label: "QS. Al-Furqan: 74",
  arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
  translation:
    "Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan kami sebagai penyenang hati (kami), dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.",
  source: "QS. Al-Furqan: 74",
};

const AL_MUJADILAH_11 = {
  label: "QS. Al-Mujadilah: 11 (ilmu)",
  arabic:
    "يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوْٓا اِذَا قِيْلَ لَكُمْ تَفَسَّحُوْا فِى الْمَجٰلِسِ فَافْسَحُوْا يَفْسَحِ اللّٰهُ لَكُمْۚ وَاِذَا قِيْلَ انْشُزُوْا فَانْشُزُوْا يَرْفَعِ اللّٰهُ الَّذِيْنَ اٰمَنُوْا مِنْكُمْۙ وَالَّذِيْنَ اُوْتُوا الْعِلْمَ دَرَجٰتٍۗ وَاللّٰهُ بِمَا تَعْمَلُوْنَ خَبِيْرٌ",
  translation:
    "Wahai orang-orang yang beriman, apabila dikatakan kepadamu “Berilah kelapangan di dalam majelis-majelis,” lapangkanlah, niscaya Allah akan memberi kelapangan untukmu. Apabila dikatakan, “Berdirilah,” (kamu) berdirilah. Allah niscaya akan mengangkat orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu beberapa derajat. Allah Maha Teliti terhadap apa yang kamu kerjakan.",
  source: "QS. Al-Mujadilah: 11",
};

export const QUOTE_PRESETS: readonly QuotePreset[] = [
  {
    id: "syukur-ibrahim-7",
    group: "syukuran",
    label: "QS. Ibrahim: 7",
    arabic: "وَاِذْ تَاَذَّنَ رَبُّكُمْ لَىِٕنْ شَكَرْتُمْ لَاَزِيْدَنَّكُمْ وَلَىِٕنْ كَفَرْتُمْ اِنَّ عَذَابِيْ لَشَدِيْدٌ",
    translation:
      "(Ingatlah) ketika Tuhanmu memaklumkan, “Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu, tetapi jika kamu mengingkari (nikmat-Ku), sesungguhnya azab-Ku benar-benar sangat keras.”",
    source: "QS. Ibrahim: 7",
  },
  {
    id: "syukur-al-muminun-29",
    group: "syukuran",
    label: "QS. Al-Mu'minun: 29 (rumah baru)",
    arabic: "وَقُلْ رَّبِّ اَنْزِلْنِيْ مُنْزَلًا مُّبٰرَكًا وَّاَنْتَ خَيْرُ الْمُنْزِلِيْنَ",
    translation:
      "Berdoalah, ‘Wahai Tuhanku, tempatkanlah aku pada tempat yang diberkahi dan Engkau adalah sebaik-baik pemberi tempat.’",
    source: "QS. Al-Mu'minun: 29",
  },
  { id: "syukur-al-mujadilah-11", group: "syukuran", ...AL_MUJADILAH_11 },
  {
    id: "syukur-al-baqarah-197",
    group: "syukuran",
    label: "QS. Al-Baqarah: 197 (haji)",
    arabic:
      "اَلْحَجُّ اَشْهُرٌ مَّعْلُوْمٰتٌ ۚ فَمَنْ فَرَضَ فِيْهِنَّ الْحَجَّ فَلَا رَفَثَ وَلَا فُسُوْقَ وَلَا جِدَالَ فِى الْحَجِّ ۗ وَمَا تَفْعَلُوْا مِنْ خَيْرٍ يَّعْلَمْهُ اللّٰهُ ۗ وَتَزَوَّدُوْا فَاِنَّ خَيْرَ الزَّادِ التَّقْوٰىۖ وَاتَّقُوْنِ يٰٓاُولِى الْاَلْبَابِ",
    translation:
      "(Musim) haji itu (berlangsung pada) bulan-bulan yang telah dimaklumi. Siapa yang mengerjakan (ibadah) haji dalam (bulan-bulan) itu, janganlah berbuat rafaṡ, berbuat maksiat, dan bertengkar dalam (melakukan ibadah) haji. Segala kebaikan yang kamu kerjakan (pasti) Allah mengetahuinya. Berbekallah karena sesungguhnya sebaik-baik bekal adalah takwa. Bertakwalah kepada-Ku wahai orang-orang yang mempunyai akal sehat.",
    source: "QS. Al-Baqarah: 197",
  },
  {
    id: "syukur-doa",
    group: "syukuran",
    label: "Doa syukur",
    translation:
      "Segala puji bagi Allah atas limpahan nikmat-Nya. Semoga setiap karunia ini membawa keberkahan dan menjadikan kami hamba yang senantiasa bersyukur.",
  },
  {
    id: "syukur-umum",
    group: "syukuran",
    label: "Rasa syukur",
    translation:
      "Setiap langkah yang sampai sejauh ini adalah anugerah. Terima kasih telah menjadi bagian dari perjalanan kami — mari bersyukur bersama.",
  },
  {
    id: "reuni-al-hujurat-10",
    group: "reuni",
    label: "QS. Al-Hujurat: 10",
    arabic: "اِنَّمَا الْمُؤْمِنُوْنَ اِخْوَةٌ فَاَصْلِحُوْا بَيْنَ اَخَوَيْكُمْ وَاتَّقُوا اللّٰهَ لَعَلَّكُمْ تُرْحَمُوْنَ",
    translation:
      "Sesungguhnya orang-orang mukmin itu bersaudara, karena itu damaikanlah kedua saudaramu (yang bertikai) dan bertakwalah kepada Allah agar kamu dirahmati.",
    source: "QS. Al-Hujurat: 10",
  },
  {
    id: "reuni-ar-rad-21",
    group: "reuni",
    label: "QS. Ar-Ra'd: 21",
    arabic: "وَالَّذِيْنَ يَصِلُوْنَ مَآ اَمَرَ اللّٰهُ بِهٖٓ اَنْ يُّوْصَلَ وَيَخْشَوْنَ رَبَّهُمْ وَيَخَافُوْنَ سُوْۤءَ الْحِسَابِ ۗ",
    translation:
      "Orang-orang yang menghubungkan apa yang Allah perintahkan untuk disambungkan (seperti silaturahmi), takut kepada Tuhannya, dan takut (pula) pada hisab yang buruk.",
    source: "QS. Ar-Ra'd: 21",
  },
  {
    id: "reuni-umum",
    group: "reuni",
    label: "Bertemu kembali",
    translation:
      "Waktu boleh berlalu dan jarak boleh memisahkan, tetapi kenangan dan persaudaraan kita tak pernah usang. Mari bertemu kembali.",
  },
  {
    id: "reuni-kenangan",
    group: "reuni",
    label: "Merajut kenangan",
    translation:
      "Ada cerita yang belum selesai, ada tawa yang ingin diulang. Mari berkumpul dan merajut kembali kenangan yang pernah kita ukir bersama.",
  },
  {
    id: "reuni-doa",
    group: "reuni",
    label: "Doa silaturahmi",
    translation:
      "Semoga pertemuan ini mempererat tali silaturahmi, membawa keberkahan, dan menjadi awal kebersamaan yang lebih indah.",
  },
  {
    id: "komunitas-al-hujurat-13",
    group: "komunitas",
    label: "QS. Al-Hujurat: 13",
    arabic:
      "يٰٓاَيُّهَا النَّاسُ اِنَّا خَلَقْنٰكُمْ مِّنْ ذَكَرٍ وَّاُنْثٰى وَجَعَلْنٰكُمْ شُعُوْبًا وَّقَبَاۤىِٕلَ لِتَعَارَفُوْا ۚ اِنَّ اَكْرَمَكُمْ عِنْدَ اللّٰهِ اَتْقٰىكُمْ ۗاِنَّ اللّٰهَ عَلِيْمٌ خَبِيْرٌ",
    translation:
      "Wahai manusia, sesungguhnya Kami telah menciptakan kamu dari seorang laki-laki dan perempuan. Kemudian, Kami menjadikan kamu berbangsa-bangsa dan bersuku-suku agar kamu saling mengenal. Sesungguhnya yang paling mulia di antara kamu di sisi Allah adalah orang yang paling bertakwa. Sesungguhnya Allah Maha Mengetahui lagi Maha Teliti.",
    source: "QS. Al-Hujurat: 13",
  },
  {
    id: "komunitas-ali-imran-134",
    group: "komunitas",
    label: "QS. Ali 'Imran: 134",
    arabic: "الَّذِيْنَ يُنْفِقُوْنَ فِى السَّرَّۤاءِ وَالضَّرَّۤاءِ وَالْكٰظِمِيْنَ الْغَيْظَ وَالْعَافِيْنَ عَنِ النَّاسِۗ وَاللّٰهُ يُحِبُّ الْمُحْسِنِيْنَۚ",
    translation:
      "(yaitu) orang-orang yang selalu berinfak, baik di waktu lapang maupun sempit, orang-orang yang mengendalikan kemurkaannya, dan orang-orang yang memaafkan (kesalahan) orang lain. Allah mencintai orang-orang yang berbuat kebaikan.",
    source: "QS. Ali 'Imran: 134",
  },
  {
    id: "komunitas-al-baqarah-183",
    group: "komunitas",
    label: "QS. Al-Baqarah: 183",
    arabic: "يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوْا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِيْنَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُوْنَۙ",
    translation:
      "Wahai orang-orang yang beriman, diwajibkan atas kamu berpuasa sebagaimana diwajibkan atas orang-orang sebelum kamu agar kamu bertakwa.",
    source: "QS. Al-Baqarah: 183",
  },
  { id: "komunitas-al-mujadilah-11", group: "komunitas", ...AL_MUJADILAH_11 },
  {
    id: "komunitas-umum",
    group: "komunitas",
    label: "Tumbuh bersama",
    translation:
      "Sendiri kita bisa berjalan cepat, bersama kita bisa melangkah jauh. Mari berkumpul, berbagi, dan tumbuh bersama.",
  },
  {
    id: "komunitas-semangat",
    group: "komunitas",
    label: "Semangat kebersamaan",
    translation:
      "Kebersamaan bukan soal seberapa sering kita bertemu, melainkan seberapa tulus kita saling mendukung. Sampai jumpa di acara kami!",
  },
  {
    id: "aqiqah-hadis",
    group: "aqiqah",
    label: "Hadis aqiqah (HR. Abu Dawud)",
    arabic: "كُلُّ غُلَامٍ رَهِينَةٌ بِعَقِيقَتِهِ تُذْبَحُ عَنْهُ يَوْمَ سَابِعِهِ وَيُحْلَقُ وَيُسَمَّى",
    translation:
      "Setiap anak tergadai dengan aqiqahnya; disembelihkan (hewan) untuknya pada hari ketujuh, dicukur rambutnya, dan diberi nama.",
    source: "HR. Abu Dawud no. 2838",
  },
  {
    id: "aqiqah-al-kahf-46",
    group: "aqiqah",
    label: "QS. Al-Kahf: 46",
    arabic: "اَلْمَالُ وَالْبَنُوْنَ زِيْنَةُ الْحَيٰوةِ الدُّنْيَا ۚ وَالْبٰقِيٰتُ الصّٰلِحٰتُ خَيْرٌ عِنْدَ رَبِّكَ ثَوَابًا وَّخَيْرٌ اَمَلًا",
    translation:
      "Harta dan anak-anak adalah perhiasan kehidupan dunia, tetapi amalan-amalan yang kekal lagi saleh adalah lebih baik pahalanya di sisi Tuhanmu serta lebih baik untuk menjadi harapan.",
    source: "QS. Al-Kahf: 46",
  },
  { id: "aqiqah-al-furqan-74", group: "aqiqah", ...AL_FURQAN_74 },
  {
    id: "aqiqah-doa",
    group: "aqiqah",
    label: "Doa untuk ananda",
    translation:
      "Semoga ananda tumbuh menjadi anak yang saleh/salehah, penyejuk hati orang tua, serta bermanfaat bagi agama, nusa, dan bangsa.",
  },
  {
    id: "khitan-fitrah",
    group: "khitanan",
    label: "Hadis fitrah (HR. Bukhari & Muslim)",
    arabic: "الْفِطْرَةُ خَمْسٌ: الْخِتَانُ، وَالِاسْتِحْدَادُ، وَقَصُّ الشَّارِبِ، وَتَقْلِيمُ الْأَظْفَارِ، وَنَتْفُ الْآبَاطِ",
    translation:
      "Fitrah itu ada lima: khitan, mencukur bulu kemaluan, memendekkan kumis, memotong kuku, dan mencabut bulu ketiak.",
    source: "HR. Bukhari no. 5891 & Muslim no. 257",
  },
  {
    id: "khitan-an-nahl-123",
    group: "khitanan",
    label: "QS. An-Nahl: 123",
    arabic: "ثُمَّ اَوْحَيْنَآ اِلَيْكَ اَنِ اتَّبِعْ مِلَّةَ اِبْرٰهِيْمَ حَنِيْفًا ۗوَمَا كَانَ مِنَ الْمُشْرِكِيْنَ",
    translation:
      "Kemudian Kami wahyukan kepadamu (Nabi Muhammad), “Ikutilah agama Ibrahim sebagai (sosok) yang hanif dan tidak termasuk orang-orang musyrik.”",
    source: "QS. An-Nahl: 123",
  },
  { id: "khitan-al-furqan-74", group: "khitanan", ...AL_FURQAN_74 },
  {
    id: "khitan-doa",
    group: "khitanan",
    label: "Doa untuk ananda",
    translation:
      "Semoga ananda senantiasa sehat, menjadi anak yang saleh, berbakti kepada kedua orang tua, dan taat menjalankan perintah Allah.",
  },
  {
    id: "ar-rum-21",
    group: "islami",
    label: "QS. Ar-Rum: 21",
    arabic:
      "وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗاِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ",
    translation:
      "Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya. Dia menjadikan di antaramu rasa cinta dan kasih sayang. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.",
    source: "QS. Ar-Rum: 21",
  },
  {
    id: "adz-dzariyat-49",
    group: "islami",
    label: "QS. Adz-Dzariyat: 49",
    arabic: "وَمِنْ كُلِّ شَيْءٍ خَلَقْنَا زَوْجَيْنِ لَعَلَّكُمْ تَذَكَّرُوْنَ",
    translation:
      "Segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).",
    source: "QS. Adz-Dzariyat: 49",
  },
  {
    id: "yasin-36",
    group: "islami",
    label: "QS. Yasin: 36",
    arabic: "سُبْحٰنَ الَّذِيْ خَلَقَ الْاَزْوَاجَ كُلَّهَا مِمَّا تُنْۢبِتُ الْاَرْضُ وَمِنْ اَنْفُسِهِمْ وَمِمَّا لَا يَعْلَمُوْنَ",
    translation:
      "Maha Suci (Allah) yang telah menciptakan semuanya berpasang-pasangan, baik dari apa yang ditumbuhkan oleh bumi dan dari diri mereka sendiri maupun dari apa yang tidak mereka ketahui.",
    source: "QS. Yasin: 36",
  },
  {
    id: "an-nur-32",
    group: "islami",
    label: "QS. An-Nur: 32",
    arabic:
      "وَاَنْكِحُوا الْاَيَامٰى مِنْكُمْ وَالصّٰلِحِيْنَ مِنْ عِبَادِكُمْ وَاِمَاۤىِٕكُمْۗ اِنْ يَّكُوْنُوْا فُقَرَاۤءَ يُغْنِهِمُ اللّٰهُ مِنْ فَضْلِهٖۗ وَاللّٰهُ وَاسِعٌ عَلِيْمٌ",
    translation:
      "Nikahkanlah orang-orang yang masih membujang di antara kamu dan juga orang-orang yang layak (menikah) dari hamba-hamba sahayamu, baik laki-laki maupun perempuan. Jika mereka miskin, Allah akan memberi kemampuan kepada mereka dengan karunia-Nya. Allah Maha Luas (pemberian-Nya) lagi Maha Mengetahui.",
    source: "QS. An-Nur: 32",
  },
  {
    id: "kejadian-2-24",
    group: "kristen",
    label: "Kejadian 2:24",
    translation:
      "Sebab itu seorang laki-laki akan meninggalkan ayahnya dan ibunya dan bersatu dengan isterinya, sehingga keduanya menjadi satu daging.",
    source: "Kejadian 2:24",
  },
  {
    id: "matius-19-6",
    group: "kristen",
    label: "Matius 19:6",
    translation:
      "Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.",
    source: "Matius 19:6",
  },
  {
    id: "1-korintus-13-4-7",
    group: "kristen",
    label: "1 Korintus 13:4-7",
    translation:
      "Kasih itu sabar; kasih itu murah hati; ia tidak cemburu. Ia tidak memegahkan diri dan tidak sombong. Ia tidak melakukan yang tidak sopan dan tidak mencari keuntungan diri sendiri. Ia tidak pemarah dan tidak menyimpan kesalahan orang lain. Ia tidak bersukacita karena ketidakadilan, tetapi karena kebenaran. Ia menutupi segala sesuatu, percaya segala sesuatu, mengharapkan segala sesuatu, sabar menanggung segala sesuatu.",
    source: "1 Korintus 13:4-7",
  },
  {
    id: "pengkhotbah-4-9",
    group: "kristen",
    label: "Pengkhotbah 4:9",
    translation:
      "Berdua lebih baik dari pada seorang diri, karena mereka menerima upah yang baik dalam jerih payah mereka.",
    source: "Pengkhotbah 4:9",
  },
  {
    id: "bilangan-6-24-26",
    group: "ulangTahun",
    label: "Bilangan 6:24-26",
    translation:
      "TUHAN memberkati engkau dan melindungi engkau; TUHAN menyinari engkau dengan wajah-Nya dan memberi engkau kasih karunia; TUHAN menghadapkan wajah-Nya kepadamu dan memberi engkau damai sejahtera.",
    source: "Bilangan 6:24-26",
  },
  {
    id: "mazmur-90-12",
    group: "ulangTahun",
    label: "Mazmur 90:12",
    translation:
      "Ajarlah kami menghitung hari-hari kami sedemikian, hingga kami beroleh hati yang bijaksana.",
    source: "Mazmur 90:12",
  },
  {
    id: "umum-arah-yang-sama",
    group: "umum",
    label: "Memandang ke arah yang sama",
    translation:
      "Mencintai bukanlah saling menatap, melainkan bersama-sama memandang ke arah yang sama.",
    source: "Antoine de Saint-Exupéry",
  },
  {
    id: "umum-dua-hati",
    group: "umum",
    label: "Dua hati, satu tujuan",
    translation:
      "Dua hati, satu tujuan: berjalan bersama dalam suka dan duka, hari ini dan seterusnya.",
  },
  {
    id: "umum-setiap-hari",
    group: "umum",
    label: "Belajar mencintai setiap hari",
    translation:
      "Pernikahan bukan tentang menemukan orang yang sempurna, melainkan belajar mencintai dengan sepenuh hati, setiap hari.",
  },
  {
    id: "umum-rumah",
    group: "umum",
    label: "Rumah adalah kita",
    translation:
      "Rumah bukanlah tempat, melainkan seseorang. Dan kami telah menemukan rumah kami pada satu sama lain.",
  },
  {
    id: "ultah-tawa",
    group: "ulangTahun",
    label: "Tahun penuh tawa",
    translation:
      "Selamat ulang tahun! Semoga tahun ini dipenuhi tawa, kesehatan, dan hal-hal baik yang tak terduga.",
  },
  {
    id: "ultah-syukur",
    group: "ulangTahun",
    label: "Bertambah usia, bertambah syukur",
    translation:
      "Bertambah usia, bertambah syukur. Terima kasih telah menjadi bagian dari perjalanan kami.",
  },
  {
    id: "ultah-doa",
    group: "ulangTahun",
    label: "Doa panjang umur",
    translation:
      "Semoga panjang umur, sehat selalu, dilimpahi berkah, dan menjadi pribadi yang membawa kebahagiaan bagi sekitar.",
  },
  {
    id: "ultah-doa-islami",
    group: "ulangTahun",
    label: "Doa keberkahan usia",
    translation:
      "Semoga Allah memberkahi usiamu, melapangkan rezekimu, dan menjadikanmu pribadi yang saleh dan bermanfaat.",
  },
];

export function getQuotePreset(id: string): QuotePreset | undefined {
  return QUOTE_PRESETS.find((q) => q.id === id);
}

/** Kelompok yang ditawarkan per jenis acara (urutan = urutan di dropdown). */
export function quoteGroupsFor(eventType: SupportedEvent): QuoteGroup[] {
  if (eventType === "AQIQAH") return ["aqiqah"];
  if (eventType === "KHITANAN") return ["khitanan"];
  if (eventType === "SYUKURAN") return ["syukuran"];
  if (eventType === "REUNI") return ["reuni"];
  if (eventType === "KOMUNITAS") return ["komunitas"];
  return eventType === "WEDDING" || eventType === "LAMARAN"
    ? ["islami", "kristen", "umum"]
    : ["ulangTahun"];
}

/** Pilihan kutipan di wizard sesuai gaya salam (default pertama = terpilih). */
export function wizardQuoteGroups(
  eventType: SupportedEvent,
  greeting: "islami" | "umum",
): QuoteGroup[] {
  if (eventType === "BIRTHDAY") return ["ulangTahun"];
  if (eventType === "AQIQAH") return ["aqiqah"];
  if (eventType === "KHITANAN") return ["khitanan"];
  if (eventType === "SYUKURAN") return ["syukuran"];
  if (eventType === "REUNI") return ["reuni"];
  if (eventType === "KOMUNITAS") return ["komunitas"];
  return greeting === "islami" ? ["islami"] : ["kristen", "umum"];
}

/** Kutipan bawaan per jenis acara tuan rumah (gaya salam islami). */
const OCCASION_QUOTE: Record<OccasionKind, string> = {
  rumahBaru: "syukur-al-muminun-29",
  wisuda: "syukur-al-mujadilah-11",
  purnabakti: "syukur-ibrahim-7",
  walimatussafar: "syukur-al-baqarah-197",
  umum: "syukur-ibrahim-7",
  sekolah: "reuni-al-hujurat-10",
  kampus: "reuni-al-hujurat-10",
  keluarga: "reuni-ar-rad-21",
  kantor: "reuni-al-hujurat-10",
  reuniUmum: "reuni-al-hujurat-10",
  gathering: "komunitas-al-hujurat-13",
  halalBihalal: "komunitas-ali-imran-134",
  bukber: "komunitas-al-baqarah-183",
  seminar: "komunitas-al-mujadilah-11",
  komunitasUmum: "komunitas-al-hujurat-13",
};

/** Kutipan bawaan per gaya salam (dipakai form & data awal; bisa diganti pengguna). */
export function defaultQuoteId(
  eventType: SupportedEvent,
  greeting: "islami" | "umum" = "umum",
  occasion?: OccasionKind,
): string {
  if (eventType === "SYUKURAN" || eventType === "REUNI" || eventType === "KOMUNITAS") {
    if (greeting !== "islami")
      return { SYUKURAN: "syukur-umum", REUNI: "reuni-umum", KOMUNITAS: "komunitas-umum" }[
        eventType
      ];
    const k = occasionId(eventType, occasion);
    return OCCASION_QUOTE[k];
  }
  if (eventType === "BIRTHDAY") return "ultah-doa";
  if (eventType === "AQIQAH") return "aqiqah-hadis";
  if (eventType === "KHITANAN") return "khitan-fitrah";
  return greeting === "islami" ? "ar-rum-21" : "umum-arah-yang-sama";
}

/** Preset yang isinya sama persis dengan kutipan tersimpan (untuk menandai dropdown). */
export function matchPreset(
  q: { arabic?: string; translation?: string; source?: string } | undefined,
) {
  const norm = (v?: string) => (v ?? "").trim();
  if (!norm(q?.translation)) return undefined;
  return QUOTE_PRESETS.find(
    (p) => p.translation === norm(q!.translation) && norm(p.arabic) === norm(q!.arabic),
  );
}
