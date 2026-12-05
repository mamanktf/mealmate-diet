// Pengujian mesin inferensi tanpa database.
// Jalankan: npm run test:engine
//
// Bagian 1: contoh dari slide SBP Pertemuan 9 (kasus mata), untuk membuktikan algoritma Queue Q sama dengan materi.
// Bagian 2: skenario Kepalin (porsi makan, gizi, olahraga) memakai data contoh di prisma/data.ts.

import { forwardChaining, tulisRule, type Rule } from "../lib/engine/forward-chaining";
import { konsultasi, type InputPengguna } from "../lib/engine/konsultasi";
import type { Profil } from "../lib/engine/gizi";
import { ambilBasisPengetahuan } from "../lib/data";
import { BUAH, SAYUR, giziBahan } from "../lib/engine/porsi";

let lulus = 0, gagal = 0;
function cek(nama: string, kondisi: boolean) {
  console.log(`  ${kondisi ? "✓" : "✗"} ${nama}`);
  kondisi ? lulus++ : gagal++;
}
function cetakIterasi(h: ReturnType<typeof forwardChaining>, maks = 999) {
  console.log("    No  Q                                        R     K");
  for (const it of h.iterasi.slice(0, maks)) {
    const q = it.q.join(", ");
    console.log(`    ${String(it.no).padEnd(3)} ${(q.length > 40 ? q.slice(0, 37) + "..." : q).padEnd(40)} ${it.r.padEnd(5)} ${it.k ?? "-"}`);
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

// ---------------- Bagian 2: Kepalin ----------------
const DASAR: Profil = { jk: "L", umur: 21, bb: 65, tb: 170, aktivitas: "sedang", program: "jaga" };
const masuk = (profil: Partial<Profil>, makan: 3 | 4 | 5 = 3, beban = false): InputPengguna => ({ profil: { ...DASAR, ...profil }, makan, beban });

async function main() {
  const bp = await ambilBasisPengetahuan();
  const k = (h: ReturnType<typeof konsultasi>) => new Set(h.fc.fakta);
  const punya = (h: ReturnType<typeof konsultasi>, ...kode: string[]) => kode.every((x) => k(h).has(x));
  const tidak = (h: ReturnType<typeof konsultasi>, ...kode: string[]) => kode.every((x) => !k(h).has(x));

  console.log(`\nBasis pengetahuan Kepalin: ${bp.fakta.length} kode fakta, ${bp.rules.length} rule, ${bp.paket.size} paket porsi`);
  bp.rules.slice(0, 25).forEach((r) => console.log("    " + tulisRule(r).padEnd(52) + " // " + r.keterangan));
  console.log("    ...");
  console.log("    " + tulisRule(bp.rules.find((r) => r.konklusi === "P1")!));

  // Contoh lengkap (dipakai juga di docs/ringkasan-rule.md)
  console.log("\nContoh: perempuan 20 th, 58 kg, 158 cm, aktivitas rendah, diet, makan 4x, belum latihan beban");
  const contoh = konsultasi(bp, { profil: { jk: "P", umur: 20, bb: 58, tb: 158, aktivitas: "rendah", program: "diet" }, makan: 4, beban: false });
  console.log(`    IMT ${contoh.ringkasan.imt} · TDEE ${contoh.ringkasan.tdee} · target ${contoh.ringkasan.targetKalori} kkal, ${contoh.ringkasan.targetProtein} g protein`);
  console.log("    Fakta user:", contoh.faktaUser.join(", "), "| Q awal:", contoh.fc.qAwal.join(", "));
  cetakIterasi(contoh.fc);
  console.log("    Konklusi:", contoh.fc.konklusiBaru.join(", "), "→", contoh.paket && bp.label.get(contoh.paket.kode));
  cek("contoh: D1, KB1, PR1, SY1, BH1, LM1, O1, O4 dan paket KB1×PR1×LM1×M2", punya(contoh, "D1", "KB1", "PR1", "SY1", "BH1", "LM1", "O1", "O4") &&
    contoh.paket?.kb === "KB1" && contoh.paket.pr === "PR1" && contoh.paket.lm === "LM1" && contoh.paket.m === "M2");
  cek("contoh: jadwal 4x makan dengan lauk berbeda", contoh.rencana?.jadwal.length === 4 && new Set(contoh.rencana.jadwal.map((j) => j.lauk.id)).size === 4);
  console.log("    jadwal:", contoh.rencana?.jadwal.map((j) => `${j.jam} ${j.waktu} ${j.lauk.id} ${j.energi} kkal`).join(" | "));
  console.log(`    total porsi ${contoh.rencana?.totalPiring.energi} kkal → dengan camilan ${contoh.rencana?.total.energi} kkal / target ${contoh.ringkasan.targetKalori}`);
  contoh.rencana?.saran.forEach((s) => console.log(`    saran (${s.jenis}): ${s.teks}`));

  console.log("\nSkenario porsi");
  const dietE1 = konsultasi(bp, masuk({ jk: "P", umur: 20, bb: 58, tb: 158, aktivitas: "rendah", program: "diet" }));
  cek("1. diet IMT normal, target < 1.800 (E1) → D1, KB1 (nasi ½ kepalan)", punya(dietE1, "E1", "D1", "KB1") && tidak(dietE1, "KB2"));
  const dietE2 = konsultasi(bp, masuk({ jk: "L", umur: 21, bb: 70, tb: 175, aktivitas: "rendah", program: "diet" }));
  cek(`2. diet target 1.800–2.500 (E2, ${dietE2.ringkasan.targetKalori} kkal) → KB2 (nasi 1 kepalan)`, punya(dietE2, "E2", "D1", "KB2") && tidak(dietE2, "KB1"));
  const dietKurus = konsultasi(bp, masuk({ bb: 48, tb: 175, program: "diet" }));
  cek("3. diet IMT kurus → Z1 → D2 (pemeliharaan), ada peringatan", punya(dietKurus, "I1", "Z1", "D2", "KB2") && tidak(dietKurus, "D1") && dietKurus.ringkasan.peringatan.length === 1);
  const bulkGemuk = konsultasi(bp, masuk({ bb: 85, tb: 170, program: "bulking" }));
  cek("4. bulking IMT > 25 → Z2 → D2, tidak surplus", punya(bulkGemuk, "I3", "Z2", "D2") && tidak(bulkGemuk, "D3") && bulkGemuk.ringkasan.targetKalori === Math.round(bulkGemuk.ringkasan.tdee / 10) * 10);
  const bulkBeban = konsultasi(bp, masuk({ bb: 60, tb: 175, aktivitas: "sedang", program: "bulking" }, 4, true));
  cek("5. bulking + rutin latihan beban → D3, PR2, O3, O5", punya(bulkBeban, "D3", "X1", "PR2", "O3", "O5") && tidak(bulkBeban, "PR1", "O4"));
  cek("   bulking → nasi 1½ atau 2 kepalan, minyak maks 2 sdt", (punya(bulkBeban, "KB3") || punya(bulkBeban, "KB4")) && punya(bulkBeban, "LM2"));
  const belum = konsultasi(bp, masuk({ bb: 60, tb: 175, program: "bulking" }, 3, false));
  cek("6. belum rutin latihan beban → O4 (pemula), gerakan versi mudah", punya(belum, "X0", "O4") && tidak(belum, "O5") && belum.olahraga.sesi.A[0].namaTampil === "Push-up lutut");
  cek("   bulking belum latihan, target ≤ 2.500 → PR1", belum.ringkasan.targetKalori > 2500 ? punya(belum, "PR2") : punya(belum, "PR1"));
  const jaga = konsultasi(bp, masuk({ program: "jaga" }));
  cek("7. jaga berat → D2, KB2, LM2, O2, target = kebutuhan harian", punya(jaga, "G2", "D2", "KB2", "LM2", "O2") && jaga.ringkasan.targetKalori === Math.round(jaga.ringkasan.tdee / 10) * 10);
  for (const m of [3, 4, 5] as const) {
    const h = konsultasi(bp, masuk({ program: "jaga" }, m));
    cek(`8. makan ${m}x → M${m - 2}, paket M${m - 2}, jadwal ${m} waktu makan`, punya(h, `M${m - 2}`) && h.paket?.m === `M${m - 2}` && h.rencana?.jadwal.length === m);
  }
  const minimal = konsultasi(bp, masuk({ jk: "P", umur: 40, bb: 45, tb: 150, aktivitas: "rendah", program: "diet" }));
  cek("9. perempuan, target dibatasi minimal 1.200 kkal", minimal.ringkasan.targetKalori === 1200 && minimal.ringkasan.kaloriDibatasi);
  cek("   total sehari dengan camilan tidak di bawah 1.200 kkal atau ada saran tambahan", (minimal.rencana?.total.energi ?? 0) >= 1200 || !!minimal.rencana?.saran.some((s) => s.jenis === "kurang"));
  const besar = konsultasi(bp, masuk({ bb: 95, tb: 190, aktivitas: "tinggi", program: "jaga" }));
  cek(`10. target > 2.500 (E3, ${besar.ringkasan.targetKalori} kkal) → PR2 walau belum latihan beban`, punya(besar, "E3", "PR2") && tidak(besar, "PR1"));

  console.log("\nSkenario gizi & saran");
  cek("G1. tiap kartu piring punya 3 satuan (tangan, rumahan, gram)", contoh.piring.length === 4 && contoh.piring.every((p) => p.takaran.tangan && p.takaran.rumahan && p.takaran.gram));
  cek("G2. 1 kepalan nasi = 175 kkal, ½ kepalan = 88 kkal", jaga.piring[0].energi === 175 && contoh.piring[0].energi === 88);
  cek("G3. kekurangan > 10% → camilan sesuai strategi (diet: camilan ringan)", (() => {
    const r = dietE1.rencana!;
    const kurang = r.totalPiring.energi < dietE1.ringkasan.targetKalori * 0.9;
    return !kurang || (r.camilan.length > 0 && r.camilan.every((c) => c.cocok.includes("ringan")));
  })());
  cek("G4. protein kurang > 10% → ada saran sumber protein tambahan", [dietE1, contoh, jaga, besar, bulkBeban].every((h) => (h.rencana!.total.protein >= h.ringkasan.targetProtein * 0.9) === (h.rencana!.proteinTambahan.length === 0)));
  cek("G5. bulking → target di atas kebutuhan harian", bulkBeban.ringkasan.targetKalori > bulkBeban.ringkasan.tdee);
  cek("G6. alasan ditelusuri dari rule yang terpenuhi, masing-masing punya sumber", contoh.alasan.length > 0 && contoh.alasan.every((a) => a.sumber.length > 0 && a.alasan.length > 0));

  cek("G7. total masih kurang setelah camilan → porsi tambahan sampai ≥ 90% target (mendekati 100%), porsi dasar tetap", [jaga, dietE2, dietE1, contoh].every((h) => {
    const r = h.rencana!;
    const dasarTetap = r.jadwal.every((m) => m.isi[0].kode === h.paket!.kb && m.isi[1].kode === h.paket!.pr);
    const jumlahTambahan = r.jadwal.reduce((t, m) => t + m.tambahan.filter((x) => x.kode === "+").reduce((a, x) => a + x.energi, 0), 0);
    return dasarTetap && jumlahTambahan === r.tambahan.energi && r.total.energi >= h.ringkasan.targetKalori * 0.9;
  }));
  cek("G8. porsi tambahan dimulai dari makan siang & ada saran yang menjelaskannya", (() => {
    const r = jaga.rencana!;
    return r.tambahan.energi === 0 || (r.jadwal[1].tambahan.length > 0 && r.saran.some((s) => s.jenis === "tambahan"));
  })());

  cek("G9. total lebih > 10% → nasi dikurangi (mulai makan malam) sampai ≤ 110% target, porsi dasar tetap, nasi ≥ ½ kepalan", (() => {
    const h = konsultasi(bp, masuk({ jk: "L", umur: 21, bb: 55, tb: 165, aktivitas: "rendah", program: "bulking" }, 5, true));
    const r = h.rencana!;
    const malam = r.jadwal[r.jadwal.length - 1];
    return r.totalPiring.energi > h.ringkasan.targetKalori * 1.1 && r.pengurangan.energi > 0
      && r.total.energi <= h.ringkasan.targetKalori * 1.1 && malam.tambahan.some((x) => x.kode === "-")
      && r.jadwal.every((m) => m.isi[0].kode === h.paket!.kb && m.isi[0].energi + m.tambahan.reduce((t, x) => t + x.energi, 0) >= 87)
      && r.saran.some((s) => s.jenis === "pengurangan");
  })());
  cek("G10. porsi tambahan/pengurangan mengejar target: selisih akhir ≤ ½ kepalan (88 kkal) dari target", [
    jaga, dietE2, konsultasi(bp, masuk({ jk: "L", umur: 21, bb: 55, tb: 165, aktivitas: "rendah", program: "bulking" }, 5, true)),
  ].every((h) => {
    const r = h.rencana!;
    return (r.tambahan.energi > 0 || r.pengurangan.energi > 0) && Math.abs(r.total.energi - h.ringkasan.targetKalori) <= 88;
  }));

  console.log("\nSkenario jadwal (hari & tukar lauk, setelah inferensi)");
  const input4x = { profil: { jk: "P", umur: 20, bb: 58, tb: 158, aktivitas: "rendah", program: "diet" }, makan: 4, beban: false } as const;
  const selasa = konsultasi(bp, input4x, { hari: 1 });
  cek("J1. tanpa pilihan = Senin, lauk mulai dari telur", contoh.rencana!.hari === 0 && contoh.rencana!.jadwal[0].lauk.id === "telur");
  cek("J2. giliran lauk berganti tiap hari (Senin ≠ Selasa)", selasa.rencana!.jadwal.map((m) => m.lauk.id).join() !== contoh.rencana!.jadwal.map((m) => m.lauk.id).join());
  const tukar = konsultasi(bp, input4x, { hari: 0, lauk: ["tempe"] });
  const j0 = tukar.rencana!.jadwal[0];
  cek("J3. tukar lauk: lauk berganti, ukuran (PR) & paket tetap, total dihitung ulang", (() => {
    const lama = contoh.rencana!;
    const selisih = j0.energi - lama.jadwal[0].energi;
    return j0.lauk.id === "tempe" && j0.ditukar && j0.isi[1].kode === "PR1" && tukar.paket?.kode === "P2"
      && tukar.rencana!.totalPiring.energi === lama.totalPiring.energi + selisih;
  })());
  cek("J4. pilihan jadwal tidak mengubah fakta, iterasi, maupun konklusi", tukar.fc.iterasi.length === contoh.fc.iterasi.length && tukar.fc.fakta.join() === contoh.fc.fakta.join());
  cek("J5. id lauk tidak dikenal diabaikan", konsultasi(bp, input4x, { lauk: ["rendang"] }).rencana!.jadwal[0].lauk.id === "telur");

  cek("J6. tukar nasi → kentang: energi setara (±10 kkal), ukuran porsi (KB) & paket tetap", (() => {
    const h = konsultasi(bp, input4x, { hari: 0, karbo: [null, "kentang"] });
    const asli = contoh.rencana!.jadwal[1].isi[0];
    const baru = h.rencana!.jadwal[1].isi[0];
    return baru.isi === "Kentang" && baru.kode === asli.kode && Math.abs(baru.energi - asli.energi) <= 10 && h.paket?.kode === "P2"
      && h.fc.fakta.join() === contoh.fc.fakta.join();
  })());
  cek("J7. semua pilihan lauk, karbo, sayur, buah punya data gizi (TKPI) > 0", (() => {
    const r = contoh.rencana!;
    const sayurBuah = [...SAYUR, ...BUAH.map((b) => b.bahan)].every((n) => giziBahan(bp.bahan, n).energi > 0);
    return r.pilihanLauk.length >= 10 && r.pilihanLauk.every((l) => l.energi > 0)
      && r.pilihanKarbo.length >= 7 && r.pilihanKarbo.every((k) => Math.abs(k.energi - 88) <= 10) && sayurBuah;
  })());
  cek("J8. buah bergiliran per hari", new Set([0, 1, 2, 3].map((hari) => konsultasi(bp, input4x, { hari }).rencana!.buah.isi)).size === 4);

  console.log("\nSkenario olahraga");
  cek("O1. diet → program O1, kardio ≥ 150 menit (reguler) + otot ≥ 2 hari", (() => {
    const h = konsultasi(bp, masuk({ jk: "L", umur: 21, bb: 70, tb: 175, program: "diet" }, 3, true));
    return punya(h, "O1", "O5") && h.olahraga.menitKardio >= 150 && h.olahraga.hariOtot >= 2;
  })());
  cek("O2. bulking → program O3, latihan otot 4 hari", bulkBeban.olahraga.program === "O3" && bulkBeban.olahraga.hariOtot === 4);
  cek("O3. pengaman (diet saat kurus) → program jaga berat O2", punya(dietKurus, "O2") && dietKurus.olahraga.program === "O2");

  console.log(`\n${lulus} lulus, ${gagal} gagal\n`);
  process.exit(gagal ? 1 : 0);
}
main();
