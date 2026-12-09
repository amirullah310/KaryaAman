# AGENTS.md — KaryaAman

Instruksi tetap untuk agen AI (Antigravity, Claude Code, Cursor, dll.) di repo ini.
Spesifikasi produk lengkap: `docs/PRD.md`. Urutan kerja: `docs/TASKS.md`.

## Konteks proyek

- Web app lomba **Techcomfest 2027** (Sub-Tema 2, SDG 8). Dikerjakan **satu developer**, tenggat **18 Des 2026**.
- Produk: workspace perlindungan freelancer kreatif. Kontrak → preview ber-watermark + revisi terhitung → bayar → file asli terbuka.
- Aturan lomba: **dilarang memakai template UI / website builder**; developer **harus bisa menjelaskan setiap baris kode** saat verifikasi/final. Karena itu: kode sederhana, eksplisit, dan diberi komentar pada logika penting.

## Stack (TERKUNCI — jangan tambah dependensi tanpa bertanya)

- Next.js (App Router) + TypeScript `strict` + React
- Tailwind CSS + shadcn/ui (dikustomisasi) + lucide-react + sonner + next/font (Plus Jakarta Sans)
- react-hook-form + zod; date-fns (locale `id`)
- Supabase: Postgres, Auth, Storage — via `@supabase/supabase-js` + `@supabase/ssr`
- sharp (watermark gambar), pdf-lib (watermark PDF), file-type (cek magic bytes)
- @react-pdf/renderer (PDF kontrak)
- midtrans-client (Snap, **sandbox**)
- Vitest (unit test fungsi murni)
- Hosting: Vercel (region `sin1`), Supabase (Singapore)

**Tidak dipakai:** Prisma/Drizzle, Redux/Zustand, TanStack Query, tRPC, NextAuth, Redis, Docker, websocket, Puppeteer, Framer Motion.

**Versi:** cek `package.json` dan ikuti konvensi versi yang terpasang. Contoh: di Next.js 15+ `params`/`searchParams` adalah Promise (`await params`); di Next.js 16+ `middleware.ts` bernama `proxy.ts`; Tailwind v4 memakai `@theme` di `app/globals.css`, bukan `tailwind.config`. Jika ragu, baca dokumentasi resmi versi tersebut, jangan menebak.

## Perintah

```bash
pnpm dev            # server lokal
pnpm build          # wajib lolos sebelum commit fitur
pnpm lint
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest run
supabase db push    # terapkan migrasi ke proyek Supabase tertaut
supabase gen types typescript --linked > lib/supabase/database.types.ts
```

Jika skrip `typecheck`/`test` belum ada di `package.json`, tambahkan.

## Struktur folder

```
app/
  (public)/page.tsx, kalkulator/, masuk/, daftar/
  dashboard/  page.tsx, profil/, proyek/baru/, proyek/[id]/
  p/[token]/page.tsx                    ← halaman klien (tanpa login)
  api/
    deliverables/route.ts               ← POST: buat baris + signed upload URL  [freelancer]
    deliverables/[id]/process/route.ts  ← POST: magic bytes + watermark         [freelancer]
    deliverables/[id]/preview/route.ts  ← GET                                   [freelancer]
    deliverables/[id]/download/route.ts ← GET                                   [freelancer]
    contracts/[id]/pdf/route.ts         ← GET                                   [freelancer]
    client/[token]/...                  ← SEMUA endpoint klien, otorisasi via token
    payments/midtrans/webhook/route.ts  ← POST dari Midtrans
    health/route.ts                     ← GET untuk keepalive
lib/
  supabase/server.ts   ← client dengan sesi user (RLS)
  supabase/admin.ts    ← client service role, import 'server-only'
  supabase/database.types.ts
  auth.ts              ← requireFreelancer(), requireProjectOwner()
  client-token.ts      ← generate/hash/resolve token klien
  watermark.ts         ← watermarkImage(), watermarkPdf()
  contract/            ← schema, hash, komponen PDF
  billing.ts           ← computeAmountDue()
  midtrans.ts          ← createSnap(), verifySignature()
  rate-calculator.ts
  events.ts            ← logEvent()
  schemas.ts           ← skema zod bersama
components/  ui/ (shadcn), shared/, dashboard/, client/
supabase/migrations/
data/rate-benchmarks.json
assets/fonts/          ← font TTF untuk watermark (dibundel ke serverless)
docs/
```

Dua pohon API sengaja dipisah: `api/deliverables/**` dan `api/contracts/**` = otorisasi **sesi freelancer**; `api/client/[token]/**` = otorisasi **token klien**. Jangan mencampur dua cara otorisasi dalam satu handler.

## Invarian keamanan (TIDAK BOLEH dilanggar)

1. `SUPABASE_SERVICE_ROLE_KEY` dan `MIDTRANS_SERVER_KEY` hanya dipakai di server. File yang memakainya wajib `import 'server-only'`. Tidak pernah memakai prefix `NEXT_PUBLIC_`.
2. Semua bucket Storage (`originals`, `previews`, `payment-proofs`) **privat**. Tidak pernah memakai `getPublicUrl`. Akses hanya lewat signed URL: preview 300 detik, original 60 detik.
3. **Watermark dibuat di server.** Tidak pernah mengirim file asli ke browser klien lalu menutupinya dengan CSS/canvas.
4. Path/URL bucket `originals` tidak boleh muncul di respons apa pun ke klien sebelum proyek `paid`/`completed`.
5. Token klien: 32 byte acak (`crypto.randomBytes`), base64url. Simpan **hanya hash SHA-256** di `projects.client_token_hash`. Bandingkan via hash, tidak pernah menyimpan atau me-log token mentah.
6. Setiap handler memeriksa: (a) identitas (sesi atau token), (b) kepemilikan proyek, (c) status proyek yang diizinkan untuk aksi itu. Logika bisnis (batas revisi, tagihan, unlock) **hanya di server**; UI cuma cerminan.
7. Semua input divalidasi zod di server. Tipe file dicek dengan magic bytes, bukan ekstensi/`Content-Type`.
8. Teks dari pengguna yang dimasukkan ke SVG watermark **di-escape** (`& < > " '`).
9. Webhook Midtrans: verifikasi `signature_key = sha512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)` dengan perbandingan waktu-konstan, cocokkan `gross_amount` dengan tagihan, dan idempoten.
10. Jangan menampilkan pesan error mentah/stack trace ke pengguna. Log di server, tampilkan pesan Indonesia yang ramah.
11. Tidak pernah commit `.env*` selain `.env.example`.

## Konvensi kode

- TypeScript strict, tanpa `any`. Gunakan tipe dari `database.types.ts`.
- Server Components secara default; `'use client'` hanya untuk komponen interaktif.
- Mutasi freelancer sederhana → Server Actions. Upload, file, webhook, endpoint klien → Route Handlers.
- Route yang memakai sharp/pdf-lib/@react-pdf: `export const runtime = 'nodejs'` dan `export const maxDuration = 60`.
- Uang: `bigint`/`number` Rupiah bulat, tanpa desimal. Format dengan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.
- Nama variabel/fungsi dalam bahasa Inggris; **teks UI dan pesan error dalam Bahasa Indonesia**; komentar boleh Indonesia.
- Komentar wajib di: otorisasi, watermark, verifikasi signature, perhitungan tagihan/revisi. Jelaskan *kenapa*, bukan hanya *apa*.
- Fungsi murni (rate calculator, billing, hash token, signature) diletakkan di `lib/` tanpa dependensi Next, dan diberi unit test.
- Setiap perubahan status proyek mencatat `logEvent()`.

## Cara kerja agen

1. Baca `docs/TASKS.md`, kerjakan **satu fase** yang belum selesai, urut dari atas.
2. Sebelum menulis kode di area baru, baca bagian PRD yang relevan dan rule di `.agents/rules/`.
3. Setelah selesai satu tugas: jalankan `pnpm typecheck && pnpm lint && pnpm test`, lalu `pnpm build` di akhir fase. Perbaiki semua error sebelum lanjut.
4. Centang checkbox di `docs/TASKS.md` dan tambahkan penjelasan singkat bagian yang baru dibuat ke `docs/CODE_WALKTHROUGH.md` (Bahasa Indonesia, untuk persiapan menjawab juri).
5. Jangan mengerjakan fitur P1/di luar ruang lingkup sebelum semua P0 selesai.
6. Jangan menambah dependensi, mengganti stack, atau mengubah skema database tanpa menyebutkannya secara eksplisit dan meminta persetujuan. Perubahan skema = file migrasi baru, bukan mengedit migrasi lama yang sudah diterapkan.
7. Commit kecil dan sering dengan pesan Bahasa Indonesia singkat, contoh `feat: unggah karya + watermark`.
8. Jika menemukan konflik antara PRD dan kode/dokumentasi library, berhenti dan tanyakan.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
