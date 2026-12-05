// Tab "Prinsip": saran para pakar dalam bahasa sehari-hari, disesuaikan dengan hasil konsultasi.

import { ExternalLink } from "lucide-react";
import { IkonMakanan } from "@/components/IkonMakanan";
import { IkonTangan, type JenisTangan } from "@/components/IkonTangan";
import type { HasilKonsultasi } from "@/lib/engine/konsultasi";
import type { JenisIkon } from "@/lib/engine/porsi";
import { PETA_SUMBER } from "@/lib/engine/sumber";

type Prinsip = { judul: string; isi: React.ReactNode; sumber: string[]; tangan?: JenisTangan; ikon?: JenisIkon; sorot?: boolean };

const fmt = (n: number, d = 0) => n.toLocaleString("id-ID", { maximumFractionDigits: d });

export function PrinsipTab({ hasil }: { hasil: HasilKonsultasi }) {
  const { ringkasan: r, input, paket } = hasil;
  const bb = input.profil.bb;
  const karbo = hasil.piring.find((p) => p.bagian === "karbo");
  const lauk = hasil.piring.find((p) => p.bagian === "protein");
  const minyak = hasil.piring.find((p) => p.bagian === "minyak");
  const proteinPerMakan = Math.round(r.targetProtein / input.makan);

  const daftar: Prinsip[] = [
    {
      judul: "Isi piring versi dokter gizi",
      tangan: "terbuka",
      isi: (
        <ul className="list-disc space-y-1 pl-4">
          <li>Lauk 1 telapak tangan tanpa jari.</li>
          <li>Nasi maksimal 1 kepalan.</li>
          <li>Sayur minimal 2 telapak tangan terbuka.</li>
          <li>Buah minimal 1 kepalan sehari.</li>
          <li>Minyak dan garam maksimal 1 ruas jempol sehari.</li>
        </ul>
      ),
      sumber: ["fiastuti"],
    },
    {
      judul: "Porsi ikut tujuan dan ukuran tubuh",
      tangan: "kepalan",
      sorot: true,
      isi: (
        <>
          Karbohidrat ½ kepalan untuk menurunkan berat, 1–2 kepalan untuk menambah otot, sayur sebanyak-banyaknya.
          Untukmu: nasi <b>{karbo?.takaran.tangan}</b> dan lauk <b>{lauk?.takaran.tangan}</b> tiap makan. Karena memakai tanganmu sendiri,
          takarannya otomatis ikut ukuran tubuhmu.
        </>
      ),
      sumber: ["aderai"],
    },
    {
      judul: "Protein di setiap kali makan",
      ikon: "telur",
      isi: (
        <>
          Bagi protein ke 3–6 kali makan, tiap makan sekitar 20 g atau lebih. Targetmu {r.targetProtein} g sehari
          (±{fmt(r.targetProtein / bb, 1)} g per kg berat badan), berarti sekitar <b>{proteinPerMakan} g tiap kali makan</b> untuk {input.makan}x makan.
          Untuk yang rutin latihan beban, kebutuhan protein sekitar 1,6–2,2 g per kg.
        </>
      ),
      sumber: ["helms2014", "morton2018", "jager2017"],
    },
    {
      judul: "Musuh utama diet: minyak goreng & gula pasir",
      ikon: "minyak",
      isi: (
        <>
          Minyakmu maksimal <b>{minyak?.takaran.rumahan}</b> tiap makan ({minyak?.takaran.tangan}). Pilih rebus, kukus, pepes, atau panggang teflon.
          Kurangi gorengan, minuman manis, dan gula di teh/kopi.
        </>
      ),
      sumber: ["aderai-detik", "permenkes41"],
    },
    ...(r.strategi === "defisit"
      ? [{
          judul: "Turun pelan-pelan saja",
          ikon: "sayur" as JenisIkon,
          isi: <>Target aman turun 0,5–1% berat badan per minggu, untukmu sekitar <b>{fmt(bb * 0.005, 1)}–{fmt(bb * 0.01, 1)} kg per minggu</b>. Turun terlalu cepat bisa ikut mengurangi otot.</>,
          sumber: ["helms2014"],
        }]
      : r.strategi === "surplus"
        ? [{
            judul: "Naik pelan, sambil latihan beban",
            ikon: "ayam" as JenisIkon,
            isi: <>Surplus kecil (±10% di atas kebutuhan) ditambah latihan beban membantu yang naik lebih banyak otot daripada lemak. Pantau berat tiap minggu.</>,
            sumber: ["iraki2019", "morton2018"],
          }]
        : []),
    {
      judul: "Tidak perlu menimbang terus",
      tangan: "telapak",
      isi: (
        <>
          Takaran tangan dan alat makan rumahan sudah cukup untuk sehari-hari. Tapi takaran tangan tetap perkiraan, jadi pantau berat badan
          tiap 1–2 minggu. Kalau tidak sesuai tujuan, naikkan atau turunkan nasi ½ kepalan.
        </>
      ),
      sumber: ["igus", "gibson2016"],
    },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 animasi-naik sm:grid-cols-2">
      {daftar.map((p) => (
        <section key={p.judul} className={`flex flex-col gap-3 rounded-2xl p-4 ${p.sorot ? "bg-hutan text-white" : "border border-line bg-white"}`}>
          <div className="flex items-center gap-3">
            <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${p.sorot ? "bg-lime" : "bg-lime-soft"}`}>
              {p.tangan ? <IkonTangan jenis={p.tangan} className="size-8" /> : p.ikon ? <IkonMakanan jenis={p.ikon} className="size-8" /> : null}
            </span>
            <h3 className="font-extrabold">{p.judul}</h3>
          </div>
          <div className={`text-[13px] leading-relaxed ${p.sorot ? "text-brand-50 [&_b]:text-lime" : "text-ink/85"}`}>{p.isi}</div>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {p.sumber.map((id) => {
              const s = PETA_SUMBER.get(id)!;
              return s.url ? (
                <a key={id} href={s.url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${p.sorot ? "bg-white/10 text-brand-100 hover:bg-white/20" : "bg-soft text-muted hover:text-ink"}`}>
                  {s.singkat} <ExternalLink className="size-3" />
                </a>
              ) : (
                <span key={id} className="rounded-full bg-soft px-2.5 py-1 text-[11px] font-semibold text-muted">{s.singkat}</span>
              );
            })}
          </div>
        </section>
      ))}
      {paket && (
        <p className="text-xs text-muted sm:col-span-2">
          Porsi di atas berasal dari aturan pakar yang terpenuhi untuk profilmu. Penjelasan lengkap tiap aturan ada di halaman Pilihan lauk & Kenapa ini?
        </p>
      )}
    </div>
  );
}
