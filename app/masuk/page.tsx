import Link from "next/link";
import { redirect } from "next/navigation";
import { Database, KeyRound } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ambilSesi, statusAkun } from "@/lib/sesi";
import { FormMasuk } from "./FormMasuk";

export const dynamic = "force-dynamic";
export const metadata = { title: "Masuk – Kepalin" };

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ lanjut?: string; mode?: string }> }) {
  const { lanjut = "/akun", mode } = await searchParams;
  const status = statusAkun();
  if (await ambilSesi()) redirect("/akun");

  return (
    <>
      <Navbar cta={false} />
      <main className="mx-auto max-w-md px-4 pt-10 pb-20">
        <h1 className="text-[26px] font-extrabold tracking-tight">Masuk ke Kepalin</h1>
        <p className="mt-1.5 text-muted">Akun itu opsional. Dengan akun, profilmu tersimpan, riwayat konsultasi tercatat, dan kamu bisa memantau berat badan tiap minggu.</p>

        {status === "aktif" ? (
          <FormMasuk lanjut={lanjut} modeAwal={mode === "daftar" ? "daftar" : "masuk"} />
        ) : (
          <div className="mt-8 rounded-2xl border border-line bg-white p-5">
            <span className="grid size-11 place-items-center rounded-xl bg-lime-soft text-hutan">
              {status === "demo" ? <Database className="size-5" /> : <KeyRound className="size-5" />}
            </span>
            <h2 className="mt-4 font-extrabold">{status === "demo" ? "Fitur akun butuh database" : "Fitur akun belum dikonfigurasi"}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {status === "demo"
                ? "Versi ini berjalan dalam mode demo tanpa database, jadi akun, riwayat, dan catatan berat badan belum bisa disimpan. Semua fitur hitung porsi tetap bisa kamu pakai tanpa akun."
                : "Admin perlu mengisi SESSION_SECRET (minimal 32 karakter acak) di file .env, lalu menjalankan ulang aplikasi. Hitung porsi tetap bisa dipakai tanpa akun."}
            </p>
            <Link href="/cari" className="btn-primary btn-lg mt-5 w-full">Hitung porsi tanpa akun</Link>
          </div>
        )}
      </main>
    </>
  );
}
