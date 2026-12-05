import { redirect } from "next/navigation";
import { Footer, Navbar } from "@/components/Navbar";
import { bacaInput } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { HasilView } from "./HasilView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Porsimu – Kepalin" };

export default async function HasilPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const input = bacaInput(sp);
  if (!input) redirect("/cari");

  const { hasil } = await cariRekomendasi(input);
  const tab = typeof sp.tab === "string" ? sp.tab : "porsi";

  return (
    <>
      <Navbar cta={false} />
      <HasilView hasil={hasil} tabAwal={tab} />
      <Footer />
    </>
  );
}
