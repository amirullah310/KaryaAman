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
