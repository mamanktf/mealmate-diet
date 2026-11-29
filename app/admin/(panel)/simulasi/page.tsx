import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { JudulHalaman } from "@/components/admin/ui";
import { ProsesInferensi } from "@/components/admin/ProsesInferensi";
import { BUDGET, WAKTU } from "@/lib/engine/basis-pengetahuan";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { konsultasi } from "@/lib/engine/konsultasi";
import { ambilBasisPengetahuan } from "@/lib/data";
import { rupiah } from "@/lib/format";
import { bacaInput, keQuery, PROFIL_DEFAULT } from "@/lib/query";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Simulasi konsultasi untuk presentasi: isi input, lalu lihat setiap iterasi Queue Q. */
export default async function Simulasi({ searchParams }: Props) {
  const sp = await searchParams;
  const bp = await ambilBasisPengetahuan();
  // checkbox bahan dikirim sebagai ?bahan=1&bahan=4 → ubah ke format b=1,4
  const daftar = ([] as string[]).concat(sp.bahan ?? []);
  const params = { ...sp, b: daftar.length ? daftar.join(",") : sp.b };
  const input = bacaInput(params);
  const hasil = input ? konsultasi(bp, input) : null;
  const p = input?.profil ?? PROFIL_DEFAULT;
  const dipilih = new Set(input?.bahanTersedia ?? []);

  return (
    <>
      <JudulHalaman judul="Simulasi Inferensi" sub="Jalankan forward chaining dengan input tertentu dan lihat setiap iterasi Queue Q, seperti tabel pada materi Pertemuan 9." />

      <form className="rounded-xl border border-line bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Pilih nama="jk" label="Jenis kelamin" nilai={p.jk} opsi={[["L", "Laki-laki"], ["P", "Perempuan"]]} />
          <Isian nama="umur" label="Umur (th)" nilai={p.umur} />
          <Isian nama="bb" label="Berat (kg)" nilai={p.bb} />
          <Isian nama="tb" label="Tinggi (cm)" nilai={p.tb} />
          <Pilih nama="akt" label="Aktivitas" nilai={p.aktivitas} opsi={[["rendah", "Rendah"], ["sedang", "Sedang"], ["tinggi", "Tinggi"]]} />
          <Pilih nama="tujuan" label="Tujuan" nilai={p.tujuan} opsi={[["cutting", "Cutting"], ["jaga", "Jaga berat"], ["bulking", "Bulking"]]} />
        </div>
        <fieldset className="mt-4">
          <legend className="label">Bahan tersedia</legend>
          <div className="flex flex-wrap gap-1.5">
            {bp.bahan.map((b) => (
              <label key={b.id} className="cursor-pointer">
                <input type="checkbox" name="bahan" value={b.id} defaultChecked={dipilih.has(b.id)} className="peer sr-only" />
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-800 peer-focus-visible:ring-2">
                  <span className="font-mono text-[11px] text-muted">{bp.kodeBahan.get(b.id)}</span> {b.nama}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <Pilih nama="belanja" label="Belanja" nilai={input ? (input.bolehBelanja ? "1" : "0") : "1"} opsi={[["1", "Boleh belanja"], ["0", "Tidak belanja"]]} />
          <Pilih nama="budget" label="Budget" nilai={String(input?.budget ?? 10000)} opsi={BUDGET.map((b) => [String(b.nilai), b.ket])} />
          <Pilih nama="waktu" label="Waktu maks." nilai={String(input?.waktuMaks ?? 30)} opsi={WAKTU.map((w) => [String(w.menit), `${w.menit} menit`])} />
          <button className="btn-primary btn-lg self-end"><Play className="size-4" /> Jalankan</button>
        </div>
      </form>

      {!hasil && <p className="mt-6 text-sm text-muted">Pilih minimal satu bahan, lalu tekan Jalankan.</p>}

      {hasil && input && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Strategi" nilai={hasil.ringkasan.strategi} sub={`IMT ${hasil.ringkasan.imt} (${hasil.ringkasan.kategoriImt})`} />
            <Stat label="Target harian" nilai={`${hasil.ringkasan.targetKalori} kkal`} sub={`${hasil.ringkasan.targetProtein} g protein · TDEE ${hasil.ringkasan.tdee}`} />
            <Stat label="Menu lolos" nilai={`${hasil.rekomendasi.length} dari ${bp.menus.length}`} sub={hasil.rekomendasi.slice(0, 3).map((r) => r.menu.nama).join(", ") || "–"} />
            <Stat label="Program olahraga" nilai={`${hasil.olahraga.program} + ${hasil.olahraga.level}`} sub={`${hasil.olahraga.judul} · ${hasil.olahraga.menitKardio} mnt kardio`} />
          </div>
          {hasil.rencana && (
            <p className="text-sm text-muted">
              Rencana makan: {hasil.rencana.menu.map((m) => `${m.waktu} ${m.menu.menu.nama} ×${m.porsi}`).join(" · ")}
              {hasil.rencana.camilan.length > 0 && ` · camilan ${hasil.rencana.jenisCamilan}: ${hasil.rencana.camilan.map((c) => c.nama).join(", ")}`} = <b className="text-ink">{hasil.rencana.totalEnergi} kkal</b>
              {hasil.rencana.menu.some((m) => m.menu.biayaBelanja) && ` · belanja ${rupiah(hasil.rencana.menu.reduce((t, m) => t + m.menu.biayaBelanja * m.porsi, 0))}`}
            </p>
          )}
          {hasil.tidakLolos.some((t) => t.lolosRule) && (
            <p className="rounded-xl bg-sun-50 px-4 py-3 text-sm text-sun-700">
              <b>Konklusi tercapai tetapi ditolak pemeriksaan total biaya (setelah inferensi): </b>
              {hasil.tidakLolos.filter((t) => t.lolosRule).map((t) => `${t.kode} ${t.menu.nama}`).join(", ")}.
              Rule belanja S1–S3 memeriksa kelas harga tiap bahan; total belanja diperiksa setelah forward chaining selesai.
            </p>
          )}
          <Link href={`/hasil?${keQuery(input)}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
            <ExternalLink className="size-4" /> Buka tampilan pengguna untuk input ini
          </Link>
          <ProsesInferensi fc={hasil.fc} label={Object.fromEntries(bp.label)} rules={bp.rules.map((r) => ({ kode: r.kode, teks: tulisRule(r) }))} />
        </div>
      )}
    </>
  );
}

function Isian({ nama, label, nilai }: { nama: string; label: string; nilai: number }) {
  return (
    <label>
      <span className="label">{label}</span>
      <input name={nama} defaultValue={nilai} inputMode="decimal" className="field" />
    </label>
  );
}

function Pilih({ nama, label, nilai, opsi }: { nama: string; label: string; nilai: string; opsi: string[][] }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select name={nama} defaultValue={nilai} className="field">
        {opsi.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

function Stat({ label, nilai, sub }: { label: string; nilai: string; sub: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 text-lg font-extrabold first-letter:uppercase">{nilai}</p>
      <p className="mt-0.5 text-xs text-muted">{sub}</p>
    </div>
  );
}
