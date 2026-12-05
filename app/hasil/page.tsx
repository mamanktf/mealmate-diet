import { redirect } from "next/navigation";
import { Footer, Navbar } from "@/components/Navbar";
import { bacaInput, keQuery } from "@/lib/query";
import { ambilSesi } from "@/lib/sesi";
import { TombolSimpan } from "../akun/Formulir";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { LAUK, type PilihanJadwal } from "@/lib/engine/porsi";
import { HasilView } from "./HasilView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Porsimu – Kepalin" };

/** Hari ini di zona WIB, 0 = Senin … 6 = Minggu. */
function hariIni() {
  const nama = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", weekday: "short" }).format(new Date());
  return Math.max(0, ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(nama));
}

/** ?hari=1..7 (Senin..Minggu) dan ?lauk=telur,,tempe (kosong = lauk bawaan). Nilai tidak dikenal diabaikan. */
function bacaPilihan(sp: Record<string, string | string[] | undefined>, kali: number): PilihanJadwal {
  const h = Number(typeof sp.hari === "string" ? sp.hari : NaN);
  const hari = Number.isInteger(h) && h >= 1 && h <= 7 ? h - 1 : hariIni();
  const id = new Set<string>(LAUK.map((l) => l.id));
  const lauk = (typeof sp.lauk === "string" ? sp.lauk : "").split(",").slice(0, kali).map((x) => (id.has(x) ? x : null));
  return { hari, lauk };
}

export default async function HasilPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const input = bacaInput(sp);
  if (!input) redirect("/cari");

  const [{ hasil }, sesi] = await Promise.all([cariRekomendasi(input, bacaPilihan(sp, input.makan)), ambilSesi()]);
  const tab = typeof sp.tab === "string" ? sp.tab : "porsi";

  return (
    <>
      <Navbar cta={false} />
      <HasilView hasil={hasil} tabAwal={tab} aksiSimpan={<TombolSimpan key={keQuery(input)} q={keQuery(input)} masuk={!!sesi} />} />
      <Footer />
    </>
  );
}
