---
trigger: glob
description: "Aturan akses database Supabase dan migrasi."
globs: "supabase/**/*.sql, lib/supabase/**/*.ts, lib/auth.ts, lib/client-token.ts, lib/events.ts"
---

# Database & Supabase

- Skema sumber kebenaran: `supabase/migrations/`. Jangan mengedit migrasi yang sudah diterapkan; buat file migrasi baru (`YYYYMMDDHHMMSS_nama.sql`).
- Setelah migrasi: `supabase gen types typescript --linked > lib/supabase/database.types.ts`.
- Dua client:
  - `lib/supabase/server.ts` → `createServerClient` dari `@supabase/ssr` dengan cookie sesi. Dipakai untuk membaca data freelancer (RLS berlaku).
  - `lib/supabase/admin.ts` → service role, `import 'server-only'`, `auth: { persistSession: false }`. Dipakai untuk menulis tabel turunan dan semua akses klien-token, **hanya setelah** otorisasi di kode.
- Helper wajib (`lib/auth.ts`):
  - `requireFreelancer()` → user dari `supabase.auth.getUser()` (bukan `getSession()`), redirect/401 jika tidak ada.
  - `requireProjectOwner(projectId)` → ambil proyek via client sesi; 404 jika tidak ditemukan (jangan bedakan "tidak ada" vs "bukan milikmu").
- Token klien (`lib/client-token.ts`):
  - `generateClientToken()` → `{ token, hash }`; `hashToken(token)` = SHA-256 hex.
  - `resolveClientToken(token)` → validasi format (base64url, panjang 43) → cari `projects` by `client_token_hash` via admin → 404 jika tidak ada.
- Kode proyek: `KA-` + 5 karakter dari alfabet tanpa karakter ambigu (`23456789ABCDEFGHJKLMNPQRSTUVWXYZ`); ulangi jika bentrok unique.
- Setiap perubahan status → `logEvent(projectId, actor, type, meta)`.
- Update status memakai kondisi status lama (mis. `.eq('status', 'active')`) supaya transisi tidak bisa dilompati atau dobel.
