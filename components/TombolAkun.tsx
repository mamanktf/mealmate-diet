import Link from "next/link";
import { LogIn } from "lucide-react";

/** Tombol "Masuk" di header. */
export async function TombolAkun({ terang = false }: { terang?: boolean }) {
  return (
    <Link href="/masuk" className={terang ? "btn btn-md rounded-lg px-3 text-brand-50 hover:bg-white/10" : "btn-secondary btn-md px-3"}>
      <LogIn className="size-4" /> Masuk
    </Link>
  );
}
