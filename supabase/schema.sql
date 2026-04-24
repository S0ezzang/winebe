-- WineTasting table
create table if not exists wine_tastings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  wine_type text not null check (wine_type in ('WHITE','RED','SPARKLING','ROSE','DESSERT')),
  tasting_mode text not null default 'QUICK' check (tasting_mode in ('QUICK','DEEP')),
  wine_name text not null,
  vintage integer,
  grape text,
  region text,
  serving_type text check (serving_type in ('BOTTLE','GLASS')),
  rating numeric(3,1) not null check (rating >= 1.0 and rating <= 5.0),
  aroma_groups jsonb default '[]'::jsonb,
  palate jsonb,
  structure jsonb,
  finish jsonb,
  overall_impression text,
  top3_features text[] default '{}',
  food_pairing text[] default '{}',
  comment text,
  rebuy boolean,
  photo_url text,
  style_type text not null default 'CLASSIC_BLACK',
  image_url text,
  session_id uuid,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- TastingSession table
create table if not exists tasting_sessions (
  id uuid primary key default gen_random_uuid(),
  host_user_id uuid references auth.users(id) on delete cascade,
  session_code text not null unique,
  title text not null,
  wines jsonb not null default '[]'::jsonb,
  participant_count integer not null default 0,
  status text not null default 'ACTIVE' check (status in ('ACTIVE','CLOSED')),
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table wine_tastings enable row level security;
alter table tasting_sessions enable row level security;

-- Policies: users can see their own records + public records
create policy "own tastings" on wine_tastings
  for all using (auth.uid() = user_id);

create policy "public tastings" on wine_tastings
  for select using (is_public = true);

create policy "own sessions" on tasting_sessions
  for all using (auth.uid() = host_user_id);

create policy "public sessions" on tasting_sessions
  for select using (true);

-- Storage bucket
insert into storage.buckets (id, name, public)
values ('tasting-images', 'tasting-images', true)
on conflict do nothing;

-- auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger wine_tastings_updated_at
  before update on wine_tastings
  for each row execute function update_updated_at();
