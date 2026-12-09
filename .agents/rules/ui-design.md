---
trigger: glob
description: "Aturan desain UI, design token, dan bahasa antarmuka."
globs: "**/*.tsx, app/globals.css"
---

# UI & desain

## Design token (definisikan di `app/globals.css`, pakai lewat kelas Tailwind)
| Token | Nilai | Pakai untuk |
|---|---|---|
| ink | `#0B1F2A` | teks utama, header gelap |
| primary | `#0F766E` | tombol utama, link, fokus |
| primary-light | `#14B8A6` | highlight, progress |
| accent | `#F97360` | CTA penting, badge "Sisa revisi" |
| background | `#F6F8F7` | latar halaman |
| surface | `#FFFFFF` | kartu |
| success / warning / danger | `#16A34A` / `#D97706` / `#DC2626` | status |

Font: Plus Jakarta Sans via `next/font/google`. Radius `rounded-xl`. Bayangan lembut. Jangan memakai warna di luar token.

## Prinsip
- **Mobile-first**, nyaman di lebar 360 px. Uji dengan DevTools device mode.
- Komponen shadcn/ui wajib disesuaikan dengan token. Jangan meninggalkan tampilan default abu-abu.
- Tidak memakai template, landing page jadi, atau ilustrasi stok yang tidak dibuat sendiri. Ikon dari lucide-react.
- Komponen kunci yang konsisten di dashboard dan halaman klien:
  - `<FlowStepper />`: Kontrak → Hasil Karya → Pembayaran → Unduh, menandai langkah aktif/selesai.
  - `<StatusBadge status />` dengan label Indonesia: Draf, Menunggu Persetujuan, Berjalan, Menunggu Pembayaran, Lunas, Selesai, Dibatalkan.
  - `<RevisionCounter used max />`: "Sisa revisi 1 dari 2".
  - `<LockState paid />`: ikon gembok terkunci/terbuka.
- Setiap aksi async: tombol loading + `toast` sukses/gagal (sonner) dengan pesan Indonesia.
- State kosong selalu punya penjelasan + CTA (mis. "Belum ada proyek. Buat proyek pertamamu.").
- Aksesibilitas: label form, `alt` gambar, kontras cukup, fokus terlihat, tombol ikon punya `aria-label`.
- Performa: `next/image`, hindari komponen client yang tidak perlu, tidak ada library animasi.

## Bahasa
Semua teks UI Bahasa Indonesia yang ramah dan jelas. Hindari jargon teknis ke pengguna ("signed URL", "token") — ganti dengan "link rahasia", "file asli terkunci", dsb.
