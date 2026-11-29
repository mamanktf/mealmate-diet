import Link from "next/link";
import { ExternalLink, Info, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/Logo";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { MODE_DEMO, cekDataGizi } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const gizi = await cekDataGizi();
  return (
    <div className="min-h-dvh bg-cream md:flex">
      <aside className="bg-[#14211a] px-4 py-4 md:sticky md:top-0 md:flex md:h-dvh md:w-64 md:shrink-0 md:flex-col md:px-5 md:py-6">
        <div className="mb-4 flex items-center justify-between md:mb-8">
          <Logo href="/admin" kecil terang />
          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/70">Admin</span>
        </div>
        <div className="-mx-1 flex-1 overflow-x-auto px-1 md:flex md:flex-col md:overflow-visible">
          <NavAdmin />
        </div>
        <Link href="/" className="mt-4 hidden items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-white/60 hover:text-white md:flex">
          <ExternalLink className="size-4" /> Buka aplikasi
        </Link>
      </aside>
      <div className="min-w-0 flex-1">
        {MODE_DEMO && (
          <div className="flex items-center gap-2 border-b border-sun-100 bg-sun-50 px-6 py-2.5 text-[13px] text-sun-700">
            <Info className="size-4 shrink-0" />
            Mode demo: data diambil dari file contoh dan tidak bisa diubah. Isi DATABASE_URL di .env untuk memakai MySQL.
          </div>
        )}
        {gizi.kosong.length > 0 && (
          <div className="flex items-start gap-2 border-b border-danger-500/20 bg-danger-50 px-6 py-3 text-[13px] text-danger-600">
            <TriangleAlert className="mt-px size-4 shrink-0" />
            <span>
              <b>{gizi.kosong.length} dari {gizi.total} bahan belum punya data gizi</b> ({gizi.kosong.slice(0, 6).join(", ")}{gizi.kosong.length > 6 ? ", …" : ""}).
              Semua menu yang memakai bahan ini terbaca 0 kkal sehingga rekomendasi cutting/bulking kosong.
              Jalankan <code className="font-mono font-semibold">npm run db:seed</code> untuk mengisi data contoh, atau isi gizinya di <b>Data Bahan</b>.
            </span>
          </div>
        )}
        <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">{children}</div>
      </div>
    </div>
  );
}
