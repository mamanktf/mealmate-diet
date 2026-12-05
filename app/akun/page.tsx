import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, LogOut, Trash2 } from "lucide-react";
import { Footer, Navbar } from "@/components/Navbar";
import { dataAkun } from "@/lib/akun";
import { PROGRAM_LABEL } from "@/lib/format";
import { keQuery } from "@/lib/query";
import { ambilSesi, statusAkun } from "@/lib/sesi";
import { hapusCatatan, hapusKonsultasi, keluar } from "./actions";
import { FormCatatBerat } from "./Formulir";
import { GrafikBerat } from "./GrafikBerat";

export const dynamic = "force-dynamic";
export const metadata = { title: "Akunku – Kepalin" };

const tglPanjang = (d: Date | string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export default async function AkunPage() {
  if (statusAkun() !== "aktif") redirect("/masuk");
  const sesi = await ambilSesi();
  if (!sesi) redirect("/masuk?lanjut=/akun");

  let data: Awaited<ReturnType<typeof dataAkun>>;
  try {
    data = await dataAkun(sesi.uid);
  } catch {
    return (
      <>
        <Navbar cta={false} />
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="text-xl font-extrabold">Database tidak bisa dihubungi</h1>
          <p className="mt-2 text-muted">Coba lagi beberapa saat lagi.</p>
        </main>
      </>
    );
  }
  if (!data.user) redirect("/masuk");
  const { user, riwayat, catatan } = data;
  const terakhir = riwayat[0];
  const hariIni = new Date().toISOString().slice(0, 10);
  const selisih = catatan.length > 1 ? Math.round((catatan[catatan.length - 1].berat - catatan[0].berat) * 10) / 10 : null;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-brand-500">Akunku</p>
            <h1 className="mt-0.5 text-[26px] font-extrabold tracking-tight">Halo, {user.nama}</h1>
            <p className="text-sm text-muted">{user.email} · bergabung {tglPanjang(user.dibuat)}</p>
          </div>
          <form action={keluar}>
            <button className="btn-secondary btn-md"><LogOut className="size-4" /> Keluar</button>
          </form>
        </div>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Progres berat */}
          <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-extrabold">Progres berat badan</h2>
              {selisih !== null && (
                <span className="text-sm text-muted">
                  {selisih === 0 ? "Stabil" : `${selisih > 0 ? "Naik" : "Turun"} ${Math.abs(selisih).toLocaleString("id-ID")} kg`} sejak {tglPanjang(catatan[0].tanggal)}
                </span>
              )}
            </div>
            <p className="text-[13px] text-muted">Catat seminggu sekali di hari dan jam yang sama (mis. Senin pagi sebelum sarapan).</p>
            <div className="mt-4"><GrafikBerat data={catatan.map(({ tanggal, berat }) => ({ tanggal, berat }))} /></div>
            <div className="mt-4 border-t border-line pt-4">
              <FormCatatBerat hariIni={hariIni} beratAwal={catatan.at(-1)?.berat ?? terakhir?.input.profil.bb ?? null} />
            </div>
            {catatan.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold text-brand-600">Lihat tabel catatan ({catatan.length})</summary>
                <table className="mt-2 w-full text-sm">
                  <thead className="text-left text-xs text-muted"><tr><th className="py-1.5">Tanggal</th><th className="py-1.5 text-right">Berat</th><th /></tr></thead>
                  <tbody className="divide-y divide-line">
                    {[...catatan].reverse().map((c) => (
                      <tr key={c.id}>
                        <td className="py-1.5">{tglPanjang(c.tanggal)}</td>
                        <td className="py-1.5 text-right font-semibold tabular-nums">{c.berat.toLocaleString("id-ID")} kg</td>
                        <td className="w-10 py-1.5 text-right">
                          <form action={hapusCatatan}>
                            <input type="hidden" name="id" value={c.id} />
                            <button aria-label={`Hapus catatan ${tglPanjang(c.tanggal)}`} className="rounded p-1 text-muted hover:bg-danger-50 hover:text-danger-600"><Trash2 className="size-3.5" /></button>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            )}
          </section>

          <aside className="space-y-4">
            {/* Profil tersimpan */}
            <section className="rounded-2xl bg-hutan p-4 text-white">
              <p className="text-xs font-semibold tracking-wider text-brand-200 uppercase">Profil tersimpan</p>
              {terakhir ? (
                <>
                  <p className="mt-2 text-sm text-brand-50">
                    {terakhir.input.profil.jk === "L" ? "Laki-laki" : "Perempuan"}, {terakhir.input.profil.umur} th, {terakhir.input.profil.bb} kg, {terakhir.input.profil.tb} cm ·
                    program {PROGRAM_LABEL[terakhir.hasil.strategi as keyof typeof PROGRAM_LABEL]?.judul.toLowerCase() ?? terakhir.input.profil.program} · makan {terakhir.input.makan}x
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/hasil?${keQuery(terakhir.input)}`} className="btn-lime btn-md">Porsi terakhir <ArrowRight className="size-4" /></Link>
                    <Link href="/cari" className="btn btn-md rounded-lg text-brand-50 hover:bg-white/10">Hitung ulang</Link>
                  </div>
                  <p className="mt-2 text-xs text-brand-200">Wizard otomatis terisi profil ini.</p>
                </>
              ) : (
                <p className="mt-2 text-sm text-brand-50">Belum ada. Hitung porsimu lalu tekan &ldquo;Simpan rencanaku&rdquo;.</p>
              )}
            </section>

            {/* Riwayat */}
            <section className="rounded-2xl border border-line bg-white p-4">
              <h2 className="font-extrabold">Riwayat konsultasi</h2>
              {riwayat.length === 0 && <p className="mt-2 text-sm text-muted">Belum ada konsultasi tersimpan.</p>}
              <ul className="mt-2 divide-y divide-line">
                {riwayat.map((k) => (
                  <li key={k.id} className="flex items-start gap-2 py-2.5">
                    <Link href={`/hasil?${keQuery(k.input)}`} className="min-w-0 flex-1 hover:text-brand-600">
                      <span className="block text-xs text-muted">{tglPanjang(k.tanggal)}</span>
                      <span className="block text-sm font-bold">
                        {PROGRAM_LABEL[k.hasil.strategi as keyof typeof PROGRAM_LABEL]?.judul ?? k.hasil.strategi} · {k.hasil.targetKalori.toLocaleString("id-ID")} kkal · {k.input.profil.bb} kg
                      </span>
                      {k.hasil.paketLabel && <span className="block text-xs text-muted">{k.hasil.paketLabel}</span>}
                    </Link>
                    <form action={hapusKonsultasi}>
                      <input type="hidden" name="id" value={k.id} />
                      <button aria-label="Hapus riwayat" className="rounded p-1 text-muted hover:bg-danger-50 hover:text-danger-600"><Trash2 className="size-3.5" /></button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
