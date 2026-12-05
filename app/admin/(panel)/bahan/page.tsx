import Link from "next/link";
import { Plus } from "lucide-react";
import { JudulHalaman, Pesan, TombolHapus } from "@/components/admin/ui";
import { ambilSemuaBahan } from "@/lib/data";
import { rupiah } from "@/lib/format";
import { hapusBahan } from "../../actions";

type Props = { searchParams: Promise<{ pesan?: string; error?: string }> };
const URUTAN = ["Pokok", "Lauk", "Sayur", "Buah & Susu", "Bumbu"];

export default async function AdminBahan({ searchParams }: Props) {
  const { pesan, error } = await searchParams;
  const bahan = await ambilSemuaBahan();
  const posisi = (k: string) => (URUTAN.includes(k) ? URUTAN.indexOf(k) : URUTAN.length);
  const urut = [...bahan].sort((a, b) => posisi(a.kategori) - posisi(b.kategori) || a.nama.localeCompare(b.nama));

  return (
    <>
      <JudulHalaman
        judul="Data Bahan"
        sub="Gizi per 100 g (TKPI) dipakai untuk menghitung kalori & protein porsi (lauk, nasi, sayur, buah) setelah inferensi. Nama bahan Nasi, Telur, Ayam, Tempe, Ikan kembung, Tahu, Pisang, dan sayur dipakai sebagai acuan."
        aksi={<Link href="/admin/bahan/baru" className="btn-primary btn-md"><Plus className="size-4" />Tambah bahan</Link>}
      />
      <Pesan pesan={pesan} error={error} />

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[820px] bg-white text-sm">
          <thead className="bg-soft text-left text-xs font-semibold tracking-wide whitespace-nowrap text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Nama bahan</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Kelas harga</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Gizi / 100 g</th>
              <th className="px-4 py-3">Dipakai di</th>
              <th className="w-32 px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {urut.map((b) => (
              <tr key={b.id} className="hover:bg-soft/50">
                <td className="px-4 py-3 font-semibold"><span className="emoji mr-2.5 text-lg">{b.ikon}</span>{b.nama}</td>
                <td className="px-4 py-3 text-muted">{b.kategori}</td>
                <td className="px-4 py-3">
                  <span className={`tag ${b.kelasHarga === "mahal" ? "bg-danger-50 text-danger-600" : b.kelasHarga === "sedang" ? "bg-sun-50 text-sun-700" : "bg-brand-50 text-brand-700"}`}>{b.kelasHarga}</span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{rupiah(b.hargaSatuan)} <span className="text-muted">/ {b.satuan}</span></td>
                <td className="px-4 py-3 whitespace-nowrap text-muted" title={b.sumberGizi ?? undefined}>{b.gizi.energi} kkal · {b.gizi.protein} g prot{b.sumberGizi && <span className="block text-[11px]">{b.sumberGizi.split(" ").slice(0, 2).join(" ")}</span>}</td>
                <td className="px-4 py-3 text-muted">{b.dipakai} menu</td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/bahan/${b.id}`} className="rounded-md px-2 py-1 text-[13px] font-medium text-brand-600 hover:bg-brand-50">Ubah</Link>
                    <TombolHapus id={b.id} nama={b.nama} action={hapusBahan} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
