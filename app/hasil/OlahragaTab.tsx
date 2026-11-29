"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Info, Moon, Play, RotateCcw } from "lucide-react";
import { Ilustrasi } from "@/components/Ilustrasi";
import { ALAT_RUMAH, type ProgramLatihan } from "@/lib/engine/olahraga";
import { bacaProgres, kodeHariIni, simpanProgres, type Progres } from "@/lib/progres";

export function OlahragaTab({ program, q }: { program: ProgramLatihan; q: string }) {
  const [progres, setProgres] = useState<Progres>({});
  const [hari, setHari] = useState<string>("Sen");
  const [siap, setSiap] = useState(false);
  const [kodeHari, setKodeHari] = useState<string | null>(null);

  useEffect(() => {
    setProgres(bacaProgres());
    setHari(kodeHariIni());
    setKodeHari(kodeHariIni());
    setSiap(true);
  }, []);

  const tandai = (kode: string) => {
    const baru = { ...progres, [kode]: !progres[kode] };
    setProgres(baru);
    simpanProgres(baru);
  };
  const reset = () => {
    setProgres({});
    simpanProgres({});
  };

  const menitSelesai = program.jadwal.filter((h) => progres[h.kode]).flatMap((h) => h.kegiatan).filter((k) => k.jenis === "kardio").reduce((t, k) => t + k.menit, 0);
  const ototSelesai = program.jadwal.filter((h) => progres[h.kode] && h.kegiatan.some((k) => k.jenis === "otot")).length;
  const sisa = Math.max(0, program.menitKardio - menitSelesai);
  const hariIni = program.jadwal.find((h) => h.kode === hari)!;
  const sesiHariIni = hariIni.kegiatan.find((k) => k.jenis === "otot");
  const kardioHariIni = hariIni.kegiatan.filter((k) => k.jenis === "kardio");
  const sudah = !!progres[hari];
  const r = 38;
  const keliling = 2 * Math.PI * r;
  const persen = Math.min(1, menitSelesai / program.menitKardio);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 animasi-naik lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">
        {/* Progres mingguan */}
        <section className="flex items-center gap-4 rounded-[22px] bg-brand-700 p-4 text-white sm:p-5">
          <svg width="96" height="96" viewBox="0 0 96 96" role="img" aria-label={`${menitSelesai} dari ${program.menitKardio} menit kardio`} className="shrink-0">
            <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
            {siap && menitSelesai > 0 && (
              <circle
                cx="48" cy="48" r={r} fill="none" stroke="#7fc497" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={`${keliling * persen} ${keliling}`} transform="rotate(-90 48 48)"
                className="cincin-progres" style={{ ["--panjang" as string]: keliling * persen }}
              />
            )}
            <text x="48" y="48" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">{menitSelesai}</text>
            <text x="48" y="63" textAnchor="middle" fontSize="10" fill="#afdcbd">/{program.menitKardio} mnt</text>
          </svg>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-brand-200">Progres minggu ini · {program.tujuan}</p>
            <p className="mt-1 text-lg leading-tight font-extrabold">
              {sisa === 0 && ototSelesai >= program.hariOtot ? "Target minggu ini tercapai!" : sisa === 0 ? "Kardio beres, tinggal latihan otot!" : `${sisa} menit lagi, kamu pasti bisa!`}
            </p>
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-brand-100">
              {Array.from({ length: program.hariOtot }, (_, i) => (
                <span key={i} className={`grid size-[18px] place-items-center rounded-md ${i < ototSelesai ? "bg-brand-300" : "border-2 border-white/35"}`}>
                  {i < ototSelesai && <Check className="size-3 text-brand-800" strokeWidth={3.5} />}
                </span>
              ))}
              <span className="ml-1">{ototSelesai} dari {program.hariOtot} latihan otot</span>
            </div>
          </div>
        </section>

        {/* Kalender minggu */}
        <div className="grid grid-cols-7 gap-1.5">
          {program.jadwal.map((h) => {
            const aktif = h.kode === hari;
            const selesai = progres[h.kode];
            const libur = h.kegiatan.length === 0;
            const otot = h.kegiatan.some((k) => k.jenis === "otot");
            return (
              <button
                key={h.kode}
                onClick={() => setHari(h.kode)}
                aria-pressed={aktif}
                aria-label={`${h.nama}${selesai ? ", selesai" : ""}`}
                className={`flex flex-col items-center gap-1 rounded-xl py-2 transition ${
                  aktif ? "bg-brand-600 text-white shadow-[0_6px_14px_rgba(35,122,73,0.3)]" : libur ? "bg-soft text-muted" : "border border-line bg-white hover:border-brand-200"
                }`}
              >
                <span className={`text-[11px] ${aktif ? "font-bold" : "text-muted"}`}>{h.kode}</span>
                {selesai ? (
                  <span className={`grid size-[22px] place-items-center rounded-full ${aktif ? "bg-white text-brand-700" : "bg-brand-600 text-white"}`}><Check className="size-3" strokeWidth={3.5} /></span>
                ) : libur ? (
                  <span className="py-[3px] text-[10px]">Libur</span>
                ) : (
                  <span className={`my-[7px] size-2 ${otot ? "rounded-[3px]" : "rounded-full"} ${aktif ? "bg-white" : otot ? "bg-sky-600" : "bg-brand-500"}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Latihan hari terpilih */}
        <section className="overflow-hidden rounded-[22px] border border-line bg-white">
          <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
            <div>
              {sesiHariIni && <span className="tag bg-sky-50 text-sky-600">{sesiHariIni.nama}</span>}
              {!sesiHariIni && kardioHariIni.length > 0 && <span className="tag bg-brand-50 text-brand-700">Kardio</span>}
              <h2 className="mt-2 text-lg font-extrabold">{hari === kodeHari ? "Latihan hari ini" : `Latihan ${hariIni.nama}`}</h2>
              <p className="text-xs text-muted">
                {hariIni.kegiatan.length === 0
                  ? "Hari istirahat"
                  : `${hariIni.kegiatan.reduce((t, k) => t + k.menit, 0)} menit · ${sesiHariIni ? `${program.sesi[sesiHariIni.sesi].length} gerakan · ` : ""}bisa di rumah`}
              </p>
            </div>
            {hariIni.kegiatan.length > 0 && (
              <span className="tag shrink-0 bg-sun-50 text-sun-700 tabular-nums">±{hariIni.kegiatan.reduce((t, k) => t + k.kkal, 0)} kkal</span>
            )}
          </div>

          {hariIni.kegiatan.length === 0 && (
            <div className="flex items-center gap-3 px-4 pb-5">
              <span className="grid size-14 place-items-center rounded-2xl bg-soft"><Moon className="size-6 text-muted" /></span>
              <p className="text-sm leading-relaxed text-muted">Istirahat juga bagian dari program. Otot pulih dan tumbuh saat istirahat. Tidur cukup 7–9 jam.</p>
            </div>
          )}

          {sesiHariIni && (
            <ul className="space-y-2 px-3">
              {program.sesi[sesiHariIni.sesi].map((g) => (
                <li key={g.id} className="flex items-center gap-3 rounded-2xl bg-[#f8f9f7] p-2">
                  <span className="grid h-[52px] w-[72px] shrink-0 place-items-center rounded-xl bg-brand-50"><Ilustrasi jenis={g.ilustrasi} label={g.nama} className="w-16" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{g.namaTampil}</span>
                    <span className="block text-xs text-muted">{g.set} set × {g.repTampil} · {g.otot.toLowerCase()}{g.alat ? ` · ${g.alat.toLowerCase()}` : ""}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {kardioHariIni.length > 0 && (
            <ul className={`space-y-2 px-3 ${sesiHariIni ? "pt-2" : ""}`}>
              {kardioHariIni.map((k) => k.jenis === "kardio" && (
                <li key={k.id} className="flex items-center gap-3 rounded-2xl bg-brand-50/60 p-2">
                  <span className="grid h-[52px] w-[72px] shrink-0 place-items-center rounded-xl bg-white"><Ilustrasi jenis={k.ilustrasi} label={k.nama} className="w-16" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{k.nama} {k.menit} menit</span>
                    <span className="block text-xs text-muted">{k.contoh}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {hariIni.kegiatan.length > 0 && (
            <div className="space-y-2 p-3 pt-3.5">
              {sesiHariIni && !sudah && (
                <Link href={`/latihan?${q}&sesi=${sesiHariIni.sesi}&hari=${hari}`} className="btn-primary btn-lg h-[52px] w-full rounded-2xl text-base">
                  <Play className="size-4 fill-current" /> Mulai latihan
                </Link>
              )}
              <button
                onClick={() => tandai(hari)}
                className={`btn btn-lg w-full rounded-2xl ${sudah ? "bg-brand-50 text-brand-700" : sesiHariIni ? "text-brand-700 hover:bg-brand-50" : "bg-brand-600 text-white hover:bg-brand-700"}`}
              >
                <Check className="size-4" strokeWidth={3} /> {sudah ? "Sudah selesai (batalkan)" : sesiHariIni ? "Tandai selesai tanpa panduan" : "Tandai selesai"}
              </button>
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-4">
        <section className="rounded-2xl bg-brand-50 p-4">
          <p className="text-xs font-bold tracking-wide text-brand-700 uppercase">{program.judul}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-brand-800">{program.deskripsi}</p>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white p-3">
            <Ilustrasi jenis="jalan" className="w-12 shrink-0" />
            <p className="text-xs leading-relaxed text-brand-800">
              <b className="block text-[13px]">Target WHO: 150 menit kardio + otot 2 hari/minggu</b>
              Jadwalmu: {program.menitKardio} menit kardio dan latihan otot {program.hariOtot} hari. Gerak sebentar pun tetap dihitung.
            </p>
          </div>
        </section>

        <section>
          <h3 className="font-extrabold">Mau lebih menantang? Pakai barang di rumah</h3>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {ALAT_RUMAH.map((a) => (
              <div key={a.nama} className="rounded-2xl border border-line bg-white p-2.5">
                <span className="grid h-16 place-items-center rounded-xl bg-sun-50"><Ilustrasi jenis={a.ilustrasi} label={a.nama} className="h-14" /></span>
                <p className="mt-2 text-[13px] font-bold">{a.nama}</p>
                <p className="text-[11px] leading-snug text-muted">{a.pakai}</p>
              </div>
            ))}
          </div>
        </section>

        <ul className="space-y-2">
          {program.catatan.map((c) => (
            <li key={c} className="flex gap-2 text-xs leading-relaxed text-muted"><Info className="mt-px size-3.5 shrink-0" />{c}</li>
          ))}
        </ul>
        <div className="flex items-center justify-between text-xs text-muted">
          <Link href="/sumber" className="inline-flex items-center gap-0.5 font-semibold text-brand-700">Sumber: WHO 2020 <ChevronRight className="size-3" /></Link>
          {Object.values(progres).some(Boolean) && (
            <button onClick={reset} className="inline-flex items-center gap-1 hover:text-ink"><RotateCcw className="size-3" /> Reset minggu ini</button>
          )}
        </div>
      </aside>
    </div>
  );
}
