create function public.accept_quote(p_quote_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_row public.requests;
  quote_status text;
  new_order public.orders;
begin
  select r.* into request_row
  from public.requests r
  join public.quotes q on q.request_id = r.id
  where q.id = p_quote_id and r.client_id = (select auth.uid())
    and printlab_private.has_role('CLIENT')
  for update of r;
  if not found then
    raise exception 'Cotización no disponible' using errcode = '42501';
  end if;

  select status into quote_status from public.quotes
  where id = p_quote_id and request_id = request_row.id for update;
  if not found or quote_status <> 'SENT' or request_row.status <> 'QUOTED' then
    raise exception 'La cotización ya no admite una decisión' using errcode = '22023';
  end if;

  update public.quotes set status = 'ACCEPTED', updated_at = now() where id = p_quote_id;
  update public.requests set status = 'CLOSED' where id = request_row.id;
  insert into public.orders (quote_id, client_id)
  values (p_quote_id, request_row.client_id)
  returning * into new_order;
  return new_order;
end;
$$;

create function public.reject_quote(p_quote_id uuid)
returns public.quotes
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_row public.requests;
  rejected_quote public.quotes;
begin
  select r.* into request_row
  from public.requests r
  join public.quotes q on q.request_id = r.id
  where q.id = p_quote_id and r.client_id = (select auth.uid())
    and printlab_private.has_role('CLIENT')
  for update of r;
  if not found then
    raise exception 'Cotización no disponible' using errcode = '42501';
  end if;

  update public.quotes set status = 'REJECTED', updated_at = now()
  where id = p_quote_id and request_id = request_row.id
    and status = 'SENT' and request_row.status = 'QUOTED'
  returning * into rejected_quote;
  if not found then
    raise exception 'La cotización ya no admite una decisión' using errcode = '22023';
  end if;
  return rejected_quote;
end;
$$;

revoke execute on function public.accept_quote(uuid), public.reject_quote(uuid) from public, anon;
grant execute on function public.accept_quote(uuid), public.reject_quote(uuid) to authenticated;
