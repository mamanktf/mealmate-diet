// DATA BASIS PENGETAHUAN MEALMATE
// Dipakai oleh prisma/seed.ts dan oleh mode demo (tanpa database).
//
// Target pengguna: mahasiswa. Bahan murah dan mudah dibeli di warung/pasar, alat cukup kompor + teflon/panci
// atau rice cooker, waktu masak ±10–40 menit. Setiap menu = 1 piring lengkap (makanan pokok + lauk + sayur)
// sesuai konsep Isi Piringku, dimasak dengan cara rebus, kukus, panggang teflon, atau tumis sedikit minyak.
//
// GIZI (per 100 g bagian yang dapat dimakan) diambil dari Tabel Komposisi Pangan Indonesia (TKPI) 2017,
// Kemenkes RI, dengan kode TKPI di kolom `sumberGizi`. Bahan yang tidak ada di TKPI memakai USDA FoodData Central
// atau label kemasan, dan ditandai jelas. Porsi nasi mengikuti Pedoman Gizi Seimbang (Permenkes 41/2014):
// 1 porsi nasi = ±¾ gelas = 100 g = 175 kkal; 1 butir telur = 55 g; tempe 2 potong sedang = 50 g; tahu 2 potong = 100 g.
//
// RESEP: setiap menu diadaptasi dari sumber di kolom `sumber`. Takaran disesuaikan untuk 1 porsi, minyak dikurangi,
// dan langkah ditulis ulang. Bumbu dasar (garam, gula, minyak, merica) dianggap selalu ada.
//
// HARGA: PERKIRAAN (akhir 2026). Ganti `hargaSatuan` dengan hasil survei harga kelompok (catat tempat & tanggal),
// misalnya merujuk Panel Harga Pangan Badan Pangan Nasional. Kelas harga dipakai rule belanja:
// murah = bisa dibeli dengan budget s.d. Rp5.000 (S1), sedang = s.d. Rp10.000 (S2), mahal = s.d. Rp20.000 (S3).

export type DataBahan = {
  nama: string;
  kategori: "Pokok" | "Lauk" | "Sayur" | "Buah & Susu" | "Bumbu";
  satuan: string;
  hargaSatuan: number; // rupiah per satuan
  kelasHarga: "murah" | "sedang" | "mahal"; // dipakai rule belanja (S1–S3)
  ikon: string;
  gramPerSatuan: number; // berat bersih (gram) untuk 1 satuan
  gizi: Gizi; // per 100 g bagian yang dapat dimakan
  sumberGizi: string; // kode TKPI atau sumber lain
};

/** Kandungan gizi per 100 g bagian yang dapat dimakan. */
export type Gizi = { energi: number; protein: number; lemak: number; karbo: number };

export type DataMenu = {
  nama: string;
  ikon: string;
  deskripsi: string;
  waktuMasak: number; // menit (maksimal 60)
  sumber: string; // "Judul artikel (Situs): URL"
  minyakGram: number; // minyak yang dipakai per porsi (1 sdt = 5 g); rebus/kukus = 0
  langkah: string[];
  bahan: { nama: string; jumlah: number; peran?: "utama" | "pelengkap" }[];
};

export const dataBahan: DataBahan[] = [
  // ---------- Makanan pokok ----------
  { nama: "Nasi", kategori: "Pokok", satuan: "piring", hargaSatuan: 1000, kelasHarga: "murah", ikon: "🍚", gramPerSatuan: 100,
    gizi: { energi: 180, protein: 3.0, lemak: 0.3, karbo: 39.8 }, sumberGizi: "TKPI AP001 Nasi (1 piring = 1 porsi = 100 g)" },
  { nama: "Mi instan", kategori: "Pokok", satuan: "bungkus", hargaSatuan: 3500, kelasHarga: "murah", ikon: "🍜", gramPerSatuan: 75,
    gizi: { energi: 470, protein: 9.0, lemak: 19.0, karbo: 63.0 }, sumberGizi: "Rata-rata label kemasan mi instan (tidak ada di TKPI)" },
  { nama: "Kentang", kategori: "Pokok", satuan: "gram", hargaSatuan: 20, kelasHarga: "murah", ikon: "🥔", gramPerSatuan: 1,
    gizi: { energi: 62, protein: 2.1, lemak: 0.2, karbo: 13.5 }, sumberGizi: "TKPI BR013 Kentang, segar" },
  { nama: "Nasi merah", kategori: "Pokok", satuan: "piring", hargaSatuan: 1500, kelasHarga: "murah", ikon: "🍚", gramPerSatuan: 100,
    gizi: { energi: 149, protein: 2.8, lemak: 0.4, karbo: 32.5 }, sumberGizi: "TKPI AP005 Beras merah, nasi (1 piring = 100 g)" },
  { nama: "Ubi jalar", kategori: "Pokok", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🍠", gramPerSatuan: 1,
    gizi: { energi: 119, protein: 0.5, lemak: 0.4, karbo: 25.1 }, sumberGizi: "TKPI BR028 Ubi jalar, kuning, segar" },
  { nama: "Singkong", kategori: "Pokok", satuan: "gram", hargaSatuan: 10, kelasHarga: "murah", ikon: "🥔", gramPerSatuan: 1,
    gizi: { energi: 154, protein: 1.0, lemak: 0.3, karbo: 36.8 }, sumberGizi: "TKPI BR017 Ketela pohon/singkong, segar" },
  { nama: "Jagung", kategori: "Pokok", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🌽", gramPerSatuan: 1,
    gizi: { energi: 154, protein: 3.8, lemak: 3.5, karbo: 28.4 }, sumberGizi: "TKPI AP012 Jagung kuning pipil, rebus" },
  { nama: "Bihun", kategori: "Pokok", satuan: "gram", hargaSatuan: 40, kelasHarga: "murah", ikon: "🍜", gramPerSatuan: 1,
    gizi: { energi: 348, protein: 4.7, lemak: 0.1, karbo: 82.1 }, sumberGizi: "TKPI AP006 Bihun, mentah (kering)" },

  // ---------- Lauk ----------
  { nama: "Telur", kategori: "Lauk", satuan: "butir", hargaSatuan: 2000, kelasHarga: "murah", ikon: "🥚", gramPerSatuan: 55,
    gizi: { energi: 154, protein: 12.4, lemak: 10.8, karbo: 0.7 }, sumberGizi: "TKPI HR002 Telur ayam ras, segar" },
  { nama: "Tempe", kategori: "Lauk", satuan: "potong", hargaSatuan: 500, kelasHarga: "murah", ikon: "🟫", gramPerSatuan: 25,
    gizi: { energi: 201, protein: 20.8, lemak: 8.8, karbo: 13.5 }, sumberGizi: "TKPI CP077 Tempe kedelai murni, mentah" },
  { nama: "Tahu", kategori: "Lauk", satuan: "potong", hargaSatuan: 1000, kelasHarga: "murah", ikon: "🧈", gramPerSatuan: 50,
    gizi: { energi: 80, protein: 10.9, lemak: 4.7, karbo: 0.8 }, sumberGizi: "TKPI CP061 Tahu, mentah" },
  { nama: "Ayam", kategori: "Lauk", satuan: "gram", hargaSatuan: 50, kelasHarga: "sedang", ikon: "🍗", gramPerSatuan: 1,
    gizi: { energi: 120, protein: 22.5, lemak: 2.6, karbo: 0 },
    sumberGizi: "USDA FoodData Central, dada ayam tanpa kulit mentah (TKPI hanya memuat daging ayam berkulit, FR005: 298 kkal)" },
  { nama: "Ikan kembung", kategori: "Lauk", satuan: "gram", hargaSatuan: 45, kelasHarga: "sedang", ikon: "🐟", gramPerSatuan: 1,
    gizi: { energi: 125, protein: 21.3, lemak: 3.4, karbo: 2.2 }, sumberGizi: "TKPI GR050 Ikan oci/kembung, segar" },
  { nama: "Ikan tongkol", kategori: "Lauk", satuan: "gram", hargaSatuan: 45, kelasHarga: "sedang", ikon: "🐟", gramPerSatuan: 1,
    gizi: { energi: 100, protein: 13.7, lemak: 1.5, karbo: 8.0 }, sumberGizi: "TKPI GR070 Ikan tongkol, segar" },
  { nama: "Ikan bandeng", kategori: "Lauk", satuan: "gram", hargaSatuan: 40, kelasHarga: "sedang", ikon: "🐟", gramPerSatuan: 1,
    gizi: { energi: 123, protein: 20.0, lemak: 4.8, karbo: 0.0 }, sumberGizi: "TKPI GR007 Ikan bandeng, segar" },
  { nama: "Ikan patin", kategori: "Lauk", satuan: "gram", hargaSatuan: 40, kelasHarga: "sedang", ikon: "🐟", gramPerSatuan: 1,
    gizi: { energi: 132, protein: 17.0, lemak: 6.6, karbo: 1.1 }, sumberGizi: "TKPI GR053 Ikan patin, segar" },
  { nama: "Udang", kategori: "Lauk", satuan: "gram", hargaSatuan: 90, kelasHarga: "mahal", ikon: "🦐", gramPerSatuan: 1,
    gizi: { energi: 91, protein: 21.0, lemak: 0.2, karbo: 0.1 }, sumberGizi: "TKPI GR082 Udang galah, segar" },
  { nama: "Daging sapi", kategori: "Lauk", satuan: "gram", hargaSatuan: 140, kelasHarga: "mahal", ikon: "🥩", gramPerSatuan: 1,
    gizi: { energi: 174, protein: 19.6, lemak: 10.0, karbo: 0.0 }, sumberGizi: "TKPI FR025 Sapi, daging, kurus, segar" },

  // ---------- Sayur ----------
  { nama: "Kangkung", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🥬", gramPerSatuan: 1,
    gizi: { energi: 28, protein: 3.4, lemak: 0.7, karbo: 3.9 }, sumberGizi: "TKPI DR100 Kangkung, segar" },
  { nama: "Bayam", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🍃", gramPerSatuan: 1,
    gizi: { energi: 16, protein: 0.9, lemak: 0.4, karbo: 2.9 }, sumberGizi: "TKPI DR008 Bayam, segar" },
  { nama: "Sawi", kategori: "Sayur", satuan: "gram", hargaSatuan: 12, kelasHarga: "murah", ikon: "🌿", gramPerSatuan: 1,
    gizi: { energi: 28, protein: 2.3, lemak: 0.3, karbo: 4.0 }, sumberGizi: "TKPI DR141 Sawi, segar" },
  { nama: "Wortel", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🥕", gramPerSatuan: 1,
    gizi: { energi: 36, protein: 1.0, lemak: 0.6, karbo: 7.9 }, sumberGizi: "TKPI DR166 Wortel, segar" },
  { nama: "Kol", kategori: "Sayur", satuan: "gram", hargaSatuan: 10, kelasHarga: "murah", ikon: "🥗", gramPerSatuan: 1,
    gizi: { energi: 29, protein: 1.4, lemak: 0.2, karbo: 5.3 }, sumberGizi: "TKPI DR114 Kool merah/putih" },
  { nama: "Tomat", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🍅", gramPerSatuan: 1,
    gizi: { energi: 24, protein: 1.3, lemak: 0.5, karbo: 4.7 }, sumberGizi: "TKPI DR161 Tomat merah, segar" },
  { nama: "Timun", kategori: "Sayur", satuan: "gram", hargaSatuan: 10, kelasHarga: "murah", ikon: "🥒", gramPerSatuan: 1,
    gizi: { energi: 8, protein: 0.2, lemak: 0.2, karbo: 1.4 }, sumberGizi: "TKPI DR109 Ketimun, segar" },
  { nama: "Buncis", kategori: "Sayur", satuan: "gram", hargaSatuan: 20, kelasHarga: "murah", ikon: "🫛", gramPerSatuan: 1,
    gizi: { energi: 34, protein: 2.4, lemak: 0.3, karbo: 7.2 }, sumberGizi: "TKPI DR013 Buncis, segar" },
  { nama: "Kacang panjang", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🫛", gramPerSatuan: 1,
    gizi: { energi: 31, protein: 2.3, lemak: 0.1, karbo: 5.3 }, sumberGizi: "TKPI DR097 Kacang panjang, segar" },
  { nama: "Labu siam", kategori: "Sayur", satuan: "gram", hargaSatuan: 10, kelasHarga: "murah", ikon: "🥒", gramPerSatuan: 1,
    gizi: { energi: 30, protein: 0.6, lemak: 0.1, karbo: 6.7 }, sumberGizi: "TKPI DR123 Labu siam, segar" },
  { nama: "Terong", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🍆", gramPerSatuan: 1,
    gizi: { energi: 28, protein: 1.1, lemak: 0.2, karbo: 5.5 }, sumberGizi: "TKPI DR154 Terong, segar" },
  { nama: "Taoge", kategori: "Sayur", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🌱", gramPerSatuan: 1,
    gizi: { energi: 34, protein: 3.7, lemak: 1.2, karbo: 4.3 }, sumberGizi: "TKPI DR148 Taoge, segar" },
  { nama: "Daun singkong", kategori: "Sayur", satuan: "gram", hargaSatuan: 10, kelasHarga: "murah", ikon: "🌿", gramPerSatuan: 1,
    gizi: { energi: 50, protein: 6.2, lemak: 1.1, karbo: 7.1 }, sumberGizi: "TKPI DR071 Daun singkong, segar" },

  // ---------- Buah & susu ----------
  { nama: "Pisang", kategori: "Buah & Susu", satuan: "buah", hargaSatuan: 1500, kelasHarga: "murah", ikon: "🍌", gramPerSatuan: 100,
    gizi: { energi: 108, protein: 1.0, lemak: 0.8, karbo: 24.3 }, sumberGizi: "TKPI ER074 Pisang ambon, segar" },
  { nama: "Pepaya", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 12, kelasHarga: "murah", ikon: "🍈", gramPerSatuan: 1,
    gizi: { energi: 46, protein: 0.5, lemak: 12.0, karbo: 12.2 }, sumberGizi: "TKPI ER073 Pepaya, segar (lemak 12,0 g tertulis demikian di TKPI)" },
  { nama: "Jeruk", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 25, kelasHarga: "murah", ikon: "🍊", gramPerSatuan: 1,
    gizi: { energi: 45, protein: 0.9, lemak: 0.2, karbo: 11.2 }, sumberGizi: "TKPI ER039 Jeruk manis, segar" },
  { nama: "Apel", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 40, kelasHarga: "sedang", ikon: "🍎", gramPerSatuan: 1,
    gizi: { energi: 58, protein: 0.3, lemak: 0.4, karbo: 14.9 }, sumberGizi: "TKPI ER004 Apel, segar" },
  { nama: "Semangka", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 10, kelasHarga: "murah", ikon: "🍉", gramPerSatuan: 1,
    gizi: { energi: 28, protein: 0.5, lemak: 0.2, karbo: 6.9 }, sumberGizi: "TKPI ER105 Semangka, segar" },
  { nama: "Melon", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 15, kelasHarga: "murah", ikon: "🍈", gramPerSatuan: 1,
    gizi: { energi: 37, protein: 0.6, lemak: 0.4, karbo: 7.8 }, sumberGizi: "TKPI ER067 Melon, segar" },
  { nama: "Mangga", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 25, kelasHarga: "murah", ikon: "🥭", gramPerSatuan: 1,
    gizi: { energi: 46, protein: 0.4, lemak: 0.2, karbo: 11.9 }, sumberGizi: "TKPI ER058 Mangga harumanis, segar" },
  { nama: "Jambu biji", kategori: "Buah & Susu", satuan: "gram", hargaSatuan: 20, kelasHarga: "murah", ikon: "🍐", gramPerSatuan: 1,
    gizi: { energi: 49, protein: 0.9, lemak: 0.3, karbo: 12.2 }, sumberGizi: "TKPI ER031 Jambu biji" },
  { nama: "Susu", kategori: "Buah & Susu", satuan: "gelas", hargaSatuan: 4000, kelasHarga: "sedang", ikon: "🥛", gramPerSatuan: 200,
    gizi: { energi: 61, protein: 3.2, lemak: 3.5, karbo: 4.3 }, sumberGizi: "TKPI JR006 Susu sapi, segar (1 gelas = 200 ml)" },

  // ---------- Bumbu (pelengkap; dianggap tidak menyumbang gizi kecuali kecap) ----------
  { nama: "Kecap", kategori: "Bumbu", satuan: "sdm", hargaSatuan: 300, kelasHarga: "murah", ikon: "🥫", gramPerSatuan: 15,
    gizi: { energi: 71, protein: 5.7, lemak: 1.3, karbo: 9.0 },
    sumberGizi: "TKPI NP005 Kecap (kecap manis kemasan bisa lebih tinggi; cek label, selisih ±20 kkal per sdm)" },
  { nama: "Bawang merah", kategori: "Bumbu", satuan: "siung", hargaSatuan: 200, kelasHarga: "murah", ikon: "🧅", gramPerSatuan: 5,
    gizi: { energi: 46, protein: 1.5, lemak: 0.3, karbo: 9.2 }, sumberGizi: "TKPI (perkiraan), dipakai sebagai pelengkap" },
  { nama: "Bawang putih", kategori: "Bumbu", satuan: "siung", hargaSatuan: 200, kelasHarga: "murah", ikon: "🧄", gramPerSatuan: 4,
    gizi: { energi: 95, protein: 4.5, lemak: 0.2, karbo: 23.1 }, sumberGizi: "TKPI (perkiraan), dipakai sebagai pelengkap" },
  { nama: "Cabai", kategori: "Bumbu", satuan: "buah", hargaSatuan: 200, kelasHarga: "murah", ikon: "🌶️", gramPerSatuan: 5,
    gizi: { energi: 36, protein: 1.0, lemak: 0.3, karbo: 7.3 }, sumberGizi: "TKPI (perkiraan), dipakai sebagai pelengkap" },
  { nama: "Daun bawang", kategori: "Bumbu", satuan: "batang", hargaSatuan: 500, kelasHarga: "murah", ikon: "🌱", gramPerSatuan: 10,
    gizi: { energi: 29, protein: 1.8, lemak: 0.4, karbo: 6.0 }, sumberGizi: "TKPI (perkiraan), dipakai sebagai pelengkap" },
];

export const dataMenu: DataMenu[] = [
  {
    nama: "Nasi Telur Rebus & Tumis Kangkung",
    ikon: "🥚",
    deskripsi: "Dua telur rebus dengan tumis kangkung bawang putih. Murah, cepat, protein lumayan.",
    waktuMasak: 20,
    minyakGram: 5,
    sumber: "Resep Tumis Kangkung Bawang Putih Enak Gurih (Fimela): https://www.fimela.com/food/read/4908994/resep-tumis-kangkung-bawang-putih-enak-gurih",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Telur", jumlah: 2 },
      { nama: "Kangkung", jumlah: 100 },
      { nama: "Bawang putih", jumlah: 3, peran: "pelengkap" },
      { nama: "Cabai", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Rebus telur dalam air mendidih 10 menit, angkat, rendam air dingin, lalu kupas.",
      "Petik kangkung, cuci bersih, tiriskan. Iris tipis bawang putih dan cabai.",
      "Panaskan 1 sdt minyak di teflon, tumis bawang putih dan cabai sampai harum.",
      "Masukkan kangkung dan 2 sdm air, beri sejumput garam, aduk cepat dengan api besar sampai layu (±2 menit).",
      "Sajikan nasi dengan telur rebus dan tumis kangkung.",
    ],
  },
  {
    nama: "Nasi Telur Dadar Sayur",
    ikon: "🍳",
    deskripsi: "Telur dadar isi wortel dan kol tanpa tepung, dimasak dengan sedikit minyak.",
    waktuMasak: 15,
    minyakGram: 5,
    sumber: "Resep Telur Dadar Sayur Tanpa Tepung yang Tetap Kokoh saat Digulung (Fimela): https://www.fimela.com/food/read/8291871/resep-telur-dadar-sayur-tanpa-tepung-yang-tetap-kokoh-saat-digulung-menu-sarapan-sehat",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Telur", jumlah: 2 },
      { nama: "Wortel", jumlah: 30 },
      { nama: "Kol", jumlah: 30 },
      { nama: "Bawang merah", jumlah: 2, peran: "pelengkap" },
      { nama: "Daun bawang", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Parut atau iris halus wortel, iris tipis kol, bawang merah, dan daun bawang.",
      "Kocok telur dengan sejumput garam dan merica, lalu campurkan semua sayuran.",
      "Panaskan 1 sdt minyak di teflon dengan api kecil, tuang adonan dan ratakan.",
      "Tutup teflon, masak ±3 menit sampai bagian atas set, balik dan masak sebentar lagi.",
      "Potong-potong dan sajikan dengan nasi.",
    ],
  },
  {
    nama: "Nasi Telur Orak-arik Tomat",
    ikon: "🍅",
    deskripsi: "Telur orak-arik lembut dengan tomat yang asam segar. Bisa jadi dalam 15 menit.",
    waktuMasak: 15,
    minyakGram: 5,
    sumber: "Resep Telur Tomat (IDN Times): https://www.idntimes.com/food/recipe/resep-telur-tomat-00-z5hk4-11qwh0",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Telur", jumlah: 2 },
      { nama: "Tomat", jumlah: 75 },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Daun bawang", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Potong tomat menjadi 6–8 bagian, cincang bawang putih, iris daun bawang.",
      "Kocok telur dengan sejumput garam. Panaskan 1 sdt minyak, masak telur sambil diaduk sampai setengah matang, sisihkan.",
      "Di teflon yang sama, tumis bawang putih sampai harum, masukkan tomat dan 2 sdm air, masak sampai tomat agak layu.",
      "Masukkan kembali telur, beri sedikit gula dan garam, aduk rata lalu taburi daun bawang.",
      "Sajikan dengan nasi.",
    ],
  },
  {
    nama: "Telur Rebus, Pisang & Susu",
    ikon: "🥛",
    deskripsi: "Sarapan praktis tanpa ribet: cukup rebus telur, tinggal kupas pisang dan tuang susu.",
    waktuMasak: 15,
    minyakGram: 0,
    sumber: "Cara Merebus Telur yang Benar agar Matang Sempurna dan Mudah Dikupas (Alodokter): https://www.alodokter.com/cara-merebus-telur-yang-benar-agar-matang-sempurna-dan-mudah-dikupas",
    bahan: [
      { nama: "Telur", jumlah: 2 },
      { nama: "Pisang", jumlah: 1 },
      { nama: "Susu", jumlah: 1 },
    ],
    langkah: [
      "Masukkan telur ke panci, tuang air sampai telur terendam ±2 cm.",
      "Didihkan, lalu kecilkan api dan rebus 10 menit untuk telur matang sempurna.",
      "Angkat, rendam di air dingin ±5 menit supaya mudah dikupas.",
      "Sajikan bersama 1 buah pisang dan 1 gelas susu.",
    ],
  },
  {
    nama: "Nasi Orek Tempe & Timun",
    ikon: "🍘",
    deskripsi: "Orek tempe kecap versi tumis (tanpa digoreng dulu), ditemani timun segar.",
    waktuMasak: 20,
    minyakGram: 5,
    sumber: "Resep Orak-arik Tempe Kecap (IDN Times): https://www.idntimes.com/food/recipe/prila-arofani/resep-orak-arik-tempe-kecap",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Tempe", jumlah: 3 },
      { nama: "Kecap", jumlah: 1 },
      { nama: "Timun", jumlah: 50 },
      { nama: "Bawang merah", jumlah: 3, peran: "pelengkap" },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Cabai", jumlah: 2, peran: "pelengkap" },
    ],
    langkah: [
      "Potong tempe kotak kecil atau batang korek. Iris bawang merah, bawang putih, dan cabai.",
      "Panaskan 1 sdt minyak, tumis bumbu iris sampai harum.",
      "Masukkan tempe dan 3 sdm air, aduk dan masak sampai tempe agak kering (±5 menit), tidak perlu digoreng dulu.",
      "Tambahkan kecap, sejumput garam dan gula, aduk sampai bumbu meresap.",
      "Sajikan dengan nasi dan irisan timun.",
    ],
  },
  {
    nama: "Nasi Tempe Teflon & Sayur Bening Bayam",
    ikon: "🥬",
    deskripsi: "Tempe dipanggang di teflon dengan olesan bumbu, ditemani sayur bening bayam yang segar.",
    waktuMasak: 25,
    minyakGram: 3,
    sumber: "Resep Tempe Panggang (IDN Times): https://www.idntimes.com/food/recipe/resep-tempe-panggang-00-p3rq2-v6xqkr ; Resep Sayur Bening (IDN Times): https://www.idntimes.com/food/recipe/resep-sayur-bening-1-00-cqkqh-p6xb5s",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Tempe", jumlah: 3 },
      { nama: "Bayam", jumlah: 100 },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Bawang merah", jumlah: 2, peran: "pelengkap" },
    ],
    langkah: [
      "Haluskan 1 siung bawang putih dengan garam dan sedikit air, lumuri potongan tempe, diamkan 5 menit.",
      "Olesi teflon dengan ½ sdt minyak, panggang tempe dengan api sedang sampai kecokelatan di kedua sisi.",
      "Untuk sayur bening: didihkan 300 ml air dengan irisan bawang merah dan 1 siung bawang putih.",
      "Masukkan bayam, beri garam dan sedikit gula, masak 1–2 menit saja lalu matikan api supaya bayam tidak terlalu layu.",
      "Sajikan nasi, tempe panggang, dan sayur bening.",
    ],
  },
  {
    nama: "Nasi Tumis Tahu Tempe Sawi",
    ikon: "🥢",
    deskripsi: "Tumis tahu dan tempe dengan sawi hijau, bumbu sederhana, lauk nabati tinggi protein.",
    waktuMasak: 20,
    minyakGram: 5,
    sumber: "Resep Tumis Tahu dan Sawi Hijau (Fimela): https://www.fimela.com/lifestyle-relationship/read/4280736/resep-tumis-tahu-dan-sawi-hijau",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Tahu", jumlah: 1 },
      { nama: "Tempe", jumlah: 2 },
      { nama: "Sawi", jumlah: 100 },
      { nama: "Kecap", jumlah: 1 },
      { nama: "Bawang merah", jumlah: 2, peran: "pelengkap" },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Cabai", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Potong dadu tahu dan tempe. Potong sawi 3 cm, pisahkan batang dan daunnya. Iris bumbu.",
      "Panaskan 1 sdt minyak, tumis bawang dan cabai sampai harum.",
      "Masukkan tahu dan tempe, aduk pelan dan masak 3 menit supaya agak kering.",
      "Masukkan batang sawi, lalu daunnya, tambahkan kecap, 3 sdm air, dan sejumput garam.",
      "Masak sampai sawi layu, sajikan dengan nasi.",
    ],
  },
  {
    nama: "Sayur Sop Tahu + Nasi",
    ikon: "🍲",
    deskripsi: "Sop bening isi tahu, kentang, wortel, dan kol. Hangat, ringan, dan mengenyangkan.",
    waktuMasak: 30,
    minyakGram: 0,
    sumber: "Resep Sop (IDN Times): https://www.idntimes.com/food/recipe/resep-sop-c1c2-01-9g5pc-4zj8v5",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Tahu", jumlah: 2 },
      { nama: "Kentang", jumlah: 50 },
      { nama: "Wortel", jumlah: 50 },
      { nama: "Kol", jumlah: 50 },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Daun bawang", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Potong dadu kentang, wortel, dan tahu. Potong kol kasar. Geprek bawang putih.",
      "Didihkan 400 ml air dengan bawang putih, masukkan kentang dan wortel, masak 10 menit.",
      "Masukkan tahu dan kol, beri garam, merica, dan sedikit gula.",
      "Masak 5 menit lagi sampai sayur empuk, taburi irisan daun bawang.",
      "Sajikan hangat dengan nasi.",
    ],
  },
  {
    nama: "Sup Ayam Sayur + Nasi",
    ikon: "🍜",
    deskripsi: "Sup bening ayam dengan kentang, wortel, dan kol. Tinggi protein, rendah lemak.",
    waktuMasak: 35,
    minyakGram: 0,
    sumber: "Resep Sup Bening Isi Ayam, Kentang, Wortel (Fimela): https://www.fimela.com/food/read/3734250/resep-sup-bening-isi-ayam-kentang-wortel",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Ayam", jumlah: 75 },
      { nama: "Kentang", jumlah: 75 },
      { nama: "Wortel", jumlah: 50 },
      { nama: "Kol", jumlah: 50 },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Bawang merah", jumlah: 2, peran: "pelengkap" },
      { nama: "Daun bawang", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Potong dadu ayam, kentang, dan wortel. Potong kol kasar. Iris bawang merah dan bawang putih.",
      "Rebus ayam dalam 500 ml air bersama bawang sampai ayam matang (±15 menit), buang buih di permukaan.",
      "Masukkan kentang dan wortel, masak 10 menit sampai empuk.",
      "Masukkan kol, beri garam dan merica, masak 3 menit, lalu taburi daun bawang.",
      "Sajikan dengan nasi.",
    ],
  },
  {
    nama: "Nasi Ayam Kecap Teflon & Timun",
    ikon: "🍗",
    deskripsi: "Dada ayam dimasak kecap langsung di teflon tanpa digoreng. Protein paling tinggi di daftar.",
    waktuMasak: 30,
    minyakGram: 5,
    sumber: "Resep Ayam Bakar Kecap Lezat Pakai Teflon (Fimela): https://www.fimela.com/lifestyle/read/3757708/resep-ayam-bakar-kecap-lezat-pakai-teflon",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Ayam", jumlah: 120 },
      { nama: "Kecap", jumlah: 1 },
      { nama: "Timun", jumlah: 50 },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
    ],
    langkah: [
      "Iris dada ayam melebar setebal ±1 cm, lumuri bawang putih halus, garam, dan merica, diamkan 10 menit.",
      "Panaskan 1 sdt minyak di teflon, masak ayam dengan api sedang 4–5 menit per sisi sampai matang.",
      "Tuang kecap dan 2 sdm air, bolak-balik ayam sampai kecap mengental dan melapisi ayam.",
      "Sajikan dengan nasi dan irisan timun.",
    ],
  },
  {
    nama: "Capcay Ayam + Nasi",
    ikon: "🥕",
    deskripsi: "Tumis aneka sayur dengan potongan dada ayam. Banyak sayur, sedikit minyak.",
    waktuMasak: 25,
    minyakGram: 5,
    sumber: "Resep Capjay Ayam (Fimela): https://www.fimela.com/lifestyle/read/3772272/resep-capjay-ayam",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Ayam", jumlah: 50 },
      { nama: "Kol", jumlah: 50 },
      { nama: "Wortel", jumlah: 40 },
      { nama: "Sawi", jumlah: 50 },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
    ],
    langkah: [
      "Iris tipis dada ayam. Potong wortel serong tipis, kol dan sawi potong kasar. Cincang bawang putih.",
      "Panaskan 1 sdt minyak, tumis bawang putih, masukkan ayam dan masak sampai berubah warna.",
      "Masukkan wortel dan 50 ml air, masak 2 menit, lalu masukkan kol dan sawi.",
      "Beri garam, merica, dan sedikit gula (saus tiram jika ada), masak sampai sayur layu tapi masih renyah.",
      "Sajikan dengan nasi.",
    ],
  },
  {
    nama: "Nasi Ikan Kembung Teflon & Sambal Tomat",
    ikon: "🐟",
    deskripsi: "Ikan kembung dipanggang di teflon dengan sambal tomat segar. Murah dan kaya omega-3.",
    waktuMasak: 30,
    minyakGram: 3,
    sumber: "Hanya Pakai Teflon, Resep Ikan Kembung Bakar Sambal Colo-colo (JawaPos): https://www.jawapos.com/wisata-kuliner/015090679/hanya-pakai-teflon-resep-ikan-kembung-bakar-sambal-colo-colo-yang-enak",
    bahan: [
      { nama: "Nasi", jumlah: 1 },
      { nama: "Ikan kembung", jumlah: 100 },
      { nama: "Tomat", jumlah: 50 },
      { nama: "Timun", jumlah: 50 },
      { nama: "Cabai", jumlah: 2, peran: "pelengkap" },
      { nama: "Bawang merah", jumlah: 2, peran: "pelengkap" },
      { nama: "Bawang putih", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Bersihkan ikan, kerat kedua sisinya, lumuri bawang putih halus, garam, dan perasan jeruk nipis jika ada. Diamkan 10 menit.",
      "Olesi teflon dengan ½ sdt minyak, panggang ikan dengan api sedang ±6 menit per sisi sampai matang.",
      "Sambal tomat: iris kecil tomat, bawang merah, dan cabai, beri garam dan sedikit gula, aduk (bisa ditumis sebentar jika suka).",
      "Sajikan ikan dengan nasi, sambal tomat, dan irisan timun.",
    ],
  },
  {
    nama: "Semur Ayam Kentang",
    ikon: "🥔",
    deskripsi: "Semur ayam dengan kentang dan wortel. Sudah ada karbo dari kentang, jadi tidak perlu nasi.",
    waktuMasak: 40,
    minyakGram: 5,
    sumber: "Resep Semur Ayam Kecap Kentang (Orami): https://www.orami.co.id/tools/resep/resep-semur-ayam-kecap-kentang",
    bahan: [
      { nama: "Ayam", jumlah: 100 },
      { nama: "Kentang", jumlah: 150 },
      { nama: "Wortel", jumlah: 50 },
      { nama: "Kecap", jumlah: 1 },
      { nama: "Bawang merah", jumlah: 3, peran: "pelengkap" },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
    ],
    langkah: [
      "Potong ayam, kentang, dan wortel ukuran sedang. Iris bawang merah dan bawang putih.",
      "Panaskan 1 sdt minyak, tumis bawang sampai harum, masukkan ayam dan aduk sampai berubah warna.",
      "Tuang 300 ml air, masukkan kentang dan wortel, masak dengan api sedang ±20 menit.",
      "Tambahkan kecap, garam, dan merica, masak sampai kuah agak menyusut dan kentang empuk.",
      "Sajikan hangat.",
    ],
  },
  {
    nama: "Nasi Goreng Telur Sayur",
    ikon: "🍛",
    deskripsi: "Nasi goreng versi lebih sehat: minyak sedikit, banyak sayur. Enak buat sesekali.",
    waktuMasak: 15,
    minyakGram: 7,
    sumber: "Resep Nasi Goreng dengan Sayur dan Telur (Fimela): https://www.fimela.com/food/read/4049937/resep-nasi-goreng-dengan-sayur-dan-telur",
    bahan: [
      { nama: "Nasi", jumlah: 1.5 },
      { nama: "Telur", jumlah: 1 },
      { nama: "Kol", jumlah: 50 },
      { nama: "Wortel", jumlah: 30 },
      { nama: "Sawi", jumlah: 30 },
      { nama: "Kecap", jumlah: 1 },
      { nama: "Bawang merah", jumlah: 3, peran: "pelengkap" },
      { nama: "Bawang putih", jumlah: 2, peran: "pelengkap" },
      { nama: "Cabai", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Iris bawang merah, bawang putih, dan cabai. Iris tipis kol, sawi, dan wortel.",
      "Panaskan 1½ sdt minyak, tumis bumbu sampai harum, lalu orak-arik telur di dalamnya.",
      "Masukkan wortel dan kol, aduk 1 menit, lalu masukkan nasi.",
      "Tambahkan kecap, garam, dan sawi, aduk rata dengan api besar sampai panas merata.",
      "Sajikan.",
    ],
  },
  {
    nama: "Mi Rebus Telur Sayur",
    ikon: "🍲",
    deskripsi: "Mi instan kuah ditambah telur dan sawi. Pakai setengah bumbu supaya garamnya tidak berlebihan.",
    waktuMasak: 10,
    minyakGram: 0,
    sumber: "Resep Mie Rebus Kuah Spesial Telur (Fimela): https://www.fimela.com/food/read/4886304/resep-mie-rebus-kuah-spesial-telur",
    bahan: [
      { nama: "Mi instan", jumlah: 1 },
      { nama: "Telur", jumlah: 1 },
      { nama: "Sawi", jumlah: 75 },
      { nama: "Cabai", jumlah: 1, peran: "pelengkap" },
    ],
    langkah: [
      "Didihkan 400 ml air, masukkan mi dan masak 2 menit.",
      "Masukkan sawi dan telur (langsung atau dikocok), masak 1–2 menit sampai telur matang.",
      "Tuang ke mangkuk berisi setengah bumbu mi saja, aduk rata.",
      "Tambahkan irisan cabai jika suka, sajikan.",
    ],
  },
];
