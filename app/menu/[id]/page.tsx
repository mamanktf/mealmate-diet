import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock, ShoppingBasket, Sparkles } from "lucide-react";
import { Footer, Navbar } from "@/components/Navbar";
import { MenuVisual } from "@/components/MenuVisual";
import { KELAS, kelasEnergi } from "@/lib/engine/basis-pengetahuan";
import { giziMenu } from "@/lib/engine/gizi";
import { ambilMenu } from "@/lib/data";
import { rupiah } from "@/lib/format";
import { bacaInput, keQuery } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { DetailTabs, type Alasan } from "./DetailTabs";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const NAMA_STRATEGI = { defisit: "cutting (defisit kalori)", pemeliharaan: "jaga berat", surplus: "bulking (surplus kalori)" };

export async function generateMetadata({ params }: Props) {
  const menu = await ambilMenu(Number((await params).id));
  return { title: menu ? `${menu.nama} – MealMate` : "Menu – MealMate" };
}

export default async function DetailMenu({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const menu = await ambilMenu(Number(id));
  if (!menu) notFound();

  const input = bacaInput(sp);
  const hasil = input ? (await cariRekomendasi(input)).hasil : null;
  const rek = hasil?.rekomendasi.find((r) => r.menu.id === menu.id);
  const tolak = hasil?.tidakLolos.find((t) => t.menu.id === menu.id);
  const tersedia = new Set(input?.bahanTersedia ?? []);
  const gizi = giziMenu(menu);
  const porsi = Number(sp.porsi) || 1;

  // Alasan dalam bahasa sehari-hari (detail rule & kode fakta hanya di halaman admin)
  const alasan: Alasan[] = [];
  if (hasil && input) {
    const utama = menu.bahan.filter((b) => b.peran === "utama");
    const ada = utama.filter((b) => tersedia.has(b.bahanId));
    const kurang = utama.filter((b) => !tersedia.has(b.bahanId));
    if (ada.length) alasan.push({ ok: true, teks: `Kamu sudah punya ${ada.map((b) => b.nama.toLowerCase()).join(", ")}.` });
    for (const b of kurang) {
      const bisa = input.bolehBelanja && input.budget >= KELAS[b.kelasHarga].budgetMin;
      alasan.push(
        bisa
          ? { ok: true, teks: `${b.nama} bisa dibeli: termasuk bahan ${b.kelasHarga}, masuk budget ${rupiah(input.budget)}.` }
          : { ok: false, teks: input.bolehBelanja ? `${b.nama} termasuk bahan ${b.kelasHarga}, butuh budget minimal ${rupiah(KELAS[b.kelasHarga].budgetMin)}.` : `${b.nama} belum ada dan kamu memilih tidak belanja.` },
      );
    }
    alasan.push(
      menu.waktuMasak <= input.waktuMaks
        ? { ok: true, teks: `Waktu masak ${menu.waktuMasak} menit, masih dalam batas ${input.waktuMaks} menit.` }
        : { ok: false, teks: `Butuh ${menu.waktuMasak} menit, batasmu ${input.waktuMaks} menit.` },
    );
    const kelas = kelasEnergi(gizi.energi);
    const cocok = hasil.fc.fakta.includes(kelas.kode);
    alasan.push({
      ok: cocok,
      teks: `Energinya ±${gizi.energi} kkal per porsi (kelas ${kelas.label}), ${cocok ? "sesuai" : "kurang sesuai"} untuk ${NAMA_STRATEGI[hasil.ringkasan.strategi]}.`,
    });
  }

  const kembali = input ? `/hasil?${keQuery(input, { tab: typeof sp.tab === "string" ? sp.tab : "rencana" })}` : "/";

  return (
    <>
      <Navbar cta={false} />
      <main className="mx-auto max-w-5xl px-4 pt-4 pb-20 sm:px-6">
        <Link href={kembali} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
          <ChevronLeft className="size-4" /> {input ? "Kembali ke rencana" : "Kembali"}
        </Link>

        <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,400px)_1fr] md:gap-8">
          <div className="space-y-4 animasi-naik">
            <MenuVisual ikon={menu.ikon} gambar={menu.gambar} nama={menu.nama} id={menu.id} ukuran="xl" className="aspect-[4/3] w-full rounded-3xl shadow-card" />
            <div>
              <div className="flex flex-wrap gap-1.5">
                {rek && <span className="tag bg-brand-600 py-1 text-white"><Sparkles className="size-3" /> Cocok untukmu</span>}
                {tolak && <span className="tag bg-rose-50 py-1 text-rose-600">Belum cocok</span>}
              </div>
              <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-tight sm:text-3xl">{menu.nama}</h1>
              {menu.deskripsi && <p className="mt-1.5 leading-relaxed text-muted">{menu.deskripsi}</p>}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />{menu.waktuMasak} menit</span>
                {rek && <span className="inline-flex items-center gap-1.5"><ShoppingBasket className="size-4" />{rek.daftarBelanja.length ? `Belanja ${rupiah(rek.biayaBelanja)} / porsi` : "Tanpa belanja"}</span>}
              </p>
            </div>
          </div>

          <div>
            <DetailTabs
              tabAwal={typeof sp.bagian === "string" ? sp.bagian : "resep"}
              adaInput={!!input}
              porsiAwal={porsi}
              gizi={gizi}
              targetKalori={hasil?.ringkasan.targetKalori ?? null}
              bahan={menu.bahan.map((b) => ({
                id: b.bahanId, nama: b.nama, ikon: b.ikon, jumlah: b.jumlah, satuan: b.satuan, peran: b.peran,
                ada: tersedia.has(b.bahanId), biaya: Math.round(b.jumlah * b.hargaSatuan), kelas: b.kelasHarga,
              }))}
              langkah={menu.langkah}
              belanja={rek?.daftarBelanja ?? null}
              alasan={alasan}
              lolos={!!rek}
              sumber={menu.sumberResep}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
