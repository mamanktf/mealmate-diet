// GET /api/bahan — daftar bahan untuk halaman input
import { NextResponse } from "next/server";
import { ambilSemuaBahan } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const bahan = await ambilSemuaBahan();
  return NextResponse.json(bahan.map(({ id, nama, kategori, satuan }) => ({ id, nama, kategori, satuan })));
}
