import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <span className="emoji text-6xl">🍽️</span>
        <h1 className="mt-4 text-2xl font-extrabold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-muted">Menu atau halaman yang kamu cari tidak ada.</p>
        <Link href="/" className="btn-primary btn-lg mt-6">Ke beranda</Link>
      </main>
    </>
  );
}
