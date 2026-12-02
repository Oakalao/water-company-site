-- =====================================================================
-- Бүтээгдэхүүний зураг: public bucket (уншихад нээлттэй),
-- upload/засах/устгах зөвхөн админ.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  2097152, -- 2MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Upsert-д SELECT + INSERT + UPDATE гурвуулаа хэрэгтэй
create policy "Админ бүтээгдэхүүний зураг харах"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

create policy "Админ бүтээгдэхүүний зураг оруулах"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));

create policy "Админ бүтээгдэхүүний зураг солих"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()))
  with check (bucket_id = 'product-images' and (select private.is_admin()));

create policy "Админ бүтээгдэхүүний зураг устгах"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));
