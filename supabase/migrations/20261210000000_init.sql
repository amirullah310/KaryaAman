-- KaryaAman — skema awal
-- Prinsip:
--   * RLS aktif di semua tabel.
--   * Freelancer boleh BACA data miliknya lewat sesi (RLS).
--   * Tabel projects & profiles boleh ditulis freelancer lewat sesi (RLS).
--   * Tabel turunan (contracts, deliverables, revision_requests, payments, project_events)
--     HANYA ditulis dari server memakai service role, SETELAH pengecekan otorisasi di kode.
--   * Klien tidak punya akun; semua aksesnya lewat server (service role) setelah token diverifikasi.

create extension if not exists pgcrypto;

-- ---------- Tipe ----------
create type public.project_status as enum (
  'draft', 'awaiting_agreement', 'active', 'awaiting_payment', 'paid', 'completed', 'cancelled'
);

-- ---------- Util: updated_at ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  profession text,
  whatsapp text,
  bank_name text,
  bank_account_number text,
  bank_account_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Buat profil otomatis saat user mendaftar
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- projects ----------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.profiles(id) on delete cascade,
  code text not null unique,                       -- contoh: KA-7F3K2
  title text not null check (char_length(title) between 3 and 120),
  client_name text not null check (char_length(client_name) between 2 and 120),
  client_contact text,
  status public.project_status not null default 'draft',
  price bigint not null check (price >= 0),        -- Rupiah, bulat
  deadline date,
  max_revisions int not null default 2 check (max_revisions between 0 and 10),
  extra_revision_fee bigint not null default 0 check (extra_revision_fee >= 0),
  client_token_hash text unique,                   -- SHA-256 dari token; token mentah TIDAK disimpan
  client_token_created_at timestamptz,
  paid_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_freelancer_idx on public.projects(freelancer_id, created_at desc);
create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

-- ---------- contracts ----------
create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  version int not null default 1,
  terms jsonb not null,                            -- snapshot syarat (ContractTermsSchema)
  terms_hash text not null,                        -- SHA-256 JSON kanonik
  status text not null default 'sent' check (status in ('sent', 'accepted', 'superseded')),
  accepted_at timestamptz,
  accepted_name text,
  accepted_ip text,
  accepted_user_agent text,
  created_at timestamptz not null default now(),
  unique (project_id, version)
);
-- Hanya satu kontrak aktif (sent/accepted) per proyek
create unique index contracts_one_active on public.contracts(project_id)
  where status in ('sent', 'accepted');

-- Kontrak yang sudah disetujui tidak boleh diubah isinya
create or replace function public.contracts_lock_accepted()
returns trigger language plpgsql as $$
begin
  if old.status = 'accepted' and (new.terms is distinct from old.terms
     or new.terms_hash is distinct from old.terms_hash
     or new.accepted_at is distinct from old.accepted_at
     or new.accepted_name is distinct from old.accepted_name) then
    raise exception 'Kontrak yang sudah disetujui tidak dapat diubah';
  end if;
  return new;
end;
$$;
create trigger contracts_lock before update on public.contracts
  for each row execute function public.contracts_lock_accepted();

-- ---------- deliverables ----------
create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  version int not null check (version >= 1),
  title text,
  original_path text not null,
  preview_path text,
  original_filename text not null,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 20971520),
  status text not null default 'uploading' check (status in ('uploading', 'processing', 'ready', 'failed')),
  client_decision text check (client_decision in ('approved', 'revision_requested')),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (project_id, version)
);
create index deliverables_project_idx on public.deliverables(project_id, version desc);

-- ---------- revision_requests ----------
create table public.revision_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  deliverable_id uuid not null unique references public.deliverables(id) on delete cascade,
  round int not null check (round >= 1),
  notes text not null check (char_length(notes) between 1 and 2000),
  is_extra boolean not null default false,         -- true jika di luar batas kontrak (berbayar)
  created_at timestamptz not null default now(),
  unique (project_id, round)
);

-- P1: anotasi titik pada preview
create table public.revision_annotations (
  id uuid primary key default gen_random_uuid(),
  revision_request_id uuid not null references public.revision_requests(id) on delete cascade,
  x_pct numeric(5,2) not null check (x_pct between 0 and 100),
  y_pct numeric(5,2) not null check (y_pct between 0 and 100),
  page int not null default 1,
  note text not null check (char_length(note) between 1 and 500),
  created_at timestamptz not null default now()
);

-- ---------- payments ----------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  method text not null check (method in ('midtrans', 'manual')),
  amount bigint not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'rejected', 'expired', 'failed')),
  midtrans_order_id text unique,
  midtrans_transaction_status text,
  proof_path text,
  reject_reason text,
  confirmed_at timestamptz,
  raw_notification jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_project_idx on public.payments(project_id, created_at desc);
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

-- ---------- project_events ----------
create table public.project_events (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  actor text not null check (actor in ('freelancer', 'client', 'system')),
  type text not null,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index project_events_project_idx on public.project_events(project_id, created_at desc);

-- ---------- RLS ----------
alter table public.profiles             enable row level security;
alter table public.projects             enable row level security;
alter table public.contracts            enable row level security;
alter table public.deliverables         enable row level security;
alter table public.revision_requests    enable row level security;
alter table public.revision_annotations enable row level security;
alter table public.payments             enable row level security;
alter table public.project_events       enable row level security;

-- profiles: pemilik baca & ubah
create policy "profil: baca milik sendiri" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profil: ubah milik sendiri" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- projects: pemilik CRUD
create policy "proyek: baca milik sendiri" on public.projects
  for select to authenticated using (freelancer_id = (select auth.uid()));
create policy "proyek: buat milik sendiri" on public.projects
  for insert to authenticated with check (freelancer_id = (select auth.uid()));
create policy "proyek: ubah milik sendiri" on public.projects
  for update to authenticated using (freelancer_id = (select auth.uid()))
  with check (freelancer_id = (select auth.uid()));
create policy "proyek: hapus draft milik sendiri" on public.projects
  for delete to authenticated using (freelancer_id = (select auth.uid()) and status = 'draft');

-- Tabel turunan: pemilik proyek hanya BACA. Penulisan lewat service role di server.
create or replace function public.owns_project(p_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id and p.freelancer_id = (select auth.uid())
  );
$$;

create policy "kontrak: baca milik sendiri" on public.contracts
  for select to authenticated using (public.owns_project(project_id));
create policy "karya: baca milik sendiri" on public.deliverables
  for select to authenticated using (public.owns_project(project_id));
create policy "revisi: baca milik sendiri" on public.revision_requests
  for select to authenticated using (public.owns_project(project_id));
create policy "anotasi: baca milik sendiri" on public.revision_annotations
  for select to authenticated using (
    exists (select 1 from public.revision_requests r
            where r.id = revision_request_id and public.owns_project(r.project_id))
  );
create policy "bayar: baca milik sendiri" on public.payments
  for select to authenticated using (public.owns_project(project_id));
create policy "event: baca milik sendiri" on public.project_events
  for select to authenticated using (public.owns_project(project_id));

-- ---------- Storage: semua bucket PRIVAT ----------
-- Tidak ada policy storage untuk anon/authenticated => hanya service role yang bisa akses.
-- Upload dari browser memakai signed upload URL yang dibuat server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('originals', 'originals', false, 20971520,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('previews', 'previews', false, 10485760,
    array['image/webp', 'image/jpeg', 'application/pdf']),
  ('payment-proofs', 'payment-proofs', false, 5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;
