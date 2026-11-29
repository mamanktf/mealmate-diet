import { notFound } from "next/navigation";
import { MenuForm } from "@/components/admin/MenuForm";
import { JudulHalaman } from "@/components/admin/ui";
import { ambilMenu, ambilSemuaBahan } from "@/lib/data";

export default async function UbahMenu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [menu, bahan] = await Promise.all([ambilMenu(Number(id)), ambilSemuaBahan()]);
  if (!menu) notFound();

  return (
    <>
      <JudulHalaman judul="Ubah menu" sub={menu.nama} />
      <MenuForm
        daftarBahan={bahan}
        awal={{
          id: menu.id,
          nama: menu.nama,
          deskripsi: menu.deskripsi ?? "",
          ikon: menu.ikon,
          gambar: menu.gambar ?? "",
          waktuMasak: menu.waktuMasak,
          minyakGram: menu.minyakGram,
          langkah: menu.langkah.join("\n"),
          sumberResep: menu.sumberResep ?? "",
          aktif: menu.aktif,
          bahan: menu.bahan.map((b) => ({ bahanId: b.bahanId, jumlah: b.jumlah, peran: b.peran })),
        }}
      />
    </>
  );
}
