import Link from "next/link";
import { ArrowRight, House } from "lucide-react";
import { Logo } from "./Logo";
import { TombolAkun } from "./TombolAkun";

export function Navbar({ cta = true }: { cta?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Logo kecil />
        <nav className="ml-4 hidden items-center gap-1 text-sm font-medium text-muted md:flex">
          <Link href="/" className="rounded-lg px-3 py-2 hover:bg-white hover:text-ink">Beranda</Link>
          <Link href="/cari" className="rounded-lg px-3 py-2 hover:bg-white hover:text-ink">Hitung porsi</Link>
          <Link href="/sumber" className="rounded-lg px-3 py-2 hover:bg-white hover:text-ink">Sumber</Link>
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {!cta && (
            <Link href="/" className="btn-ghost btn-md px-2.5 md:hidden" aria-label="Beranda">
              <House className="size-4" />
            </Link>
          )}
          <TombolAkun />
          {cta && (
            <Link href="/cari" className="btn-primary btn-md">
              <span className="hidden sm:inline">Hitung porsiku</span>
              <span className="sm:hidden">Mulai</span>
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-xl">
          <p><span className="font-semibold text-ink">Kepalin</span> · Sistem pakar porsi makan pakai takaran tangan untuk diet, jaga berat, dan bulking.</p>
          <p className="mt-1 text-xs leading-relaxed">
            Takaran dari saran dokter spesialis gizi dan Ade Rai, dihitung dengan rumus Mifflin-St Jeor, data gizi TKPI Kemenkes, dan pedoman
            aktivitas fisik WHO. Bukan pengganti saran ahli gizi atau dokter.
          </p>
        </div>
        <p className="flex shrink-0 gap-4">
          <Link href="/sumber" className="hover:text-ink">Sumber</Link>
          <span>SBP · S7G</span>
          <Link href="/admin" className="hover:text-ink">Admin</Link>
        </p>
      </div>
    </footer>
  );
}
