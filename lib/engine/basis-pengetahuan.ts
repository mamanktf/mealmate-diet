// Basis pengetahuan Kepalin dalam bentuk kode fakta dan rule IF–THEN,
// mengikuti tahapan persiapan pada materi SBP Pertemuan 9.
//
// Kode fakta – PREMIS (dari user / dihitung dari data user):
//   G1..G3  program diet / jaga berat / bulking
//   I1..I3  kategori IMT kurus / normal / di atas normal (dihitung dari BB & TB)
//   L1..L3  tingkat aktivitas rendah / sedang / tinggi (dipakai di perhitungan kebutuhan energi)
//   E1..E3  target energi < 1.800 / 1.800–2.500 / > 2.500 kkal per hari (dihitung dari target)
//   M1..M3  makan 3x / 4x / 5x sehari
//   X0, X1  belum rutin / sudah rutin latihan beban
// Kode fakta – SUBGOAL & KONKLUSI:
//   Z1, Z2  rule pengaman (program tidak disarankan)
//   D1..D3  strategi defisit / pemeliharaan / surplus
//   KB1..KB4 karbohidrat ½ / 1 / 1½ / 2 kepalan per makan
//   PR1, PR2 protein (lauk) 1 telapak / 1½–2 telapak per makan
//   SY1     sayur 2 telapak terbuka per makan
//   BH1     buah 1 kepalan per hari
//   LM1, LM2 minyak maksimal 1 sdt / 2 sdt per makan
//   O1..O3  program olahraga diet / jaga berat / bulking
//   O4, O5  level latihan pemula / reguler
//   P1..Pn  paket porsi akhir (kombinasi KB × PR × LM × M)
//
// Rule tidak disimpan di database. Rule P dibuat otomatis dari kombinasi KB × PR × LM × M yang
// bisa dicapai oleh rule sebelumnya, jadi setiap input menghasilkan tepat satu paket P.

import { cekPremis, type Premis, type Rule } from "./forward-chaining";
import { KELAS_TARGET } from "./gizi";

// ---------------------------------------------------------------- data pangan (dari database / prisma/data.ts)
// Data bahan & menu lama tetap dipakai sebagai sumber contoh lauk dan data gizi, tetapi tidak lagi menjadi syarat rule.
export type KelasHarga = "murah" | "sedang" | "mahal";
export type Gizi = { energi: number; protein: number; lemak: number; karbo: number };
export type BahanKB = {
  id: number; nama: string; kategori: string; satuan: string; hargaSatuan: number; kelasHarga: KelasHarga; ikon: string;
  gramPerSatuan: number; gizi: Gizi; // gizi per 100 g
  sumberGizi?: string | null; // kode TKPI atau sumber lain
};
export type BahanMenu = BahanKB & { bahanId: number; jumlah: number; peran: "utama" | "pelengkap" };
export type MenuKB = {
  id: number; nama: string; deskripsi: string | null; waktuMasak: number; minyakGram: number; ikon: string; gambar: string | null;
  bahan: BahanMenu[];
};

// ---------------------------------------------------------------- kode fakta
export type JenisFakta = "G" | "I" | "L" | "E" | "M" | "X" | "Z" | "D" | "KB" | "PR" | "SY" | "BH" | "LM" | "O" | "P";
export type KodeFakta = { kode: string; label: string; jenis: JenisFakta };

export const PROGRAM = [
  { kode: "G1", nilai: "diet", label: "Program diet (menurunkan berat badan)" },
  { kode: "G2", nilai: "jaga", label: "Program menjaga berat badan" },
  { kode: "G3", nilai: "bulking", label: "Program bulking (menambah massa otot)" },
] as const;
export const KATEGORI_IMT = [
  { kode: "I1", label: "IMT kurus (< 18,5)" },
  { kode: "I2", label: "IMT normal (18,5–25,0)" },
  { kode: "I3", label: "IMT di atas normal (> 25,0)" },
] as const;
export const AKTIVITAS = [
  { kode: "L1", nilai: "rendah", label: "Aktivitas rendah (banyak duduk, jarang olahraga)" },
  { kode: "L2", nilai: "sedang", label: "Aktivitas sedang (olahraga 3–5 kali seminggu)" },
  { kode: "L3", nilai: "tinggi", label: "Aktivitas tinggi (latihan berat hampir tiap hari)" },
] as const;
export const FREKUENSI_MAKAN = [
  { kode: "M1", kali: 3, label: "Makan 3x sehari" },
  { kode: "M2", kali: 4, label: "Makan 4x sehari" },
  { kode: "M3", kali: 5, label: "Makan 5x sehari" },
] as const;
export const LATIHAN_BEBAN = [
  { kode: "X0", rutin: false, label: "Belum rutin latihan beban" },
  { kode: "X1", rutin: true, label: "Rutin latihan beban" },
] as const;

export const STRATEGI = [
  { kode: "D1", nilai: "defisit", label: "Strategi defisit kalori" },
  { kode: "D2", nilai: "pemeliharaan", label: "Strategi pemeliharaan (kalori seimbang)" },
  { kode: "D3", nilai: "surplus", label: "Strategi surplus kalori" },
] as const;
export const PORSI_KARBO = [
  { kode: "KB1", kepalan: 0.5, label: "Karbohidrat ½ kepalan per makan" },
  { kode: "KB2", kepalan: 1, label: "Karbohidrat 1 kepalan per makan" },
  { kode: "KB3", kepalan: 1.5, label: "Karbohidrat 1½ kepalan per makan" },
  { kode: "KB4", kepalan: 2, label: "Karbohidrat 2 kepalan per makan" },
] as const;
export const PORSI_PROTEIN = [
  { kode: "PR1", telapak: 1, label: "Protein (lauk) 1 telapak tangan per makan" },
  { kode: "PR2", telapak: 1.5, label: "Protein (lauk) 1½–2 telapak tangan per makan" },
] as const;
export const PORSI_MINYAK = [
  { kode: "LM1", sdt: 1, label: "Minyak maksimal 1 sdt per makan" },
  { kode: "LM2", sdt: 2, label: "Minyak maksimal 2 sdt per makan" },
] as const;
export const PROGRAM_OLAHRAGA = [
  { kode: "O1", label: "Program olahraga diet: kardio + latihan otot" },
  { kode: "O2", label: "Program olahraga jaga berat: pola dasar WHO" },
  { kode: "O3", label: "Program olahraga bulking: fokus latihan otot" },
  { kode: "O4", label: "Level latihan pemula" },
  { kode: "O5", label: "Level latihan reguler" },
] as const;

export type KodeKB = (typeof PORSI_KARBO)[number]["kode"];
export type KodePR = (typeof PORSI_PROTEIN)[number]["kode"];
export type KodeLM = (typeof PORSI_MINYAK)[number]["kode"];
export type KodeM = (typeof FREKUENSI_MAKAN)[number]["kode"];
export type Paket = { kode: string; kb: KodeKB; pr: KodePR; lm: KodeLM; m: KodeM };

// ---------------------------------------------------------------- rule
export type Kelompok = "Strategi" | "Karbohidrat" | "Protein" | "Sayur & buah" | "Minyak" | "Olahraga" | "Paket porsi";
export const KELOMPOK: Kelompok[] = ["Strategi", "Karbohidrat", "Protein", "Sayur & buah", "Minyak", "Olahraga", "Paket porsi"];

export type RuleKB = Rule & {
  kelompok: Kelompok;
  keterangan: string; // penjelasan teknis (halaman admin)
  alasan: string; // penjelasan bahasa sehari-hari (halaman "Kenapa ini?")
  sumber: string[]; // id di lib/engine/sumber.ts
};

export type BasisPengetahuan = {
  fakta: KodeFakta[];
  label: Map<string, string>;
  rules: RuleKB[];
  paket: Map<string, Paket>; // "P1" -> kombinasi
  bahan: BahanKB[]; // data gizi untuk konversi porsi (bukan bagian rule)
  menus: MenuKB[]; // ide masakan (bukan bagian rule)
};

const pecahan = (n: number) => (n === 0.5 ? "½" : n % 1 ? `${Math.floor(n)}½` : String(n));

export function bangunBasisPengetahuan(bahanList: BahanKB[] = [], menuList: MenuKB[] = []): BasisPengetahuan {
  const fakta: KodeFakta[] = [];
  const f = (jenis: JenisFakta, daftar: readonly { kode: string; label: string }[]) => daftar.forEach((x) => fakta.push({ kode: x.kode, label: x.label, jenis }));
  f("G", PROGRAM);
  f("I", KATEGORI_IMT);
  f("L", AKTIVITAS);
  f("E", KELAS_TARGET);
  f("M", FREKUENSI_MAKAN);
  f("X", LATIHAN_BEBAN);
  f("Z", [
    { kode: "Z1", label: "Pengaman: diet tidak disarankan karena IMT kurus" },
    { kode: "Z2", label: "Pengaman: bulking tidak disarankan karena IMT di atas normal" },
  ]);
  f("D", STRATEGI);
  f("KB", PORSI_KARBO);
  f("PR", PORSI_PROTEIN);
  f("SY", [{ kode: "SY1", label: "Sayur minimal 2 telapak tangan terbuka per makan" }]);
  f("BH", [{ kode: "BH1", label: "Buah minimal 1 kepalan per hari" }]);
  f("LM", PORSI_MINYAK);
  f("O", PROGRAM_OLAHRAGA);

  const rules: RuleKB[] = [];
  const tambah = (premis: Premis, konklusi: string, kelompok: Kelompok, keterangan: string, alasan: string, sumber: string[]) =>
    rules.push({ kode: `R${rules.length + 1}`, premis, konklusi, kelompok, keterangan, alasan, sumber });

  // ---------- Strategi: program + kategori IMT → strategi, termasuk rule pengaman ----------
  tambah({ dan: ["G1", { atau: ["I2", "I3"] }] }, "D1", "Strategi",
    "Diet dengan IMT normal atau di atas normal → strategi defisit kalori",
    "Kamu memilih diet dan berat badanmu normal atau di atas normal, jadi aman makan sedikit di bawah kebutuhan harian (±500 kkal) supaya berat turun pelan-pelan, sekitar 0,5–1% berat badan per minggu.",
    ["helms2014", "aha2013"]);
  tambah({ dan: ["G1", "I1"] }, "Z1", "Strategi",
    "Diet saat IMT kurus tidak disarankan (rule pengaman)",
    "Berat badanmu sudah termasuk kurus untuk tinggimu, jadi menurunkan berat lagi tidak disarankan.",
    ["kemenkes-imt"]);
  tambah("Z1", "D2", "Strategi",
    "Rule pengaman Z1 → strategi pemeliharaan",
    "Karena itu porsimu disusun untuk menjaga berat badan, bukan menurunkannya.",
    ["kemenkes-imt"]);
  tambah("G2", "D2", "Strategi",
    "Jaga berat → strategi pemeliharaan",
    "Kamu ingin menjaga berat badan, jadi porsimu disusun supaya kalori yang masuk kira-kira sama dengan yang dipakai tubuh.",
    ["fiastuti"]);
  tambah({ dan: ["G3", { atau: ["I1", "I2"] }] }, "D3", "Strategi",
    "Bulking dengan IMT kurus atau normal → strategi surplus kalori",
    "Kamu ingin menambah otot dan berat badanmu kurus atau normal, jadi kamu perlu makan sedikit di atas kebutuhan harian (±10%) supaya ada bahan untuk membentuk otot.",
    ["iraki2019"]);
  tambah({ dan: ["G3", "I3"] }, "Z2", "Strategi",
    "Bulking saat IMT di atas normal tidak disarankan (rule pengaman)",
    "Berat badanmu sudah di atas normal, jadi menambah berat lagi tidak disarankan.",
    ["kemenkes-imt"]);
  tambah("Z2", "D2", "Strategi",
    "Rule pengaman Z2 → strategi pemeliharaan",
    "Karena itu porsimu disusun untuk menjaga berat badan. Latihan beban tetap bisa membentuk otot.",
    ["kemenkes-imt"]);

  // ---------- Karbohidrat ----------
  tambah({ dan: ["D1", "E1"] }, "KB1", "Karbohidrat",
    "Defisit dengan target < 1.800 kkal → karbohidrat ½ kepalan",
    "Kamu sedang diet dan kebutuhan energimu kecil (di bawah 1.800 kkal), jadi nasi cukup setengah kepalan tangan tiap makan.",
    ["aderai"]);
  tambah({ dan: ["D1", { atau: ["E2", "E3"] }] }, "KB2", "Karbohidrat",
    "Defisit dengan target ≥ 1.800 kkal → karbohidrat 1 kepalan",
    "Kamu sedang diet, tapi kebutuhan energimu cukup besar, jadi nasi boleh sampai 1 kepalan tangan tiap makan, tidak lebih.",
    ["fiastuti"]);
  tambah("D2", "KB2", "Karbohidrat",
    "Pemeliharaan → karbohidrat 1 kepalan",
    "Untuk menjaga berat, nasi cukup 1 kepalan tangan tiap makan, sesuai batas saran dokter gizi.",
    ["fiastuti"]);
  tambah({ dan: ["D3", { atau: ["E1", "E2"] }] }, "KB3", "Karbohidrat",
    "Surplus dengan target ≤ 2.500 kkal → karbohidrat 1½ kepalan",
    "Kamu sedang bulking, jadi nasi ditambah jadi 1½ kepalan tiap makan supaya ada tenaga untuk latihan dan menambah otot.",
    ["aderai"]);
  tambah({ dan: ["D3", "E3"] }, "KB4", "Karbohidrat",
    "Surplus dengan target > 2.500 kkal → karbohidrat 2 kepalan",
    "Kamu sedang bulking dan kebutuhan energimu besar (di atas 2.500 kkal), jadi nasi 2 kepalan tiap makan.",
    ["aderai"]);

  // ---------- Protein (PR1 dan PR2 tidak pernah muncul bersamaan) ----------
  tambah({ dan: [{ atau: ["D1", "D2", "D3"] }, { atau: ["E1", "E2"] }, "X0"] }, "PR1", "Protein",
    "Target ≤ 2.500 kkal dan belum rutin latihan beban → lauk 1 telapak",
    "Lauk seukuran 1 telapak tangan (tanpa jari) tiap makan sudah cukup untuk kebutuhan proteinmu.",
    ["fiastuti", "aderai"]);
  tambah({ dan: [{ atau: ["D1", "D2"] }, { atau: ["E1", "E2"] }, "X1"] }, "PR1", "Protein",
    "Bukan surplus, target ≤ 2.500 kkal, rutin latihan beban → lauk 1 telapak",
    "Kamu rutin latihan beban, tapi tidak sedang bulking. Lauk 1 telapak tangan di setiap makan sudah cukup, asal makannya teratur.",
    ["aderai", "helms2014"]);
  tambah("E3", "PR2", "Protein",
    "Target > 2.500 kkal → lauk 1½–2 telapak",
    "Kebutuhan energimu besar (di atas 2.500 kkal), jadi lauk ditambah jadi 1½–2 telapak tangan supaya protein harian tercapai.",
    ["morton2018", "aderai"]);
  tambah({ dan: ["D3", "X1"] }, "PR2", "Protein",
    "Surplus dan rutin latihan beban → lauk 1½–2 telapak",
    "Kamu bulking dan rutin latihan beban, jadi lauk 1½–2 telapak tangan untuk membangun otot (protein sekitar 1,6–2,2 g per kg berat badan sehari).",
    ["morton2018", "jager2017"]);

  // ---------- Sayur & buah ----------
  tambah({ atau: ["D1", "D2", "D3"] }, "SY1", "Sayur & buah",
    "Semua strategi → sayur 2 telapak terbuka",
    "Apa pun programmu, isi piring dengan sayur minimal 2 telapak tangan terbuka. Boleh lebih, sayur bikin kenyang tapi rendah kalori.",
    ["fiastuti", "aderai"]);
  tambah({ atau: ["D1", "D2", "D3"] }, "BH1", "Sayur & buah",
    "Semua strategi → buah 1 kepalan per hari",
    "Makan buah minimal 1 kepalan tangan sehari.",
    ["fiastuti"]);

  // ---------- Minyak ----------
  tambah("D1", "LM1", "Minyak",
    "Defisit → minyak maksimal 1 sdt per makan",
    "Saat diet, minyak paling banyak 1 sendok teh tiap makan. Minyak goreng dan gula pasir adalah musuh utama diet, jadi pilih rebus, kukus, atau tumis sedikit minyak.",
    ["aderai-detik", "fiastuti"]);
  tambah({ atau: ["D2", "D3"] }, "LM2", "Minyak",
    "Pemeliharaan atau surplus → minyak maksimal 2 sdt per makan",
    "Minyak paling banyak 2 sendok teh tiap makan supaya lemak harian tetap dalam batas pedoman gizi seimbang.",
    ["permenkes41"]);

  // ---------- Olahraga ----------
  tambah("D1", "O1", "Olahraga", "Defisit → program kardio + latihan otot",
    "Karena kamu diet, olahraganya kardio untuk membakar kalori ditambah latihan otot supaya yang turun lemak, bukan otot.", ["who2020"]);
  tambah("D2", "O2", "Olahraga", "Pemeliharaan → program pola dasar WHO",
    "Untuk menjaga berat, cukup ikuti pola dasar WHO: 150 menit kardio seminggu dan latihan otot 2 hari.", ["who2020"]);
  tambah("D3", "O3", "Olahraga", "Surplus → program fokus latihan otot",
    "Karena kamu bulking, latihan otot 4 hari seminggu supaya kalori tambahan dipakai membentuk otot. Kardio cukup jalan kaki.", ["who2020"]);
  tambah("X0", "O4", "Olahraga", "Belum rutin latihan beban → level pemula",
    "Kamu belum rutin latihan beban, jadi mulai dari gerakan versi mudah dan durasi lebih pendek.", ["who2020"]);
  tambah("X1", "O5", "Olahraga", "Rutin latihan beban → level reguler",
    "Kamu sudah rutin latihan beban, jadi langsung pakai gerakan dan jumlah set versi reguler.", ["who2020"]);

  // ---------- Paket porsi akhir P = KB × PR × LM × M ----------
  // Hanya kombinasi yang bisa dicapai rule di atas yang dibuat rule-nya (dicek dengan menelusuri semua kombinasi premis).
  const tercapai = kombinasiTercapai(rules);
  const paket = new Map<string, Paket>();
  for (const kb of PORSI_KARBO)
    for (const pr of PORSI_PROTEIN)
      for (const lm of PORSI_MINYAK)
        for (const m of FREKUENSI_MAKAN) {
          if (!tercapai.has(`${kb.kode}|${pr.kode}|${lm.kode}|${m.kode}`)) continue;
          const kode = `P${paket.size + 1}`;
          paket.set(kode, { kode, kb: kb.kode, pr: pr.kode, lm: lm.kode, m: m.kode });
          const label = `Paket porsi: nasi ${pecahan(kb.kepalan)} kepalan, lauk ${pr.kode === "PR1" ? "1" : "1½–2"} telapak, minyak maks. ${lm.sdt} sdt, makan ${m.kali}x`;
          fakta.push({ kode, label, jenis: "P" });
          tambah({ dan: [kb.kode, pr.kode, lm.kode, m.kode] }, kode, "Paket porsi",
            `${kb.label}, ${pr.label.toLowerCase()}, ${lm.label.toLowerCase()}, ${m.label.toLowerCase()} → ${kode}`,
            `Semua takaran di atas digabung menjadi satu isi piring untuk ${m.kali} kali makan sehari. Cukup pakai tangan atau alat makan di rumah, tidak perlu menimbang terus.`,
            ["fiastuti", "aderai", "igus"]);
        }

  return { fakta, label: new Map(fakta.map((x) => [x.kode, x.label])), rules, paket, bahan: bahanList, menus: menuList };
}

/** Semua kombinasi premis user yang mungkin (G × I × E × M × X). L tidak dipakai rule sehingga tidak ikut. */
export function semuaKombinasiPremis(): string[][] {
  const hasil: string[][] = [];
  for (const g of PROGRAM) for (const i of KATEGORI_IMT) for (const e of KELAS_TARGET) for (const m of FREKUENSI_MAKAN) for (const x of LATIHAN_BEBAN)
    hasil.push([g.kode, i.kode, e.kode, m.kode, x.kode]);
  return hasil;
}

/** Penutupan (closure) rule dengan cara biasa: ulangi semua rule sampai tidak ada fakta baru. */
export function closure(rules: Rule[], faktaAwal: string[]) {
  const fakta = new Set(faktaAwal);
  for (let ubah = true; ubah; ) {
    ubah = false;
    for (const r of rules) if (!fakta.has(r.konklusi) && cekPremis(r.premis, fakta)) { fakta.add(r.konklusi); ubah = true; }
  }
  return fakta;
}

function kombinasiTercapai(rules: Rule[]) {
  const hasil = new Set<string>();
  for (const premis of semuaKombinasiPremis()) {
    const fk = closure(rules, premis);
    const ambil = (daftar: readonly { kode: string }[]) => daftar.filter((x) => fk.has(x.kode)).map((x) => x.kode);
    for (const kb of ambil(PORSI_KARBO)) for (const pr of ambil(PORSI_PROTEIN)) for (const lm of ambil(PORSI_MINYAK)) for (const m of ambil(FREKUENSI_MAKAN))
      hasil.add(`${kb}|${pr}|${lm}|${m}`);
  }
  return hasil;
}

// ---------------------------------------------------------------- tree rule base
export type SimpulRule = {
  kode: string; // kode fakta, atau kode rule jika jenis "rule"
  label: string;
  jenis: "fakta" | "rule";
  rule?: string; // rule yang menghasilkan fakta ini (jika hanya satu)
  ulang?: boolean;
  anak: SimpulRule[];
};

/**
 * Tree rule base untuk satu konklusi (mis. P1), seperti tahap "Membuat Tree Berdasarkan Rule Base".
 * Jika satu fakta bisa dihasilkan beberapa rule (mis. D2 dari R3 atau R4), setiap rule menjadi cabang "atau".
 */
export function pohonRule(bp: BasisPengetahuan, kode: string): SimpulRule {
  const sudah = new Set<string>();
  const premisAtom = (p: Premis): string[] => (typeof p === "string" ? [p] : [...new Set(("dan" in p ? p.dan : p.atau).flatMap(premisAtom))]);
  function bangun(k: string): SimpulRule {
    const daftar = bp.rules.filter((r) => r.konklusi === k);
    const label = bp.label.get(k) ?? k;
    if (daftar.length === 0) return { kode: k, label, jenis: "fakta", anak: [] };
    if (sudah.has(k)) return { kode: k, label, jenis: "fakta", rule: daftar.map((r) => r.kode).join("/"), ulang: true, anak: [] };
    sudah.add(k);
    if (daftar.length === 1) return { kode: k, label, jenis: "fakta", rule: daftar[0].kode, anak: premisAtom(daftar[0].premis).map(bangun) };
    return {
      kode: k, label, jenis: "fakta",
      anak: daftar.map((r) => ({ kode: r.kode, label: r.keterangan, jenis: "rule" as const, anak: premisAtom(r.premis).map(bangun) })),
    };
  }
  return bangun(kode);
}
