-- =====================================================================
-- Цэвэр усны компани — үндсэн схем
-- Утгын жагсаалтууд src/lib/constants.ts-тэй таарах ёстой.
-- =====================================================================

-- API-д нээгдээгүй, дотоод функцүүдийн схем
create schema if not exists private;
revoke all on schema private from public;

-- ---------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------
create table public.products (
  id             bigint generated always as identity primary key,
  slug           text not null unique
                   check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name           text not null check (char_length(name) between 2 and 120),
  description    text check (char_length(description) <= 2000),
  category       text not null check (category in ('water', 'purifier', 'filter')),
  volume_liters  numeric(6,2) check (volume_liters > 0),
  price_mnt      integer not null check (price_mnt >= 0),
  image_path     text check (char_length(image_path) <= 300),
  is_active      boolean not null default true,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index products_active_category_sort_idx
  on public.products (category, sort_order)
  where is_active;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------
create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_no        bigint generated always as identity unique,
  type            text not null check (type in ('delivery', 'installation', 'filter_change')),
  customer_name   text not null check (char_length(customer_name) between 2 and 100),
  phone           text not null check (phone ~ '^[0-9]{8}$'),
  district        text not null check (district in (
                    'Багануур', 'Багахангай', 'Баянгол', 'Баянзүрх', 'Налайх',
                    'Сонгинохайрхан', 'Сүхбаатар', 'Хан-Уул', 'Чингэлтэй')),
  address         text not null check (char_length(address) between 5 and 300),
  preferred_date  date not null,
  time_slot       text check (time_slot in ('morning', 'afternoon', 'evening')),
  note            text check (char_length(note) <= 500),
  total_mnt       integer not null default 0 check (total_mnt >= 0),
  status          text not null default 'new'
                    check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_phone_created_idx  on public.orders (phone, created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------
create table public.order_items (
  id              bigint generated always as identity primary key,
  order_id        uuid not null references public.orders (id) on delete cascade,
  product_id      bigint not null references public.products (id) on delete restrict,
  product_name    text not null,
  quantity        integer not null check (quantity between 1 and 100),
  unit_price_mnt  integer not null check (unit_price_mnt >= 0),
  unique (order_id, product_id)
);

-- unique (order_id, product_id) нь order_id-ийн index болно
create index order_items_product_id_idx on public.order_items (product_id);

-- ---------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------
create table public.contact_messages (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 2 and 100),
  phone       text not null check (phone ~ '^[0-9]{8}$'),
  email       text check (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message     text not null check (char_length(message) between 5 and 2000),
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index contact_messages_unread_created_idx
  on public.contact_messages (is_read, created_at desc);
create index contact_messages_phone_created_idx
  on public.contact_messages (phone, created_at desc);

-- ---------------------------------------------------------------------
-- admins
-- ---------------------------------------------------------------------
create table public.admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Админ эсэхийг шалгах (RLS policy-д ашиглана)
-- ---------------------------------------------------------------------
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------
-- Спамын хязгаар: нэг утаснаас 10 минутад 3-аас ихгүй
-- (trigger функц тул EXECUTE эрх шаардахгүй; anon-ы мөрүүдийг тоолохын тулд definer)
-- ---------------------------------------------------------------------
create or replace function private.enforce_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
begin
  if tg_table_name = 'orders' then
    select count(*) into recent_count
    from public.orders o
    where o.phone = new.phone
      and o.created_at > now() - interval '10 minutes';
  else
    select count(*) into recent_count
    from public.contact_messages m
    where m.phone = new.phone
      and m.created_at > now() - interval '10 minutes';
  end if;

  if recent_count >= 3 then
    raise exception using errcode = 'P0001', message = 'rate_limited';
  end if;

  return new;
end;
$$;

create trigger orders_rate_limit
  before insert on public.orders
  for each row execute function private.enforce_rate_limit();

create trigger contact_messages_rate_limit
  before insert on public.contact_messages
  for each row execute function private.enforce_rate_limit();

-- ---------------------------------------------------------------------
-- create_order: захиалга орох ЦОРЫН ГАНЦ зам.
-- SECURITY DEFINER тул бүх оролтыг энд дахин шалгана; үнийг зөвхөн
-- products-оос авна. Алдааны message нь код (server action монгол болгоно).
--
-- p = {
--   "type": "delivery" | "installation" | "filter_change",
--   "customer_name", "phone", "district", "address",
--   "preferred_date": "YYYY-MM-DD", "time_slot"?: ..., "note"?: ...,
--   "items": [{ "product_id": 1, "quantity": 2 }, ...]
-- }
-- ---------------------------------------------------------------------
create or replace function public.create_order(p jsonb)
returns table (id uuid, order_no bigint)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_type         text;
  v_name         text;
  v_phone        text;
  v_district     text;
  v_address      text;
  v_date_text    text;
  v_date         date;
  v_today        date := (now() at time zone 'Asia/Ulaanbaatar')::date;
  v_time_slot    text;
  v_note         text;
  v_items        jsonb;
  v_item         jsonb;
  v_pid_text     text;
  v_qty_text     text;
  v_pid          bigint;
  v_qty          integer;
  v_product      record;
  v_allowed_cats text[];
  v_pids         bigint[] := '{}';
  v_qtys         integer[] := '{}';
  v_prices       integer[] := '{}';
  v_names        text[] := '{}';
  v_total        bigint := 0;
  v_order_id     uuid;
  v_order_no     bigint;
begin
  if p is null or jsonb_typeof(p) <> 'object' then
    raise exception using errcode = '22023', message = 'invalid_payload';
  end if;

  -- Төрөл
  v_type := p->>'type';
  if v_type is null or v_type not in ('delivery', 'installation', 'filter_change') then
    raise exception using errcode = '22023', message = 'invalid_type';
  end if;

  -- Нэр
  v_name := btrim(coalesce(p->>'customer_name', ''));
  if char_length(v_name) not between 2 and 100 then
    raise exception using errcode = '22023', message = 'invalid_name';
  end if;

  -- Утас
  v_phone := coalesce(p->>'phone', '');
  if v_phone !~ '^[0-9]{8}$' then
    raise exception using errcode = '22023', message = 'invalid_phone';
  end if;

  -- Дүүрэг
  v_district := coalesce(p->>'district', '');
  if v_district not in ('Багануур', 'Багахангай', 'Баянгол', 'Баянзүрх', 'Налайх',
                        'Сонгинохайрхан', 'Сүхбаатар', 'Хан-Уул', 'Чингэлтэй') then
    raise exception using errcode = '22023', message = 'invalid_district';
  end if;

  -- Хаяг
  v_address := btrim(coalesce(p->>'address', ''));
  if char_length(v_address) not between 5 and 300 then
    raise exception using errcode = '22023', message = 'invalid_address';
  end if;

  -- Огноо: өнөөдрөөс (УБ цагаар) 60 хоногийн дотор
  v_date_text := coalesce(p->>'preferred_date', '');
  if v_date_text !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception using errcode = '22023', message = 'invalid_date';
  end if;
  begin
    v_date := v_date_text::date;
  exception when others then
    raise exception using errcode = '22023', message = 'invalid_date';
  end;
  if v_date < v_today or v_date > v_today + 60 then
    raise exception using errcode = '22023', message = 'invalid_date';
  end if;

  -- Цагийн хуваарь (заавал биш)
  v_time_slot := nullif(p->>'time_slot', '');
  if v_time_slot is not null and v_time_slot not in ('morning', 'afternoon', 'evening') then
    raise exception using errcode = '22023', message = 'invalid_time_slot';
  end if;

  -- Тэмдэглэл (заавал биш)
  v_note := nullif(btrim(coalesce(p->>'note', '')), '');
  if v_note is not null and char_length(v_note) > 500 then
    raise exception using errcode = '22023', message = 'invalid_note';
  end if;

  -- Бараа
  v_items := coalesce(p->'items', '[]'::jsonb);
  if jsonb_typeof(v_items) <> 'array' then
    raise exception using errcode = '22023', message = 'invalid_items';
  end if;
  if jsonb_array_length(v_items) > 20 then
    raise exception using errcode = '22023', message = 'invalid_items';
  end if;
  if v_type = 'delivery' and jsonb_array_length(v_items) = 0 then
    raise exception using errcode = '22023', message = 'items_required';
  end if;

  v_allowed_cats := case v_type
    when 'delivery'      then array['water']
    when 'installation'  then array['purifier', 'filter']
    else                      array['filter']
  end;

  for v_item in select value from jsonb_array_elements(v_items) loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception using errcode = '22023', message = 'invalid_items';
    end if;

    v_pid_text := v_item->>'product_id';
    v_qty_text := v_item->>'quantity';
    if v_pid_text is null or v_pid_text !~ '^[0-9]{1,18}$'
       or v_qty_text is null or v_qty_text !~ '^[0-9]{1,3}$' then
      raise exception using errcode = '22023', message = 'invalid_items';
    end if;
    v_pid := v_pid_text::bigint;
    v_qty := v_qty_text::integer;

    if v_qty not between 1 and 100 then
      raise exception using errcode = '22023', message = 'invalid_quantity';
    end if;
    if v_pid = any (v_pids) then
      raise exception using errcode = '22023', message = 'duplicate_product';
    end if;

    select pr.id, pr.name, pr.price_mnt, pr.category
      into v_product
      from public.products pr
     where pr.id = v_pid and pr.is_active;

    if not found then
      raise exception using errcode = '22023', message = 'product_unavailable';
    end if;
    if not (v_product.category = any (v_allowed_cats)) then
      raise exception using errcode = '22023', message = 'product_not_allowed';
    end if;

    v_pids   := v_pids   || v_pid;
    v_qtys   := v_qtys   || v_qty;
    v_prices := v_prices || v_product.price_mnt;
    v_names  := v_names  || v_product.name;
    v_total  := v_total + v_product.price_mnt::bigint * v_qty;
  end loop;

  if v_total > 2147483647 then
    raise exception using errcode = '22023', message = 'invalid_items';
  end if;

  insert into public.orders
    (type, customer_name, phone, district, address, preferred_date, time_slot, note, total_mnt, status)
  values
    (v_type, v_name, v_phone, v_district, v_address, v_date, v_time_slot, v_note, v_total::integer, 'new')
  returning orders.id, orders.order_no into v_order_id, v_order_no;

  if array_length(v_pids, 1) is not null then
    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_mnt)
    select v_order_id, u.pid, u.pname, u.qty, u.price
      from unnest(v_pids, v_names, v_qtys, v_prices) as u(pid, pname, qty, price);
  end if;

  id := v_order_id;
  order_no := v_order_no;
  return next;
end;
$$;
