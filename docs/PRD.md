# PRD — KaryaAman

> Nama produk sementara: **KaryaAman** (ganti bebas, lalu cari-ganti di seluruh repo).
> Lomba: Web Application Techcomfest 2027 — **Sub-Tema 2: Economy & Digital Empowerment (Ekonomi Kreatif)**, SDG 8 *Decent Work and Economic Growth*.
> Batas submit: **18 Desember 2026, 23.59 WIB** (target internal: 18 Des siang).

---

## 1. Ringkasan

KaryaAman adalah **workspace transaksi dan perlindungan kerja untuk freelancer kreatif lokal** (desainer, ilustrator, editor, penulis) yang mendapat klien di luar marketplace — lewat DM Instagram, WhatsApp, atau kenalan.

Satu alur yang menyatukan tiga fitur:

```
Kontrak disetujui klien  →  Preview ber-watermark + revisi terhitung  →  Bayar  →  File asli terbuka
```

Isi kontrak **bukan hanya PDF**; ia menjadi **aturan yang dijalankan sistem**: batas revisi, biaya revisi tambahan, harga, dan syarat pembukaan file asli.

## 2. Masalah

| Masalah | Dampak ke freelancer |
|---|---|
| Klien menghilang (*ghosting*) setelah file dikirim | Kerja tidak dibayar |
| Revisi tanpa batas | Waktu habis, tarif per jam anjlok |
| Tidak ada kesepakatan tertulis | Tidak punya pegangan saat sengketa |
| Tidak tahu cara menentukan harga | Banting harga, merusak pasar sesama freelancer |

Marketplace (Sribu, Projects.co.id, Fastwork) sudah punya perlindungan, tetapi **klien yang datang dari DM/WA tidak tercakup apa pun**. Itulah celah KaryaAman.

Bukti masalah: survei singkat Google Form ke 20–30 freelancer (dikerjakan paralel). Hasilnya dimasukkan ke landing page dan video demo.

## 3. Pengguna

| Peran | Akses | Kebutuhan utama |
|---|---|---|
| **Freelancer** | Akun (email + password) | Membuat proyek, kontrak, mengunggah karya, menerima bayaran |
| **Klien** | **Tanpa akun** — lewat link rahasia `/p/[token]` | Menyetujui kontrak, melihat preview, minta revisi, membayar, mengunduh |

Persona demo: **Raka**, desainer logo freelance (mahasiswa), dan klien **Kedai Kopi Senja**.

## 4. Ruang lingkup

### P0 — wajib ada saat submit
1. Autentikasi freelancer + profil (nama, profesi, WhatsApp, data rekening untuk transfer manual).
2. CRUD proyek + status proyek.
3. **Generator kontrak**: form → snapshot syarat → PDF → link ke klien → klien menyetujui.
4. **Unggah karya + preview ber-watermark** (JPG/PNG/WEBP/PDF), dibuat di server.
5. **Revisi terhitung** sesuai kontrak; revisi di luar kontrak ditandai berbayar atau diblokir.
6. Klien menyetujui hasil → **pembayaran** (manual dengan bukti transfer, dan Midtrans sandbox).
7. **File asli terbuka hanya setelah lunas**.
8. **Kalkulator tarif wajar** (publik, tanpa login).
9. Linimasa aktivitas proyek (transparansi untuk kedua pihak).
10. Landing page + akun demo + data contoh.

### P1 — kalau waktu cukup
- Anotasi titik di gambar saat minta revisi (koordinat x/y dalam persen).
- Rotasi link klien (buat ulang token).
- Kontrak versi 2 (ubah syarat sebelum disetujui).

### Bukan ruang lingkup (sebut sebagai "rencana pengembangan" di demo)
Watermark video, chat real-time, escrow/penahanan dana, rating & ulasan, mediasi sengketa, aplikasi mobile, tanda tangan elektronik tersertifikasi, multi-bahasa.

## 5. Alur & status

### Status proyek (`project_status`)
```
draft ──kirim kontrak──▶ awaiting_agreement ──klien setuju──▶ active
active ──klien setujui hasil──▶ awaiting_payment ──lunas──▶ paid ──freelancer tutup──▶ completed
(semua kecuali paid/completed) ──batalkan──▶ cancelled
```

### Alur freelancer
1. Daftar/masuk → lengkapi profil.
2. Buat proyek: judul, nama klien, kontak klien, harga, tenggat, batas revisi, biaya revisi tambahan.
3. Isi detail kontrak → **Kirim ke klien** → dapat link `/p/[token]` + tombol "Kirim via WhatsApp" + "Salin link".
4. Setelah klien setuju: unggah karya (versi 1, 2, ...). Sistem membuat preview ber-watermark.
5. Melihat permintaan revisi → unggah versi baru.
6. Setelah klien bayar: konfirmasi bukti transfer (metode manual) atau otomatis (Midtrans).
7. Tandai proyek selesai.

### Alur klien (`/p/[token]`, stepper 4 langkah)
1. **Kontrak** — baca ringkasan, unduh PDF, ketik nama lengkap, centang "Saya menyetujui", klik Setuju.
2. **Hasil Karya** — lihat preview versi terbaru; pilih **Minta Revisi** (isi catatan) atau **Setujui Hasil**. Tampil "Sisa revisi: N dari M".
3. **Pembayaran** — lihat rincian tagihan; bayar via Midtrans (sandbox, berlabel "Mode Simulasi") atau unggah bukti transfer ke rekening freelancer.
4. **Unduh** — tombol unduh file asli, aktif hanya jika lunas.

## 6. Kebutuhan fungsional & kriteria penerimaan

### F1. Autentikasi & profil
- Daftar, masuk, keluar dengan Supabase Auth (email + password).
- Baris `profiles` dibuat otomatis oleh trigger database saat user baru terdaftar.
- **Diterima jika:** halaman `/dashboard/**` mengarahkan ke `/masuk` bila belum login; profil bisa diubah.

### F2. Proyek
- Field: `title`, `client_name`, `client_contact` (opsional), `price` (Rupiah, bilangan bulat), `deadline`, `max_revisions` (0–10, default 2), `extra_revision_fee` (≥ 0).
- Kode proyek pendek unik, contoh `KA-7F3K2` (dipakai di watermark dan order Midtrans).
- **Diterima jika:** freelancer hanya melihat proyeknya sendiri (dicek oleh RLS **dan** kode server).

### F3. Generator kontrak
- Syarat kontrak disimpan sebagai **snapshot JSON** (`contracts.terms`) + `terms_hash` (SHA-256 dari JSON kanonik).
- Isi `terms` (skema zod `ContractTermsSchema`):
  - `freelancer`: nama, profesi, kontak
  - `client`: nama, kontak
  - `project`: judul, ruang lingkup (teks), daftar hasil yang diserahkan (array string), format file
  - `fee`: harga, metode pembayaran, tenggat pembayaran (hari setelah hasil disetujui)
  - `revisions`: `max_revisions`, `extra_revision_fee`
  - `timeline`: tanggal mulai, tenggat
  - `ip`: hak penggunaan berpindah ke klien setelah lunas; `portfolio_allowed` (boolean)
  - `cancellation_fee_percent` (0–100, default 30): biaya pembatalan jika klien membatalkan setelah pekerjaan dimulai
  - `dispute`: penyelesaian secara musyawarah
- PDF dibuat **on-demand** dari snapshot dengan `@react-pdf/renderer`. Pasal-pasal:
  1. Para Pihak
  2. Ruang Lingkup Pekerjaan
  3. Nilai Pekerjaan & Pembayaran
  4. Revisi
  5. Jangka Waktu
  6. Hak Penggunaan Karya
  7. Pembatalan
  8. Penyelesaian Perselisihan
  9. Persetujuan Elektronik (nama, waktu, IP, kode verifikasi = 8 karakter pertama `terms_hash`)
- Footer setiap halaman: *"Dokumen ini adalah draf perjanjian sederhana dan bukan nasihat hukum."*
- Persetujuan klien menyimpan `accepted_name`, `accepted_at`, `accepted_ip`, `accepted_user_agent`.
- Setelah disetujui, kontrak **tidak bisa diubah** (immutable).
- **Diterima jika:** PDF bisa diunduh oleh freelancer dan klien; setelah persetujuan, status proyek menjadi `active` dan PDF menampilkan blok persetujuan.

### F4. Unggah karya & preview ber-watermark
- Format: JPG, PNG, WEBP, PDF. Maksimal 20 MB.
- Alur:
  1. Freelancer `POST /api/deliverables` (`projectId`, `filename`, `mime`, `size`) → server memvalidasi kepemilikan & status `active`, membuat baris `deliverables` (status `uploading`), mengembalikan **signed upload URL** bucket `originals`.
  2. Browser mengunggah langsung ke Supabase Storage.
  3. Browser `POST /api/deliverables/[id]/process` → server mengunduh file asli, **cek magic bytes** (`file-type`), membuat preview, menyimpan ke bucket `previews`, status `ready`.
- Preview gambar: rotasi EXIF, lebar maks 1200 px, WEBP kualitas 60, metadata dibuang, watermark teks diagonal berulang: `PREVIEW • {nama klien} • {kode proyek} • {tanggal}`.
- Preview PDF: hanya **maks 2 halaman pertama**, tiap halaman diberi watermark teks diagonal.
- Semua bucket **privat**. Preview diakses lewat signed URL berumur 5 menit.
- **Diterima jika:** tidak ada URL file asli yang bisa ditemukan di HTML/Network tab halaman klien sebelum lunas; file dengan ekstensi palsu ditolak; watermark terlihat di production (Vercel), bukan hanya lokal.

### F5. Revisi
- Klien hanya bisa memberi keputusan pada **versi terbaru** yang `ready` dan belum diputuskan.
- Minta revisi: `notes` 1–2000 karakter. `round` = jumlah revisi sebelumnya + 1.
- Jika `round > max_revisions`:
  - `extra_revision_fee > 0` → klien melihat peringatan biaya tambahan dan wajib mencentang persetujuan; `is_extra = true`.
  - `extra_revision_fee = 0` → tombol revisi dinonaktifkan dengan pesan "Batas revisi sesuai kontrak sudah habis."
- **Diterima jika:** penghitungan dan pemblokiran terjadi **di server**; memanggil API langsung tidak bisa melewati batas.

### F6. Persetujuan hasil & pembayaran
- Klien menekan **Setujui Hasil** → `deliverables.client_decision = 'approved'`, proyek → `awaiting_payment`.
- Tagihan dihitung di server: `amount_due = price + (jumlah revisi is_extra × extra_revision_fee)` (`lib/billing.ts`, diuji unit test).
- **Manual:** klien melihat rekening freelancer, mengunggah bukti (JPG/PNG/WEBP/PDF, maks 5 MB) ke bucket `payment-proofs`; freelancer melihat bukti lalu **Konfirmasi** atau **Tolak**.
- **Midtrans Snap (sandbox):** server membuat transaksi (`order_id` = `{kode}-{timestamp}`); webhook memverifikasi `signature_key`, mencocokkan `gross_amount`, lalu mengonfirmasi status ke API status Midtrans. `settlement`, atau `capture` dengan `fraud_status = accept` → lunas. Webhook harus **idempoten**.
- Saat lunas: `projects.status = 'paid'`, `paid_at` diisi, event dicatat.
- **Diterima jika:** notifikasi webhook palsu (signature salah) ditolak 401 dan tidak mengubah apa pun.

### F7. Unduh file asli
- `GET /api/client/[token]/deliverables/[id]/download` → hanya jika status proyek `paid` atau `completed` → redirect ke signed URL `originals` berumur 60 detik dengan nama file asli.
- Freelancer selalu bisa mengunduh file aslinya sendiri.
- **Diterima jika:** sebelum lunas endpoint mengembalikan 403.

### F8. Kalkulator tarif wajar (`/kalkulator`, publik)
- Fungsi murni `lib/rate-calculator.ts`, diuji unit test.
- Input:
  - target penghasilan bersih per bulan
  - biaya tetap per bulan (software, internet, penyusutan alat)
  - jam kerja yang bisa ditagih per minggu (default 20; tidak semua jam kerja bisa ditagih)
  - estimasi jam pengerjaan proyek
  - kompleksitas: Sederhana ×1,0 / Menengah ×1,25 / Kompleks ×1,5
  - cadangan revisi (%, default 20)
  - upah minimum kota/kabupaten (**diisi pengguna**; jangan hardcode angka UMK yang belum diverifikasi)
- Rumus:
  ```
  jam_tertagih_bulan = jam_per_minggu × 4,33
  tarif_per_jam      = (target_penghasilan + biaya_tetap) / jam_tertagih_bulan
  harga_proyek       = tarif_per_jam × estimasi_jam × kompleksitas × (1 + cadangan_revisi)
  batas_bawah_jam    = (upah_minimum + biaya_tetap) / jam_tertagih_bulan
  harga_minimum      = batas_bawah_jam × estimasi_jam
  ```
- Contoh uji (angka UMK hanya contoh): target 4.000.000, biaya tetap 500.000, 20 jam/minggu, estimasi 10 jam, Menengah, cadangan 20%, upah minimum 2.500.000 →
  jam tertagih 86,6; tarif ≈ Rp51.963/jam; harga proyek **Rp779.000**; harga minimum **Rp346.000**.
- Output: tarif per jam, harga proyek (dibulatkan ke ribuan terdekat), harga minimum, rincian perhitungan, dan peringatan jika harga yang direncanakan pengguna berada di bawah harga minimum.
- Jika `data/rate-benchmarks.json` berisi data survei, tampilkan kisaran harga per kategori jasa sebagai pembanding, dengan keterangan sumber dan jumlah responden. Jika kosong, bagian ini disembunyikan.
- Tombol **"Pakai harga ini untuk proyek baru"** (jika login) mengisi field harga di form proyek.

### F9. Linimasa aktivitas
- Tabel `project_events` mencatat: `project_created`, `contract_sent`, `contract_accepted`, `deliverable_uploaded`, `revision_requested`, `deliverable_approved`, `payment_proof_uploaded`, `payment_confirmed`, `payment_rejected`, `payment_paid_midtrans`, `original_downloaded`, `project_completed`.
- Ditampilkan di halaman proyek freelancer dan halaman klien.

## 7. Halaman

| Rute | Akses | Isi |
|---|---|---|
| `/` | publik | Landing: masalah (+ data survei), alur 4 langkah, CTA |
| `/kalkulator` | publik | Kalkulator tarif |
| `/masuk`, `/daftar` | publik | Auth |
| `/dashboard` | freelancer | Ringkasan: proyek aktif, menunggu bayar, total diterima |
| `/dashboard/proyek/baru` | freelancer | Form proyek + kontrak |
| `/dashboard/proyek/[id]` | freelancer | Tab: Ringkasan · Kontrak · File & Revisi · Pembayaran · Aktivitas |
| `/dashboard/profil` | freelancer | Profil + rekening |
| `/p/[token]` | klien | Stepper 4 langkah |

## 8. Kebutuhan non-fungsional

- **Keamanan:** lihat `AGENTS.md` bagian Invarian Keamanan.
- **Performa:** Lighthouse ≥ 90 (Performance & Accessibility) di `/` dan `/kalkulator`; region Supabase Singapore, region Vercel Functions `sin1`.
- **Responsif:** semua halaman nyaman di lebar 360 px.
- **Bahasa:** seluruh teks UI dalam Bahasa Indonesia.
- **Ketersediaan:** cron GitHub Actions memanggil `/api/health` tiap 2 hari supaya Supabase gratis tidak di-pause selama masa penjurian.
- **Kepatuhan lomba:** tanpa template UI atau website builder; semua aset (logo, ilustrasi) dibuat sendiri; satu repo (monorepo).

## 9. Arahan desain

- Nuansa: **"deep & safe"**, selaras tema *Champions of the Deep*. Tenang, terpercaya, profesional.
- Warna: ink `#0B1F2A`, primer teal `#0F766E`, primer terang `#14B8A6`, aksen koral `#F97360` (untuk CTA dan status penting), latar `#F6F8F7`, permukaan `#FFFFFF`.
- Status: sukses `#16A34A`, peringatan `#D97706`, bahaya `#DC2626`.
- Font: Plus Jakarta Sans (`next/font`).
- Sudut `rounded-xl`, bayangan lembut, spacing lega. Komponen shadcn/ui **dikustomisasi**, jangan tampil apa adanya.
- Elemen pembeda: **stepper alur** (Kontrak → Revisi → Bayar → Unduh) muncul konsisten di halaman proyek dan halaman klien; badge "Sisa revisi" yang mencolok; ikon gembok yang berubah terbuka saat lunas.

## 10. Data demo (seed)

- Akun: `demo@karyaaman.id` / password ditulis di README.
- Proyek 1 "Logo Kedai Kopi Senja": kontrak disetujui, versi 1 + revisi 1, versi 2 menunggu keputusan.
- Proyek 2 "Feed Instagram Batik Laras": menunggu pembayaran.
- Proyek 3 "Ilustrasi Buku Anak": lunas, file bisa diunduh.

## 11. Skenario video demo (3–5 menit)

1. (20 dtk) Masalah + data survei.
2. (20 dtk) Kalkulator tarif → "Pakai harga ini".
3. (40 dtk) Buat proyek & kontrak → kirim link via WhatsApp.
4. (40 dtk) Sisi klien: setujui kontrak, unduh PDF.
5. (60 dtk) Unggah karya → preview ber-watermark → minta revisi → sisa revisi berkurang → revisi di luar kontrak memunculkan biaya.
6. (40 dtk) Setujui hasil → bayar (Midtrans sandbox) → gembok terbuka → unduh file asli.
7. (20 dtk) Tunjukkan bahwa URL file asli tidak bisa ditemukan sebelum lunas (DevTools).
8. (20 dtk) Dampak SDG 8 + rencana pengembangan.

## 12. Pemetaan ke kriteria penilaian

| Kriteria (bobot) | Cara memenuhinya |
|---|---|
| Kesesuaian tema & solusi (25%) | Masalah nyata + data survei; SDG 8; alur yang menyatukan tiga fitur |
| Fungsionalitas & kinerja (30%) | Alur inti mulus tanpa bug; deploy harian; Lighthouse; keepalive |
| UI/UX & estetika (25%) | Design token konsisten; stepper; mobile-first |
| Video demo (20%) | Skenario di bagian 11 |
