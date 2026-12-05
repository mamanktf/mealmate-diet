// Camilan & minuman pelengkap (tahap SETELAH inferensi, bukan rule).
// Dipakai jika total porsi sehari masih kurang > 10% dari target atau di bawah batas minimal kalori.
// Jenis camilan mengikuti strategi hasil inferensi:
//   ringan (strategi defisit D1), seimbang (pemeliharaan D2), padat energi (surplus D3).
// Camilan dianggap dibeli di warung/minimarket. Gizi dari TKPI 2017 (per takaran yang tertulis).

export type JenisCamilan = "ringan" | "seimbang" | "padat";
export type Camilan = {
  id: string;
  nama: string;
  takaran: string;
  ikon: string;
  energi: number; // kkal per takaran
  protein: number; // g per takaran
  harga: number; // perkiraan rupiah
  cocok: JenisCamilan[];
  sumber: string;
};

export const CAMILAN: Camilan[] = [
  { id: "pisang", nama: "Pisang ambon", takaran: "1 buah sedang (±100 g)", ikon: "🍌", energi: 108, protein: 1.0, harga: 1500, cocok: ["seimbang", "padat"], sumber: "TKPI ER074" },
  { id: "pepaya", nama: "Pepaya", takaran: "1 potong (±150 g)", ikon: "🍈", energi: 69, protein: 0.8, harga: 2000, cocok: ["ringan", "seimbang"], sumber: "TKPI ER073" },
  { id: "jeruk", nama: "Jeruk manis", takaran: "1 buah (±100 g)", ikon: "🍊", energi: 45, protein: 0.9, harga: 1500, cocok: ["ringan", "seimbang"], sumber: "TKPI ER039" },
  { id: "semangka", nama: "Semangka", takaran: "1 potong (±200 g)", ikon: "🍉", energi: 56, protein: 1.0, harga: 2000, cocok: ["ringan", "seimbang"], sumber: "TKPI ER105" },
  { id: "apel", nama: "Apel", takaran: "1 buah (±150 g)", ikon: "🍎", energi: 87, protein: 0.5, harga: 3000, cocok: ["ringan", "seimbang"], sumber: "TKPI ER004" },
  { id: "telur", nama: "Telur rebus", takaran: "1 butir (55 g)", ikon: "🥚", energi: 85, protein: 6.8, harga: 2000, cocok: ["ringan", "seimbang", "padat"], sumber: "TKPI HR002" },
  { id: "yoghurt", nama: "Yoghurt", takaran: "1 cup (±100 g)", ikon: "🥣", energi: 52, protein: 3.3, harga: 5000, cocok: ["ringan", "seimbang"], sumber: "TKPI JP011" },
  { id: "susu-kedelai", nama: "Susu kedelai", takaran: "1 gelas (200 ml)", ikon: "🧃", energi: 82, protein: 7.0, harga: 3000, cocok: ["ringan", "seimbang", "padat"], sumber: "TKPI CP060" },
  { id: "susu", nama: "Susu sapi / UHT", takaran: "1 gelas (200 ml)", ikon: "🥛", energi: 122, protein: 6.4, harga: 4000, cocok: ["seimbang", "padat"], sumber: "TKPI JR006" },
  { id: "kacang-hijau", nama: "Kacang hijau rebus", takaran: "1 mangkuk kecil (±100 g), tanpa santan", ikon: "🫘", energi: 109, protein: 8.7, harga: 2500, cocok: ["seimbang", "padat"], sumber: "TKPI CP005" },
  { id: "ubi", nama: "Ubi kukus", takaran: "1 buah sedang (±150 g)", ikon: "🍠", energi: 150, protein: 1.1, harga: 2000, cocok: ["padat"], sumber: "TKPI BP011" },
  { id: "roti-telur", nama: "Roti tawar + telur", takaran: "2 lembar roti + 1 telur rebus", ikon: "🍞", energi: 209, protein: 10.8, harga: 4000, cocok: ["padat"], sumber: "TKPI AP024 + HR002" },
];

export const JENIS_CAMILAN: Record<JenisCamilan, { label: string; ket: string }> = {
  ringan: { label: "Camilan ringan", ket: "buah segar, telur rebus, atau minuman rendah kalori" },
  seimbang: { label: "Camilan seimbang", ket: "buah, susu, atau kacang hijau rebus" },
  padat: { label: "Camilan padat energi", ket: "pisang, susu, kacang hijau, ubi, atau roti + telur" },
};
