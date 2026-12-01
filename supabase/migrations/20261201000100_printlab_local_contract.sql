-- Contrato local reconstruido desde Angular y el SQL histórico de catálogo.
create schema printlab_private;
grant usage on schema printlab_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique,
  avatar_url text,
  phone text,
  role text not null default 'CLIENT' check (role in ('CLIENT', 'ADMIN')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.catalog_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text not null,
  image_url text not null,
  materials text[] not null default '{}',
  colors text[] not null default '{}',
  price_from numeric not null default 0 check (price_from >= 0),
  delivery text not null,
  tags text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id),
  title text not null check (length(btrim(title)) > 0),
  description text,
  attachment_url text,
  attachment_name text,
  attachment_type text,
  attachment_kind text check (attachment_kind in ('IMAGE', 'STL')),
  request_type text not null check (request_type in ('CUTTER', 'GENERAL_3D')),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'IN_REVIEW', 'QUOTED', 'CANCELED', 'CLOSED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id),
  admin_id uuid not null references public.profiles(id),
  material_id uuid,
  grams numeric,
  print_hours numeric,
  price_total numeric not null check (price_total >= 1),
  estimated_days integer check (estimated_days >= 1),
  notes text,
  status text not null check (status in ('DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null unique references public.quotes(id),
  client_id uuid not null references public.profiles(id),
  status text not null default 'QUEUE'
    check (status in ('QUEUE', 'PRINTING', 'POSTPROCESS', 'READY', 'DELIVERED', 'CANCELED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index requests_client_id_idx on public.requests (client_id);
create index quotes_request_id_idx on public.quotes (request_id);
create index orders_client_id_idx on public.orders (client_id);

create function printlab_private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''),
             nullif(new.raw_user_meta_data ->> 'name', ''), new.email, 'Cliente'),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger create_printlab_profile after insert on auth.users
for each row execute function printlab_private.create_profile();

create function printlab_private.has_role(expected_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = expected_role and is_active
  );
$$;

revoke execute on function printlab_private.has_role(text) from public;
grant execute on function printlab_private.has_role(text) to authenticated;

create function printlab_private.update_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if current_user <> 'authenticated' then
    return new;
  end if;
  if not printlab_private.has_role('ADMIN') and
     (new.id, new.role, new.is_active, new.email, new.created_at)
       is distinct from (old.id, old.role, old.is_active, old.email, old.created_at) then
    raise exception 'Solo administración puede cambiar los campos de acceso'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger update_printlab_profile before update on public.profiles
for each row execute function printlab_private.update_profile();

create function printlab_private.update_request()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if current_user <> 'authenticated' then
    return new;
  end if;
  if printlab_private.has_role('CLIENT') and
     old.status <> 'PENDING' and (
       new.status <> 'CANCELED' or
       (to_jsonb(new) - 'status' - 'updated_at') is distinct from
       (to_jsonb(old) - 'status' - 'updated_at')
     ) then
    raise exception 'Una solicitud revisada solo puede cancelarse' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger update_printlab_request before update on public.requests
for each row execute function printlab_private.update_request();

alter table public.profiles enable row level security;
alter table public.catalog_products enable row level security;
alter table public.requests enable row level security;
alter table public.quotes enable row level security;
alter table public.orders enable row level security;

revoke all on public.profiles, public.catalog_products, public.requests, public.quotes, public.orders
from anon, authenticated;
grant select on public.catalog_products to anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.catalog_products, public.requests, public.orders
to authenticated;
grant select, insert, update on public.quotes to authenticated;
grant all on public.profiles, public.catalog_products, public.requests, public.quotes, public.orders
to service_role;

create policy profiles_read on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select printlab_private.has_role('ADMIN')));
create policy profiles_insert_self on public.profiles for insert to authenticated
with check (id = (select auth.uid()) and role = 'CLIENT' and is_active and email = auth.jwt() ->> 'email');
create policy profiles_update on public.profiles for update to authenticated
using ((id = (select auth.uid()) and is_active) or (select printlab_private.has_role('ADMIN')))
with check ((id = (select auth.uid()) and is_active) or (select printlab_private.has_role('ADMIN')));

create policy catalog_read_active on public.catalog_products for select to anon, authenticated
using (is_active);
create policy catalog_manage_admin on public.catalog_products for all to authenticated
using ((select printlab_private.has_role('ADMIN')))
with check ((select printlab_private.has_role('ADMIN')));

create policy requests_read on public.requests for select to authenticated
using ((select printlab_private.has_role('ADMIN'))
       or (client_id = (select auth.uid()) and (select printlab_private.has_role('CLIENT'))));
create policy requests_create_client on public.requests for insert to authenticated
with check (client_id = (select auth.uid()) and status = 'PENDING'
            and (select printlab_private.has_role('CLIENT')));
create policy requests_update_admin on public.requests for update to authenticated
using ((select printlab_private.has_role('ADMIN')))
with check ((select printlab_private.has_role('ADMIN')));
create policy requests_update_client on public.requests for update to authenticated
using (client_id = (select auth.uid()) and status in ('PENDING', 'IN_REVIEW', 'QUOTED')
       and (select printlab_private.has_role('CLIENT')))
with check (client_id = (select auth.uid()) and status in ('PENDING', 'CANCELED')
            and (select printlab_private.has_role('CLIENT')));
create policy requests_delete_client on public.requests for delete to authenticated
using (client_id = (select auth.uid()) and status = 'PENDING' and (select printlab_private.has_role('CLIENT')));

create policy quotes_read on public.quotes for select to authenticated
using ((select printlab_private.has_role('ADMIN'))
       or exists (select 1 from public.requests r where r.id = quotes.request_id));
create policy quotes_create_admin on public.quotes for insert to authenticated
with check ((select printlab_private.has_role('ADMIN')) and admin_id = (select auth.uid()));
create policy quotes_update_admin on public.quotes for update to authenticated
using ((select printlab_private.has_role('ADMIN')))
with check ((select printlab_private.has_role('ADMIN')) and admin_id = (select auth.uid()));

create policy orders_read on public.orders for select to authenticated
using ((select printlab_private.has_role('ADMIN'))
       or (client_id = (select auth.uid()) and (select printlab_private.has_role('CLIENT'))));
create policy orders_manage_admin on public.orders for all to authenticated
using ((select printlab_private.has_role('ADMIN')))
with check ((select printlab_private.has_role('ADMIN')));

alter publication supabase_realtime add table public.requests, public.quotes, public.orders;
