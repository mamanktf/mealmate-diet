// Tahap SETELAH inferensi (prosedural, bukan rule):
// 1. Konversi paket porsi (KB, PR, SY, BH, LM) ke tiga satuan: tangan, takaran rumahan, dan gram.
// 2. Jadwal makan sesuai M1–M3. Lauk (10 pilihan), sayur (11), dan buah (8) bergiliran per hari (Senin–Minggu).
//    Karbohidrat dan lauk tiap waktu makan boleh ditukar pengguna (nasi putih/merah, kentang, ubi, singkong, jagung,
//    bihun; telur, ayam, tempe, tahu, ikan, udang, daging). Yang berubah hanya JENIS makanan dengan takaran setara;
//    ukuran porsi (KB/PR hasil inferensi) tetap. Pengganti nasi dihitung setara energi 1 kepalan nasi (175 kkal).
// 3. Total kalori & protein sehari dibanding target, lalu saran camilan / protein tambahan.
//
// Patokan konversi:
//   Karbohidrat: ½ kepalan = ½ sendok nasi (centong) = 50 g; 1 kepalan = 1 sendok nasi = 100 g nasi = 175 kkal (Permenkes 41/2014).
//   Protein:     1 telapak tanpa jari = 100 g lauk (±2 butir telur / 1 potong ayam); 1½–2 telapak = 150–200 g
//                (dihitung 150 g supaya tidak berlebihan).
//   Sayur:       2 telapak terbuka = 1 mangkuk kecil = 100 g.
//   Buah:        1 kepalan = 1 buah sedang = ±100 g (per hari).
//   Minyak:      1 ruas jempol = 1 sendok teh = 5 g.
// Energi & protein lauk, sayur, dan buah dihitung dari data bahan (TKPI 2017) di database / prisma/data.ts.
// Takaran tangan bersifat perkiraan (Gibson dkk. 2016), jadi angka kalori di sini juga perkiraan.

import { dataBahan } from "@/prisma/data";
import type { BahanKB, BasisPengetahuan, KodeKB, KodeLM, KodePR, Paket } from "./basis-pengetahuan";
import { FREKUENSI_MAKAN } from "./basis-pengetahuan";
import { CAMILAN, type Camilan, type JenisCamilan } from "./camilan";
import { MIN_KALORI, MINYAK_PER_100G, type JenisKelamin, type Strategi } from "./gizi";

export type JenisIkon =
  | "ayam" | "telur" | "tempe" | "ikan" | "tahu" | "udang" | "daging"
  | "nasi" | "kentang" | "ubi" | "singkong" | "jagung" | "bihun"
  | "sayur" | "minyak" | "susu"
  | "pisang" | "jeruk" | "apel" | "semangka" | "pepaya" | "mangga" | "melon" | "jambu";
export type Takaran = { tangan: string; rumahan: string; gram: string };
export type BagianPiring = "karbo" | "protein" | "sayur" | "minyak" | "buah";
export type IsiPiring = {
  bagian: BagianPiring;
  kode: string; // kode fakta asal (KB2, PR1, SY1, LM1, BH1)
  judul: string;
  isi: string; // nama makanan contoh, mis. "Nasi putih", "Telur"
  ikon: JenisIkon;
  takaran: Takaran;
  energi: number;
  protein: number;
};

const KKAL_PER_KEPALAN = 175;
const GRAM_PER_KEPALAN = 100;
const GRAM_LAUK: Record<KodePR, number> = { PR1: 100, PR2: 150 };
const GRAM_SAYUR = 100;
const GRAM_BUAH = 100;
const GRAM_PER_SDT_MINYAK = 5;

const pecahan = (n: number) => (n === 0.5 ? "½" : n % 1 ? `${Math.floor(n)}½` : String(n));

export const KARBO: Record<KodeKB, { kepalan: number; takaran: Takaran }> = {
  KB1: { kepalan: 0.5, takaran: { tangan: "½ kepalan tangan", rumahan: "½ sendok nasi", gram: "50 g nasi" } },
  KB2: { kepalan: 1, takaran: { tangan: "1 kepalan tangan", rumahan: "1 sendok nasi", gram: "100 g nasi" } },
  KB3: { kepalan: 1.5, takaran: { tangan: "1½ kepalan tangan", rumahan: "1½ sendok nasi", gram: "150 g nasi" } },
  KB4: { kepalan: 2, takaran: { tangan: "2 kepalan tangan", rumahan: "2 sendok nasi", gram: "200 g nasi" } },
};
export const PROTEIN: Record<KodePR, { takaran: Takaran }> = {
  PR1: { takaran: { tangan: "1 telapak tangan (tanpa jari)", rumahan: "2 butir telur / 1 potong ayam", gram: "100 g lauk" } },
  PR2: { takaran: { tangan: "1½–2 telapak tangan", rumahan: "3 butir telur / 1½–2 potong ayam", gram: "150–200 g lauk" } },
};
export const MINYAK: Record<KodeLM, { sdt: number; takaran: Takaran }> = {
  LM1: { sdt: 1, takaran: { tangan: "1 ruas jempol", rumahan: "1 sendok teh", gram: "5 g minyak" } },
  LM2: { sdt: 2, takaran: { tangan: "2 ruas jempol", rumahan: "2 sendok teh", gram: "10 g minyak" } },
};
export const SAYUR_TAKARAN: Takaran = { tangan: "2 telapak tangan terbuka", rumahan: "1 mangkuk kecil", gram: "100 g sayur" };
export const BUAH_TAKARAN: Takaran = { tangan: "1 kepalan tangan", rumahan: "1 buah sedang (pisang/jeruk)", gram: "±100 g buah" };

/** Pilihan lauk. Urutan ini juga urutan variasi di jadwal makan. */
export const LAUK = [
  { id: "telur", nama: "Telur", bahan: "Telur", ikon: "telur", rumahan: { PR1: "2 butir telur", PR2: "3 butir telur" }, masak: "rebus, kukus, atau ceplok teflon" },
  { id: "ayam", nama: "Ayam (dada, tanpa kulit)", bahan: "Ayam", ikon: "ayam", rumahan: { PR1: "1 potong ayam sedang", PR2: "1½–2 potong ayam sedang" }, masak: "rebus, panggang teflon, atau tumis" },
  { id: "tempe", nama: "Tempe", bahan: "Tempe", ikon: "tempe", rumahan: { PR1: "4 potong tempe sedang", PR2: "6 potong tempe sedang" }, masak: "kukus, bacem tanpa goreng, atau orek sedikit minyak" },
  { id: "ikan", nama: "Ikan kembung", bahan: "Ikan kembung", ikon: "ikan", rumahan: { PR1: "1 ekor ikan sedang", PR2: "1½–2 ekor ikan sedang" }, masak: "kukus, pepes, atau panggang teflon" },
  { id: "tahu", nama: "Tahu", bahan: "Tahu", ikon: "tahu", rumahan: { PR1: "2 potong tahu besar", PR2: "3 potong tahu besar" }, masak: "kukus, rebus di sup, atau tumis" },
  { id: "tongkol", nama: "Ikan tongkol", bahan: "Ikan tongkol", ikon: "ikan", rumahan: { PR1: "1 potong tongkol sedang (±100 g)", PR2: "1½–2 potong tongkol sedang" }, masak: "pindang rebus, suwir tumis, atau balado sedikit minyak" },
  { id: "bandeng", nama: "Ikan bandeng", bahan: "Ikan bandeng", ikon: "ikan", rumahan: { PR1: "1 potong bandeng sedang (±100 g)", PR2: "1½–2 potong bandeng sedang" }, masak: "presto, pepes, atau panggang teflon" },
  { id: "patin", nama: "Ikan patin", bahan: "Ikan patin", ikon: "ikan", rumahan: { PR1: "1 potong patin sedang (±100 g)", PR2: "1½–2 potong patin sedang" }, masak: "sup kuah kuning, pepes, atau kukus" },
  { id: "udang", nama: "Udang", bahan: "Udang", ikon: "udang", rumahan: { PR1: "±10 ekor udang sedang (kupas)", PR2: "±15–20 ekor udang sedang" }, masak: "tumis sedikit minyak, rebus, atau sup" },
  { id: "sapi", nama: "Daging sapi (tanpa lemak)", bahan: "Daging sapi", ikon: "daging", rumahan: { PR1: "3 potong daging sedang", PR2: "4–6 potong daging sedang" }, masak: "semur tanpa santan, sup, atau tumis" },
] as const satisfies readonly { id: string; nama: string; bahan: string; ikon: JenisIkon; rumahan: Record<KodePR, string>; masak: string }[];
export type Lauk = (typeof LAUK)[number];

/** Variasi sayur di jadwal makan (nama bahan di data). */
export const SAYUR = ["Bayam", "Kangkung", "Sawi", "Wortel", "Kol", "Buncis", "Kacang panjang", "Labu siam", "Terong", "Taoge", "Daun singkong"] as const;

/**
 * Sumber karbohidrat yang bisa menggantikan nasi, setara energi (1 kepalan = 175 kkal). Berat setara dihitung dari
 * gizi TKPI; `satuan` = ukuran rumahan perkiraan (berat bersih) untuk menyebut jumlahnya, null = sebut beratnya saja.
 */
export const SUMBER_KARBO = [
  { id: "nasi", nama: "Nasi putih", bahan: "Nasi", ikon: "nasi", satuan: null, masak: "nasi biasa" },
  { id: "nasi-merah", nama: "Nasi merah", bahan: "Nasi merah", ikon: "nasi", satuan: { nama: "sendok nasi", gram: 100 }, masak: "dimasak seperti nasi biasa, airnya sedikit lebih banyak" },
  { id: "kentang", nama: "Kentang", bahan: "Kentang", ikon: "kentang", satuan: { nama: "buah sedang", gram: 105 }, masak: "rebus, kukus, atau panggang tanpa minyak" },
  { id: "ubi", nama: "Ubi jalar", bahan: "Ubi jalar", ikon: "ubi", satuan: { nama: "buah sedang", gram: 135 }, masak: "kukus atau rebus" },
  { id: "singkong", nama: "Singkong", bahan: "Singkong", ikon: "singkong", satuan: { nama: "potong sedang", gram: 80 }, masak: "rebus atau kukus (bukan digoreng)" },
  { id: "jagung", nama: "Jagung rebus", bahan: "Jagung", ikon: "jagung", satuan: null, masak: "rebus, dipipil" },
  { id: "bihun", nama: "Bihun", bahan: "Bihun", ikon: "bihun", satuan: null, masak: "rebus/seduh, jadi bihun kuah atau goreng sedikit minyak (berat kering)" },
] as const satisfies readonly { id: string; nama: string; bahan: string; ikon: JenisIkon; satuan: { nama: string; gram: number } | null; masak: string }[];
export type SumberKarbo = (typeof SUMBER_KARBO)[number];

/** Buah 1 kepalan (±100 g) sehari, bergiliran per hari. */
export const BUAH = [
  { id: "pisang", nama: "Pisang", bahan: "Pisang", ikon: "pisang", rumahan: "1 buah pisang sedang" },
  { id: "pepaya", nama: "Pepaya", bahan: "Pepaya", ikon: "pepaya", rumahan: "1 potong pepaya sebesar kepalan" },
  { id: "jeruk", nama: "Jeruk", bahan: "Jeruk", ikon: "jeruk", rumahan: "1 buah jeruk sedang" },
  { id: "apel", nama: "Apel", bahan: "Apel", ikon: "apel", rumahan: "1 buah apel kecil" },
  { id: "semangka", nama: "Semangka", bahan: "Semangka", ikon: "semangka", rumahan: "1 potong semangka sebesar kepalan" },
  { id: "mangga", nama: "Mangga", bahan: "Mangga", ikon: "mangga", rumahan: "1 potong mangga sebesar kepalan" },
  { id: "melon", nama: "Melon", bahan: "Melon", ikon: "melon", rumahan: "1 potong melon sebesar kepalan" },
  { id: "jambu", nama: "Jambu biji", bahan: "Jambu biji", ikon: "jambu", rumahan: "1 buah jambu biji kecil" },
] as const satisfies readonly { id: string; nama: string; bahan: string; ikon: JenisIkon; rumahan: string }[];
export type Buah = (typeof BUAH)[number];

// ---------------------------------------------------------------- data gizi
type GiziPer100 = { energi: number; protein: number };

/** Gizi per 100 g suatu bahan: dari database/basis pengetahuan, atau data contoh jika bahan tidak ditemukan. */
export function giziBahan(bahan: BahanKB[], nama: string): GiziPer100 {
  const b = bahan.find((x) => x.nama.toLowerCase() === nama.toLowerCase() && x.gizi.energi > 0)
    ?? dataBahan.find((x) => x.nama.toLowerCase() === nama.toLowerCase());
  return b ? { energi: b.gizi.energi, protein: b.gizi.protein } : { energi: 0, protein: 0 };
}
const hitung = (g: GiziPer100, gram: number) => ({ energi: Math.round((g.energi * gram) / 100), protein: Math.round((g.protein * gram) / 10) / 10 });

/** Berat (g) sumber karbo yang setara `kepalan` kepalan nasi (energi sama), dibulatkan ke 5 g. */
export function gramSetara(bahan: BahanKB[], k: SumberKarbo, kepalan: number) {
  if (k.id === "nasi") return kepalan * GRAM_PER_KEPALAN;
  const e = giziBahan(bahan, k.bahan).energi;
  return e > 0 ? Math.max(5, Math.round(((KKAL_PER_KEPALAN * kepalan) / e) * 100 / 5) * 5) : 0;
}
const namaKecil = (k: SumberKarbo) => (k.id === "nasi" ? "nasi" : k.nama.toLowerCase());
/** Takaran rumahan sumber karbo untuk berat tertentu, mis. "±1 buah sedang kentang" atau "±115 g jagung rebus". */
function rumahanKarbo(k: SumberKarbo, gram: number) {
  if (k.id === "nasi") return `${pecahan(gram / GRAM_PER_KEPALAN)} sendok nasi`;
  if (!k.satuan) return `±${gram} g ${namaKecil(k)}`;
  const n = Math.max(0.5, Math.round((gram / k.satuan.gram) * 2) / 2);
  return `±${pecahan(n)} ${k.satuan.nama} ${namaKecil(k)}`;
}

/** Takaran penyesuaian karbo n × ½ kepalan (tanda "+" tambahan, "−" pengurangan) memakai sumber karbo waktu makan itu. */
function takaranKarbo(bahan: BahanKB[], k: SumberKarbo, n: number, tanda: "+" | "−"): Takaran {
  const gram = gramSetara(bahan, k, n / 2);
  return {
    tangan: `${tanda}${pecahan(n / 2)} kepalan ${namaKecil(k)}`,
    rumahan: `${tanda}${rumahanKarbo(k, gram).replace(/^±/, "")}`,
    gram: `${tanda}${gram} g ${namaKecil(k)}`,
  };
}

/** Semua sumber karbo setara porsi nasi `kepalan` (untuk halaman pilihan & tombol tukar). */
export function giziSumberKarbo(bahan: BahanKB[], kepalan: number) {
  return SUMBER_KARBO.map((k) => {
    const gram = gramSetara(bahan, k, kepalan);
    return { ...k, gram, rumahan: rumahanKarbo(k, gram), ...hitung(giziBahan(bahan, k.bahan), gram) };
  });
}

/** Gizi buah per 1 kepalan (±100 g). */
export function giziBuah(bahan: BahanKB[]) {
  return BUAH.map((b) => ({ ...b, ...hitung(giziBahan(bahan, b.bahan), GRAM_BUAH) }));
}

// ---------------------------------------------------------------- isi piring
/** Karbo 1 porsi. Tanpa `karbo`: nasi putih. Pengganti nasi memakai berat setara energi. */
export function bagianKarbo(bahan: BahanKB[], kb: KodeKB, karbo: SumberKarbo = SUMBER_KARBO[0]): IsiPiring {
  const k = KARBO[kb];
  if (karbo.id === "nasi") {
    const gram = k.kepalan * GRAM_PER_KEPALAN;
    return {
      bagian: "karbo", kode: kb, judul: "Karbohidrat", isi: "Nasi putih", ikon: "nasi", takaran: k.takaran,
      energi: Math.round(k.kepalan * KKAL_PER_KEPALAN), protein: hitung(giziBahan(bahan, "Nasi"), gram).protein,
    };
  }
  const gram = gramSetara(bahan, karbo, k.kepalan);
  return {
    bagian: "karbo", kode: kb, judul: "Karbohidrat", isi: karbo.nama, ikon: karbo.ikon,
    takaran: { tangan: k.takaran.tangan, rumahan: rumahanKarbo(karbo, gram), gram: `${gram} g ${namaKecil(karbo)}${karbo.id === "bihun" ? " (kering)" : ""}` },
    ...hitung(giziBahan(bahan, karbo.bahan), gram),
  };
}
/** Lauk 1 porsi. Tanpa `lauk`: kartu umum (contoh telur/ayam), energi dihitung dari telur. */
export function bagianProtein(bahan: BahanKB[], pr: KodePR, lauk?: Lauk): IsiPiring {
  const l = lauk ?? LAUK[0];
  const g = hitung(giziBahan(bahan, l.bahan), GRAM_LAUK[pr]);
  return {
    bagian: "protein", kode: pr, judul: "Lauk (protein)", isi: lauk ? l.nama : "Telur / ayam / tempe / ikan / tahu", ikon: l.ikon,
    takaran: { ...PROTEIN[pr].takaran, rumahan: lauk ? l.rumahan[pr] : PROTEIN[pr].takaran.rumahan },
    ...g,
  };
}
export function bagianSayur(bahan: BahanKB[], sayur: string = SAYUR[0]): IsiPiring {
  return { bagian: "sayur", kode: "SY1", judul: "Sayur", isi: sayur, ikon: "sayur", takaran: SAYUR_TAKARAN, ...hitung(giziBahan(bahan, sayur), GRAM_SAYUR) };
}
export function bagianMinyak(lm: KodeLM): IsiPiring {
  const gram = MINYAK[lm].sdt * GRAM_PER_SDT_MINYAK;
  return {
    bagian: "minyak", kode: lm, judul: "Minyak masak (maks.)", isi: "Untuk menumis/menggoreng lauk & sayur, bukan diminum", ikon: "minyak", takaran: MINYAK[lm].takaran,
    energi: Math.round((MINYAK_PER_100G.energi * gram) / 100), protein: 0,
  };
}
export function bagianBuah(bahan: BahanKB[], buah: Buah = BUAH[0]): IsiPiring {
  return {
    bagian: "buah", kode: "BH1", judul: "Buah (sehari)", isi: buah.nama, ikon: buah.ikon,
    takaran: { ...BUAH_TAKARAN, rumahan: buah.rumahan, gram: `±100 g ${buah.nama.toLowerCase()}` },
    ...hitung(giziBahan(bahan, buah.bahan), GRAM_BUAH),
  };
}

/** 4 kartu isi piring untuk satu kali makan (contoh lauk: telur, sayur: bayam). */
export function isiPiring(bp: BasisPengetahuan, paket: Paket): IsiPiring[] {
  return [bagianKarbo(bp.bahan, paket.kb), bagianProtein(bp.bahan, paket.pr), bagianSayur(bp.bahan), bagianMinyak(paket.lm)];
}

/** Gizi lauk per porsi (untuk halaman pilihan lauk). */
export function giziLauk(bahan: BahanKB[], pr: KodePR) {
  return LAUK.map((l) => ({ ...l, ...hitung(giziBahan(bahan, l.bahan), GRAM_LAUK[pr]) }));
}

// ---------------------------------------------------------------- jadwal makan
const WAKTU_MAKAN: Record<3 | 4 | 5, { waktu: string; jam: string }[]> = {
  3: [{ waktu: "Sarapan", jam: "07.00" }, { waktu: "Makan siang", jam: "12.00" }, { waktu: "Makan malam", jam: "19.00" }],
  4: [{ waktu: "Sarapan", jam: "07.00" }, { waktu: "Makan siang", jam: "11.30" }, { waktu: "Makan sore", jam: "15.30" }, { waktu: "Makan malam", jam: "19.00" }],
  5: [
    { waktu: "Sarapan", jam: "06.30" }, { waktu: "Makan pagi", jam: "09.30" }, { waktu: "Makan siang", jam: "12.30" },
    { waktu: "Makan sore", jam: "15.30" }, { waktu: "Makan malam", jam: "19.00" },
  ],
};

export const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

/** Pilihan pengguna untuk jadwal: hari (0 = Senin … 6 = Minggu), lauk & karbo pengganti per waktu makan (id). */
export type PilihanJadwal = { hari?: number; lauk?: (string | null | undefined)[]; karbo?: (string | null | undefined)[] };

export type WaktuMakan = {
  waktu: string;
  jam: string;
  lauk: Lauk;
  laukAsal: Lauk["id"]; // lauk bawaan giliran hari itu
  ditukar: boolean; // true jika pengguna memilih lauk lain
  karbo: SumberKarbo; // nasi putih kecuali ditukar
  isi: IsiPiring[]; // porsi dasar hasil inferensi: karbo, protein, sayur, minyak
  energi: number; // porsi dasar saja
  protein: number;
  tambahan: IsiPiring[]; // penyesuaian agar total sesuai target (setelah inferensi): kode "+" tambahan, "-" pengurangan (energi negatif)
};

/** Hari dibatasi 0–6; nilai lain dianggap Senin. */
export const hariValid = (h: number | undefined) => (Number.isInteger(h) && h! >= 0 && h! <= 6 ? h! : 0);

export function susunJadwal(bp: BasisPengetahuan, paket: Paket, pilih: PilihanJadwal = {}): WaktuMakan[] {
  const kali = FREKUENSI_MAKAN.find((m) => m.kode === paket.m)!.kali;
  const geser = hariValid(pilih.hari); // tiap hari giliran mulai satu langkah lebih jauh
  return WAKTU_MAKAN[kali].map((w, i) => {
    const asal = LAUK[(geser + i) % LAUK.length];
    const ganti = LAUK.find((l) => l.id === pilih.lauk?.[i]);
    const lauk = ganti ?? asal;
    const karbo = SUMBER_KARBO.find((k) => k.id === pilih.karbo?.[i]) ?? SUMBER_KARBO[0];
    const isi = [bagianKarbo(bp.bahan, paket.kb, karbo), bagianProtein(bp.bahan, paket.pr, lauk), bagianSayur(bp.bahan, SAYUR[(geser + i) % SAYUR.length]), bagianMinyak(paket.lm)];
    return { ...w, lauk, laukAsal: asal.id, ditukar: lauk.id !== asal.id, karbo, isi, tambahan: [] as IsiPiring[], energi: isi.reduce((t, x) => t + x.energi, 0), protein: Math.round(isi.reduce((t, x) => t + x.protein, 0) * 10) / 10 };
  });
}

// ---------------------------------------------------------------- total & saran
export type Saran = { jenis: "camilan" | "tambahan" | "pengurangan" | "kurang" | "lebih" | "protein" | "minimal" | "pas"; teks: string };
export type RencanaHarian = {
  hari: number; // 0 = Senin … 6 = Minggu
  jadwal: WaktuMakan[];
  pilihanLauk: { id: Lauk["id"]; nama: string; ikon: JenisIkon; energi: number; protein: number }[]; // gizi 1 porsi lauk sesuai PR
  pilihanKarbo: { id: SumberKarbo["id"]; nama: string; ikon: JenisIkon; energi: number; protein: number }[]; // setara porsi KB
  buah: IsiPiring;
  totalPiring: { energi: number; protein: number }; // semua waktu makan + buah
  jenisCamilan: JenisCamilan;
  camilan: Camilan[]; // ditambahkan jika total kurang
  tambahan: { energi: number; protein: number }; // jumlah semua porsi tambahan di jadwal
  pengurangan: { energi: number; protein: number }; // jumlah nasi yang dikurangi (angka positif)
  total: { energi: number; protein: number }; // termasuk camilan & porsi tambahan
  proteinTambahan: { nama: string; takaran: string; protein: number; jumlah: number }[];
  saran: Saran[];
};

const JENIS_CAMILAN_STRATEGI: Record<Strategi, JenisCamilan> = { defisit: "ringan", pemeliharaan: "seimbang", surplus: "padat" };
const MAKS_CAMILAN: Record<JenisCamilan, number> = { ringan: 2, seimbang: 2, padat: 3 };
const fmt = (n: number) => Math.round(n).toLocaleString("id-ID");

export function rencanaHarian(
  bp: BasisPengetahuan, paket: Paket,
  t: { strategi: Strategi; targetKalori: number; targetProtein: number; jk: JenisKelamin },
  pilih: PilihanJadwal = {},
): RencanaHarian {
  const jadwal = susunJadwal(bp, paket, pilih);
  const pilihanLauk = giziLauk(bp.bahan, paket.pr).map(({ id, nama, ikon, energi, protein }) => ({ id, nama, ikon, energi, protein }));
  const buah = bagianBuah(bp.bahan, BUAH[hariValid(pilih.hari) % BUAH.length]);
  const pilihanKarbo = giziSumberKarbo(bp.bahan, KARBO[paket.kb].kepalan).map(({ id, nama, ikon, energi, protein }) => ({ id, nama, ikon, energi, protein }));
  const totalPiring = {
    energi: jadwal.reduce((s, m) => s + m.energi, 0) + buah.energi,
    protein: Math.round((jadwal.reduce((s, m) => s + m.protein, 0) + buah.protein) * 10) / 10,
  };
  const batasBawah = Math.max(t.targetKalori * 0.9, MIN_KALORI[t.jk]);
  const jenisCamilan = JENIS_CAMILAN_STRATEGI[t.strategi];
  const saran: Saran[] = [];

  // Camilan: hanya jika total kurang > 10% dari target atau di bawah batas minimal kalori.
  const camilan: Camilan[] = [];
  let energi = totalPiring.energi;
  let protein = totalPiring.protein;
  const pilihan = CAMILAN.filter((c) => c.cocok.includes(jenisCamilan));
  while (energi < batasBawah && camilan.length < MAKS_CAMILAN[jenisCamilan]) {
    const sisa = t.targetKalori - energi;
    const c = pilihan
      .filter((x) => !camilan.includes(x) && x.energi <= sisa + 60)
      // padat energi: utamakan kalori; lainnya: utamakan protein
      .sort((a, b) => (jenisCamilan === "padat" ? b.energi - a.energi || b.protein - a.protein : b.protein - a.protein || b.energi - a.energi))[0];
    if (!c) break;
    camilan.push(c);
    energi += c.energi;
    protein += c.protein;
  }

  // Porsi tambahan: jika setelah camilan total masih kurang > 10%, tambah ½ kepalan nasi (atau ½ porsi lauk bila
  // protein juga kurang) bergiliran mulai makan siang, sampai total paling dekat dengan target. Porsi dasar (KB/PR hasil
  // inferensi) tidak berubah; tambahan ditampilkan terpisah di jadwal.
  const tambahan = tambahPorsi(bp.bahan, paket.pr, jadwal, { energi, protein }, { batasBawah, target: t.targetKalori, targetProtein: t.targetProtein });
  energi += tambahan.energi;
  protein += tambahan.protein;
  // Kebalikannya: jika total lebih > 10% di atas target, kurangi nasi ½ kepalan bergiliran mulai makan malam
  // sampai total paling dekat dengan target.
  const pengurangan = energi > t.targetKalori * 1.1
    ? kurangiPorsi(bp.bahan, KARBO[paket.kb].kepalan, jadwal, energi, { target: t.targetKalori, batasBawah })
    : { energi: 0, protein: 0 };
  energi -= pengurangan.energi;
  protein -= pengurangan.protein;
  protein = Math.round(protein * 10) / 10;

  const kurangAwal = t.targetKalori - totalPiring.energi;
  if (totalPiring.energi < MIN_KALORI[t.jk])
    saran.push({ jenis: "minimal", teks: `Total porsi utama (${fmt(totalPiring.energi)} kkal) masih di bawah batas aman ${fmt(MIN_KALORI[t.jk])} kkal sehari, jadi perlu tambahan camilan.` });
  if (camilan.length)
    saran.push({
      jenis: "camilan",
      teks: `Porsi utama kurang ±${fmt(kurangAwal)} kkal dari target. Tambahkan camilan: ${camilan.map((c) => `${c.nama.toLowerCase()} (${c.takaran})`).join(" dan ")}.`,
    });
  const diTambah = jadwal.filter((m) => m.tambahan.some((x) => x.kode === "+"));
  const diKurangi = jadwal.filter((m) => m.tambahan.some((x) => x.kode === "-"));
  if (diKurangi.length)
    saran.push({
      jenis: "pengurangan",
      teks: `Porsi dasar melebihi targetmu, jadi nasi/karbohidrat dikurangi di ${gabung(diKurangi.map((m) => m.waktu.toLowerCase()))} (sudah dihitung di total).`,
    });
  if (diTambah.length)
    saran.push({
      jenis: "tambahan",
      teks: `Supaya pas dengan targetmu, ada porsi tambahan di ${gabung(diTambah.map((m) => m.waktu.toLowerCase()))} (sudah dihitung di total). Porsi dasar tetap sama.${
        jadwal.length < 5 && diTambah.some((m) => m.tambahan.some((x) => x.kode === "+" && x.bagian === "karbo" && x.energi >= KKAL_PER_KEPALAN * 1.5))
          ? ` Porsinya jadi cukup besar sekali makan; kalau terasa berat, pilih makan ${jadwal.length + 1}x atau 5x sehari.`
          : ""
      }`,
    });
  if (energi < batasBawah) {
    const sisa = t.targetKalori - energi;
    // porsi tambahan sudah maksimal: target terlalu tinggi untuk frekuensi makan ini
    saran.push({
      jenis: "kurang",
      teks: jadwal.length < 5
        ? `Masih kurang ±${fmt(sisa)} kkal karena targetmu tinggi untuk makan ${jadwal.length}x sehari. Coba pilih makan ${jadwal.length + 1}x atau 5x sehari di langkah Kebiasaan supaya porsinya tidak terlalu besar sekali makan.`
        : `Masih kurang ±${fmt(sisa)} kkal. Tambah camilan padat energi (mis. pisang + susu, roti selai kacang) di sela waktu makan.`,
    });
  } else if (energi > t.targetKalori * 1.1) {
    saran.push({
      jenis: "lebih",
      // nasi sudah dikurangi maksimal (atau minimal ½ kepalan): kelebihan berasal dari lauk/minyak porsi dasar
      teks: `Total sekitar ${fmt(energi - t.targetKalori)} kkal di atas target. Tidak apa-apa sesekali, tapi kalau beratmu tidak bergerak sesuai tujuan setelah 2 minggu, pilih lauk yang lebih rendah lemak (dada ayam, ikan, tahu) dan kurangi minyak.`,
    });
  } else if (!camilan.length && !diTambah.length && !diKurangi.length) {
    saran.push({ jenis: "pas", teks: "Total porsi sehari sudah pas dengan target (selisih di bawah 10%)." });
  }

  const proteinTambahan: RencanaHarian["proteinTambahan"] = [];
  // Protein tambahan jika total protein kurang > 10% dari target (sama dengan batas "sudah pas" di tampilan)
  const kurangProtein = t.targetProtein - protein;
  if (protein < t.targetProtein * 0.9) {
    for (const id of ["telur", "susu-kedelai", "kacang-hijau"]) {
      const c = CAMILAN.find((x) => x.id === id)!;
      proteinTambahan.push({ nama: c.nama, takaran: c.takaran, protein: c.protein, jumlah: Math.min(4, Math.ceil(kurangProtein / c.protein)) });
    }
    saran.push({ jenis: "protein", teks: `Protein masih kurang ±${Math.ceil(kurangProtein)} g dari target ${t.targetProtein} g. Tambahkan sumber protein di bawah, atau naikkan lauk sedikit di salah satu waktu makan.` });
  }

  return { hari: hariValid(pilih.hari), jadwal, pilihanLauk, pilihanKarbo, buah, totalPiring, jenisCamilan, camilan, tambahan, pengurangan, total: { energi, protein }, proteinTambahan, saran };
}

const gabung = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} dan ${x[x.length - 1]}`);

/** Urutan waktu makan yang diberi tambahan lebih dulu (indeks jadwal): makan siang, makan malam, lalu sisanya. */
const URUTAN_TAMBAHAN: Record<number, number[]> = { 3: [1, 2, 0], 4: [1, 3, 0, 2], 5: [2, 4, 0, 1, 3] };
const MAKS_NASI_TAMBAHAN = 4; // per waktu makan, dalam ½ kepalan (maks. +2 kepalan)
const MAKS_LAUK_TAMBAHAN = 2; // per waktu makan, dalam ½ porsi lauk (maks. +1 porsi)

/** Menambah porsi ke `jadwal` (mengisi `tambahan` tiap waktu makan) dan mengembalikan jumlah energi & proteinnya. */
function tambahPorsi(
  bahan: BahanKB[], pr: KodePR, jadwal: WaktuMakan[],
  awal: { energi: number; protein: number }, batas: { batasBawah: number; target: number; targetProtein: number },
) {
  const nasi = jadwal.map(() => 0);
  const lauk = jadwal.map(() => 0);
  const giziNasi = hitung(giziBahan(bahan, "Nasi"), GRAM_PER_KEPALAN / 2);
  const setengahNasi = { energi: KKAL_PER_KEPALAN / 2, protein: giziNasi.protein };
  const setengahLauk = (m: WaktuMakan) => hitung(giziBahan(bahan, m.lauk.bahan), GRAM_LAUK[pr] / 2);
  const urutan = URUTAN_TAMBAHAN[jadwal.length] ?? jadwal.map((_, i) => i);
  let { energi, protein } = awal;
  // Hanya dimulai jika total kurang > 10% (di bawah batas bawah). Tiap langkah ditambahkan selama hasilnya lebih dekat
  // ke target; di bawah batas bawah selalu ditambah.
  if (awal.energi < batas.batasBawah) {
    for (let langkah = 0; energi < batas.target && langkah < jadwal.length * (MAKS_NASI_TAMBAHAN + MAKS_LAUK_TAMBAHAN); langkah++) {
      const i = urutan[langkah % urutan.length];
      const pakaiLauk = protein < batas.targetProtein * 0.9 && lauk[i] < MAKS_LAUK_TAMBAHAN;
      if (!pakaiLauk && nasi[i] >= MAKS_NASI_TAMBAHAN) continue;
      const g = pakaiLauk ? setengahLauk(jadwal[i]) : setengahNasi;
      if (energi >= batas.batasBawah && Math.abs(energi + g.energi - batas.target) >= Math.abs(energi - batas.target)) break;
      if (pakaiLauk) lauk[i]++; else nasi[i]++;
      energi += g.energi; protein += g.protein;
    }
  }
  const total = { energi: 0, protein: 0 };
  jadwal.forEach((m, i) => {
    if (nasi[i]) {
      const n = nasi[i];
      const isi: IsiPiring = {
        bagian: "karbo", kode: "+", judul: "Tambahan karbohidrat", isi: m.karbo.nama, ikon: m.karbo.ikon,
        takaran: takaranKarbo(bahan, m.karbo, n, "+"),
        energi: Math.round(n * setengahNasi.energi), protein: Math.round(n * setengahNasi.protein * 10) / 10,
      };
      m.tambahan.push(isi);
    }
    if (lauk[i]) {
      const n = lauk[i];
      const g = setengahLauk(m);
      const nama = m.lauk.nama.split(" (")[0].toLowerCase();
      m.tambahan.push({
        bagian: "protein", kode: "+", judul: "Tambahan lauk", isi: m.lauk.nama, ikon: m.lauk.ikon,
        takaran: { tangan: `+${pecahan(n / 2)} telapak ${nama}`, rumahan: `+${pecahan(n / 2)} porsi ${nama}`, gram: `+${(GRAM_LAUK[pr] / 2) * n} g ${nama}` },
        energi: n * g.energi, protein: Math.round(n * g.protein * 10) / 10,
      });
    }
    for (const x of m.tambahan) { total.energi += x.energi; total.protein += x.protein; }
  });
  return { energi: Math.round(total.energi), protein: Math.round(total.protein * 10) / 10 };
}

/** Urutan pengurangan nasi: makan malam dulu, lalu sarapan, lalu sisanya. */
const URUTAN_KURANG: Record<number, number[]> = { 3: [2, 0, 1], 4: [3, 0, 2, 1], 5: [4, 0, 3, 1, 2] };
const MAKS_NASI_KURANG = 2; // per waktu makan, dalam ½ kepalan (maks. −1 kepalan)
const NASI_MINIMAL = 0.5; // kepalan; nasi tidak dikurangi di bawah ini

/** Mengurangi nasi ½ kepalan bergiliran selama total makin dekat ke target (tanpa turun di bawah batas bawah). */
function kurangiPorsi(
  bahan: BahanKB[], kepalan: number, jadwal: WaktuMakan[], energiAwal: number, batas: { target: number; batasBawah: number },
) {
  const setengah = { energi: KKAL_PER_KEPALAN / 2, protein: hitung(giziBahan(bahan, "Nasi"), GRAM_PER_KEPALAN / 2).protein };
  const bisa = Math.min(MAKS_NASI_KURANG, Math.round((kepalan - NASI_MINIMAL) * 2)); // jumlah ½ kepalan yang boleh dikurangi per makan
  const kurang = jadwal.map(() => 0);
  const urutan = URUTAN_KURANG[jadwal.length] ?? jadwal.map((_, i) => jadwal.length - 1 - i);
  let energi = energiAwal;
  for (let langkah = 0; bisa > 0 && energi > batas.target && langkah < jadwal.length * bisa; langkah++) {
    const i = urutan[langkah % urutan.length];
    if (kurang[i] >= bisa) continue;
    const baru = energi - setengah.energi;
    if (baru < batas.batasBawah || Math.abs(baru - batas.target) >= Math.abs(energi - batas.target)) break;
    kurang[i]++; energi = baru;
  }
  const total = { energi: 0, protein: 0 };
  jadwal.forEach((m, i) => {
    const n = kurang[i];
    if (!n) return;
    const x: IsiPiring = {
      bagian: "karbo", kode: "-", judul: "Karbohidrat dikurangi", isi: m.karbo.nama, ikon: m.karbo.ikon,
      takaran: takaranKarbo(bahan, m.karbo, n, "−"),
      energi: -Math.round(n * setengah.energi), protein: -Math.round(n * setengah.protein * 10) / 10,
    };
    m.tambahan.push(x);
    total.energi -= x.energi; total.protein -= x.protein;
  });
  return { energi: Math.round(total.energi), protein: Math.round(total.protein * 10) / 10 };
}

export { pecahan };
