-- KaryaAman — fungsi transaksi kontrak
-- Kenapa fungsi database (bukan beberapa query terpisah dari Next.js)?
--   Mengirim/menyetujui kontrak mengubah DUA tabel (contracts + projects).
--   Jika dilakukan dengan dua request terpisah dan request kedua gagal, data
--   jadi tidak konsisten (mis. kontrak "accepted" tapi proyek masih
--   "awaiting_agreement"). Di dalam fungsi plpgsql semuanya satu transaksi:
--   berhasil semua atau batal semua.
-- Keamanan:
--   * Hanya role service_role yang boleh mengeksekusi (dipanggil dari server
--     SETELAH otorisasi di kode). anon/authenticated tidak bisa lewat RPC.
--   * `for update` mengunci baris proyek selama transaksi sehingga dua request
--     bersamaan (klik ganda, dua tab) tidak bisa menghasilkan dua versi/dua persetujuan.

-- ---------- send_contract ----------
-- Membuat kontrak versi baru (versi lama yang masih 'sent' menjadi 'superseded'),
-- menyalin angka-angka kunci dari snapshot syarat ke tabel projects, dan
-- memindahkan status proyek ke 'awaiting_agreement'.
create or replace function public.send_contract(
  p_project_id uuid,
  p_freelancer_id uuid,
  p_terms jsonb,
  p_terms_hash text,
  p_token_hash text   -- null = pertahankan link lama (revisi kontrak)
)
returns table (contract_id uuid, contract_version int)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project public.projects%rowtype;
  v_version int;
  v_contract_id uuid;
begin
  select * into v_project
  from public.projects
  where id = p_project_id
  for update;

  -- Pemilik dicek lagi di sini sebagai lapisan kedua (kode server sudah mengecek).
  if not found or v_project.freelancer_id <> p_freelancer_id then
    raise exception 'project_not_found' using errcode = 'P0002';
  end if;

  if v_project.status not in ('draft', 'awaiting_agreement') then
    raise exception 'invalid_status' using errcode = 'P0001';
  end if;

  -- Kirim pertama kali wajib membawa token baru.
  if v_project.client_token_hash is null and p_token_hash is null then
    raise exception 'token_required' using errcode = 'P0001';
  end if;

  update public.contracts
     set status = 'superseded'
   where project_id = p_project_id and status = 'sent';

  select coalesce(max(version), 0) + 1 into v_version
  from public.contracts
  where project_id = p_project_id;

  insert into public.contracts (project_id, version, terms, terms_hash, status)
  values (p_project_id, v_version, p_terms, p_terms_hash, 'sent')
  returning id into v_contract_id;

  -- Angka di projects selalu mengikuti kontrak terbaru: inilah yang dipakai
  -- server untuk menegakkan batas revisi dan menghitung tagihan.
  update public.projects
     set status = 'awaiting_agreement',
         title = p_terms -> 'project' ->> 'title',
         client_name = p_terms -> 'client' ->> 'name',
         client_contact = nullif(p_terms -> 'client' ->> 'contact', ''),
         price = (p_terms -> 'fee' ->> 'price')::bigint,
         deadline = nullif(p_terms -> 'timeline' ->> 'deadline', '')::date,
         max_revisions = (p_terms -> 'revisions' ->> 'max_revisions')::int,
         extra_revision_fee = (p_terms -> 'revisions' ->> 'extra_revision_fee')::bigint,
         client_token_hash = coalesce(p_token_hash, client_token_hash),
         client_token_created_at = case when p_token_hash is null
                                        then client_token_created_at else now() end
   where id = p_project_id;

  return query select v_contract_id, v_version;
end;
$$;

-- ---------- accept_contract ----------
-- Klien menyetujui kontrak. Mengembalikan true jika berhasil, false jika
-- kontrak tidak lagi bisa disetujui (sudah disetujui, sudah diganti versi
-- baru, atau hash tidak cocok dengan yang dilihat klien).
create or replace function public.accept_contract(
  p_project_id uuid,
  p_contract_id uuid,
  p_terms_hash text,
  p_name text,
  p_ip text,
  p_user_agent text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status public.project_status;
  v_updated int;
begin
  select status into v_status
  from public.projects
  where id = p_project_id
  for update;

  if not found or v_status <> 'awaiting_agreement' then
    return false;
  end if;

  -- Hash ikut dicocokkan: klien hanya bisa menyetujui PERSIS isi yang ia baca.
  update public.contracts
     set status = 'accepted',
         accepted_at = now(),
         accepted_name = p_name,
         accepted_ip = p_ip,
         accepted_user_agent = p_user_agent
   where id = p_contract_id
     and project_id = p_project_id
     and status = 'sent'
     and terms_hash = p_terms_hash;

  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    return false;
  end if;

  update public.projects set status = 'active' where id = p_project_id;
  return true;
end;
$$;

-- Hanya service_role. Fungsi di schema public otomatis bisa dipanggil lewat
-- REST (/rpc), jadi hak default harus dicabut secara eksplisit.
revoke all on function public.send_contract(uuid, uuid, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.accept_contract(uuid, uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.send_contract(uuid, uuid, jsonb, text, text) to service_role;
grant execute on function public.accept_contract(uuid, uuid, text, text, text, text) to service_role;
