---
name: kerjakan-fase
description: Kerjakan fase berikutnya yang belum selesai di docs/TASKS.md, lengkap dengan verifikasi dan pembaruan dokumentasi. Pakai saat pengguna berkata "lanjut", "kerjakan fase berikutnya", atau menyebut nomor fase.
---

# Kerjakan fase

1. Buka `docs/TASKS.md`. Temukan fase pertama yang masih punya checkbox `[ ]` (atau fase yang disebut pengguna).
2. Baca bagian PRD yang dirujuk fase itu dan rule terkait di `.agents/rules/`.
3. Buat rencana singkat (daftar file yang akan dibuat/diubah) dan tunjukkan ke pengguna sebelum mengubah skema database atau menambah dependensi.
4. Kerjakan tugas satu per satu. Setelah tiap tugas:
   - `pnpm typecheck && pnpm lint && pnpm test`
   - perbaiki error sampai bersih
   - centang checkbox tugas itu
5. Di akhir fase:
   - `pnpm build` harus lolos.
   - Cek semua "Kriteria selesai" fase itu satu per satu, laporkan mana yang terpenuhi.
   - Tambahkan bagian baru di `docs/CODE_WALKTHROUGH.md`: file apa saja, alurnya, dan 2–3 pertanyaan yang mungkin ditanyakan juri beserta jawabannya.
   - Sarankan pesan commit dan ingatkan pengguna untuk deploy ke Vercel lalu uji di URL production.
6. Jangan lanjut ke fase berikutnya tanpa diminta.
