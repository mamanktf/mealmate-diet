// POST /api/rekomendasi
// Body: {
//   "profil": { "jk": "L", "umur": 21, "bb": 60, "tb": 170, "aktivitas": "sedang", "tujuan": "bulking" },
//   "bahan": [1, 15], "bolehBelanja": true, "budget": 10000, "waktuMaks": 30
// }
// budget: 5000 | 10000 | 20000, waktuMaks: 15 | 30 | 45 | 60

import { NextResponse } from "next/server";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { bacaInput } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const p = body?.profil ?? {};
  const bahan: number[] = Array.isArray(body?.bahan) ? body.bahan.map(Number).filter((n: number) => Number.isInteger(n) && n > 0) : [];
  // validasi sama dengan input dari URL
  const input = bacaInput({
    jk: String(p.jk ?? ""), umur: String(p.umur ?? ""), bb: String(p.bb ?? ""), tb: String(p.tb ?? ""),
    akt: String(p.aktivitas ?? ""), tujuan: String(p.tujuan ?? ""),
    b: bahan.join(","), belanja: body?.bolehBelanja === false ? "0" : "1",
    budget: String(body?.budget ?? 10000), waktu: String(body?.waktuMaks ?? ""),
  });
  if (!input)
    return NextResponse.json(
      { error: "Input tidak valid. Periksa profil (jk L/P, umur 18–65, bb 30–200, tb 130–220, aktivitas, tujuan), minimal satu bahan, dan waktuMaks 15/30/45/60." },
      { status: 400 },
    );

  const { bp, hasil } = await cariRekomendasi(input);
  return NextResponse.json({
    ringkasan: hasil.ringkasan,
    faktaUser: hasil.faktaUser,
    qAwal: hasil.fc.qAwal,
    iterasi: hasil.fc.iterasi,
    konklusi: hasil.fc.konklusiBaru,
    rencana: hasil.rencana && {
      totalEnergi: hasil.rencana.totalEnergi,
      totalProtein: hasil.rencana.totalProtein,
      menu: hasil.rencana.menu.map((m) => ({ waktu: m.waktu, menuId: m.menu.menu.id, nama: m.menu.menu.nama, porsi: m.porsi, energi: m.energi, protein: m.protein })),
    },
    rekomendasi: hasil.rekomendasi.map((r) => ({
      kode: r.kode, menuId: r.menu.id, nama: r.menu.nama, waktuMasak: r.menu.waktuMasak, gizi: r.gizi,
      biayaBelanja: r.biayaBelanja, daftarBelanja: r.daftarBelanja, rule: r.ruleTerkait,
    })),
    tidakLolos: hasil.tidakLolos.map((t) => ({ kode: t.kode, nama: t.menu.nama, jenis: t.jenis, alasan: t.alasan })),
    saran: hasil.saran,
    olahraga: hasil.olahraga,
    rules: bp.rules.map(tulisRule),
  });
}
