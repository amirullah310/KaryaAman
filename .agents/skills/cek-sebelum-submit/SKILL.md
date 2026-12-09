---
name: cek-sebelum-submit
description: Audit akhir sebelum submit lomba: keamanan, fungsionalitas, performa, kepatuhan aturan lomba, README. Pakai saat pengguna berkata "cek sebelum submit", "audit", atau "siap submit".
---

# Cek sebelum submit

Jalankan setiap pemeriksaan, laporkan hasilnya dalam tabel (✅/❌ + catatan), dan perbaiki yang ❌ setelah pengguna setuju.

## Kode & build
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` semua lolos.
- Tidak ada `console.log` debug, `TODO` kritis, atau `any`.

## Keamanan (grep repo)
- `SERVICE_ROLE` dan `MIDTRANS_SERVER_KEY` hanya muncul di file dengan `import 'server-only'`.
- Tidak ada `getPublicUrl(`.
- Tidak ada `NEXT_PUBLIC_` yang memuat rahasia.
- `.env*` selain `.env.example` ada di `.gitignore` dan tidak pernah ter-commit (`git log --all -- .env.local`).
- Setiap route di `app/api/client/[token]/**` memanggil `resolveClientToken`.
- Setiap route di `app/api/deliverables/**` dan `app/api/contracts/**` memanggil `requireFreelancer`/`requireProjectOwner`.
- Webhook memakai `timingSafeEqual` dan idempoten.

## Fungsional (minta pengguna menguji di URL production, beri daftar langkah)
- Alur penuh proyek baru sampai unduh file asli, baik metode manual maupun Midtrans sandbox.
- Revisi melebihi batas: berbayar / diblokir sesuai kontrak.
- Endpoint download klien sebelum lunas → 403.
- File dengan ekstensi palsu ditolak.
- Watermark tampil di production.
- Akun demo bisa login; data seed lengkap.

## Performa & UI
- Lighthouse `/` dan `/kalkulator` ≥ 90 (Performance, Accessibility).
- Semua halaman nyaman di 360 px.
- Tidak ada teks UI berbahasa Inggris yang tersisa.

## Kepatuhan lomba
- Satu repo, README berisi: deskripsi, sub-tema & SDG, fitur, stack, cara menjalankan lokal, URL live, akun demo, link video.
- Tidak ada template UI/website builder; aset dibuat sendiri.
- Workflow keepalive aktif dan secret `HEALTHCHECK_SECRET` + `APP_URL` terisi di GitHub.
- Repo bisa diakses publik (atau sesuai ketentuan), link Drive video berakses viewer.
