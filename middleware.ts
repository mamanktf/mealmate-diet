import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_ADMIN, tokenAdmin } from "@/lib/auth";

// Semua halaman /admin wajib login, kecuali /admin/login
export async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/admin/login")) return NextResponse.next();

  const cookie = req.cookies.get(COOKIE_ADMIN)?.value;
  if (cookie && cookie === (await tokenAdmin())) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*"] };
