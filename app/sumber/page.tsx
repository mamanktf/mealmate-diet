import { ExternalLink } from "lucide-react";
import { Footer, Navbar } from "@/components/Navbar";
import { ambilSemuaMenu } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sumber – MealMate" };

const SUMBER = [
  {
    kelompok: "Gizi & kebutuhan energi",
    isi: [
      { judul: "Kementerian Kesehatan RI – Kategori Indeks Massa Tubuh dewasa", dipakai: "Kategori IMT kurus / normal / di atas normal (kode I1–I3)", url: "https://indonesiabaik.id/infografis/apakah-berat-badanmu-ideal" },
      { judul: "Frankenfield DC (2013). Bias and accuracy of resting metabolic rate equations in non-obese and obese adults. Clinical Nutrition", dipakai: "Rumus energi basal Mifflin-St Jeor", url: "https://pubmed.ncbi.nlm.nih.gov/23631843/" },
      { judul: "FAO/WHO/UNU (2004). Human energy requirements, Tabel 5.3", dipakai: "Faktor aktivitas (PAL) rendah 1,55 · sedang 1,85 · tinggi 2,20", url: "https://www.fao.org/3/y5686e/y5686e07.htm" },
      { judul: "Jensen MD dkk. (2013). AHA/ACC/TOS Guideline for the Management of Overweight and Obesity in Adults", dipakai: "Defisit 500 kkal/hari, batas minimum 1.200 kkal (perempuan) / 1.500 kkal (laki-laki)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5819889/" },
      { judul: "Iraki J dkk. (2019). Nutrition Recommendations for Bodybuilders in the Off-Season. Sports 7(7):154", dipakai: "Surplus 10–20% untuk bulking, protein 1,6–2,2 g/kg", url: "https://www.mdpi.com/2075-4663/7/7/154" },
      { judul: "Jäger R dkk. (2017). ISSN Position Stand: protein and exercise. JISSN 14:20", dipakai: "Protein 1,4–2,0 g/kg untuk orang yang berolahraga", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153" },
      { judul: "Kemenkes RI (2018). Tabel Komposisi Pangan Indonesia 2017", dipakai: "Energi, protein, lemak, karbohidrat per 100 g bahan dan camilan (kode TKPI tercatat di data bahan)", url: "https://www.panganku.org" },
      { judul: "Permenkes No. 41 Tahun 2014 tentang Pedoman Gizi Seimbang", dipakai: "Ukuran porsi (1 porsi nasi = 100 g = 175 kkal, telur 55 g, tempe 50 g), batas gula–garam–lemak, konsep Isi Piringku", url: "https://peraturan.go.id/files/bn1110-2014.pdf" },
      { judul: "USDA FoodData Central", dipakai: "Gizi dada ayam tanpa kulit (tidak tersedia di TKPI)", url: "https://fdc.nal.usda.gov/" },
    ],
  },
  {
    kelompok: "Olahraga",
    isi: [
      { judul: "WHO (2020). Guidelines on Physical Activity and Sedentary Behaviour", dipakai: "150–300 menit aerobik sedang per minggu + latihan otot ≥ 2 hari", url: "https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who" },
      { judul: "Bull FC dkk. (2020). WHO 2020 guidelines on physical activity and sedentary behaviour. British Journal of Sports Medicine 54:1451–1462", dipakai: "Ringkasan ilmiah pedoman WHO 2020", url: "https://bjsm.bmj.com/content/54/24/1451" },
      { judul: "Ainsworth BE dkk. (2011). Compendium of Physical Activities", dipakai: "Nilai MET untuk perkiraan kalori latihan", url: "https://pubmed.ncbi.nlm.nih.gov/21681120/" },
    ],
  },
];

export default async function SumberPage() {
  const menus = await ambilSemuaMenu({ hanyaAktif: true });
  const resep = menus.filter((m) => m.sumberResep);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6">
        <p className="text-sm font-semibold text-brand-600">Sumber</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Dasar perhitungan MealMate</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Semua angka di MealMate dihitung dari rumus dan pedoman berikut. Nilai gizi dan harga bahan masih perkiraan
          dan perlu diverifikasi. Rekomendasi bersifat umum, bukan pengganti saran ahli gizi atau dokter.
        </p>

        {SUMBER.map((k) => (
          <section key={k.kelompok} className="mt-10">
            <h2 className="text-xl font-extrabold">{k.kelompok}</h2>
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
              {k.isi.map((s) => (
                <li key={s.url} className="p-4">
                  <a href={s.url} target="_blank" rel="noreferrer" className="group inline-flex items-start gap-1.5 font-semibold hover:text-brand-700">
                    {s.judul} <ExternalLink className="mt-1 size-3.5 shrink-0 text-muted group-hover:text-brand-600" />
                  </a>
                  <p className="mt-1 text-sm text-muted">Dipakai untuk: {s.dipakai}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Resep</h2>
          <p className="mt-1 text-sm text-muted">Resep diadaptasi untuk 1 porsi dan ditulis ulang. Sumber aslinya:</p>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
            {resep.map((m) => (
              <li key={m.id} className="flex flex-col gap-0.5 p-3.5 sm:flex-row sm:gap-3">
                <span className="w-44 shrink-0 font-semibold">{m.nama}</span>
                <span className="break-words text-muted">{m.sumberResep}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
