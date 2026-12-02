-- =====================================================================
-- Policy цэвэрлэгээ
-- 1) Кирилл нэр Postgres-ийн 63 байтын хязгаарт таслагдсан тул
--    богино англи нэрээр солино (тайлбарыг comment-оор).
-- 2) products дээр authenticated-ийн 2 SELECT policy-г нэг болгоно
--    (advisor: multiple_permissive_policies).
-- =====================================================================

-- products ------------------------------------------------------------
drop policy "Олон нийт идэвхтэй бүтээгдэхүүн у" on public.products;
drop policy "Админ бүх бүтээгдэхүүн унших"       on public.products;
drop policy "Админ бүтээгдэхүүн нэмэх"           on public.products;
drop policy "Админ бүтээгдэхүүн засах"           on public.products;
drop policy "Админ бүтээгдэхүүн устгах"          on public.products;

create policy products_select_anon on public.products
  for select to anon
  using (is_active);
comment on policy products_select_anon on public.products
  is 'Зочин идэвхтэй бүтээгдэхүүнийг л уншина';

create policy products_select_authenticated on public.products
  for select to authenticated
  using (is_active or (select private.is_admin()));
comment on policy products_select_authenticated on public.products
  is 'Нэвтэрсэн хэрэглэгч идэвхтэйг, админ бүгдийг уншина';

create policy products_insert_admin on public.products
  for insert to authenticated
  with check ((select private.is_admin()));

create policy products_update_admin on public.products
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy products_delete_admin on public.products
  for delete to authenticated
  using ((select private.is_admin()));

-- orders --------------------------------------------------------------
drop policy "Админ захиалга унших"        on public.orders;
drop policy "Админ захиалгын төлөв солих" on public.orders;

create policy orders_select_admin on public.orders
  for select to authenticated
  using ((select private.is_admin()));

create policy orders_update_admin on public.orders
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
comment on policy orders_update_admin on public.orders
  is 'Админ зөвхөн status баганыг солино (column grant)';

-- order_items ---------------------------------------------------------
drop policy "Админ захиалгын бараа унших" on public.order_items;

create policy order_items_select_admin on public.order_items
  for select to authenticated
  using ((select private.is_admin()));

-- contact_messages ----------------------------------------------------
drop policy "Олон нийт зурвас илгээх"    on public.contact_messages;
drop policy "Админ зурвас унших"         on public.contact_messages;
drop policy "Админ зурвас уншсан болгох" on public.contact_messages;
drop policy "Админ зурвас устгах"        on public.contact_messages;

create policy contact_messages_insert_public on public.contact_messages
  for insert to anon, authenticated
  with check (is_read = false);

create policy contact_messages_select_admin on public.contact_messages
  for select to authenticated
  using ((select private.is_admin()));

create policy contact_messages_update_admin on public.contact_messages
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy contact_messages_delete_admin on public.contact_messages
  for delete to authenticated
  using ((select private.is_admin()));

-- admins --------------------------------------------------------------
drop policy "Өөрийн админ мөрийг харах" on public.admins;

create policy admins_select_own on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- storage.objects (product-images) ------------------------------------
drop policy "Админ бүтээгдэхүүний зураг харах"  on storage.objects;
drop policy "Админ бүтээгдэхүүний зураг оруула" on storage.objects;
drop policy "Админ бүтээгдэхүүний зураг солих"  on storage.objects;
drop policy "Админ бүтээгдэхүүний зураг устгах" on storage.objects;

create policy product_images_select_admin on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

create policy product_images_insert_admin on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));

create policy product_images_update_admin on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()))
  with check (bucket_id = 'product-images' and (select private.is_admin()));

create policy product_images_delete_admin on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

-- create_order: anon/authenticated-д санаатайгаар нээлттэй (advisor 0028/0029).
comment on function public.create_order(jsonb)
  is 'Захиалга орох цорын ганц зам. SECURITY DEFINER санаатай: бүх оролтыг дотроо шалгаж, үнийг products-оос авна. orders/order_items-д шууд INSERT эрх байхгүй.';
