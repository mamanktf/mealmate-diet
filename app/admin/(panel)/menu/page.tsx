import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { JudulHalaman, Pesan, TombolHapus } from "@/components/admin/ui";
import { ambilSemuaMenu } from "@/lib/data";
import { rupiah } from "@/lib/format";
import { giziMenu } from "@/lib/engine/gizi";
import { kelasEnergi } from "@/lib/engine/basis-pengetahuan";
import { MenuVisual } from "@/components/MenuVisual";
import { hapusMenu } from "../../actions";

type Props = { searchParams: Promise<{ q?: string; pesan?: string; error?: string }> };

export default async function AdminMenu({ searchParams }: Props) {
  const { q = "", pesan, error } = await searchParams;
  const semua = await ambilSemuaMenu();
  const menus = semua.filter((m) => m.nama.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <JudulHalaman
        judul="Data Menu"
        sub={`${semua.length} menu di basis pengetahuan`}
        aksi={<Link href="/admin/menu/baru" className="btn-primary btn-md"><Plus className="size-4" />Tambah menu</Link>}
      />
      <Pesan pesan={pesan} error={error} />

      <form className="relative mb-4 max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <input name="q" defaultValue={q} placeholder="Cari nama menu" className="field h-10 pl-9 text-sm" />
      </form>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[860px] bg-white text-sm">
          <thead className="bg-soft text-left text-xs font-semibold tracking-wide whitespace-nowrap text-muted uppercase">
            <tr>
              <th className="w-12 px-4 py-3">No</th>
              <th className="px-4 py-3">Nama menu</th>
              <th className="px-4 py-3">Bahan utama</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Est. biaya</th>
              <th className="px-4 py-3">Energi</th>
              <th className="px-4 py-3">Status</th>
              <th className="w-32 px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {menus.map((m, i) => {
              const utama = m.bahan.filter((b) => b.peran === "utama");
              const biaya = utama.reduce((t, b) => t + b.jumlah * b.hargaSatuan, 0);
              return (
                <tr key={m.id} className="hover:bg-soft/50">
                  <td className="px-4 py-3 text-muted">{i + 1}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <MenuVisual ikon={m.ikon} gambar={m.gambar} nama={m.nama} id={m.id} ukuran="sm" className="size-10 shrink-0 rounded-lg" />
                      <span className="font-semibold">{m.nama}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{utama.map((b) => b.nama.toLowerCase()).join(", ")}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{m.waktuMasak} mnt</td>
                  <td className="px-4 py-3 whitespace-nowrap">{rupiah(biaya)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{(() => { const g = giziMenu(m); const k = kelasEnergi(g.energi); return <>{g.energi} kkal <span className="font-mono text-xs text-muted">{k.kode}</span></>; })()}</td>
                  <td className="px-4 py-3">
                    <span className={`tag ${m.aktif ? "bg-brand-50 text-brand-600" : "bg-soft text-muted"}`}>{m.aktif ? "Aktif" : "Nonaktif"}</span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-1">
                      <Link href={`/admin/menu/${m.id}`} className="rounded-md px-2 py-1 text-[13px] font-medium text-brand-600 hover:bg-brand-50">Ubah</Link>
                      <TombolHapus id={m.id} nama={m.nama} action={hapusMenu} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {menus.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">Tidak ada menu yang cocok.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Est. biaya = total harga bahan utama untuk 1 porsi jika semua bahan dibeli.</p>
    </>
  );
}
