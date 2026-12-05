import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { JudulHalaman } from "@/components/admin/ui";
import { ProsesInferensi } from "@/components/admin/ProsesInferensi";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { konsultasi } from "@/lib/engine/konsultasi";
import { ambilBasisPengetahuan } from "@/lib/data";
import { bacaInput, INPUT_DEFAULT, keQuery } from "@/lib/query";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Simulasi konsultasi untuk presentasi: isi input, lalu lihat setiap iterasi Queue Q. */
export default async function Simulasi({ searchParams }: Props) {
  const sp = await searchParams;
  const bp = await ambilBasisPengetahuan();
  const input = bacaInput(sp);
  const hasil = input ? konsultasi(bp, input) : null;
  const i = input ?? INPUT_DEFAULT;
  const p = i.profil;
  const r = hasil?.ringkasan;

  return (
    <>
      <JudulHalaman judul="Simulasi Inferensi" sub="Jalankan forward chaining dengan input tertentu dan lihat setiap iterasi Queue Q, seperti tabel pada materi Pertemuan 9." />

      <form className="rounded-xl border border-line bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <Pilih nama="program" label="Program" nilai={p.program} opsi={[["diet", "G1 · Diet"], ["jaga", "G2 · Jaga berat"], ["bulking", "G3 · Bulking"]]} />
          <Pilih nama="jk" label="Jenis kelamin" nilai={p.jk} opsi={[["L", "Laki-laki"], ["P", "Perempuan"]]} />
          <Isian nama="umur" label="Umur (th)" nilai={p.umur} />
          <Pilih nama="akt" label="Aktivitas" nilai={p.aktivitas} opsi={[["rendah", "L1 · Rendah"], ["sedang", "L2 · Sedang"], ["tinggi", "L3 · Tinggi"]]} />
          <Isian nama="bb" label="Berat (kg)" nilai={p.bb} />
          <Isian nama="tb" label="Tinggi (cm)" nilai={p.tb} />
          <Pilih nama="makan" label="Makan sehari" nilai={String(i.makan)} opsi={[["3", "M1 · 3x"], ["4", "M2 · 4x"], ["5", "M3 · 5x"]]} />
          <Pilih nama="beban" label="Latihan beban" nilai={i.beban ? "1" : "0"} opsi={[["0", "X0 · Belum rutin"], ["1", "X1 · Rutin"]]} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn-primary btn-lg"><Play className="size-4" /> Jalankan</button>
          <Link href="/admin/simulasi?program=diet&jk=P&umur=20&bb=58&tb=158&akt=rendah&makan=4&beban=0" className="text-sm font-semibold text-brand-600">
            Isi contoh laporan (P, 20 th, 58 kg, 158 cm, diet, 4x makan)
          </Link>
        </div>
      </form>

      {!hasil && <p className="mt-6 text-sm text-muted">Isi input lalu tekan Jalankan.</p>}

      {hasil && input && r && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Perhitungan pendukung" nilai={`IMT ${r.imt} (${hasil.faktaUser[1]})`} sub={`TDEE ${r.tdee} kkal · target ${r.targetKalori} kkal (${r.kelasTarget}) · ${r.targetProtein} g protein`} />
            <Stat label="Strategi" nilai={r.strategi} sub={r.peringatan.length ? "melalui rule pengaman" : "langsung dari program + IMT"} />
            <Stat label="Paket porsi" nilai={hasil.paket?.kode ?? "–"} sub={hasil.paket ? bp.label.get(hasil.paket.kode)!.replace("Paket porsi: ", "") : "tidak ada"} />
            <Stat label="Program olahraga" nilai={`${hasil.olahraga.program} + ${hasil.olahraga.level}`} sub={`${hasil.olahraga.judul} · ${hasil.olahraga.menitKardio} mnt kardio`} />
          </div>
          {hasil.rencana && (
            <p className="text-sm text-muted">
              Setelah inferensi: {hasil.rencana.jadwal.map((j) => `${j.waktu} (${j.lauk.id}) ${j.energi} kkal`).join(" · ")} + buah {hasil.buah.energi} kkal
              {hasil.rencana.camilan.length > 0 && ` + camilan ${hasil.rencana.camilan.map((c) => c.nama.toLowerCase()).join(", ")}`}
              {hasil.rencana.pengurangan.energi > 0 && ` − nasi dikurangi ${hasil.rencana.pengurangan.energi} kkal`}
              {hasil.rencana.tambahan.energi > 0 && ` + porsi tambahan ${hasil.rencana.tambahan.energi} kkal (${hasil.rencana.jadwal.filter((j) => j.tambahan.length).map((j) => `${j.waktu}: ${j.tambahan.map((x) => x.takaran.rumahan).join(", ")}`).join("; ")})`} ={" "}<b className="text-ink">{hasil.rencana.total.energi} kkal, {hasil.rencana.total.protein} g protein</b>
            </p>
          )}
          <Link href={`/hasil?${keQuery(input)}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
            <ExternalLink className="size-4" /> Buka tampilan pengguna untuk input ini
          </Link>
          <ProsesInferensi fc={hasil.fc} label={Object.fromEntries(bp.label)} rules={bp.rules.map((x) => ({ kode: x.kode, teks: tulisRule(x) }))} />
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
