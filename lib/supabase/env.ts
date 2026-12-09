// Membaca variabel environment publik Supabase. Gagal cepat dengan pesan jelas
// kalau .env.local belum diisi, supaya tidak muncul error samar di tempat lain.
export function getSupabasePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local",
    );
  }
  return { url, anonKey };
}
