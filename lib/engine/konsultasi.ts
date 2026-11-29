// Menjalankan konsultasi: input pengguna → fakta → forward chaining → hasil yang siap ditampilkan.

import { atomPremis, forwardChaining, type HasilFC } from "./forward-chaining";
import { AKTIVITAS, BUDGET, KELAS, TUJUAN, WAKTU, kelasEnergi, subgoalWaktu, type BahanMenu, type BasisPengetahuan, type MenuKB } from "./basis-pengetahuan";
import { susunProgram, type ProgramLatihan } from "./olahraga";
import { CAMILAN, type Camilan, type KodeCamilan } from "./camilan";
import { giziMenu, hitungImt, kategoriImt, targetHarian, type GiziPorsi, type Profil, type Strategi } from "./gizi";

export type InputPengguna = {
  profil: Profil;
  bahanTersedia: number[]; // id bahan
  bolehBelanja: boolean;
  budget: number; // 5000 | 10000 | 20000
  waktuMaks: number; // 15 | 30 | 45 | 60
};

export type Ringkasan = {
  imt: number;
  kategoriImt: string;
  strategi: Strategi;
  peringatan: string[];
  tdee: number;
  targetKalori: number;
  targetProtein: number;
  kaloriDibatasi: boolean; // target dinaikkan ke batas minimum aman
};

export type RencanaMakan = {
  waktu: "Sarapan" | "Makan siang" | "Makan malam";
  menu: Rekomendasi;
  porsi: number;
  energi: number;
  protein: number;
}[];

export type ItemBelanja = { bahanId: number; nama: string; ikon: string; jumlah: number; satuan: string; biaya: number; kelas: string };

export type Rekomendasi = {
  menu: MenuKB;
  kode: string;
  bahanAda: BahanMenu[];
  daftarBelanja: ItemBelanja[];
  biayaBelanja: number;
  sisaBudget: number;
  gizi: GiziPorsi; // per porsi
  ruleTerkait: string[]; // rule yang terpicu dan membentuk kesimpulan menu ini, urut sesuai iterasi
};

export type JenisTolak = "bahan" | "budget" | "waktu" | "gizi";
/** lolosRule = konklusi P tercapai lewat forward chaining, tetapi ditolak pada pemeriksaan total biaya. */
export type TidakLolos = { menu: MenuKB; kode: string; jenis: JenisTolak; alasan: string[]; lolosRule?: boolean };

export type Saran = { teks: string; ubah: Partial<Pick<InputPengguna, "bolehBelanja" | "budget" | "waktuMaks">> };

export type HasilKonsultasi = {
  input: InputPengguna;
  ringkasan: Ringkasan;
  faktaUser: string[];
  fc: HasilFC;
  rekomendasi: Rekomendasi[];
  rencana: {
    menu: RencanaMakan;
    camilan: Camilan[];
    jenisCamilan: KodeCamilan;
    totalEnergi: number;
    totalProtein: number;
    saranTambahan: string | null;
  } | null;
  tidakLolos: TidakLolos[];
  saran: Saran | null;
  olahraga: ProgramLatihan;
};

/** Mengubah input pengguna menjadi kode fakta (langkah 1 algoritma). */
export function faktaDariInput(bp: BasisPengetahuan, input: InputPengguna): string[] {
  const f: string[] = [];
  f.push(TUJUAN.find((t) => t.nilai === input.profil.tujuan)!.kode);
  f.push(kategoriImt(hitungImt(input.profil.bb, input.profil.tb)).kode);
  f.push(AKTIVITAS.find((a) => a.nilai === input.profil.aktivitas)!.kode);
  f.push(...input.bahanTersedia.map((id) => bp.kodeBahan.get(id)).filter((x): x is string => !!x));
  if (input.bolehBelanja) {
    f.push("B1");
    const b = BUDGET.find((x) => x.nilai === input.budget);
    if (b) f.push(b.kode);
  }
  const w = WAKTU.find((x) => x.menit === input.waktuMaks);
  if (w) f.push(w.kode);
  return f;
}

const rupiah = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");

export function konsultasi(bp: BasisPengetahuan, input: InputPengguna): HasilKonsultasi {
  const faktaUser = faktaDariInput(bp, input);
  const fc = forwardChaining(bp.rules, faktaUser);
  const fakta = new Set(fc.fakta);
  const tersedia = new Set(input.bahanTersedia);

  // Strategi gizi hasil inferensi (D1–D3) dan peringatan dari rule pengaman (Z1–Z2)
  const strategi: Strategi = fakta.has("D1") ? "defisit" : fakta.has("D3") ? "surplus" : "pemeliharaan";
  const peringatan = [
    ...(fakta.has("Z1") ? ["IMT kamu termasuk kurus, jadi cutting tidak disarankan. Sistem memakai strategi menjaga berat badan."] : []),
    ...(fakta.has("Z2") ? ["IMT kamu di atas normal, jadi bulking tidak disarankan. Sistem memakai strategi menjaga berat badan."] : []),
  ];
  const imt = hitungImt(input.profil.bb, input.profil.tb);
  const target = targetHarian(input.profil, strategi);
  const ringkasan: Ringkasan = {
    imt, kategoriImt: kategoriImt(imt).label, strategi, peringatan,
    tdee: target.tdee, targetKalori: target.kalori, targetProtein: target.protein, kaloriDibatasi: target.dibatasi,
  };

  // Rule yang menghasilkan setiap konklusi (dipakai untuk menelusuri alasan)
  const ruleUntuk = new Map<string, (typeof bp.rules)[number]>();
  for (const it of fc.iterasi) if (it.k) ruleUntuk.set(it.k, bp.rules.find((r) => r.kode === it.r)!);
  const urutanIterasi = new Map(fc.iterasi.filter((i) => i.k).map((i) => [i.r, i.no]));

  function telusuri(kode: string, hasil = new Set<string>()) {
    const r = ruleUntuk.get(kode);
    if (!r || hasil.has(r.kode)) return hasil;
    hasil.add(r.kode);
    for (const a of atomPremis(r.premis)) if (fakta.has(a)) telusuri(a, hasil);
    return hasil;
  }

  const rekomendasi: Rekomendasi[] = [];
  const tidakLolos: TidakLolos[] = [];

  for (const menu of bp.menus) {
    const kode = bp.kodeMenu.get(menu.id)!;
    const utama = menu.bahan.filter((b) => b.peran === "utama");
    const bahanAda = utama.filter((b) => tersedia.has(b.bahanId));
    const kurang = utama.filter((b) => !tersedia.has(b.bahanId));
    const gizi = giziMenu(menu);

    if (fakta.has(kode)) {
      const daftarBelanja = kurang.map((b) => ({
        bahanId: b.bahanId, nama: b.nama, ikon: b.ikon, jumlah: b.jumlah, satuan: b.satuan, biaya: Math.round(b.jumlah * b.hargaSatuan), kelas: b.kelasHarga,
      }));
      const biayaBelanja = daftarBelanja.reduce((t, x) => t + x.biaya, 0);
      // Pemeriksaan setelah inferensi: rule belanja (S1–S3) memastikan setiap bahan masuk kelas budget,
      // tetapi total belanja beberapa bahan bisa tetap melebihi budget. Menu seperti ini tidak direkomendasikan.
      if (biayaBelanja > (input.bolehBelanja ? input.budget : 0)) {
        tidakLolos.push({
          menu, kode, jenis: "budget",
          alasan: [`Total belanja ${daftarBelanja.map((d) => d.nama.toLowerCase()).join(", ")} ${rupiah(biayaBelanja)}, melebihi budget ${rupiah(input.budget)}.`],
          lolosRule: true,
        });
        continue;
      }
      rekomendasi.push({
        menu, kode, bahanAda, daftarBelanja, biayaBelanja,
        sisaBudget: input.bolehBelanja ? input.budget - biayaBelanja : 0,
        gizi,
        ruleTerkait: [...telusuri(kode)].sort((a, b) => (urutanIterasi.get(a) ?? 0) - (urutanIterasi.get(b) ?? 0)),
      });
    } else if (bahanAda.some((b) => b.kategori !== "Bumbu")) {
      // Menu relevan (memakai bahan user) tetapi tidak lolos: jelaskan premis yang tidak terpenuhi.
      // Kelas energi dicek lebih dulu: jika tidak sesuai strategi, mengubah bahan/budget/waktu tidak akan membuatnya lolos.
      const alasan: string[] = [];
      let jenis: JenisTolak | null = null;
      const kelas = kelasEnergi(gizi.energi);
      if (!fakta.has(kelas.kode)) {
        alasan.push(`Energinya ±${gizi.energi} kkal per porsi (kelas ${kelas.label}), kurang sesuai untuk strategi ${strategi}.`);
        jenis = "gizi";
      }
      for (const b of kurang) {
        if (fakta.has(bp.kodeBahan.get(b.bahanId)!.replace("A", "K"))) continue;
        if (!input.bolehBelanja) {
          alasan.push(`${b.nama} belum ada dan kamu memilih tidak belanja.`);
          jenis ??= "bahan";
        } else {
          alasan.push(`${b.nama} termasuk bahan ${b.kelasHarga}, perlu budget minimal ${rupiah(KELAS[b.kelasHarga].budgetMin)}.`);
          jenis ??= "budget";
        }
      }
      if (!fakta.has(subgoalWaktu(menu.waktuMasak))) {
        alasan.push(`Butuh ${menu.waktuMasak} menit, batasmu ${input.waktuMaks} menit.`);
        jenis ??= "waktu";
      }
      tidakLolos.push({ menu, kode, jenis: jenis ?? "bahan", alasan });
    }
  }

  // Urutan: paling banyak memakai bahan milik user, paling sedikit belanja, lalu yang paling cocok
  // dengan strategi gizi (defisit: protein per kalori tertinggi; surplus/pemeliharaan: protein tertinggi),
  // lalu biaya termurah dan waktu tercepat.
  const skorGizi = (r: Rekomendasi) => (strategi === "defisit" ? r.gizi.protein / Math.max(1, r.gizi.energi) : r.gizi.protein);
  rekomendasi.sort(
    (a, b) =>
      b.bahanAda.length - a.bahanAda.length ||
      a.daftarBelanja.length - b.daftarBelanja.length ||
      skorGizi(b) - skorGizi(a) ||
      a.biayaBelanja - b.biayaBelanja ||
      a.menu.waktuMasak - b.menu.waktuMasak,
  );

  return {
    input, ringkasan, faktaUser, fc, rekomendasi,
    rencana: susunRencana(rekomendasi, ringkasan, (["C1", "C2", "C3"] as const).find((c) => fakta.has(c)) ?? "C2"),
    tidakLolos,
    // saran hanya dari menu yang energinya sesuai strategi (tujuan tidak disarankan untuk diganti)
    saran: rekomendasi.length ? null : buatSaran(tidakLolos.filter((t) => t.jenis !== "gizi"), input),
    // Program olahraga dari konklusi O1–O3 (program) dan O4–O5 (level)
    olahraga: susunProgram(
      fakta.has("O1") ? "O1" : fakta.has("O3") ? "O3" : "O2",
      fakta.has("O4") ? "O4" : "O5",
      input.profil.bb,
    ),
  };
}

/**
 * Rencana makan sehari (bukan bagian rule): pilih 3 menu berbeda dari hasil rekomendasi beserta porsinya
 * (1, 1½, atau 2), lalu tambahkan camilan sesuai konklusi C1–C3 jika total energi masih kurang dari target.
 * Kombinasi yang dipilih adalah yang total energinya paling dekat dengan target, dengan bobot tambahan
 * untuk memenuhi target protein, sedikit penalti per camilan (makan utama didahulukan), dan penalti jika
 * lauk utama yang sama dipakai berulang atau telur lebih dari 4 butir sehari (supaya menu bervariasi).
 */
function susunRencana(rek: Rekomendasi[], r: Ringkasan, jenis: KodeCamilan): HasilKonsultasi["rencana"] {
  const kandidat = rek.slice(0, 10);
  if (kandidat.length === 0) return null;
  const PORSI = [1, 1.5, 2];
  const WAKTU_MAKAN = ["Sarapan", "Makan siang", "Makan malam"] as const;
  const n = Math.min(3, kandidat.length);
  const bolehCamilan = CAMILAN.filter((c) => c.cocok.includes(jenis));
  const maksCamilan = jenis === "C3" ? 3 : 2;

  /** Camilan untuk menutup sisa energi: protein tertinggi yang tidak melewati sisa terlalu jauh. */
  function isiCamilan(sisa: number, telurMenu: number) {
    const dipilih: Camilan[] = [];
    while (sisa > 100 && dipilih.length < maksCamilan) {
      const cocok = bolehCamilan
        // camilan berbasis telur tidak dipakai jika menu hari itu sudah memakai ≥ 3 butir telur
        .filter((c) => !dipilih.includes(c) && c.energi <= sisa + 60 && !(telurMenu >= 3 && /telur/i.test(c.nama)))
        // bulking: utamakan yang padat energi; lainnya: utamakan protein
        .sort((a, b) => (jenis === "C3" ? b.energi - a.energi || b.protein - a.protein : b.protein - a.protein || b.energi - a.energi))[0];
      if (!cocok) break;
      dipilih.push(cocok);
      sisa -= cocok.energi;
    }
    return dipilih;
  }

  let terbaik: { pilih: [Rekomendasi, number][]; camilan: Camilan[]; skor: number } | null = null;
  const evaluasi = (pilih: [Rekomendasi, number][]) => {
    const e = pilih.reduce((t, [m, p]) => t + m.gizi.energi * p, 0);
    const pr = pilih.reduce((t, [m, p]) => t + m.gizi.protein * p, 0);
    // variasi: lauk utama yang sama di beberapa menu dan telur berlebihan diberi penalti
    const lauk = pilih.flatMap(([m]) => m.menu.bahan.filter((b) => b.peran === "utama" && b.kategori === "Lauk").map((b) => b.bahanId));
    const laukKembar = lauk.length - new Set(lauk).size;
    const telur = pilih.reduce((t, [m, p]) => t + m.menu.bahan.filter((b) => b.peran === "utama" && /telur/i.test(b.nama)).reduce((x, b) => x + b.jumlah * p, 0), 0);
    const camilan = isiCamilan(r.targetKalori - e, telur);
    const eTotal = e + camilan.reduce((t, c) => t + c.energi, 0);
    const prTotal = pr + camilan.reduce((t, c) => t + c.protein, 0);
    const skor =
      Math.abs(r.targetKalori - eTotal) + Math.max(0, r.targetProtein - prTotal) * 8 + camilan.length * 40 +
      laukKembar * 150 + Math.max(0, telur - 4) * 120;
    if (!terbaik || skor < terbaik.skor) terbaik = { pilih: [...pilih], camilan, skor };
  };
  const cari = (mulai: number, pilih: [Rekomendasi, number][]) => {
    if (pilih.length === n) return evaluasi(pilih);
    for (let i = mulai; i < kandidat.length; i++) for (const p of PORSI) cari(i + 1, [...pilih, [kandidat[i], p]]);
  };
  cari(0, []);

  const { pilih, camilan } = terbaik!;
  const menu: RencanaMakan = pilih.map(([m, p], i) => ({
    waktu: WAKTU_MAKAN[i], menu: m, porsi: p,
    energi: Math.round(m.gizi.energi * p), protein: Math.round(m.gizi.protein * p),
  }));
  const totalEnergi = menu.reduce((t, x) => t + x.energi, 0) + camilan.reduce((t, c) => t + c.energi, 0);
  const totalProtein = Math.round(menu.reduce((t, x) => t + x.protein, 0) + camilan.reduce((t, c) => t + c.protein, 0));
  const kurang = r.targetKalori - totalEnergi;
  const saranTambahan =
    kurang > 150
      ? `Masih kurang ±${kurang} kkal. Tambah ${Math.max(1, Math.round(kurang / 175))} porsi nasi (±175 kkal per porsi) atau camilan lain dari daftar.`
      : kurang < -150
        ? `Lebih ±${-kurang} kkal dari target. Kurangi porsi nasi atau lewati camilan.`
        : null;
  return { menu, camilan, jenisCamilan: jenis, totalEnergi, totalProtein, saranTambahan };
}

export type SimpulPohon = { kode: string; label: string; rule?: string; anak: SimpulPohon[] };

/** Pohon penalaran: kesimpulan → rule → fakta pendukung, sampai ke fakta dari user. */
export function pohonPenalaran(bp: BasisPengetahuan, hasil: HasilKonsultasi, kode: string): SimpulPohon {
  const fakta = new Set(hasil.fc.fakta);
  const ruleUntuk = new Map<string, string>();
  for (const it of hasil.fc.iterasi) if (it.k) ruleUntuk.set(it.k, it.r);

  function bangun(k: string, jalur: Set<string>): SimpulPohon {
    const r = ruleUntuk.get(k);
    const rule = r ? bp.rules.find((x) => x.kode === r) : undefined;
    const anak =
      rule && !jalur.has(k)
        ? atomPremis(rule.premis).filter((a) => fakta.has(a)).map((a) => bangun(a, new Set([...jalur, k])))
        : [];
    return { kode: k, label: bp.label.get(k) ?? k, rule: r, anak };
  }
  return bangun(kode, new Set());
}

/** Saran perubahan input yang paling sedikit agar ada menu yang lolos. */
function buatSaran(tidakLolos: TidakLolos[], input: InputPengguna): Saran | null {
  if (tidakLolos.length === 0) return null;

  const opsi = tidakLolos.map(({ menu }) => {
    const ubah: Saran["ubah"] = {};
    const langkah: string[] = [];
    const kurang = menu.bahan.filter((b) => b.peran === "utama" && !input.bahanTersedia.includes(b.bahanId));
    if (kurang.length) {
      // budget yang dibutuhkan: cukup untuk kelas harga setiap bahan dan untuk total belanjanya
      const total = kurang.reduce((t, b) => t + b.jumlah * b.hargaSatuan, 0);
      const minKelas = Math.max(...kurang.map((b) => KELAS[b.kelasHarga].budgetMin));
      const budgetPerlu = BUDGET.find((x) => x.nilai >= minKelas && x.nilai >= total)?.nilai;
      if (!budgetPerlu) return null; // belanjanya melebihi budget terbesar
      if (!input.bolehBelanja) {
        ubah.bolehBelanja = true;
        langkah.push("izinkan belanja");
      }
      if (!input.bolehBelanja || input.budget < budgetPerlu) {
        ubah.budget = Math.max(budgetPerlu, input.bolehBelanja ? input.budget : 0);
        langkah.push(`pilih budget s.d. ${rupiah(ubah.budget)}`);
      }
    }
    if (menu.waktuMasak > input.waktuMaks) {
      ubah.waktuMaks = WAKTU.find((w) => menu.waktuMasak <= w.menit)?.menit ?? 60;
      langkah.push(`naikkan waktu masak menjadi ${ubah.waktuMaks} menit`);
    }
    return { menu, ubah, langkah };
  }).filter((o): o is NonNullable<typeof o> => o !== null);
  if (opsi.length === 0) return null;
  opsi.sort((a, b) => a.langkah.length - b.langkah.length || a.menu.waktuMasak - b.menu.waktuMasak);
  const o = opsi[0];
  const aksi = o.langkah.join(", lalu ");
  return { teks: `${aksi.charAt(0).toUpperCase() + aksi.slice(1)}, maka ${o.menu.nama} bisa direkomendasikan.`, ubah: o.ubah };
}
