import Link from "next/link";
import { ArrowRight, Carrot, FileCode2, GitBranch, Plus, UtensilsCrossed } from "lucide-react";
import { MenuVisual } from "@/components/MenuVisual";
import { JudulHalaman } from "@/components/admin/ui";
import { KELAS, type KelasHarga } from "@/lib/engine/basis-pengetahuan";
import { ambilBasisPengetahuan, ambilSemuaBahan, ambilSemuaMenu } from "@/lib/data";

export default async function Dashboard() {
  const [menus, bahan, bp] = await Promise.all([ambilSemuaMenu(), ambilSemuaBahan(), ambilBasisPengetahuan()]);
  const aktif = menus.filter((m) => m.aktif).length;
  const perKelas = (Object.keys(KELAS) as KelasHarga[]).map((k) => ({ k, n: bahan.filter((b) => b.kelasHarga === k).length }));
  const perKelompok = ["Strategi", "Olahraga", "Camilan", "Waktu", "Belanja", "Bahan", "Menu"].map((k) => ({ k, n: bp.rules.filter((r) => r.kelompok === k).length }));

  const STAT = [
    { label: "Menu aktif", nilai: `${aktif}/${menus.length}`, ikon: UtensilsCrossed, href: "/admin/menu" },
    { label: "Bahan", nilai: bahan.length, ikon: Carrot, href: "/admin/bahan" },
    { label: "Rule IF–THEN", nilai: bp.rules.length, ikon: GitBranch, href: "/admin/aturan" },
    { label: "Kode fakta", nilai: bp.fakta.length, ikon: FileCode2, href: "/admin/aturan" },
  ];

  return (
    <>
      <JudulHalaman
        judul="Dashboard"
        sub="Ringkasan basis pengetahuan MealMate."
        aksi={<Link href="/admin/menu/baru" className="btn-primary btn-md"><Plus className="size-4" />Tambah menu</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT.map(({ label, nilai, ikon: Ikon, href }) => (
          <Link key={label} href={href} className="card group p-5 transition hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Ikon className="size-5" /></span>
              <ArrowRight className="size-4 text-muted opacity-0 transition group-hover:opacity-100" />
            </div>
            <p className="mt-4 text-3xl font-extrabold">{nilai}</p>
            <p className="text-sm text-muted">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Menu terbaru</h2>
            <Link href="/admin/menu" className="text-sm font-semibold text-brand-700">Lihat semua</Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {[...menus].reverse().slice(0, 5).map((m) => (
              <li key={m.id}>
                <Link href={`/admin/menu/${m.id}`} className="flex items-center gap-3 py-3 hover:text-brand-700">
                  <MenuVisual ikon={m.ikon} gambar={m.gambar} nama={m.nama} id={m.id} ukuran="sm" className="size-11 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{m.nama}</p>
                    <p className="text-xs text-muted">{m.waktuMasak} menit · {m.bahan.filter((b) => b.peran === "utama").length} bahan utama</p>
                  </div>
                  <span className="font-mono text-xs text-muted">{bp.kodeMenu.get(m.id) ?? "–"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-bold">Rule per kelompok</h2>
            <div className="mt-4 space-y-3">
              {perKelompok.map(({ k, n }) => (
                <div key={k}>
                  <div className="flex justify-between text-sm"><span>{k}</span><span className="font-semibold">{n}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-soft">
                    <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(n / Math.max(1, bp.rules.length)) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="card p-6">
            <h2 className="font-bold">Bahan per kelas harga</h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {perKelas.map(({ k, n }) => (
                <div key={k} className="rounded-xl bg-soft p-3 text-center">
                  <p className="text-2xl font-extrabold">{n}</p>
                  <p className="text-xs text-muted capitalize">{k} ({KELAS[k].subgoal})</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
