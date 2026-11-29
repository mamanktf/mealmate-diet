// Pengujian mesin inferensi tanpa database.
// Jalankan: npm run test:engine
//
// Bagian 1: contoh dari slide SBP Pertemuan 9 (kasus mata), untuk membuktikan algoritma Queue Q sama dengan materi.
// Bagian 2: skenario MealMate memakai data contoh di prisma/data.ts.

import { forwardChaining, tulisRule, type Rule } from "../lib/engine/forward-chaining";
import { konsultasi, type InputPengguna } from "../lib/engine/konsultasi";
import type { Profil } from "../lib/engine/gizi";
import { ambilBasisPengetahuan, ambilSemuaBahan } from "../lib/data";

// Profil netral (IMT normal, menjaga berat) supaya skenario bahan/budget/waktu tidak terpengaruh strategi gizi
const PROFIL: Profil = { jk: "L", umur: 21, bb: 65, tb: 170, aktivitas: "sedang", tujuan: "jaga" };
const masuk = (x: Omit<InputPengguna, "profil">, profil: Partial<Profil> = {}): InputPengguna => ({ profil: { ...PROFIL, ...profil }, ...x });

let lulus = 0, gagal = 0;
function cek(nama: string, kondisi: boolean) {
  console.log(`  ${kondisi ? "✓" : "✗"} ${nama}`);
  kondisi ? lulus++ : gagal++;
}
function cetakIterasi(h: ReturnType<typeof forwardChaining>, maks = 999) {
  console.log("    No  Q                              R     K");
  for (const it of h.iterasi.slice(0, maks)) {
    const q = it.q.join(", ");
    console.log(`    ${String(it.no).padEnd(3)} ${(q.length > 30 ? q.slice(0, 27) + "..." : q).padEnd(30)} ${it.r.padEnd(5)} ${it.k ?? "-"}`);
  }
}

// ---------------- Bagian 1: contoh slide ----------------
console.log("\nContoh slide Pertemuan 9 (fakta A2, A4, A5)");
const ruleSlide: Rule[] = [
  { kode: "R1", premis: "A1", konklusi: "P1" },
  { kode: "R2", premis: "A2", konklusi: "P2" },
  { kode: "R3", premis: { dan: [{ atau: ["A2", "A6"] }, "A7"] }, konklusi: "P3" },
  { kode: "R4", premis: { dan: ["A3", "A4", "A5"] }, konklusi: "P4" },
  { kode: "R5", premis: { dan: [{ atau: ["P1", "P2"] }, "A4"] }, konklusi: "P4" },
];
ruleSlide.forEach((r) => console.log("    " + tulisRule(r)));
const slide = forwardChaining(ruleSlide, ["A2", "A4", "A5"]);
cetakIterasi(slide);
console.log("    Fakta akhir:", slide.fakta.join(", "));
cek("konklusi akhir P2 dan P4 (sama dengan slide)", slide.konklusiBaru.join(",") === "P2,P4");
cek("R2 menghasilkan P2, R4 tidak terpenuhi, R5 menghasilkan P4", (() => {
  const k = Object.fromEntries(slide.iterasi.map((i) => [i.r, i.k]));
  return k.R2 === "P2" && k.R4 === null && k.R5 === "P4";
})());
console.log("    Catatan: R3 ikut masuk Q karena premisnya memakai A2 (sesuai langkah 2), tetapi tidak terpenuhi karena A7 tidak ada.");

// ---------------- Bagian 2: MealMate ----------------
async function main() {
  const bp = await ambilBasisPengetahuan();
  const bahan = await ambilSemuaBahan();
  const id = (nama: string) => bahan.find((b) => b.nama === nama)!.id;

  console.log(`\nBasis pengetahuan MealMate: ${bp.fakta.length} kode fakta, ${bp.rules.length} rule`);
  bp.rules.slice(0, 8).forEach((r) => console.log("    " + tulisRule(r) + "   // " + r.keterangan));
  console.log("    ...");
  console.log("    " + tulisRule(bp.rules.find((r) => r.konklusi === "P1")!) + "   // " + bp.menus[0].nama);

  console.log("\nSkenario utama: nasi + tempe + kecap, boleh belanja, budget s.d. Rp5.000, waktu 30 menit");
  const h = konsultasi(bp, masuk({ bahanTersedia: [id("Nasi"), id("Tempe"), id("Kecap")], bolehBelanja: true, budget: 5000, waktuMaks: 30 }));
  console.log("    Fakta user:", h.faktaUser.join(", "), "| Q awal:", h.fc.qAwal.length, "rule | iterasi:", h.fc.iterasi.length);
  cetakIterasi(h.fc, 12);
  console.log("    ...");
  console.log("    Konklusi menu:", h.rekomendasi.map((r) => `${r.kode} ${r.menu.nama}`).join(", "));
  cek("rekomendasi utama = Nasi Orek Tempe & Timun", h.rekomendasi[0]?.menu.nama === "Nasi Orek Tempe & Timun");
  cek("daftar belanja = timun 50 g Rp500", h.rekomendasi[0]?.daftarBelanja.map((d) => `${d.nama}:${d.jumlah}:${d.biaya}`).join() === "Timun:50:500");
  cek("menu ayam tidak lolos karena budget (ayam bahan sedang)", h.tidakLolos.every((t) => !t.menu.bahan.some((b) => b.nama === "Ayam") || t.jenis === "budget"));
  cek("alasan rekomendasi utama ditelusuri sampai rule strategi, waktu, belanja, bahan, menu", (() => {
    const kel = new Set(h.rekomendasi[0].ruleTerkait.map((k) => bp.rules.find((r) => r.kode === k)!.kelompok));
    return ["Strategi", "Waktu", "Belanja", "Bahan", "Menu"].every((x) => kel.has(x));
  })());

  console.log("\nSkenario pengujian");
  const s1 = konsultasi(bp, masuk({ bahanTersedia: [id("Nasi"), id("Telur"), id("Kangkung")], bolehBelanja: false, budget: 5000, waktuMaks: 30 }));
  cek("1. bahan lengkap tanpa belanja → Nasi Telur Rebus & Tumis Kangkung, biaya Rp0", s1.rekomendasi[0]?.menu.nama === "Nasi Telur Rebus & Tumis Kangkung" && s1.rekomendasi[0].biayaBelanja === 0);
  cek("2. bahan kurang + boleh belanja → ada daftar belanja", h.rekomendasi[0].daftarBelanja.length > 0);
  const s3 = konsultasi(bp, masuk({ bahanTersedia: [id("Nasi"), id("Tempe"), id("Kecap")], bolehBelanja: false, budget: 10000, waktuMaks: 30 }));
  cek("3. tidak boleh belanja → orek tempe tidak lolos karena bahan (timun)", s3.tidakLolos.some((t) => t.menu.nama === "Nasi Orek Tempe & Timun" && t.jenis === "bahan"));
  const s4 = konsultasi(bp, masuk({ bahanTersedia: [id("Nasi"), id("Timun")], bolehBelanja: true, budget: 5000, waktuMaks: 30 }));
  cek("4. budget s.d. Rp5.000 → ayam (bahan sedang) tidak bisa dibeli", s4.tidakLolos.some((t) => t.menu.nama === "Nasi Ayam Kecap Teflon & Timun" && t.jenis === "budget"));
  const s5 = konsultasi(bp, masuk({ bahanTersedia: [id("Ayam"), id("Kentang"), id("Wortel"), id("Kecap")], bolehBelanja: false, budget: 10000, waktuMaks: 30 }));
  cek("5. waktu melebihi batas → Semur Ayam Kentang (40 menit) tidak lolos karena waktu", s5.tidakLolos.some((t) => t.menu.nama === "Semur Ayam Kentang" && t.jenis === "waktu"));
  const s6 = konsultasi(bp, masuk({ bahanTersedia: [id("Ikan kembung")], bolehBelanja: false, budget: 5000, waktuMaks: 15 }));
  cek("6. tidak ada menu → muncul saran", s6.rekomendasi.length === 0 && s6.saran !== null);
  console.log("     saran:", s6.saran?.teks);
  const s7 = konsultasi(bp, masuk({ bahanTersedia: [id("Bayam")], bolehBelanja: true, budget: 20000, waktuMaks: 60 }));
  cek("7. hanya menu yang memakai bahan user yang diproses", s7.rekomendasi.length > 0 && s7.rekomendasi.every((r) => r.bahanAda.length > 0));
  const s8 = konsultasi(bp, masuk({ bahanTersedia: [id("Mi instan"), id("Telur"), id("Sawi")], bolehBelanja: true, budget: 10000, waktuMaks: 30 }));
  cek("8. mi instan + telur + sawi → rekomendasi utama Mi Rebus Telur Sayur", s8.rekomendasi[0]?.menu.nama === "Mi Rebus Telur Sayur");
  const s9 = konsultasi(bp, masuk({ bahanTersedia: [id("Kecap"), id("Bawang putih")], bolehBelanja: true, budget: 20000, waktuMaks: 60 }));
  cek("9. hanya punya bumbu → tidak ada menu yang disarankan beli lauknya", s9.rekomendasi.length === 0 && s9.tidakLolos.length === 0);
  const biayaMaks = Math.max(...konsultasi(bp, masuk({ bahanTersedia: [id("Kecap")], bolehBelanja: true, budget: 10000, waktuMaks: 60 })).rekomendasi.map((r) => r.biayaBelanja), 0);
  cek("10. data harga konsisten: belanja satu menu tidak melebihi budget s.d. Rp10.000", biayaMaks <= 10000);

  // ---------------- Skenario gizi ----------------
  console.log("\nSkenario gizi (bulking / cutting)");
  const semua = { bahanTersedia: ["Ayam", "Nasi", "Kecap", "Kangkung", "Telur", "Mi instan", "Sawi", "Kentang", "Wortel", "Tempe", "Tahu"].map(id), bolehBelanja: true, budget: 20000, waktuMaks: 60 };
  const cut = konsultasi(bp, masuk(semua, { tujuan: "cutting", bb: 70, tb: 175 }));
  cek("G1. cutting + IMT normal → strategi defisit (D1)", cut.ringkasan.strategi === "defisit" && cut.fc.fakta.includes("D1"));
  cek("G2. cutting → Mi Rebus Telur Sayur (energi tinggi) tidak lolos karena gizi", cut.tidakLolos.some((t) => t.menu.nama === "Mi Rebus Telur Sayur" && t.jenis === "gizi"));
  console.log(`     target: ${cut.ringkasan.targetKalori} kkal, ${cut.ringkasan.targetProtein} g protein (TDEE ${cut.ringkasan.tdee})`);
  const kurus = konsultasi(bp, masuk(semua, { tujuan: "cutting", bb: 48, tb: 175 }));
  cek("G3. cutting + IMT kurus → rule pengaman Z1, strategi pemeliharaan", kurus.fc.fakta.includes("Z1") && kurus.ringkasan.strategi === "pemeliharaan");
  const gemuk = konsultasi(bp, masuk(semua, { tujuan: "bulking", bb: 90, tb: 170 }));
  cek("G4. bulking + IMT di atas normal → rule pengaman Z2", gemuk.fc.fakta.includes("Z2") && gemuk.ringkasan.strategi === "pemeliharaan");
  const bulk = konsultasi(bp, masuk(semua, { tujuan: "bulking", bb: 60, tb: 175 }));
  cek("G5. bulking + IMT normal → surplus, Semur Ayam Kentang (energi rendah) tidak lolos", bulk.ringkasan.strategi === "surplus" && bulk.tidakLolos.some((t) => t.menu.nama === "Semur Ayam Kentang" && t.jenis === "gizi"));
  cek("G6. bulking → target kalori di atas TDEE", bulk.ringkasan.targetKalori > bulk.ringkasan.tdee);
  const minimum = konsultasi(bp, masuk(semua, { jk: "P", umur: 40, bb: 45, tb: 150, aktivitas: "rendah", tujuan: "cutting" }));
  cek("G7. target cutting tidak di bawah batas aman (1.200 kkal perempuan)", minimum.ringkasan.targetKalori === 1200 && minimum.ringkasan.kaloriDibatasi);
  cek("G8. rencana makan berisi 3 waktu makan", bulk.rencana?.menu.length === 3);
  console.log("     rencana bulking:", bulk.rencana?.menu.map((m) => `${m.waktu}: ${m.menu.menu.nama} x${m.porsi}`).join(" | "));
  console.log("     camilan:", bulk.rencana?.camilan.map((c) => c.nama).join(", "), `= ${bulk.rencana?.totalEnergi} kkal / target ${bulk.ringkasan.targetKalori}`);
  const semur = konsultasi(bp, masuk({ bahanTersedia: [id("Ayam"), id("Kentang"), id("Wortel"), id("Kecap")], bolehBelanja: false, budget: 10000, waktuMaks: 60 }, { tujuan: "bulking", bb: 60, tb: 175 }));
  cek("G9. bulking: menu yang ditolak karena gizi tidak pernah disarankan", semur.tidakLolos.some((t) => t.menu.nama === "Semur Ayam Kentang" && t.jenis === "gizi") && !(semur.saran?.teks ?? "").includes("Semur"));

  // ---------------- Skenario camilan ----------------
  console.log("\nSkenario camilan (rule C)");
  cek("C1. bulking → konklusi C3, camilan hanya dari jenis padat energi", bulk.fc.fakta.includes("C3") && (bulk.rencana?.camilan ?? []).every((c) => c.cocok.includes("C3")) && (bulk.rencana?.camilan.length ?? 0) > 0);
  cek("C2. cutting → konklusi C1, camilan hanya jenis ringan", cut.fc.fakta.includes("C1") && (cut.rencana?.camilan ?? []).every((c) => c.cocok.includes("C1")));
  cek("C3. total rencana bulking mendekati target (selisih ≤ 15%)", Math.abs((bulk.rencana?.totalEnergi ?? 0) - bulk.ringkasan.targetKalori) <= bulk.ringkasan.targetKalori * 0.15);
  const telurSehari = (x: typeof cut) => (x.rencana?.menu ?? []).reduce((t, m) => t + m.menu.menu.bahan.filter((b) => b.nama === "Telur" && b.peran === "utama").reduce((a, b) => a + b.jumlah * m.porsi, 0), 0);
  cek("C4. rencana bervariasi: telur dari menu ≤ 4 butir sehari", telurSehari(cut) <= 4 && telurSehari(bulk) <= 4);

  // ---------------- Skenario olahraga ----------------
  console.log("\nSkenario olahraga (rule O)");
  const totalOtot = (h: typeof cut) => h.olahraga.hariOtot;
  cek("O1. cutting → program O1, kardio ≥ 150 menit + otot ≥ 2 hari (WHO)", cut.fc.fakta.includes("O1") && cut.olahraga.menitKardio >= 150 && totalOtot(cut) >= 2);
  cek("O2. bulking → program O3, latihan otot 4 hari", bulk.fc.fakta.includes("O3") && totalOtot(bulk) === 4);
  cek("O3. rule pengaman (cutting saat kurus) → program jaga berat O2", kurus.fc.fakta.includes("O2") && kurus.olahraga.program === "O2");
  const pemula = konsultasi(bp, masuk(semua, { aktivitas: "rendah", tujuan: "cutting", bb: 70, tb: 175 }));
  cek("O4. aktivitas rendah → level pemula O4 (gerakan versi mudah)", pemula.fc.fakta.includes("O4") && pemula.olahraga.sesi.A[0].namaTampil === "Push-up lutut");
  cek("O5. aktivitas sedang → level reguler O5", cut.fc.fakta.includes("O5") && !cut.fc.fakta.includes("O4"));
  cek("O6. semua latihan tanpa alat atau barang rumah", Object.values(cut.olahraga.sesi).flat().every((g) => g.alat === null || ["Kursi", "Botol air 1,5 L"].includes(g.alat)));
  console.log("     jadwal cutting:", cut.olahraga.jadwal.map((h) => `${h.kode} ${h.kegiatan.map((k) => `${k.nama} ${k.menit}'`).join(" + ") || "libur"}`).join(" | "));

  console.log(`\n${lulus} lulus, ${gagal} gagal\n`);
  process.exit(gagal ? 1 : 0);
}
main();
