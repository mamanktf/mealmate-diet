import { redirect } from "next/navigation";
import { Footer, Navbar } from "@/components/Navbar";
import { cekDataGizi } from "@/lib/data";
import { bacaInput } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { HasilView } from "./HasilView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rencana Kamu – MealMate" };

export default async function HasilPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const input = bacaInput(sp);
  if (!input) redirect("/cari");

  const [{ bp, hasil }, gizi] = await Promise.all([cariRekomendasi(input), cekDataGizi()]);
  const tab = typeof sp.tab === "string" ? sp.tab : "rencana";

  return (
    <>
      <Navbar cta={false} />
      <HasilView
        hasil={hasil}
        tabAwal={tab}
        dataGiziKosong={gizi.kosong.length}
        bahan={bp.bahan.filter((b) => input.bahanTersedia.includes(b.id)).map((b) => ({ id: b.id, nama: b.nama, ikon: b.ikon }))}
      />
      <Footer />
    </>
  );
}
