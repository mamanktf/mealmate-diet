// Daftar sumber pakar dan pedoman yang dipakai basis pengetahuan Kepalin.
// Setiap rule menyimpan id sumber di sini (lihat basis-pengetahuan.ts), dan halaman /sumber
// menampilkan daftar yang sama, jadi sumber cukup ditulis sekali.

export type Sumber = {
  id: string;
  kelompok: "pakar" | "jurnal" | "pedoman" | "perhitungan";
  singkat: string; // ditampilkan di samping alasan, mis. "dr. Fiastuti Witjaksono, SpGK(K)"
  judul: string;
  url: string | null;
  poin: string[]; // isi yang dipakai di Kepalin
};

export const SUMBER: Sumber[] = [
  // ---------- Pakar ----------
  {
    id: "fiastuti",
    kelompok: "pakar",
    singkat: "dr. Fiastuti Witjaksono, SpGK(K)",
    judul: "dr. Fiastuti Witjaksono, SpGK(K), dokter spesialis gizi klinik – detikHealth, 14 Mei 2017",
    url: "https://health.detik.com/diet/d-3500353/cara-mudah-tentukan-porsi-makan-yang-sehat-dengan-menggunakan-tangan",
    poin: [
      "Lauk 1 telapak tangan tanpa jari tiap makan.",
      "Nasi maksimal 1 kepalan tangan tiap makan.",
      "Sayur minimal 2 telapak tangan terbuka tiap makan.",
      "Buah minimal 1 kepalan tangan sehari.",
      "Minyak dan garam maksimal 1 ruas jempol sehari.",
    ],
  },
  {
    id: "aderai",
    kelompok: "pakar",
    singkat: "Ade Rai",
    judul: "Ade Rai – Program Diet Ade Rai (binaraga.net; arsip Wayback Machine 15 Maret 2026, situs asli sedang tidak bisa dibuka)",
    url: "http://web.archive.org/web/20260315085730/https://binaraga.net/aderai/program-diet-ade-rai.html",
    poin: [
      "Protein 1 telapak tangan tiap makan.",
      "Karbohidrat ½ kepalan untuk menurunkan berat, 1–2 kepalan untuk menambah otot.",
      "Sayur sebanyak-banyaknya.",
      "Porsi disesuaikan dengan ukuran tubuh dan tujuan.",
    ],
  },
  {
    id: "aderai-detik",
    kelompok: "pakar",
    singkat: "Ade Rai (detikHealth)",
    judul: "Ade Rai – detikHealth, 10 November 2023",
    url: "https://health.detik.com/diet/d-7029266/bukan-nasi-putih-ini-musuh-nomor-satu-orang-diet-kata-ade-rai",
    poin: ["Musuh utama diet adalah minyak goreng dan gula pasir."],
  },
  {
    id: "igus",
    kelompok: "pakar",
    singkat: "dr. Igus Ulfa Yaze, SpGK",
    judul: "dr. Igus Ulfa Yaze, SpGK, dokter spesialis gizi klinik – detikHealth, 13 Oktober 2026",
    url: "https://health.detik.com/diet/d-8703936/harus-selalu-timbang-makanan-saat-diet-begini-kata-dokter-gizi",
    poin: ["Tidak perlu menimbang makanan terus-menerus; cukup pakai takaran rumahan."],
  },

  // ---------- Jurnal ----------
  {
    id: "helms2014",
    kelompok: "jurnal",
    singkat: "Helms dkk. 2014",
    judul: "Helms ER, Aragon AA, Fitschen PJ (2014). Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation. Journal of the International Society of Sports Nutrition 11:20",
    url: "https://doi.org/10.1186/1550-2783-11-20",
    poin: ["Turun berat 0,5–1% berat badan per minggu.", "Makan 3–6 kali sehari, tiap makan minimal ±20 g protein."],
  },
  {
    id: "morton2018",
    kelompok: "jurnal",
    singkat: "Morton dkk. 2018",
    judul: "Morton RW dkk. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. British Journal of Sports Medicine 52(6):376–384",
    url: "https://doi.org/10.1136/bjsports-2017-097608",
    poin: ["Protein ±1,6 g/kg per hari (batas atas 2,2 g/kg) untuk hasil latihan beban yang optimal."],
  },
  {
    id: "jager2017",
    kelompok: "jurnal",
    singkat: "Jäger dkk. 2017 (ISSN)",
    judul: "Jäger R dkk. (2017). International Society of Sports Nutrition Position Stand: protein and exercise. JISSN 14:20",
    url: "https://doi.org/10.1186/s12970-017-0177-8",
    poin: ["Protein 1,4–2,0 g/kg per hari untuk orang yang berolahraga, dibagi rata ke beberapa kali makan."],
  },
  {
    id: "gibson2016",
    kelompok: "jurnal",
    singkat: "Gibson dkk. 2016",
    judul: "Gibson AA dkk. (2016). Accuracy of hands v. household measures as portion size estimation aids. Journal of Nutritional Science 5:e29",
    url: "https://doi.org/10.1017/jns.2016.22",
    poin: ["Takaran tangan cukup praktis tetapi kurang akurat dibanding takaran rumahan; dipakai sebagai perkiraan, bukan angka pasti."],
  },
  {
    id: "iraki2019",
    kelompok: "jurnal",
    singkat: "Iraki dkk. 2019",
    judul: "Iraki J dkk. (2019). Nutrition Recommendations for Bodybuilders in the Off-Season. Sports 7(7):154",
    url: "https://www.mdpi.com/2075-4663/7/7/154",
    poin: ["Surplus energi 10–20% untuk menambah massa otot (Kepalin memakai 10%)."],
  },

  // ---------- Pedoman ----------
  {
    id: "permenkes41",
    kelompok: "pedoman",
    singkat: "Permenkes 41/2014",
    judul: "Permenkes No. 41 Tahun 2014 tentang Pedoman Gizi Seimbang",
    url: "https://peraturan.go.id/files/bn1110-2014.pdf",
    poin: ["1 porsi nasi = 100 g = 175 kkal.", "Konsep Isi Piringku dan batas konsumsi gula, garam, dan lemak."],
  },
  {
    id: "tkpi2017",
    kelompok: "pedoman",
    singkat: "TKPI 2017",
    judul: "Kemenkes RI (2018). Tabel Komposisi Pangan Indonesia 2017",
    url: "https://www.panganku.org",
    poin: ["Energi, protein, lemak, dan karbohidrat per 100 g bahan (kode TKPI tercatat di data bahan)."],
  },
  {
    id: "who2020",
    kelompok: "pedoman",
    singkat: "WHO 2020",
    judul: "WHO (2020). Guidelines on Physical Activity and Sedentary Behaviour",
    url: "https://www.who.int/publications/i/item/9789240015128",
    poin: ["Dewasa: 150–300 menit aktivitas aerobik sedang per minggu + latihan penguatan otot minimal 2 hari."],
  },
  {
    id: "kemenkes-imt",
    kelompok: "pedoman",
    singkat: "Kemenkes RI – kategori IMT",
    judul: "Kementerian Kesehatan RI – Kategori Indeks Massa Tubuh dewasa",
    url: "https://indonesiabaik.id/infografis/apakah-berat-badanmu-ideal",
    poin: ["Kurus < 18,5 · normal 18,5–25,0 · di atas normal > 25,0."],
  },

  // ---------- Perhitungan pendukung ----------
  {
    id: "mifflin",
    kelompok: "perhitungan",
    singkat: "Mifflin-St Jeor",
    judul: "Frankenfield DC (2013). Bias and accuracy of resting metabolic rate equations in non-obese and obese adults. Clinical Nutrition 32(6):976–982",
    url: "https://pubmed.ncbi.nlm.nih.gov/23631843/",
    poin: ["Rumus energi basal (BMR) Mifflin-St Jeor."],
  },
  {
    id: "fao-pal",
    kelompok: "perhitungan",
    singkat: "FAO/WHO/UNU 2004",
    judul: "FAO/WHO/UNU (2004). Human energy requirements, Tabel 5.3",
    url: "https://www.fao.org/3/y5686e/y5686e07.htm",
    poin: ["Faktor aktivitas (PAL): rendah 1,55 · sedang 1,85 · tinggi 2,20."],
  },
  {
    id: "aha2013",
    kelompok: "perhitungan",
    singkat: "AHA/ACC/TOS 2013",
    judul: "Jensen MD dkk. (2013). AHA/ACC/TOS Guideline for the Management of Overweight and Obesity in Adults",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5819889/",
    poin: ["Defisit ±500 kkal/hari; batas bawah 1.200 kkal (perempuan) / 1.500 kkal (laki-laki)."],
  },
  {
    id: "ainsworth",
    kelompok: "perhitungan",
    singkat: "Compendium of Physical Activities",
    judul: "Ainsworth BE dkk. (2011). Compendium of Physical Activities",
    url: "https://pubmed.ncbi.nlm.nih.gov/21681120/",
    poin: ["Nilai MET untuk perkiraan kalori latihan."],
  },
  {
    id: "usda",
    kelompok: "perhitungan",
    singkat: "USDA FoodData Central",
    judul: "USDA FoodData Central",
    url: "https://fdc.nal.usda.gov/",
    poin: ["Gizi dada ayam tanpa kulit (tidak tersedia di TKPI)."],
  },
];

export const PETA_SUMBER = new Map(SUMBER.map((s) => [s.id, s]));

/** Tempat video YouTube channel "Dunia Ade Rai". Link belum ada: JANGAN diisi dengan link karangan. */
export const VIDEO_ADE_RAI = { channel: "Dunia Ade Rai", url: null as string | null, teks: "[link video menyusul]" };
