# Setup & prompt untuk Antigravity

## 1. Siapkan repo (sekali, ±15 menit)

`create-next-app` menolak folder yang sudah berisi file, jadi buat proyek Next.js **dulu**, baru salin isi kit ini ke dalamnya.

```bash
npx create-next-app@latest karyaaman --ts --tailwind --eslint --app --use-pnpm --import-alias "@/*"
cd karyaaman
# salin semua isi folder kit ini (AGENTS.md, CLAUDE.md, .agents/, docs/, supabase/, data/,
# .github/, .env.example) ke root folder karyaaman
cp .env.example .env.local
git init && git add -A && git commit -m "chore: inisialisasi proyek + dokumen"
```

Lalu:
1. **Supabase**: buat proyek baru, region **Singapore**. Salin URL, anon/publishable key, service role/secret key ke `.env.local`.
2. `pnpm dlx supabase login` → `pnpm dlx supabase link --project-ref <ref>` → `pnpm dlx supabase db push`.
3. Di Supabase Auth → Providers → Email: untuk kemudahan demo, matikan "Confirm email" (atau biarkan aktif dan uji alurnya).
4. **GitHub**: buat repo, push.
5. **Vercel**: import repo, isi semua env, Settings → Functions → Region `sin1` (Singapore). Deploy.
6. **Midtrans**: daftar akun, ambil Server Key & Client Key **sandbox**.
7. Buka folder `karyaaman` di Antigravity.

Cek: Antigravity otomatis membaca `AGENTS.md` dan `.agents/rules/*.md`. Skill ada di `.agents/skills/`.

## 2. Prompt pembuka (sesi pertama)

```
Baca AGENTS.md, docs/PRD.md, dan docs/TASKS.md sampai selesai.
Lalu ringkas dalam 10 poin: produknya apa, alur intinya, invarian keamanan, dan urutan fase.
Jangan menulis kode dulu. Tanyakan hal yang ambigu.
```

## 3. Prompt per fase

```
Kerjakan Fase N di docs/TASKS.md memakai skill kerjakan-fase.
Buat rencana implementasi dulu (daftar file + urutan), tunggu persetujuan saya, baru eksekusi.
```

Tips:
- Pakai mode **Planning** untuk fase 2–6 (logika penting), boleh **Fast** untuk perapian UI.
- Tinjau setiap diff yang menyentuh `lib/auth.ts`, `lib/client-token.ts`, `lib/watermark.ts`, `lib/billing.ts`, `lib/revisions.ts`, dan route `api/**`. Ini bagian yang akan ditanya juri.
- Jika agen mulai menambah library di luar stack, tolak dan minta pakai yang sudah ada.

## 4. Prompt bantu

**Debug production**
```
Fitur X berjalan lokal tapi gagal di Vercel. Ini log Vercel: <tempel>.
Analisis penyebab yang paling mungkin dulu, jangan langsung mengubah kode.
```

**Review keamanan satu fitur**
```
Review keamanan semua file yang terkait fitur <nama> terhadap Invarian keamanan di AGENTS.md.
Laporkan per invarian: aman / bermasalah + baris kodenya. Jangan ubah kode sebelum saya setuju.
```

**Latihan tanya-jawab juri**
```
Berperanlah sebagai juri lomba yang teknis. Berdasarkan kode di repo ini dan docs/CODE_WALKTHROUGH.md,
ajukan 10 pertanyaan sulit tentang keamanan watermark, token klien, webhook, dan RLS — satu per satu,
tunggu jawaban saya, lalu nilai jawabannya.
```

**Audit akhir**
```
Jalankan skill cek-sebelum-submit.
```
