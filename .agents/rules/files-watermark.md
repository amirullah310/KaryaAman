---
trigger: model_decision
description: "Aturan untuk upload file, watermark (sharp/pdf-lib), preview, dan download file asli. Baca saat mengerjakan lib/watermark.ts, api/deliverables/**, atau endpoint preview/download klien."
---

# File, watermark, preview, download

## Alur upload (jangan diubah)
1. `POST /api/deliverables` → validasi zod (`projectId`, `filename`, `mime`, `size` ≤ 20 MB), cek pemilik + status `active`.
   - `version` = versi terbesar + 1.
   - Path: `{projectId}/{deliverableId}/original.{ext}` di bucket `originals`.
   - Buat baris `deliverables` status `uploading`, lalu `admin.storage.from('originals').createSignedUploadUrl(path)`.
   - Kembalikan `{ deliverableId, path, token }`. Jangan kirim file lewat body API (batas body Vercel ~4,5 MB).
2. Browser: `supabase.storage.from('originals').uploadToSignedUrl(path, token, file)`.
3. `POST /api/deliverables/[id]/process` → status `processing` → unduh original → `fileTypeFromBuffer` → jika tipe tidak cocok dengan `mime_type` atau tidak diizinkan: hapus objek, status `failed`, 422.
4. Buat preview → upload ke `previews/{projectId}/{deliverableId}/preview.webp|pdf` → status `ready` → `logEvent('deliverable_uploaded')`.

## Watermark gambar (`watermarkImage(buffer, label)`)
- `sharp(buffer).rotate()` (terapkan EXIF) → `.resize({ width: 1200, withoutEnlargement: true })`.
- Label: `PREVIEW • {clientName} • {projectCode} • {dd/MM/yyyy}`. **Escape XML** sebelum masuk SVG.
- Watermark teks diagonal (-30°) **berulang memenuhi gambar**, warna putih opacity ~0,35 dengan stroke gelap opacity ~0,25 agar terlihat di latar terang maupun gelap.
- Output `.webp({ quality: 60 })`. Metadata otomatis dibuang (jangan panggil `withMetadata`).

### ⚠️ Font di Vercel
Teks SVG di sharp bergantung pada font sistem; di serverless Vercel font bisa tidak ada sehingga teks tidak tampil.
Solusi yang dipakai: simpan font TTF di `assets/fonts/` dan render teks memakai opsi `text` sharp dengan `fontfile`, lalu putar dan komposit dengan `tile: true`. Tambahkan di `next.config`:
```ts
outputFileTracingIncludes: { '/api/**': ['./assets/fonts/**'] }
```
**Wajib dicek di deployment Vercel**, bukan hanya lokal.

## Watermark PDF (`watermarkPdf(buffer, label)`)
- `PDFDocument.load(buffer)`; jika gagal (terenkripsi/rusak) → status `failed` dengan pesan ramah.
- Buat dokumen baru, `copyPages` maksimal **2 halaman pertama**.
- Tiap halaman: `drawText` label dengan `StandardFonts.HelveticaBold`, `rotate: degrees(-30)`, `opacity: 0.18`, diulang dalam grid.
- Keterbatasan yang harus diakui saat presentasi: overlay PDF bisa dihapus dengan editor PDF; mitigasinya preview hanya 2 halaman.

## Akses
- Preview: signed URL 300 detik, lewat handler yang sudah memverifikasi sesi/token. Untuk klien, endpoint hanya mengembalikan URL bucket `previews`.
- Download original: signed URL 60 detik dengan `{ download: original_filename }`.
  - Freelancer pemilik: selalu boleh.
  - Klien: hanya jika status proyek `paid` atau `completed`; selain itu 403. Catat `original_downloaded`.
- Bukti transfer: bucket `payment-proofs`, maks 5 MB, cek magic bytes yang sama.

## Uji manual wajib
- Ganti ekstensi `.exe` → `.png` lalu unggah → harus ditolak.
- Buka halaman klien sebelum lunas → di tab Network/HTML tidak ada string `originals/`.
- Panggil endpoint download klien sebelum lunas → 403.
