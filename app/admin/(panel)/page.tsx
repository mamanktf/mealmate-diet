import Link from "next/link";
import { ArrowRight, Carrot, Cpu, FileCode2, GitBranch, Package, UtensilsCrossed } from "lucide-react";
import { JudulHalaman } from "@/components/admin/ui";
import { KELOMPOK } from "@/lib/engine/basis-pengetahuan";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { ambilBasisPengetahuan, ambilSemuaBahan, ambilSemuaMenu } from "@/lib/data";

export default async function Dashboard() {
  const [menus, bahan, bp] = await Promise.all([ambilSemuaMenu(), ambilSemuaBahan(), ambilBasisPengetahuan()]);
  const perKelompok = KELOMPOK.map((k) => ({ k, n: bp.rules.filter((r) => r.kelompok === k).length }));

  const STAT = [
    { label: "Rule IF–THEN", nilai: bp.rules.length, ikon: GitBranch, href: "/admin/aturan" },
    { label: "Kode fakta", nilai: bp.fakta.length, ikon: FileCode2, href: "/admin/aturan" },
    { label: "Paket porsi (P)", nilai: bp.paket.size, ikon: Package, href: "/admin/aturan" },
    { label: "Bahan (data gizi)", nilai: bahan.length, ikon: Carrot, href: "/admin/bahan" },
    { label: "Ide masakan", nilai: menus.length, ikon: UtensilsCrossed, href: "/admin/menu" },
  ];

  return (
    <>
      <JudulHalaman
        judul="Dashboard"
        sub="Ringkasan basis pengetahuan Kepalin: aturan porsi makan per kali makan."
        aksi={<Link href="/admin/simulasi" className="btn-primary btn-md"><Cpu className="size-4" />Simulasi inferensi</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STAT.map(({ label, nilai, ikon: Ikon, href }) => (
          <Link key={label} href={href} className="card group p-5 transition hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-lime-soft text-hutan"><Ikon className="size-5" /></span>
              <ArrowRight className="size-4 text-muted opacity-0 transition group-hover:opacity-100" />
            </div>
            <p className="mt-4 text-3xl font-extrabold">{nilai}</p>
            <p className="text-sm text-muted">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6">
          <h2 className="font-bold">Contoh rule</h2>
          <ul className="mt-4 space-y-2 font-mono text-[13px]">
            {["D1", "KB1", "PR2", "LM1", "O4", "P1"].map((k) => bp.rules.find((r) => r.konklusi === k)).filter((r) => !!r).map((r) => (
              <li key={r.kode} className="rounded-lg bg-soft px-3 py-2 break-all">{tulisRule(r)}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">Rule disusun di kode (lib/engine/basis-pengetahuan.ts), tidak disimpan di database. Rule paket P dibuat otomatis dari kombinasi KB × PR × LM × M yang bisa dicapai.</p>
        </section>

        <section className="card p-6">
          <h2 className="font-bold">Rule per kelompok</h2>
          <div className="mt-4 space-y-3">
            {perKelompok.map(({ k, n }) => (
              <div key={k}>
                <div className="flex justify-between text-sm"><span>{k}</span><span className="font-semibold">{n}</span></div>
                <div className="mt-1 h-2 rounded-full bg-soft">
                  <div className="h-2 rounded-full bg-hutan" style={{ width: `${(n / Math.max(1, bp.rules.length)) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
