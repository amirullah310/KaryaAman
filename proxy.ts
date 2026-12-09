import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Proxy (nama baru "middleware" sejak Next.js 16) berjalan sebelum halaman dirender.
 * Dua tugasnya:
 * 1. Me-refresh sesi Supabase dan menulis cookie baru ke response. Server
 *    Component tidak boleh menulis cookie, jadi refresh token harus terjadi di sini.
 * 2. Menolak akses /dashboard/** tanpa login (redirect ke /masuk).
 *
 * Ini hanya lapisan pertama. Setiap halaman/handler tetap memanggil
 * requireFreelancer() sendiri, karena proxy tidak boleh jadi satu-satunya penjaga.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          // Cookie hasil refresh ditulis ke request (agar terbaca halaman yang
          // dirender sesudah ini) dan ke response (agar tersimpan di browser).
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // getUser() memvalidasi token ke Supabase Auth (bukan sekadar membaca cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user && pathname.startsWith("/dashboard")) {
    const url = request.nextUrl.clone();
    url.pathname = "/masuk";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  // User yang sudah login tidak perlu melihat halaman masuk/daftar lagi.
  if (user && (pathname === "/masuk" || pathname === "/daftar")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // Hanya halaman yang butuh sesi. API (webhook, health, endpoint klien) dan
  // halaman klien /p/[token] tidak memakai sesi freelancer.
  matcher: ["/dashboard/:path*", "/masuk", "/daftar"],
};
