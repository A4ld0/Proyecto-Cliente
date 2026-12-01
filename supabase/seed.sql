insert into public.catalog_products
  (id, name, category, description, image_url, materials, colors, price_from, delivery, tags, is_active)
values
  ('d0000000-0000-4000-8000-000000000001', 'Organizador de prueba', 'Oficina',
   'Producto sintético para verificar el catálogo', '/assets/landing/organizer.png',
   array['PLA'], array['Negro'], 120, 'Tres días', array['Prueba'], true),
  ('d0000000-0000-4000-8000-000000000002', 'Prototipo de prueba oculto', 'Especiales',
   'Producto sintético desactivado', '/assets/landing/prototype.png',
   array['PETG'], array['Blanco'], 350, 'Cinco días', array['Prueba'], false)
on conflict (id) do nothing;
