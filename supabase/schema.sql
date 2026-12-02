-- =========================================================
-- ThiepMungOnline (thiepmungonline.net) · cơ sở dữ liệu Supabase
-- Chạy toàn bộ file này trong Supabase > SQL Editor (một lần).
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------- Thiệp ----------
create table if not exists public.invitations (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null references auth.users(id) on delete cascade,
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,60}$'),
  template    text not null,
  category    text not null check (category in ('cuoi','sinhnhat','thoinoi','khaitruong','tangia','sukien')),
  status      text not null default 'draft' check (status in ('draft','published')),
  content     jsonb not null default '{}'::jsonb,
  views       integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists invitations_owner_idx on public.invitations(owner);

-- ---------- Khách mời (link riêng) ----------
create table if not exists public.guests (
  id            uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 120),
  group_name    text not null default '',
  code          text not null,
  created_at    timestamptz not null default now(),
  unique (invitation_id, code)
);

-- ---------- Xác nhận tham dự ----------
create table if not exists public.rsvps (
  id            uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_id      uuid references public.guests(id) on delete set null,
  name          text not null check (char_length(name) between 1 and 120),
  attending     text not null check (attending in ('yes','no','maybe')),
  party_size    integer not null default 1 check (party_size between 0 and 50),
  side          text not null default '',
  phone         text not null default '' check (char_length(phone) <= 30),
  note          text not null default '' check (char_length(note) <= 1000),
  created_at    timestamptz not null default now()
);
create index if not exists rsvps_inv_idx on public.rsvps(invitation_id);

-- ---------- Sổ lưu bút ----------
create table if not exists public.wishes (
  id            uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 120),
  message       text not null check (char_length(message) between 1 and 1000),
  hidden        boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists wishes_inv_idx on public.wishes(invitation_id);

-- ---------- Liên hệ ----------
create table if not exists public.contacts (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null default '',
  phone      text not null default '',
  message    text not null check (char_length(message) between 1 and 3000),
  created_at timestamptz not null default now()
);

-- =========================================================
-- Bảo mật theo dòng (RLS)
-- =========================================================
alter table public.invitations enable row level security;
alter table public.guests      enable row level security;
alter table public.rsvps       enable row level security;
alter table public.wishes      enable row level security;
alter table public.contacts    enable row level security;

create or replace function public.is_published(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from invitations where id = p_id and status = 'published');
$$;
create or replace function public.is_owner(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from invitations where id = p_id and owner = auth.uid());
$$;

-- Thiệp: ai cũng xem được thiệp đã phát hành; chủ thiệp toàn quyền.
drop policy if exists inv_read on public.invitations;
create policy inv_read on public.invitations for select using (status = 'published' or owner = auth.uid());
drop policy if exists inv_insert on public.invitations;
create policy inv_insert on public.invitations for insert with check (owner = auth.uid());
drop policy if exists inv_update on public.invitations;
create policy inv_update on public.invitations for update using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists inv_delete on public.invitations;
create policy inv_delete on public.invitations for delete using (owner = auth.uid());

-- Khách mời: chỉ chủ thiệp xem/sửa. Khách tra tên qua hàm guest_by_code.
drop policy if exists guests_owner on public.guests;
create policy guests_owner on public.guests for all using (public.is_owner(invitation_id)) with check (public.is_owner(invitation_id));

-- Xác nhận: ai cũng gửi được vào thiệp đã phát hành; chỉ chủ thiệp xem/xóa.
drop policy if exists rsvps_insert on public.rsvps;
create policy rsvps_insert on public.rsvps for insert with check (public.is_published(invitation_id) or public.is_owner(invitation_id));
drop policy if exists rsvps_owner_read on public.rsvps;
create policy rsvps_owner_read on public.rsvps for select using (public.is_owner(invitation_id));
drop policy if exists rsvps_owner_delete on public.rsvps;
create policy rsvps_owner_delete on public.rsvps for delete using (public.is_owner(invitation_id));

-- Lời chúc: ai cũng gửi và đọc (trừ lời chúc bị ẩn); chủ thiệp ẩn/xóa.
drop policy if exists wishes_insert on public.wishes;
create policy wishes_insert on public.wishes for insert with check ((public.is_published(invitation_id) or public.is_owner(invitation_id)) and hidden = false);
drop policy if exists wishes_read on public.wishes;
create policy wishes_read on public.wishes for select using ((hidden = false and public.is_published(invitation_id)) or public.is_owner(invitation_id));
drop policy if exists wishes_owner_update on public.wishes;
create policy wishes_owner_update on public.wishes for update using (public.is_owner(invitation_id));
drop policy if exists wishes_owner_delete on public.wishes;
create policy wishes_owner_delete on public.wishes for delete using (public.is_owner(invitation_id));

-- Liên hệ: ai cũng gửi, không ai đọc qua API (xem trong Supabase dashboard).
drop policy if exists contacts_insert on public.contacts;
create policy contacts_insert on public.contacts for insert with check (true);

-- =========================================================
-- Hàm tiện ích
-- =========================================================
create or replace function public.slug_available(p_slug text, p_except uuid default null) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists(select 1 from invitations where slug = p_slug and (p_except is null or id <> p_except));
$$;

create or replace function public.record_view(p_slug text) returns void
language sql security definer set search_path = public as $$
  update invitations set views = views + 1 where slug = p_slug and status = 'published';
$$;

create or replace function public.guest_by_code(p_invitation uuid, p_code text)
returns table(id uuid, name text)
language sql stable security definer set search_path = public as $$
  select g.id, g.name from guests g
  join invitations i on i.id = g.invitation_id
  where g.invitation_id = p_invitation and g.code = p_code and (i.status = 'published' or i.owner = auth.uid());
$$;

grant execute on function public.slug_available(text, uuid) to anon, authenticated;
grant execute on function public.record_view(text) to anon, authenticated;
grant execute on function public.guest_by_code(uuid, text) to anon, authenticated;

-- =========================================================
-- Lưu trữ ảnh & nhạc (bucket công khai "media")
-- =========================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav'])
on conflict (id) do nothing;

drop policy if exists media_read on storage.objects;
create policy media_read on storage.objects for select using (bucket_id = 'media');
drop policy if exists media_insert on storage.objects;
create policy media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists media_delete on storage.objects;
create policy media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- =========================================================
-- GÓI, THANH TOÁN CHUYỂN KHOẢN VIETQR, QUẢN TRỊ
-- (chạy lại cả file vẫn an toàn)
-- =========================================================

-- Gói của từng thiệp
alter table public.invitations add column if not exists plan text not null default 'free';
do $$ begin
  alter table public.invitations add constraint invitations_plan_chk check (plan in ('free','premium','studio'));
exception when duplicate_object then null; end $$;

-- Quản trị viên. Thêm bằng:
--   insert into public.admins(user_id) select id from auth.users where email = 'email-cua-ban@gmail.com';
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select using (user_id = auth.uid());

-- Hồ sơ người dùng (để quản trị xem danh sách; bảng auth.users không đọc được từ trình duyệt)
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null default '',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (id = auth.uid() or public.is_admin());

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, email, created_at) values (new.id, coalesce(new.email, ''), coalesce(new.created_at, now()))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert or update of email on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles(id, email, created_at)
  select id, coalesce(email, ''), created_at from auth.users on conflict (id) do nothing;

-- Chủ thiệp không tự đổi gói được: chỉ quản trị viên hoặc các hàm thanh toán bên dưới.
create or replace function public.guard_invitation_plan() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('app.plan_ok', true), '') = '1' or public.is_admin() then return new; end if;
  if tg_op = 'INSERT' then new.plan := 'free';
  elsif new.plan is distinct from old.plan then new.plan := old.plan;
  end if;
  return new;
end $$;
drop trigger if exists invitations_plan_guard on public.invitations;
create trigger invitations_plan_guard before insert or update on public.invitations
  for each row execute function public.guard_invitation_plan();

-- Quản trị viên xem / sửa mọi thiệp
drop policy if exists inv_admin_read on public.invitations;
create policy inv_admin_read on public.invitations for select using (public.is_admin());
drop policy if exists inv_admin_update on public.invitations;
create policy inv_admin_update on public.invitations for update using (public.is_admin()) with check (public.is_admin());

-- Cấu hình chung: gói & giá, tài khoản nhận tiền, ẩn/hiện mẫu
create table if not exists public.settings (
  id         integer primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.settings(id) values (1) on conflict (id) do nothing;
alter table public.settings enable row level security;
drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings for select using (true);
drop policy if exists settings_admin on public.settings;
create policy settings_admin on public.settings for update using (public.is_admin()) with check (public.is_admin());

-- Mã khuyến mãi (chỉ quản trị viên đọc trực tiếp; khách kiểm tra qua hàm quote_order)
create table if not exists public.promos (
  code       text primary key check (code ~ '^[A-Z0-9_-]{2,30}$'),
  kind       text not null check (kind in ('percent','fixed')),
  value      integer not null check (value >= 0),
  plans      text[] not null default '{}',
  max_uses   integer check (max_uses is null or max_uses >= 0),
  used       integer not null default 0,
  expires_at timestamptz,
  active     boolean not null default true,
  note       text not null default '',
  created_at timestamptz not null default now()
);
alter table public.promos enable row level security;
drop policy if exists promos_admin on public.promos;
create policy promos_admin on public.promos for all using (public.is_admin()) with check (public.is_admin());

-- Đơn nâng gói
create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique,
  owner           uuid not null references auth.users(id) on delete cascade,
  email           text not null default '',
  invitation_id   uuid not null references public.invitations(id) on delete cascade,
  invitation_slug text not null default '',
  plan            text not null check (plan in ('free','premium','studio')),
  list_price      integer not null default 0,
  discount        integer not null default 0,
  amount          integer not null default 0,
  promo           text not null default '',
  method          text not null default 'transfer' check (method in ('transfer','code','manual')),
  status          text not null default 'pending' check (status in ('pending','paid','failed','cancelled')),
  note            text not null default '',
  created_at      timestamptz not null default now(),
  paid_at         timestamptz
);
create index if not exists orders_owner_idx on public.orders(owner);
create index if not exists orders_created_idx on public.orders(created_at desc);
alter table public.orders enable row level security;
drop policy if exists orders_read on public.orders;
create policy orders_read on public.orders for select using (owner = auth.uid() or public.is_admin());
-- Không có quyền insert/update trực tiếp: mọi thay đổi đi qua các hàm bên dưới.

-- Giá của gói lấy từ settings (nếu quản trị chưa lưu thì dùng giá mặc định)
create or replace function public.plan_price(p_plan text) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select (p->>'price')::int from settings s, jsonb_array_elements(coalesce(s.data->'plans', '[]'::jsonb)) p where s.id = 1 and p->>'id' = p_plan limit 1),
    case p_plan when 'premium' then 199000 when 'studio' then 990000 else 0 end);
$$;
create or replace function public.plan_purchasable(p_plan text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select (p->>'purchasable')::boolean from settings s, jsonb_array_elements(coalesce(s.data->'plans', '[]'::jsonb)) p where s.id = 1 and p->>'id' = p_plan limit 1),
    p_plan = 'premium');
$$;

create or replace function public.quote_order(p_plan text, p_promo text)
returns table(plan text, list_price integer, discount integer, amount integer, promo text, error text)
language plpgsql stable security definer set search_path = public as $$
declare v_list int := public.plan_price(p_plan); v_code text := upper(coalesce(p_promo, '')); r promos; v_off int := 0;
begin
  if v_code = '' then return query select p_plan, v_list, 0, v_list, ''::text, null::text; return; end if;
  select * into r from promos where code = v_code;
  if not found or not r.active then return query select p_plan, v_list, 0, v_list, ''::text, 'Mã khuyến mãi không tồn tại hoặc đã tắt.'::text; return; end if;
  if r.expires_at is not null and r.expires_at < now() then return query select p_plan, v_list, 0, v_list, ''::text, 'Mã khuyến mãi đã hết hạn.'::text; return; end if;
  if r.max_uses is not null and r.used >= r.max_uses then return query select p_plan, v_list, 0, v_list, ''::text, 'Mã khuyến mãi đã hết lượt dùng.'::text; return; end if;
  if cardinality(r.plans) > 0 and not (p_plan = any(r.plans)) then return query select p_plan, v_list, 0, v_list, ''::text, 'Mã này không áp dụng cho gói đã chọn.'::text; return; end if;
  v_off := case when r.kind = 'percent' then round(v_list * least(r.value, 100) / 100.0)::int else least(v_list, r.value) end;
  return query select p_plan, v_list, v_off, greatest(0, v_list - v_off), r.code, null::text;
end $$;

create or replace function public.mark_order_paid(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where id = p_order for update;
  if not found or o.status = 'paid' then return; end if;
  update orders set status = 'paid', paid_at = now() where id = p_order;
  perform set_config('app.plan_ok', '1', true);
  update invitations set plan = o.plan where id = o.invitation_id;
  perform set_config('app.plan_ok', '', true);
  if o.promo <> '' then update promos set used = used + 1 where code = o.promo; end if;
end $$;
revoke all on function public.mark_order_paid(uuid) from public, anon, authenticated;

create or replace function public.create_order(p_invitation uuid, p_plan text, p_promo text) returns orders
language plpgsql security definer set search_path = public as $$
declare v_inv invitations; q record; o orders; v_code text; v_email text;
begin
  select * into v_inv from invitations where id = p_invitation and owner = auth.uid();
  if not found then raise exception 'Không tìm thấy thiệp.'; end if;
  if not public.plan_purchasable(p_plan) then raise exception 'Gói này không mua trực tuyến được.'; end if;
  select * into q from public.quote_order(p_plan, p_promo);
  if q.error is not null then raise exception '%', q.error; end if;
  if q.amount > 0 and coalesce((select data->'bank'->>'account' from settings where id = 1), '') = '' then
    raise exception 'Website chưa cấu hình tài khoản nhận tiền.';
  end if;
  update orders set status = 'cancelled' where invitation_id = p_invitation and status = 'pending';
  select email into v_email from profiles where id = auth.uid();
  loop
    v_code := 'TO' || upper(substr(translate(replace(gen_random_uuid()::text, '-', ''), '01', 'kx'), 1, 6));
    exit when length(v_code) = 8 and not exists(select 1 from orders where code = v_code);
  end loop;
  insert into orders(code, owner, email, invitation_id, invitation_slug, plan, list_price, discount, amount, promo, method)
  values (v_code, auth.uid(), coalesce(v_email, ''), p_invitation, v_inv.slug, p_plan, q.list_price, q.discount, q.amount, q.promo,
          case when q.amount = 0 then 'code' else 'transfer' end)
  returning * into o;
  if q.amount = 0 then perform public.mark_order_paid(o.id); select * into o from orders where id = o.id; end if;
  return o;
end $$;

create or replace function public.cancel_order(p_order uuid) returns void
language sql security definer set search_path = public as $$
  update orders set status = 'cancelled' where id = p_order and owner = auth.uid() and status = 'pending';
$$;

create or replace function public.admin_set_order_status(p_order uuid, p_status text, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Bạn không có quyền quản trị.'; end if;
  if p_status = 'paid' then perform public.mark_order_paid(p_order);
  elsif p_status in ('pending','failed','cancelled') then update orders set status = p_status where id = p_order and status <> 'paid';
  else raise exception 'Trạng thái không hợp lệ.'; end if;
  if p_note is not null then update orders set note = p_note where id = p_order; end if;
end $$;

create or replace function public.admin_set_plan(p_invitation uuid, p_plan text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare v_inv invitations; v_email text;
begin
  if not public.is_admin() then raise exception 'Bạn không có quyền quản trị.'; end if;
  select * into v_inv from invitations where id = p_invitation;
  if not found then raise exception 'Không tìm thấy thiệp.'; end if;
  perform set_config('app.plan_ok', '1', true);
  update invitations set plan = p_plan where id = p_invitation;
  perform set_config('app.plan_ok', '', true);
  select email into v_email from profiles where id = v_inv.owner;
  insert into orders(code, owner, email, invitation_id, invitation_slug, plan, method, status, note, paid_at)
  values ('TO' || upper(substr(md5(random()::text), 1, 6)), v_inv.owner, coalesce(v_email, ''), v_inv.id, v_inv.slug, p_plan, 'manual', 'paid', coalesce(p_note, ''), now());
end $$;

-- admin_list_users: xem mục "GÓI THEO TÀI KHOẢN" ở cuối file.

grant execute on function public.quote_order(text, text) to authenticated;
grant execute on function public.create_order(uuid, text, text) to authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
grant execute on function public.admin_set_order_status(uuid, text, text) to authenticated;
grant execute on function public.admin_set_plan(uuid, text, text) to authenticated;

-- =========================================================
-- TỰ XÁC NHẬN CHUYỂN KHOẢN (webhook SePay / Casso)
-- Máy chủ web gọi hàm auto_confirm_payment bằng service role key khi ngân hàng báo tiền về.
-- =========================================================
create table if not exists public.payment_events (
  id         text primary key,             -- nhà cung cấp + mã giao dịch, chống xử lý trùng
  provider   text not null,
  amount     integer not null default 0,
  content    text not null default '',
  order_code text not null default '',
  result     text not null,                -- matched | no_code | no_order | amount_low | already_paid
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists payment_events_created_idx on public.payment_events(created_at desc);
alter table public.payment_events enable row level security;
drop policy if exists payment_events_admin on public.payment_events;
create policy payment_events_admin on public.payment_events for select using (public.is_admin());

create or replace function public.auto_confirm_payment(p_event_id text, p_provider text, p_content text, p_amount integer, p_payload jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_code text; o orders; v_result text; v_s text; v_c text; i int;
begin
  if exists(select 1 from payment_events where id = p_event_id) then return 'duplicate'; end if;
  -- Ngân hàng hay chèn thêm chữ/số và bỏ dấu cách, nên dò mọi vị trí "TO" + 6 ký tự, ưu tiên mã có đơn thật.
  v_s := upper(regexp_replace(coalesce(p_content, ''), '[^A-Za-z0-9]', '', 'g'));
  for i in 1 .. greatest(length(v_s) - 7, 0) loop
    v_c := substr(v_s, i, 8);
    if v_c ~ '^TO[A-Z0-9]{6}$' then
      if v_code is null then v_code := v_c; end if;
      if exists(select 1 from orders where code = v_c) then v_code := v_c; exit; end if;
    end if;
  end loop;
  if v_code is null then v_result := 'no_code';
  else
    select * into o from orders where code = v_code;
    if not found then v_result := 'no_order';
    elsif o.status = 'paid' then v_result := 'already_paid';
    elsif coalesce(p_amount, 0) < o.amount then
      v_result := 'amount_low';
      update orders set note = trim(note || ' Nhận ' || p_amount || 'đ qua ' || p_provider || ', thiếu so với ' || o.amount || 'đ.') where id = o.id;
    else
      perform public.mark_order_paid(o.id);
      update orders set note = trim(note || ' Tự động xác nhận qua ' || p_provider || '.') where id = o.id;
      v_result := 'matched';
    end if;
  end if;
  insert into payment_events(id, provider, amount, content, order_code, result, payload)
  values (p_event_id, p_provider, coalesce(p_amount, 0), coalesce(p_content, ''), coalesce(v_code, ''), v_result, coalesce(p_payload, '{}'::jsonb));
  return v_result;
end $$;
revoke all on function public.auto_confirm_payment(text, text, text, integer, jsonb) from public, anon, authenticated;
do $$ begin
  grant execute on function public.auto_confirm_payment(text, text, text, integer, jsonb) to service_role;
  grant execute on function public.mark_order_paid(uuid) to service_role;
exception when undefined_object then null; end $$;

-- =========================================================
-- SỐ THIỆP THẬT THEO TỪNG MẪU (để gắn nhãn "Phổ biến" dựa trên dữ liệu thật)
-- =========================================================
create or replace function public.template_usage()
returns table(template text, published bigint)
language sql stable security definer set search_path = public as $$
  select template, count(*) from invitations where status = 'published' group by template;
$$;
grant execute on function public.template_usage() to anon, authenticated;

-- =========================================================
-- RÀNG BUỘC GÓI Ở MÁY CHỦ: số ảnh tối đa, nhạc tải lên riêng.
-- Chỉ chặn khi thay đổi làm vượt giới hạn (thiệp cũ vẫn sửa được nếu không thêm ảnh).
-- Giới hạn lấy từ settings (Tính năng & gói), mặc định: free 12 ảnh, premium 30, studio 60.
-- =========================================================
create or replace function public.plan_limit_photos(p_plan text) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select (p->'limits'->>'photos')::int from settings s, jsonb_array_elements(coalesce(s.data->'plans', '[]'::jsonb)) p where s.id = 1 and p->>'id' = p_plan limit 1),
    case p_plan when 'premium' then 30 when 'studio' then 60 else 12 end);
$$;
create or replace function public.plan_upload_music(p_plan text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select (p->'limits'->>'uploadMusic')::boolean from settings s, jsonb_array_elements(coalesce(s.data->'plans', '[]'::jsonb)) p where s.id = 1 and p->>'id' = p_plan limit 1),
    p_plan <> 'free');
$$;

create or replace function public.enforce_plan_limits() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_new int := coalesce(jsonb_array_length(case when jsonb_typeof(new.content->'photos') = 'array' then new.content->'photos' end), 0);
  v_old int := 0; v_max int; v_music_new text; v_music_old text := '';
begin
  if public.is_admin() then return new; end if;
  if tg_op = 'UPDATE' then
    if new.content is not distinct from old.content then return new; end if;
    v_old := coalesce(jsonb_array_length(case when jsonb_typeof(old.content->'photos') = 'array' then old.content->'photos' end), 0);
    v_music_old := coalesce(old.content->'music'->>'url', '');
  end if;
  v_max := public.plan_limit_photos(new.plan);
  if v_new > v_max and v_new > v_old then
    raise exception 'Gói hiện tại cho tối đa % ảnh. Hãy nâng cấp thiệp để thêm ảnh.', v_max;
  end if;
  v_music_new := coalesce(new.content->'music'->>'url', '');
  if new.content->'music'->>'kind' = 'upload' and v_music_new <> '' and v_music_new <> v_music_old and not public.plan_upload_music(new.plan) then
    raise exception 'Tải nhạc riêng là tính năng của gói Cao cấp.';
  end if;
  return new;
end $$;
drop trigger if exists invitations_plan_limits on public.invitations;
create trigger invitations_plan_limits before insert or update on public.invitations
  for each row execute function public.enforce_plan_limits();

-- Không cho tạo đơn mua lại đúng gói thiệp đang có.
create or replace function public.create_order_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.method <> 'manual' and exists(select 1 from invitations where id = new.invitation_id and plan = new.plan) then
    raise exception 'Thiệp đã ở gói này rồi.';
  end if;
  return new;
end $$;
drop trigger if exists orders_guard on public.orders;
create trigger orders_guard before insert on public.orders for each row execute function public.create_order_guard();

-- =========================================================
-- GÓI THEO TÀI KHOẢN, KHOÁ TÀI KHOẢN, TELEGRAM
-- Gói mua cho TÀI KHOẢN (thời hạn theo tháng, 0 = vĩnh viễn), áp dụng cho mọi thiệp của tài khoản.
-- Cột invitations.plan được giữ làm "gói đang có hiệu lực" của thiệp, đồng bộ từ tài khoản.
-- =========================================================
alter table public.profiles add column if not exists plan text not null default 'free';
alter table public.profiles add column if not exists plan_expires_at timestamptz;
alter table public.profiles add column if not exists locked boolean not null default false;
alter table public.profiles add column if not exists tg_notified_at timestamptz;
do $$ begin
  alter table public.profiles add constraint profiles_plan_chk check (plan in ('free','premium','studio'));
exception when duplicate_object then null; end $$;

alter table public.orders alter column invitation_id drop not null;
alter table public.orders add column if not exists months integer not null default 0;
alter table public.orders add column if not exists tg_notified_at timestamptz;

create or replace function public.plan_rank(p text) returns integer
language sql immutable as $$ select case p when 'studio' then 2 when 'premium' then 1 else 0 end $$;

-- Dữ liệu cũ (gói theo từng thiệp): tài khoản giữ gói cao nhất đã mua, vĩnh viễn.
update public.profiles p set plan = x.plan, plan_expires_at = null
from (select owner, (array_agg(plan order by public.plan_rank(plan) desc))[1] as plan from public.invitations where plan <> 'free' group by owner) x
where p.id = x.owner and public.plan_rank(x.plan) > public.plan_rank(p.plan);

-- Số tháng của gói (cấu hình trong Tính năng & gói), mặc định 24 tháng.
create or replace function public.plan_months(p_plan text) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select (p->>'months')::int from settings s, jsonb_array_elements(coalesce(s.data->'plans', '[]'::jsonb)) p where s.id = 1 and p->>'id' = p_plan limit 1),
    case when p_plan = 'free' then 0 else 24 end);
$$;

-- Gói đang có hiệu lực của tài khoản (hết hạn thì về Miễn phí).
create or replace function public.account_plan(p_user uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select case when plan_expires_at is null or plan_expires_at > now() then plan else 'free' end from profiles where id = p_user), 'free');
$$;
create or replace function public.user_locked(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select locked from profiles where id = p_user), false);
$$;
grant execute on function public.account_plan(uuid) to anon, authenticated;
grant execute on function public.user_locked(uuid) to anon, authenticated;

-- Đưa mọi thiệp của tài khoản về đúng gói của tài khoản.
create or replace function public.sync_account_plan(p_user uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v text := public.account_plan(p_user);
begin
  perform set_config('app.plan_ok', '1', true);
  update invitations set plan = v where owner = p_user and plan is distinct from v;
  perform set_config('app.plan_ok', '', true);
  return v;
end $$;
revoke all on function public.sync_account_plan(uuid) from public, anon, authenticated;

-- Người dùng tự đồng bộ (gọi khi mở Thiệp của tôi), trả về gói đang có hiệu lực.
create or replace function public.sync_my_plan() returns text
language sql security definer set search_path = public as $$ select public.sync_account_plan(auth.uid()); $$;
grant execute on function public.sync_my_plan() to authenticated;

-- Thiệp mới nhận gói của tài khoản; tài khoản bị khoá không tạo/sửa thiệp được.
create or replace function public.guard_invitation_plan() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('app.plan_ok', true), '') = '1' or public.is_admin() then return new; end if;
  if public.user_locked(new.owner) then raise exception 'Tài khoản đang bị khoá. Vui lòng liên hệ hỗ trợ.'; end if;
  if tg_op = 'INSERT' then new.plan := public.account_plan(new.owner);
  elsif new.plan is distinct from old.plan then new.plan := old.plan;
  end if;
  return new;
end $$;

-- Thiệp của tài khoản bị khoá không hiện với khách.
drop policy if exists inv_read on public.invitations;
create policy inv_read on public.invitations for select using ((status = 'published' and not public.user_locked(owner)) or owner = auth.uid());

-- Duyệt đơn: tài khoản lên gói (gia hạn nối tiếp nếu đang dùng đúng gói đó), mọi thiệp được đồng bộ.
create or replace function public.mark_order_paid(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare o orders; p profiles; v_base timestamptz; v_exp timestamptz;
begin
  select * into o from orders where id = p_order for update;
  if not found or o.status = 'paid' then return; end if;
  update orders set status = 'paid', paid_at = now() where id = p_order;
  insert into profiles(id, email) select id, coalesce(email, '') from auth.users where id = o.owner on conflict (id) do nothing;
  select * into p from profiles where id = o.owner for update;
  if public.plan_rank(o.plan) > 0 then
    if o.months > 0 then
      v_base := case when p.plan = o.plan and p.plan_expires_at > now() then p.plan_expires_at else now() end;
      v_exp := v_base + make_interval(months => o.months);
    else v_exp := null; end if;
    update profiles set plan = o.plan, plan_expires_at = v_exp where id = o.owner;
  end if;
  perform public.sync_account_plan(o.owner);
  if o.promo <> '' then update promos set used = used + 1 where code = o.promo; end if;
end $$;
revoke all on function public.mark_order_paid(uuid) from public, anon, authenticated;

create or replace function public.create_account_order(p_plan text, p_promo text) returns orders
language plpgsql security definer set search_path = public as $$
declare q record; o orders; v_code text; v_email text; v_cur text; v_exp timestamptz;
begin
  if auth.uid() is null then raise exception 'Bạn cần đăng nhập.'; end if;
  if public.user_locked(auth.uid()) then raise exception 'Tài khoản đang bị khoá. Vui lòng liên hệ hỗ trợ.'; end if;
  if not public.plan_purchasable(p_plan) then raise exception 'Gói này không mua trực tuyến được.'; end if;
  v_cur := public.account_plan(auth.uid());
  select plan_expires_at, email into v_exp, v_email from profiles where id = auth.uid();
  if public.plan_rank(v_cur) > public.plan_rank(p_plan) then raise exception 'Tài khoản đang dùng gói cao hơn gói này.'; end if;
  if v_cur = p_plan and v_exp is null then raise exception 'Tài khoản đã có gói này vĩnh viễn.'; end if;
  select * into q from public.quote_order(p_plan, p_promo);
  if q.error is not null then raise exception '%', q.error; end if;
  if q.amount > 0 and coalesce((select data->'bank'->>'account' from settings where id = 1), '') = '' then
    raise exception 'Website chưa cấu hình tài khoản nhận tiền.';
  end if;
  update orders set status = 'cancelled' where owner = auth.uid() and status = 'pending';
  loop
    v_code := 'TO' || upper(substr(translate(replace(gen_random_uuid()::text, '-', ''), '01', 'kx'), 1, 6));
    exit when length(v_code) = 8 and not exists(select 1 from orders where code = v_code);
  end loop;
  insert into orders(code, owner, email, invitation_id, invitation_slug, plan, months, list_price, discount, amount, promo, method)
  values (v_code, auth.uid(), coalesce(v_email, ''), null, '', p_plan, public.plan_months(p_plan), q.list_price, q.discount, q.amount, q.promo,
          case when q.amount = 0 then 'code' else 'transfer' end)
  returning * into o;
  if q.amount = 0 then perform public.mark_order_paid(o.id); select * into o from orders where id = o.id; end if;
  return o;
end $$;
grant execute on function public.create_account_order(text, text) to authenticated;

-- Bản cũ (theo thiệp) giờ mua cho cả tài khoản.
create or replace function public.create_order(p_invitation uuid, p_plan text, p_promo text) returns orders
language sql security definer set search_path = public as $$ select * from public.create_account_order(p_plan, p_promo); $$;

-- Quản trị: đổi gói tài khoản (p_months = 0: vĩnh viễn), khoá / mở khoá.
create or replace function public.admin_set_user_plan(p_user uuid, p_plan text, p_months integer, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if not public.is_admin() then raise exception 'Bạn không có quyền quản trị.'; end if;
  if p_plan not in ('free','premium','studio') then raise exception 'Gói không hợp lệ.'; end if;
  update profiles set plan = p_plan,
    plan_expires_at = case when p_plan = 'free' or coalesce(p_months, 0) <= 0 then null else now() + make_interval(months => p_months) end
  where id = p_user returning email into v_email;
  if not found then raise exception 'Không tìm thấy tài khoản.'; end if;
  perform public.sync_account_plan(p_user);
  insert into orders(code, owner, email, plan, months, method, status, note, paid_at)
  values ('TO' || upper(substr(md5(random()::text), 1, 6)), p_user, coalesce(v_email, ''), p_plan, coalesce(p_months, 0), 'manual', 'paid', coalesce(p_note, ''), now());
end $$;
grant execute on function public.admin_set_user_plan(uuid, text, integer, text) to authenticated;

create or replace function public.admin_set_plan(p_invitation uuid, p_plan text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare v_owner uuid;
begin
  select owner into v_owner from invitations where id = p_invitation;
  if v_owner is null then raise exception 'Không tìm thấy thiệp.'; end if;
  perform public.admin_set_user_plan(v_owner, p_plan, 0, p_note);
end $$;

create or replace function public.admin_set_user_locked(p_user uuid, p_locked boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Bạn không có quyền quản trị.'; end if;
  update profiles set locked = coalesce(p_locked, false) where id = p_user;
end $$;
grant execute on function public.admin_set_user_locked(uuid, boolean) to authenticated;

drop function if exists public.admin_list_users();
create or replace function public.admin_list_users()
returns table(id uuid, email text, created_at timestamptz, invitations bigint, paid_orders bigint, plan text, plan_expires_at timestamptz, locked boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.email, p.created_at,
    (select count(*) from invitations i where i.owner = p.id),
    (select count(*) from orders o where o.owner = p.id and o.status = 'paid' and o.method = 'transfer'),
    public.account_plan(p.id), p.plan_expires_at, p.locked
  from profiles p where public.is_admin() order by p.created_at desc;
$$;
grant execute on function public.admin_list_users() to authenticated;

-- Hết hạn gói: máy chủ gọi mỗi ngày (Vercel Cron → /api/cron/het-han).
create or replace function public.expire_account_plans() returns integer
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from profiles where plan <> 'free' and plan_expires_at is not null and plan_expires_at <= now() loop
    update profiles set plan = 'free', plan_expires_at = null where id = r.id;
    perform public.sync_account_plan(r.id);
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.expire_account_plans() from public, anon, authenticated;

-- Cấu hình bí mật (bot Telegram). Chỉ quản trị viên và máy chủ (service role) đọc được.
create table if not exists public.private_settings (
  id         integer primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.private_settings(id) values (1) on conflict (id) do nothing;
alter table public.private_settings enable row level security;
drop policy if exists private_settings_admin on public.private_settings;
create policy private_settings_admin on public.private_settings for all using (public.is_admin()) with check (public.is_admin());

do $$ begin
  grant execute on function public.sync_account_plan(uuid) to service_role;
  grant execute on function public.expire_account_plans() to service_role;
  grant execute on function public.mark_order_paid(uuid) to service_role;
exception when undefined_object then null; end $$;

-- Đồng bộ một lần cho dữ liệu hiện có.
select public.sync_account_plan(id) from public.profiles;


-- =========================================================
-- BẢO MẬT TRANG QUẢN TRỊ (/admin-ad): bắt buộc xác thực 2 lớp (TOTP)
-- is_admin() chỉ đúng khi tài khoản có trong bảng admins VÀ phiên đăng nhập đã qua bước 2 lớp (aal2).
-- Mọi quyền quản trị (RLS, RPC, API máy chủ) đều đi qua is_admin() nên được bảo vệ ở máy chủ, không chỉ ở giao diện.
-- Khôi phục khẩn cấp (mất điện thoại): chạy trong SQL Editor của Supabase
--   update public.private_settings set data = data || '{"admin_mfa_required": false}' where id = 1;
-- đăng nhập, bật lại 2 lớp với điện thoại mới, rồi đặt lại true. Hoặc xoá yếu tố MFA của tài khoản trong Authentication > Users.
-- =========================================================
create or replace function public.admin_mfa_required() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (data->>'admin_mfa_required')::boolean from public.private_settings where id = 1), true);
$$;
revoke all on function public.admin_mfa_required() from public;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where user_id = auth.uid())
     and (coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2' or not public.admin_mfa_required());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Cho màn hình đăng nhập quản trị biết tài khoản có trong danh sách quản trị không (chỉ về chính người gọi).
create or replace function public.admin_gate() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.admin_gate() from public;
grant execute on function public.admin_gate() to authenticated;

-- =========================================================
-- ĐÁNH GIÁ & GÓP Ý (trang chủ)
-- Ai cũng viết được. Khách chưa đăng nhập: user_id phải trống và bắt buộc có tên.
-- Thành viên: user_id = chính mình (hiện nhãn "Thành viên"). review = công khai; feedback = góp ý riêng, chỉ quản trị đọc.
-- Trang chủ đọc qua hàm list_reviews() (không lộ user_id / email). Quản trị ẩn hoặc xoá được.
-- =========================================================
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete set null,
  name       text not null check (char_length(btrim(name)) between 1 and 60),
  rating     smallint check (rating between 1 and 5),
  kind       text not null default 'review' check (kind in ('review','feedback')),
  message    text not null check (char_length(btrim(message)) between 3 and 1000),
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  check (kind = 'feedback' or rating is not null)
);
create index if not exists reviews_created_idx on public.reviews(created_at desc);
alter table public.reviews enable row level security;

drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews for insert to anon, authenticated
  with check (hidden = false and (user_id is null or user_id = auth.uid()));
drop policy if exists reviews_admin_read on public.reviews;
create policy reviews_admin_read on public.reviews for select using (public.is_admin());
drop policy if exists reviews_admin_update on public.reviews;
create policy reviews_admin_update on public.reviews for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists reviews_admin_delete on public.reviews;
create policy reviews_admin_delete on public.reviews for delete using (public.is_admin());

-- Chống spam đơn giản: mỗi tài khoản tối đa 5 bài / ngày; toàn hệ thống tối đa 60 bài khách vãng lai / giờ.
create or replace function public.reviews_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now();
  new.hidden := false;
  if new.user_id is not null then
    if (select count(*) from reviews where user_id = new.user_id and created_at > now() - interval '1 day') >= 5 then
      raise exception 'Bạn đã gửi nhiều đánh giá hôm nay, hãy thử lại vào ngày mai (giới hạn).';
    end if;
  elsif (select count(*) from reviews where user_id is null and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Hệ thống đang nhận quá nhiều đánh giá, hãy thử lại sau ít phút (giới hạn).';
  end if;
  return new;
end $$;
drop trigger if exists reviews_guard on public.reviews;
create trigger reviews_guard before insert on public.reviews for each row execute function public.reviews_guard();

create or replace function public.list_reviews()
returns table(id uuid, name text, rating smallint, message text, member boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select r.id, r.name, r.rating, r.message, r.user_id is not null, r.created_at
  from reviews r where r.kind = 'review' and not r.hidden
  order by r.created_at desc limit 60;
$$;
grant execute on function public.list_reviews() to anon, authenticated;
grant insert on public.reviews to anon, authenticated;

-- =========================================================
-- CHỐNG LIỆT KÊ DỮ LIỆU (rà soát bảo mật 12/2026)
-- Trước đây ai có khoá công khai cũng có thể gọi API liệt kê MỌI thiệp đã phát hành (tên, địa chỉ, số tài khoản)
-- và mọi lời chúc. Nay khách chỉ đọc được đúng một thiệp khi biết đường link (slug), lời chúc theo đúng mã thiệp.
-- Chủ thiệp và quản trị viên vẫn đọc như cũ.
-- =========================================================
create or replace function public.public_invitation(p_slug text)
returns setof public.invitations
language sql stable security definer set search_path = public as $$
  select i.* from invitations i
  where i.slug = p_slug
    and ((i.status = 'published' and not public.user_locked(i.owner)) or i.owner = auth.uid() or public.is_admin())
  limit 1;
$$;
grant execute on function public.public_invitation(text) to anon, authenticated;

create or replace function public.public_wishes(p_invitation uuid)
returns table(id uuid, invitation_id uuid, name text, message text, hidden boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select w.id, w.invitation_id, w.name, w.message, w.hidden, w.created_at from wishes w
  where w.invitation_id = p_invitation and not w.hidden
    and (public.is_published(p_invitation) or public.is_owner(p_invitation))
  order by w.created_at desc limit 100;
$$;
grant execute on function public.public_wishes(uuid) to anon, authenticated;

drop policy if exists inv_read on public.invitations;
create policy inv_read on public.invitations for select using (owner = auth.uid());
drop policy if exists wishes_read on public.wishes;
create policy wishes_read on public.wishes for select using (public.is_owner(invitation_id));

-- =========================================================
-- XÁC NHẬN THAM DỰ KHÔNG BỊ TRÙNG (12/2026)
-- Khách gửi qua hàm submit_rsvp: lần đầu tạo mới và nhận "vé" (id + mã sửa); gửi lại bằng vé đó thì CẬP NHẬT câu trả lời cũ.
-- Khách mở bằng link riêng (guest_id) thì mỗi khách chỉ có một câu trả lời.
-- =========================================================
alter table public.rsvps add column if not exists edit_token text;
create index if not exists rsvps_guest_idx on public.rsvps(invitation_id, guest_id);

create or replace function public.submit_rsvp(
  p_invitation uuid, p_guest uuid, p_prev uuid, p_token text,
  p_name text, p_attending text, p_party integer, p_side text, p_phone text, p_note text)
returns table(id uuid, token text)
language plpgsql security definer set search_path = public as $$
declare r rsvps; v_guest uuid := p_guest;
begin
  if not (public.is_published(p_invitation) or public.is_owner(p_invitation)) then
    raise exception 'Thiệp chưa phát hành.';
  end if;
  -- Mã khách phải thuộc đúng thiệp này
  if v_guest is not null and not exists(select 1 from guests g where g.id = v_guest and g.invitation_id = p_invitation) then
    v_guest := null;
  end if;
  if p_prev is not null and coalesce(p_token, '') <> '' then
    select * into r from rsvps x where x.id = p_prev and x.invitation_id = p_invitation and x.edit_token = p_token;
  end if;
  if r.id is null and v_guest is not null then
    select * into r from rsvps x where x.invitation_id = p_invitation and x.guest_id = v_guest order by x.created_at desc limit 1;
  end if;
  if r.id is not null then
    update rsvps x set name = btrim(p_name), attending = p_attending, party_size = greatest(0, coalesce(p_party, 1)),
      side = coalesce(p_side, ''), phone = coalesce(p_phone, ''), note = coalesce(p_note, ''), created_at = now(),
      edit_token = coalesce(x.edit_token, replace(gen_random_uuid()::text, '-', ''))
    where x.id = r.id returning x.* into r;
  else
    insert into rsvps(invitation_id, guest_id, name, attending, party_size, side, phone, note, edit_token)
    values (p_invitation, v_guest, btrim(p_name), p_attending, greatest(0, coalesce(p_party, 1)), coalesce(p_side, ''), coalesce(p_phone, ''), coalesce(p_note, ''),
            replace(gen_random_uuid()::text, '-', ''))
    returning * into r;
  end if;
  return query select r.id, r.edit_token;
end $$;
grant execute on function public.submit_rsvp(uuid, uuid, uuid, text, text, text, integer, text, text, text) to anon, authenticated;

-- =========================================================
-- KHO NHẠC MẪU (quản trị tải lên, lưu trong settings.musicLibrary): gói nào cũng chọn được.
-- Thiệp chỉ được dùng kind = 'library' với đúng địa chỉ bài có trong kho (không mượn đường này để gắn nhạc tự tải).
-- =========================================================
create or replace function public.enforce_plan_limits() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_new int := coalesce(jsonb_array_length(case when jsonb_typeof(new.content->'photos') = 'array' then new.content->'photos' end), 0);
  v_old int := 0; v_max int; v_music_new text; v_music_old text := '';
begin
  if public.is_admin() then return new; end if;
  if tg_op = 'UPDATE' then
    if new.content is not distinct from old.content then return new; end if;
    v_old := coalesce(jsonb_array_length(case when jsonb_typeof(old.content->'photos') = 'array' then old.content->'photos' end), 0);
    v_music_old := coalesce(old.content->'music'->>'url', '');
  end if;
  v_max := public.plan_limit_photos(new.plan);
  if v_new > v_max and v_new > v_old then
    raise exception 'Gói hiện tại cho tối đa % ảnh. Hãy nâng cấp thiệp để thêm ảnh.', v_max;
  end if;
  v_music_new := coalesce(new.content->'music'->>'url', '');
  if new.content->'music'->>'kind' = 'upload' and v_music_new <> '' and v_music_new <> v_music_old and not public.plan_upload_music(new.plan) then
    raise exception 'Tải nhạc riêng là tính năng của gói Cao cấp.';
  end if;
  if new.content->'music'->>'kind' = 'library' and v_music_new <> '' and v_music_new <> v_music_old
     and not exists(select 1 from settings s, jsonb_array_elements(coalesce(s.data->'musicLibrary', '[]'::jsonb)) m where s.id = 1 and m->>'url' = v_music_new) then
    raise exception 'Bài nhạc không có trong kho nhạc mẫu.';
  end if;
  return new;
end $$;

-- Kho media: nhận thêm định dạng nhạc phổ biến từ iPhone/Mac (m4a) và nâng giới hạn 15 MB cho nhạc nền.
update storage.buckets
set file_size_limit = 15728640,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm']
where id = 'media';
