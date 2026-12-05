import Link from "next/link";
import { CircleUserRound, LogIn } from "lucide-react";
import { ambilSesi } from "@/lib/sesi";

/** Tombol "Masuk" di header; jika sudah masuk, berubah menjadi nama pengguna → halaman akun. */
export async function TombolAkun({ terang = false }: { terang?: boolean }) {
  const sesi = await ambilSesi();
  const gaya = terang ? "btn btn-md rounded-lg px-3 text-brand-50 hover:bg-white/10" : "btn-secondary btn-md px-3";
  if (sesi)
    return (
      <Link href="/akun" className={gaya} title="Akunku">
        <CircleUserRound className="size-4" /> <span className="max-w-24 truncate">{sesi.nama.split(" ")[0]}</span>
      </Link>
    );
  return (
    <Link href="/masuk" className={gaya}>
      <LogIn className="size-4" /> Masuk
    </Link>
  );
}
