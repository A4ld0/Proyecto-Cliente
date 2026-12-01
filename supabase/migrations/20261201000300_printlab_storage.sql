-- Los tres buckets sirven las URL públicas que construyen los servicios de Angular.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('catalog-products', 'catalog-products', true, null, array['image/png','image/jpeg','image/webp']),
  ('avatars', 'avatars', true, 2097152, array['image/png','image/jpeg','image/webp']),
  ('request-files', 'request-files', true, null, array['image/png','image/jpeg','image/webp','model/stl']);

create policy catalog_image_manage on storage.objects for all to authenticated
using (bucket_id = 'catalog-products' and (select printlab_private.has_role('ADMIN')))
with check (bucket_id = 'catalog-products' and (select printlab_private.has_role('ADMIN')));

create policy avatar_manage_own on storage.objects for all to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
       and ((select printlab_private.has_role('CLIENT')) or (select printlab_private.has_role('ADMIN'))))
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
            and ((select printlab_private.has_role('CLIENT')) or (select printlab_private.has_role('ADMIN'))));

create policy request_attachment_read on storage.objects for select to authenticated
using (bucket_id = 'request-files' and exists (
  select 1 from public.requests r where r.id::text = (storage.foldername(name))[1]
));

create policy request_attachment_create on storage.objects for insert to authenticated
with check (bucket_id = 'request-files' and exists (
  select 1 from public.requests r
  where r.id::text = (storage.foldername(name))[1]
    and r.client_id = (select auth.uid()) and r.status = 'PENDING'
));

create policy request_attachment_update on storage.objects for update to authenticated
using (bucket_id = 'request-files' and exists (
  select 1 from public.requests r
  where r.id::text = (storage.foldername(name))[1]
    and r.client_id = (select auth.uid()) and r.status = 'PENDING'
))
with check (bucket_id = 'request-files' and exists (
  select 1 from public.requests r
  where r.id::text = (storage.foldername(name))[1]
    and r.client_id = (select auth.uid()) and r.status = 'PENDING'
));
