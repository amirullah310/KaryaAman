---
trigger: model_decision
description: "Aturan pembayaran: perhitungan tagihan, transfer manual dengan bukti, Midtrans Snap sandbox, dan webhook. Baca saat mengerjakan lib/billing.ts, lib/midtrans.ts, atau endpoint pembayaran."
---

# Pembayaran

## Kapan boleh bayar
Hanya saat status proyek `awaiting_payment` (klien sudah menyetujui hasil). Satu pembayaran `pending` aktif per proyek; pembayaran baru membatalkan (`expired`) yang lama.

## Tagihan (`lib/billing.ts`)
```ts
computeAmountDue({ price, extraRevisionFee, extraRevisionCount }) =
  price + extraRevisionFee * extraRevisionCount
```
Selalu dihitung ulang di server dari database. Jangan pernah percaya angka dari browser. Unit test wajib.

## Manual (transfer + bukti)
1. Klien meminta signed upload URL ke `payment-proofs/{projectId}/{paymentId}.{ext}` → upload → konfirmasi ke server.
2. Server cek magic bytes, buat/ubah baris `payments` (`method='manual'`, `status='pending'`), `logEvent('payment_proof_uploaded')`.
3. Freelancer melihat bukti (signed URL) → **Konfirmasi** (`paid`) atau **Tolak** dengan alasan (`rejected`).

## Midtrans Snap (sandbox)
- Env: `MIDTRANS_SERVER_KEY`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION=false`.
- Script Snap sandbox: `https://app.sandbox.midtrans.com/snap/snap.js` dengan `data-client-key`.
- Server membuat transaksi: `order_id = {projectCode}-{Date.now()}`, `gross_amount = amount_due`, item tunggal = judul proyek. Simpan baris `payments` (`midtrans`, `pending`). Kembalikan `token` Snap ke browser.
- UI wajib berlabel **"Mode Simulasi (Sandbox)"**.
- URL notifikasi di dashboard Midtrans: `{NEXT_PUBLIC_APP_URL}/api/payments/midtrans/webhook`.

## Webhook (`/api/payments/midtrans/webhook`)
1. Parse JSON. Hitung `sha512(order_id + status_code + gross_amount + serverKey)` (hex), bandingkan dengan `signature_key` memakai `crypto.timingSafeEqual`. Tidak cocok → 401, tidak mengubah apa pun.
2. Cari `payments` berdasarkan `order_id`. Tidak ada → 404.
3. Cocokkan `Number(gross_amount)` dengan `payments.amount`. Berbeda → 400 dan log.
4. (Disarankan) konfirmasi ulang ke API status Midtrans untuk `order_id` tersebut.
5. Pemetaan: `settlement` → `paid`; `capture` + `fraud_status=accept` → `paid`; `pending` → `pending`; `expire` → `expired`; `deny`/`cancel`/`failure` → `failed`.
6. **Idempoten:** jika `payments.status` sudah `paid`, kembalikan 200 tanpa perubahan.
7. Saat `paid`: update `payments` + `projects.status='paid'`, `paid_at=now()`, `logEvent('payment_paid_midtrans', actor 'system')`.
8. Selalu balas 200 untuk notifikasi valid agar Midtrans tidak mengulang terus.

Fungsi `verifyMidtransSignature()` adalah fungsi murni dan wajib punya unit test (kasus valid & tidak valid).
