import { redirect } from "next/navigation";
import { Footer, Navbar } from "@/components/Navbar";
import { bacaInput } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { LAUK, SUMBER_KARBO, type PilihanJadwal } from "@/lib/engine/porsi";
import { HasilView } from "./HasilView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Porsimu – Kepalin" };

/** Hari ini di zona WIB, 0 = Senin … 6 = Minggu. */
function hariIni() {
  const nama = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", weekday: "short" }).format(new Date());
  return Math.max(0, ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(nama));
}

/** ?hari=1..7 (Senin..Minggu), ?lauk=telur,,tempe dan ?karbo=,kentang (kosong = bawaan). Nilai tidak dikenal diabaikan. */
function bacaPilihan(sp: Record<string, string | string[] | undefined>, kali: number): PilihanJadwal {
  const h = Number(typeof sp.hari === "string" ? sp.hari : NaN);
  const hari = Number.isInteger(h) && h >= 1 && h <= 7 ? h - 1 : hariIni();
  const daftar = (nilai: unknown, valid: Set<string>) =>
    (typeof nilai === "string" ? nilai : "").split(",").slice(0, kali).map((x) => (valid.has(x) ? x : null));
  return {
    hari,
    lauk: daftar(sp.lauk, new Set<string>(LAUK.map((l) => l.id))),
    karbo: daftar(sp.karbo, new Set<string>(SUMBER_KARBO.map((k) => k.id))),
  };
}

export default async function HasilPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const input = bacaInput(sp);
  if (!input) redirect("/cari");

  const { hasil } = await cariRekomendasi(input, bacaPilihan(sp, input.makan));
  const tab = typeof sp.tab === "string" ? sp.tab : "porsi";

  return (
    <>
      <Navbar cta={false} />
      <HasilView hasil={hasil} tabAwal={tab} />
      <Footer />
    </>
  );
}
