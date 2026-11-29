import { redirect } from "next/navigation";
import { bacaInput, keQuery } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { LatihanPlayer } from "./LatihanPlayer";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mode Latihan – MealMate" };

export default async function LatihanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const input = bacaInput(sp);
  if (!input) redirect("/cari");
  const sesi = sp.sesi === "B" ? "B" : "A";
  const hari = typeof sp.hari === "string" ? sp.hari : "";

  const { hasil } = await cariRekomendasi(input);
  return (
    <LatihanPlayer
      gerakan={hasil.olahraga.sesi[sesi]}
      judul={`Latihan otot ${sesi}`}
      hari={hari}
      kembali={`/hasil?${keQuery(input, { tab: "olahraga" })}`}
    />
  );
}
