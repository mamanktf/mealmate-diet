// Basis pengetahuan MealMate dalam bentuk kode fakta dan rule IF–THEN,
// mengikuti tahapan persiapan pada materi Pertemuan 9.
//
// Kode fakta (premis dari user):
//   G1..G3  tujuan cutting / jaga berat / bulking
//   I1..I3  kategori IMT kurus / normal / di atas normal (dihitung dari BB & TB)
//   L1..L3  tingkat aktivitas rendah / sedang / tinggi
//   A1..An  bahan tersedia              (satu kode per bahan)
//   B1      boleh belanja
//   B2..B4  budget belanja per porsi    (≤ Rp5.000, ≤ Rp10.000, ≤ Rp20.000)
//   W1..W4  waktu masak maksimal        (15, 30, 45, 60 menit)
// Kode subgoal (kesimpulan):
//   Z1..Z2  rule pengaman (tujuan tidak disarankan)
//   D1..D3  strategi defisit / pemeliharaan / surplus
//   H1..H3  menu energi rendah / sedang / tinggi sesuai strategi
//   O1..O3  program olahraga cutting / jaga berat / bulking
//   O4..O5  level latihan pemula / reguler
//   C1..C3  camilan ringan / seimbang / padat energi
//   S1..S3  bisa membeli bahan kelas murah / sedang / mahal
//   T1..T4  waktu cukup untuk menu ≤15 / ≤30 / ≤45 / ≤60 menit
//   K1..Kn  bahan bisa didapat (sudah ada atau bisa dibeli)
//   P1..Pm  menu direkomendasikan
//
// Rule dibuat otomatis dari data menu dan bahan, sehingga menambah menu lewat
// halaman admin otomatis menambah rule baru.

import { atomPremis, type Rule } from "./forward-chaining";
import { giziMenu } from "./gizi";

export type KelasHarga = "murah" | "sedang" | "mahal";

export type Gizi = { energi: number; protein: number; lemak: number; karbo: number };
export type BahanKB = {
  id: number; nama: string; kategori: string; satuan: string; hargaSatuan: number; kelasHarga: KelasHarga; ikon: string;
  gramPerSatuan: number; gizi: Gizi; // gizi per 100 g
  sumberGizi?: string | null; // kode TKPI atau sumber lain
};
export type BahanMenu = BahanKB & { bahanId: number; jumlah: number; peran: "utama" | "pelengkap" };
export type MenuKB = {
  id: number;
  nama: string;
  deskripsi: string | null;
  waktuMasak: number;
  minyakGram: number;
  ikon: string;
  gambar: string | null;
  bahan: BahanMenu[];
};

export type KodeFakta = { kode: string; label: string; jenis: "G" | "I" | "L" | "A" | "B" | "W" | "Z" | "D" | "H" | "O" | "C" | "S" | "T" | "K" | "P" };

// Tujuan dan kategori IMT (premis dari user / hasil hitung profil)
export const TUJUAN = [
  { kode: "G1", nilai: "cutting", label: "Tujuan cutting (menurunkan lemak tubuh)" },
  { kode: "G2", nilai: "jaga", label: "Tujuan menjaga berat badan" },
  { kode: "G3", nilai: "bulking", label: "Tujuan bulking (menambah massa otot)" },
] as const;
export const AKTIVITAS = [
  { kode: "L1", nilai: "rendah", label: "Aktivitas rendah (jarang olahraga)" },
  { kode: "L2", nilai: "sedang", label: "Aktivitas sedang (olahraga 3–5 kali seminggu)" },
  { kode: "L3", nilai: "tinggi", label: "Aktivitas tinggi (latihan berat hampir tiap hari)" },
] as const;
export const PROGRAM_OLAHRAGA = [
  { kode: "O1", label: "Program olahraga cutting: kardio + latihan otot" },
  { kode: "O2", label: "Program olahraga jaga berat: pola dasar WHO" },
  { kode: "O3", label: "Program olahraga bulking: fokus latihan otot" },
  { kode: "O4", label: "Level latihan pemula" },
  { kode: "O5", label: "Level latihan reguler" },
] as const;
export const KATEGORI_IMT = [
  { kode: "I1", label: "IMT kurus (< 18,5)" },
  { kode: "I2", label: "IMT normal (18,5–25,0)" },
  { kode: "I3", label: "IMT di atas normal (> 25,0)" },
] as const;

/**
 * Kelas energi per porsi menu (1 piring lengkap) → subgoal H yang dibutuhkan.
 * Batas mengikuti piring Isi Piringku dengan 1 porsi nasi (100 g = 175 kkal) + lauk + sayur (±300–450 kkal).
 */
export const KELAS_ENERGI = [
  { kode: "H1", label: "rendah", maks: 300, ket: "< 300" },
  { kode: "H2", label: "sedang", maks: 450, ket: "300–450" },
  { kode: "H3", label: "tinggi", maks: Infinity, ket: "> 450" },
] as const;
export function kelasEnergi(energi: number) {
  return KELAS_ENERGI.find((k) => energi < k.maks) ?? KELAS_ENERGI[2];
}
export const KELAS_CAMILAN = [
  { kode: "C1", label: "Camilan ringan sesuai (buah, telur rebus, minuman rendah kalori)" },
  { kode: "C2", label: "Camilan seimbang sesuai (buah, susu, kacang hijau)" },
  { kode: "C3", label: "Camilan padat energi sesuai (pisang, susu, ubi, roti + telur)" },
] as const;

export const BUDGET = [
  { nilai: 5000, kode: "B2", label: "Hemat", ket: "s.d. Rp5.000", kelas: "murah" as KelasHarga },
  { nilai: 10000, kode: "B3", label: "Sedang", ket: "s.d. Rp10.000", kelas: "sedang" as KelasHarga },
  { nilai: 20000, kode: "B4", label: "Longgar", ket: "s.d. Rp20.000", kelas: "mahal" as KelasHarga },
];
export const WAKTU = [
  { menit: 15, kode: "W1", subgoal: "T1" },
  { menit: 30, kode: "W2", subgoal: "T2" },
  { menit: 45, kode: "W3", subgoal: "T3" },
  { menit: 60, kode: "W4", subgoal: "T4" },
];
export const KELAS: Record<KelasHarga, { subgoal: string; budgetMin: number; label: string }> = {
  murah: { subgoal: "S1", budgetMin: 5000, label: "murah" },
  sedang: { subgoal: "S2", budgetMin: 10000, label: "sedang" },
  mahal: { subgoal: "S3", budgetMin: 20000, label: "mahal" },
};
export const WAKTU_MAKS_MENU = 60;

/** Subgoal waktu yang dibutuhkan menu: menu 20 menit butuh T2 (≤30 menit). */
export function subgoalWaktu(menit: number) {
  return (WAKTU.find((w) => menit <= w.menit) ?? WAKTU[WAKTU.length - 1]).subgoal;
}

export type BasisPengetahuan = {
  fakta: KodeFakta[];
  label: Map<string, string>;
  rules: (Rule & { kelompok: string; keterangan: string })[];
  kodeBahan: Map<number, string>; // bahanId -> "A3"
  kodeMenu: Map<number, string>; // menuId  -> "P2"
  bahan: BahanKB[];
  menus: MenuKB[];
};

export function bangunBasisPengetahuan(bahanList: BahanKB[], menuList: MenuKB[]): BasisPengetahuan {
  const bahan = [...bahanList].sort((a, b) => a.id - b.id);
  const menus = [...menuList].sort((a, b) => a.id - b.id);
  const fakta: KodeFakta[] = [];
  const kodeBahan = new Map<number, string>();
  const kodeMenu = new Map<number, string>();

  TUJUAN.forEach((t) => fakta.push({ kode: t.kode, label: t.label, jenis: "G" }));
  KATEGORI_IMT.forEach((k) => fakta.push({ kode: k.kode, label: k.label, jenis: "I" }));
  AKTIVITAS.forEach((a) => fakta.push({ kode: a.kode, label: a.label, jenis: "L" }));
  bahan.forEach((b, i) => {
    kodeBahan.set(b.id, `A${i + 1}`);
    fakta.push({ kode: `A${i + 1}`, label: `${b.nama} tersedia`, jenis: "A" });
  });
  fakta.push({ kode: "B1", label: "Boleh belanja bahan tambahan", jenis: "B" });
  BUDGET.forEach((b) => fakta.push({ kode: b.kode, label: `Budget belanja ${b.ket}`, jenis: "B" }));
  WAKTU.forEach((w) => fakta.push({ kode: w.kode, label: `Waktu masak maksimal ${w.menit} menit`, jenis: "W" }));
  fakta.push({ kode: "Z1", label: "Peringatan: cutting tidak disarankan karena IMT kurus", jenis: "Z" });
  fakta.push({ kode: "Z2", label: "Peringatan: bulking tidak disarankan karena IMT di atas normal", jenis: "Z" });
  fakta.push({ kode: "D1", label: "Strategi defisit kalori (cutting)", jenis: "D" });
  fakta.push({ kode: "D2", label: "Strategi pemeliharaan (kalori seimbang)", jenis: "D" });
  fakta.push({ kode: "D3", label: "Strategi surplus kalori (bulking)", jenis: "D" });
  KELAS_ENERGI.forEach((k) =>
    fakta.push({ kode: k.kode, label: `Menu energi ${k.label} (${k.ket} kkal/porsi) sesuai strategi`, jenis: "H" }),
  );
  PROGRAM_OLAHRAGA.forEach((o) => fakta.push({ kode: o.kode, label: o.label, jenis: "O" }));
  KELAS_CAMILAN.forEach((c) => fakta.push({ kode: c.kode, label: c.label, jenis: "C" }));
  (Object.keys(KELAS) as KelasHarga[]).forEach((k) => fakta.push({ kode: KELAS[k].subgoal, label: `Bisa membeli bahan kelas ${k}`, jenis: "S" }));
  WAKTU.forEach((w) => fakta.push({ kode: w.subgoal, label: `Waktu cukup untuk menu ≤ ${w.menit} menit`, jenis: "T" }));
  bahan.forEach((b, i) => fakta.push({ kode: `K${i + 1}`, label: `${b.nama} bisa didapat`, jenis: "K" }));
  menus.forEach((m, j) => {
    kodeMenu.set(m.id, `P${j + 1}`);
    fakta.push({ kode: `P${j + 1}`, label: m.nama, jenis: "P" });
  });

  const rules: BasisPengetahuan["rules"] = [];
  const tambah = (premis: Rule["premis"], konklusi: string, kelompok: string, keterangan: string) =>
    rules.push({ kode: `R${rules.length + 1}`, premis, konklusi, kelompok, keterangan });

  // Rule strategi gizi: tujuan + kategori IMT → strategi, termasuk rule pengaman
  tambah({ dan: ["G1", { atau: ["I2", "I3"] }] }, "D1", "Strategi", "Cutting dengan IMT normal atau di atas normal → strategi defisit kalori");
  tambah({ dan: ["G1", "I1"] }, "Z1", "Strategi", "Cutting saat IMT kurus tidak disarankan (rule pengaman)");
  tambah({ dan: ["G3", { atau: ["I1", "I2"] }] }, "D3", "Strategi", "Bulking dengan IMT kurus atau normal → strategi surplus kalori");
  tambah({ dan: ["G3", "I3"] }, "Z2", "Strategi", "Bulking saat IMT di atas normal tidak disarankan (rule pengaman)");
  tambah({ atau: ["G2", "Z1", "Z2"] }, "D2", "Strategi", "Menjaga berat, atau tujuan dialihkan oleh rule pengaman → strategi pemeliharaan");
  tambah({ atau: ["D1", "D2"] }, "H1", "Strategi", "Defisit atau pemeliharaan → menu energi rendah sesuai");
  tambah({ atau: ["D1", "D2", "D3"] }, "H2", "Strategi", "Semua strategi → menu energi sedang sesuai");
  tambah({ atau: ["D2", "D3"] }, "H3", "Strategi", "Pemeliharaan atau surplus → menu energi tinggi sesuai");

  // Rule olahraga: strategi → program, tingkat aktivitas → level latihan
  tambah("D1", "O1", "Olahraga", "Strategi defisit → program kardio + latihan otot");
  tambah("D2", "O2", "Olahraga", "Strategi pemeliharaan → program pola dasar WHO");
  tambah("D3", "O3", "Olahraga", "Strategi surplus → program fokus latihan otot");
  tambah("L1", "O4", "Olahraga", "Aktivitas rendah → mulai dari level pemula");
  tambah({ atau: ["L2", "L3"] }, "O5", "Olahraga", "Aktivitas sedang atau tinggi → level reguler");

  // Rule camilan: strategi → jenis camilan pelengkap rencana harian
  tambah("D1", "C1", "Camilan", "Strategi defisit → camilan ringan (buah, telur rebus)");
  tambah("D2", "C2", "Camilan", "Strategi pemeliharaan → camilan seimbang");
  tambah("D3", "C3", "Camilan", "Strategi surplus → camilan padat energi untuk menutup target kalori");

  // Rule waktu: waktu yang lebih longgar juga cukup untuk menu yang lebih cepat
  tambah("W4", "T4", "Waktu", "Waktu 60 menit cukup untuk menu ≤ 60 menit");
  tambah({ atau: ["W3", "T4"] }, "T3", "Waktu", "Waktu 45 menit (atau lebih) cukup untuk menu ≤ 45 menit");
  tambah({ atau: ["W2", "T3"] }, "T2", "Waktu", "Waktu 30 menit (atau lebih) cukup untuk menu ≤ 30 menit");
  tambah({ atau: ["W1", "T2"] }, "T1", "Waktu", "Waktu 15 menit (atau lebih) cukup untuk menu ≤ 15 menit");

  // Rule belanja: budget yang lebih besar juga bisa membeli bahan yang lebih murah
  tambah({ dan: ["B1", "B4"] }, "S3", "Belanja", "Boleh belanja dengan budget s.d. Rp20.000 → bisa beli bahan mahal");
  tambah({ atau: [{ dan: ["B1", "B3"] }, "S3"] }, "S2", "Belanja", "Boleh belanja dengan budget s.d. Rp10.000 (atau lebih) → bisa beli bahan sedang");
  tambah({ atau: [{ dan: ["B1", "B2"] }, "S2"] }, "S1", "Belanja", "Boleh belanja dengan budget s.d. Rp5.000 (atau lebih) → bisa beli bahan murah");

  // Rule bahan: bahan bisa didapat jika sudah ada, atau bisa dibeli sesuai kelas harganya
  bahan.forEach((b, i) =>
    tambah({ atau: [`A${i + 1}`, KELAS[b.kelasHarga].subgoal] }, `K${i + 1}`, "Bahan", `${b.nama} sudah ada atau bisa dibeli (bahan ${b.kelasHarga})`),
  );

  // Rule menu: minimal satu bahan inti sudah ada, semua bahan utama bisa didapat, waktunya cukup,
  // dan kelas energi menu sesuai strategi gizi
  menus.forEach((m, j) => {
    const utama = m.bahan.filter((x) => x.peran === "utama" && kodeBahan.has(x.bahanId));
    if (utama.length === 0) return;
    const a = utama.map((x) => kodeBahan.get(x.bahanId)!);
    const k = a.map((x) => x.replace("A", "K"));
    // Relevansi: minimal satu bahan INTI (bukan bumbu) milik user dipakai menu ini.
    // Tanpa syarat ini, user yang hanya punya kecap/bawang akan disarankan membeli lauk utamanya.
    const inti = utama.filter((x) => x.kategori !== "Bumbu").map((x) => kodeBahan.get(x.bahanId)!);
    const syaratRelevan = inti.length > 0 ? inti : a;
    const relevan = syaratRelevan.length === 1 ? syaratRelevan[0] : { atau: syaratRelevan };
    const energi = kelasEnergi(giziMenu(m).energi);
    tambah({ dan: [relevan, ...k, subgoalWaktu(m.waktuMasak), energi.kode] }, `P${j + 1}`, "Menu", `Rekomendasikan ${m.nama} (energi ${energi.label})`);
  });

  return { fakta, label: new Map(fakta.map((f) => [f.kode, f.label])), rules, kodeBahan, kodeMenu, bahan, menus };
}

export type SimpulRule = { kode: string; label: string; rule?: string; ulang?: boolean; anak: SimpulRule[] };

/** Tree rule base untuk satu konklusi (mis. P1), seperti tahap "Membuat Tree Berdasarkan Rule Base". */
export function pohonRule(bp: BasisPengetahuan, kode: string): SimpulRule {
  const sudah = new Set<string>();
  function bangun(k: string): SimpulRule {
    const rule = bp.rules.find((r) => r.konklusi === k);
    const label = bp.label.get(k) ?? k;
    if (!rule) return { kode: k, label, anak: [] };
    if (sudah.has(k)) return { kode: k, label, rule: rule.kode, ulang: true, anak: [] };
    sudah.add(k);
    const atom = atomPremis(rule.premis);
    return { kode: k, label, rule: rule.kode, anak: atom.map(bangun) };
  }
  return bangun(kode);
}
