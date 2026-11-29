import { notFound } from "next/navigation";
import { BahanForm } from "@/components/admin/BahanForm";
import { JudulHalaman } from "@/components/admin/ui";
import { ambilBahan } from "@/lib/data";

export default async function UbahBahan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bahan = await ambilBahan(Number(id));
  if (!bahan) notFound();

  return (
    <>
      <JudulHalaman judul="Ubah bahan" sub={bahan.dipakai ? `Dipakai di ${bahan.dipakai} menu` : undefined} />
      <BahanForm awal={bahan} />
    </>
  );
}
