-- =====================================================================
-- RLS, policy, эрх (grant)
-- Data API шинэ хүснэгтийг автоматаар нээдэггүй тул grant-ыг тодорхой бичнэ.
-- Хоёр давхар хамгаалалт: grant (ямар үйлдэл) + RLS (ямар мөр).
-- =====================================================================

-- Бүх хүснэгтэд RLS
alter table public.products          enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.admins            enable row level security;

-- Эхлээд бүх эрхийг цэвэрлэнэ
revoke all on public.products, public.orders, public.order_items,
              public.contact_messages, public.admins
  from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- private схем: is_admin-ийг зөвхөн authenticated policy дотроос дуудна
-- ---------------------------------------------------------------------
grant usage on schema private to authenticated;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

revoke all on function private.enforce_rate_limit() from public, anon, authenticated;
revoke all on function private.set_updated_at()     from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- products: олон нийт идэвхтэйг нь уншина, админ бүгдийг удирдана
-- ---------------------------------------------------------------------
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

create policy "Олон нийт идэвхтэй бүтээгдэхүүн унших"
  on public.products for select
  to anon, authenticated
  using (is_active);

create policy "Админ бүх бүтээгдэхүүн унших"
  on public.products for select
  to authenticated
  using ((select private.is_admin()));

create policy "Админ бүтээгдэхүүн нэмэх"
  on public.products for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Админ бүтээгдэхүүн засах"
  on public.products for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Админ бүтээгдэхүүн устгах"
  on public.products for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- orders: шууд INSERT эрх БАЙХГҮЙ (зөвхөн create_order RPC).
-- Админ уншиж, зөвхөн status-ыг солино.
-- ---------------------------------------------------------------------
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

create policy "Админ захиалга унших"
  on public.orders for select
  to authenticated
  using ((select private.is_admin()));

create policy "Админ захиалгын төлөв солих"
  on public.orders for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- order_items: шууд INSERT эрх БАЙХГҮЙ. Админ уншина.
-- ---------------------------------------------------------------------
grant select on public.order_items to authenticated;

create policy "Админ захиалгын бараа унших"
  on public.order_items for select
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- contact_messages: олон нийт зөвхөн нэмнэ (is_read-ийг тохируулж чадахгүй).
-- Админ уншиж, уншсан болгож, устгана.
-- ---------------------------------------------------------------------
grant insert (name, phone, email, message) on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant update (is_read) on public.contact_messages to authenticated;

create policy "Олон нийт зурвас илгээх"
  on public.contact_messages for insert
  to anon, authenticated
  with check (is_read = false);

create policy "Админ зурвас унших"
  on public.contact_messages for select
  to authenticated
  using ((select private.is_admin()));

create policy "Админ зурвас уншсан болгох"
  on public.contact_messages for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Админ зурвас устгах"
  on public.contact_messages for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- admins: хэрэглэгч зөвхөн өөрийн мөрийг харна. Бичих эрх API-аар байхгүй.
-- ---------------------------------------------------------------------
grant select on public.admins to authenticated;

create policy "Өөрийн админ мөрийг харах"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- create_order RPC
-- ---------------------------------------------------------------------
revoke all on function public.create_order(jsonb) from public;
grant execute on function public.create_order(jsonb) to anon, authenticated;
