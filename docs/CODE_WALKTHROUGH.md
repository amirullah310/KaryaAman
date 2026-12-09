# Code Walkthrough — persiapan verifikasi & final

Diisi bertahap oleh agen di akhir setiap fase (lihat skill `kerjakan-fase`).
Tujuan: setiap anggota tim bisa menjelaskan **apa**, **di mana**, dan **kenapa** dari setiap bagian penting.

Format tiap bagian:

```
## <Nama fitur>
**File:** daftar path
**Alur:** 3–6 langkah singkat
**Keputusan desain & alasannya:**
**Pertanyaan juri yang mungkin + jawaban:**
```

---

## Arsitektur singkat
- Next.js (frontend + API) di Vercel, Supabase (Postgres, Auth, Storage) di Singapore.
- Dua cara otorisasi yang sengaja dipisah: sesi freelancer (`api/deliverables`, `api/contracts`) dan token klien (`api/client/[token]`).
- File asli tidak pernah publik; klien hanya menerima preview ber-watermark buatan server sampai lunas.

## Pertanyaan umum yang perlu dikuasai
1. **"Kalau klien screenshot preview?"** — Tidak bisa dicegah sepenuhnya di web mana pun. Karena itu preview beresolusi rendah dan diberi watermark berulang yang memuat nama klien serta kode proyek, sehingga tidak layak dipakai komersial dan bisa dilacak sumbernya.
2. **"Apakah ini escrow?"** — Bukan. KaryaAman tidak menahan dana. Pembayaran langsung ke freelancer (transfer) atau lewat Midtrans mode simulasi. Yang dijaga adalah file asli, bukan uangnya.
3. **"Kontraknya sah?"** — Ini draf perjanjian sederhana dengan jejak persetujuan elektronik (nama, waktu, IP, kode verifikasi). Bukan tanda tangan elektronik tersertifikasi dan bukan nasihat hukum; disclaimer ada di PDF.
4. **"Bagian mana yang dibantu AI?"** — (isi jujur) + tunjukkan bahwa kamu paham alurnya.

---

## Fase 0 — Fondasi: Supabase client, autentikasi, health check

**File:**
- `lib/supabase/server.ts` — client dengan sesi user (anon key + cookie, tunduk RLS)
- `lib/supabase/admin.ts` — client service role (`import "server-only"`)
- `lib/supabase/env.ts`, `lib/supabase/database.types.ts`
- `lib/auth.ts` — `requireFreelancer()`, `getFreelancerOrNull()`, `requireProjectOwner()`
- `proxy.ts` — refresh sesi + proteksi `/dashboard/**`
- `app/(public)/auth-actions.ts` — server action `signIn`, `signUp`, `signOut`
- `app/(public)/masuk`, `app/(public)/daftar`, `components/auth/*`
- `lib/schemas.ts` — skema zod form masuk/daftar
- `app/api/health/route.ts`, `lib/secure-compare.ts` (+ test)
- `app/globals.css` (design token), `app/layout.tsx` (font), `next.config.ts`, `vercel.json`

**Alur daftar/masuk:**
1. Form (react-hook-form + zod) memvalidasi di browser agar umpan balik cepat.
2. Data dikirim ke server action; server **memvalidasi ulang** dengan skema zod yang sama.
3. Supabase Auth membuat user; trigger database `handle_new_user()` otomatis membuat baris `profiles`.
4. Sesi disimpan di cookie. `proxy.ts` me-refresh cookie tiap request ke `/dashboard`, `/masuk`, `/daftar`.
5. Halaman dashboard tetap memanggil `requireFreelancer()` sendiri (proxy bukan satu-satunya penjaga).

**Keputusan desain & alasannya:**
- **Dua client Supabase.** Client sesi (anon key) dipakai untuk data freelancer sehingga RLS ikut menjaga. Client service role hanya di server, untuk tabel turunan dan akses klien-token, *setelah* kode memeriksa otorisasi. `import "server-only"` membuat build gagal jika file itu ter-import ke browser.
- **`getUser()`, bukan `getSession()`.** `getSession` hanya membaca cookie (bisa dipalsukan); `getUser` memvalidasi token ke server Supabase Auth.
- **`requireProjectOwner` → 404**, bukan 403, untuk proyek milik orang lain, agar ID proyek valid tidak bisa ditebak. Ada filter `freelancer_id` di kode **dan** RLS di database (pertahanan berlapis).
- **Anti open-redirect**: parameter `?next=` setelah login hanya diterima jika diawali `/dashboard`.
- **Health check** membandingkan secret dengan `timingSafeEqual` (atas hash SHA-256 kedua sisi) supaya tidak rentan timing attack.
- **`cacheComponents` dimatikan** di `next.config.ts`: hampir semua halaman dinamis (bergantung login), dan route watermark butuh `export const runtime = 'nodejs'` yang tidak didukung saat fitur itu aktif. Lebih sederhana dijelaskan.
- `outputFileTracingIncludes` memastikan font TTF watermark ikut terbundel ke fungsi serverless Vercel.

**Pertanyaan juri yang mungkin + jawaban:**
1. *"Kalau seseorang menghapus proxy.ts, apakah dashboard terbuka?"* — Tidak. Setiap halaman dashboard memanggil `requireFreelancer()`, dan query data memakai client sesi yang dibatasi RLS. Proxy hanya lapisan pertama + tempat refresh cookie.
2. *"Kenapa service role key aman?"* — Tidak berprefix `NEXT_PUBLIC_`, sehingga tidak pernah dibundel ke browser; file pemakainya ber-`import "server-only"`; dan selalu dipakai setelah pengecekan otorisasi di kode.
3. *"Kenapa validasi zod dua kali?"* — Validasi di browser hanya untuk kenyamanan. Siapa pun bisa memanggil server action langsung tanpa form, jadi yang menentukan adalah validasi di server.

---

## Fase 1 — Proyek, layout dashboard, linimasa

**File:**
- `app/dashboard/layout.tsx`, `components/dashboard/nav-links.tsx` (sidebar desktop + navigasi bawah ponsel), `user-menu.tsx`, `page-header.tsx`
- `app/dashboard/page.tsx` — daftar proyek + ringkasan (aktif, menunggu bayar, total diterima)
- `app/dashboard/proyek/actions.ts` — server action `createProject`, `updateProject`, `deleteProject`
- `app/dashboard/proyek/baru`, `[id]`, `[id]/ubah`; `components/dashboard/project-form.tsx`, `delete-project-button.tsx`
- `app/dashboard/profil/*`, `components/dashboard/profile-form.tsx`
- `components/shared/status-badge.tsx`, `flow-stepper.tsx`, `timeline.tsx`, `rupiah-input.tsx`
- `lib/project-code.ts`, `lib/project-status.ts`, `lib/events.ts`, `lib/event-labels.ts`, `lib/phone.ts`, `lib/format.ts`, `lib/schemas.ts` (+ unit test masing-masing)

**Alur buat proyek:**
1. Form (react-hook-form + zod) → server action `createProject`.
2. Server memvalidasi ulang dengan `projectSchema` (teks "1.500.000" → angka 1500000).
3. `freelancer_id` diambil dari **sesi**, bukan dari form. Insert lewat client sesi, sehingga RLS juga menolak jika tidak cocok.
4. Kode `KA-XXXXX` dibuat acak; jika bentrok (unique violation `23505`), coba lagi maksimal 5 kali.
5. `logEvent('project_created')` ditulis via service role → redirect ke detail proyek.

**Keputusan desain & alasannya:**
- **Kode proyek** memakai alfabet tanpa 0/O/1/I/L dan `crypto.randomInt` (acak kriptografis, tanpa bias modulo). 31⁵ ≈ 28,6 juta kombinasi.
- **Ubah/hapus hanya saat `draft`.** Kondisi `.eq('status','draft')` ada *di dalam* query update/delete, bukan dicek terpisah, jadi tidak ada celah waktu antara cek dan aksi. Setelah kontrak dikirim, harga/batas revisi tidak bisa diubah diam-diam.
- **`project_events` hanya bisa ditulis service role.** RLS hanya mengizinkan baca, sehingga freelancer tidak bisa memalsukan riwayat (mis. menambah "Klien menyetujui kontrak").
- **`requireFreelancer` di-`cache()`** per request: layout + halaman cukup sekali memanggil Supabase Auth. Halaman tetap memanggilnya sendiri karena layout tidak dirender ulang saat navigasi.
- **Uang** disimpan sebagai bilangan bulat Rupiah; `RupiahInput` menampilkan "1.500.000" tetapi hanya menyimpan digit.
- **Nomor WhatsApp** dinormalkan ke `62xxx` (format `wa.me`) di server.
- **Kontras warna**: teks badge memakai varian `-strong` dari token yang sama agar lolos WCAG AA (≥ 4,5:1).

**Uji yang sudah dijalankan (2 akun, server produksi lokal):** freelancer C membuka detail/ubah proyek milik B → 404; C memanggil server action ubah/hapus proyek B → tidak berubah; proyek non-draf tidak bisa diubah/dihapus; ID ngawur → 404; tanpa login → redirect `/masuk`.

**Pertanyaan juri yang mungkin + jawaban:**
1. *"Bagaimana kalau freelancer lain menebak URL proyek orang lain?"* — `requireProjectOwner` mengambil proyek dengan client sesi (RLS) **dan** filter `freelancer_id = user.id`. Hasilnya 404, sama dengan proyek yang tidak ada, jadi penyerang bahkan tidak tahu ID itu valid.
2. *"Bisakah server action dipanggil langsung tanpa UI untuk mengubah harga setelah kontrak dikirim?"* — Tidak. Server action memvalidasi ulang semua input dengan zod dan query update mensyaratkan `status = 'draft'`. Sudah diuji dengan memanggil action langsung.
3. *"Kenapa kode proyek tidak memakai angka urut saja?"* — Angka urut membocorkan jumlah proyek dan mudah ditebak. Kode acak pendek tetap mudah dibaca di watermark dan order Midtrans.
