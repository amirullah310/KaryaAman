// Pengganti paket "server-only" saat menjalankan Vitest.
// Paket aslinya sengaja melempar error bila diimpor di luar Server Component,
// padahal unit test berjalan di Node biasa. Di aplikasi, paket asli tetap dipakai.
export {};
