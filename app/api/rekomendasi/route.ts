// POST /api/rekomendasi
// Body: {
//   "profil": { "jk": "P", "umur": 20, "bb": 58, "tb": 158, "aktivitas": "rendah", "program": "diet" },
//   "makan": 4, "beban": false
// }
// program: diet | jaga | bulking · aktivitas: rendah | sedang | tinggi · makan: 3 | 4 | 5 · beban: true | false

import { NextResponse } from "next/server";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { validasiInput } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const input = validasiInput(body); // validasi sama dengan input dari URL
  if (!input)
    return NextResponse.json(
      { error: "Input tidak valid. Periksa profil (jk L/P, umur 18–65, bb 30–200, tb 130–220, aktivitas, program), makan 3/4/5, dan beban true/false." },
      { status: 400 },
    );

  const { bp, hasil } = await cariRekomendasi(input);
  return NextResponse.json({
    ringkasan: hasil.ringkasan,
    faktaUser: hasil.faktaUser,
    qAwal: hasil.fc.qAwal,
    iterasi: hasil.fc.iterasi,
    konklusi: hasil.fc.konklusiBaru,
    paket: hasil.paket && { ...hasil.paket, label: bp.label.get(hasil.paket.kode) },
    piring: hasil.piring.map((p) => ({ bagian: p.bagian, kode: p.kode, takaran: p.takaran, energi: p.energi, protein: p.protein })),
    rencana: hasil.rencana && {
      jadwal: hasil.rencana.jadwal.map((j) => ({ waktu: j.waktu, jam: j.jam, lauk: j.lauk.id, energi: j.energi, protein: j.protein })),
      camilan: hasil.rencana.camilan.map((c) => c.nama),
      total: hasil.rencana.total,
      saran: hasil.rencana.saran,
    },
    alasan: hasil.alasan,
    olahraga: hasil.olahraga,
    rules: bp.rules.map(tulisRule),
  });
}
