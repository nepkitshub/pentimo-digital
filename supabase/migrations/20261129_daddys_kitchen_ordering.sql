-- Daddy's Kitchen public menu and secure online order submission.
-- Customer prices are always read from menu records inside PostgreSQL.
-- Checkout remains closed until the owner confirms the starter menu.

begin;

alter table public.pd_cafe_orders
  add column if not exists customer_phone text not null default '',
  add column if not exists customer_address text not null default '',
  add column if not exists fulfillment_type text not null default 'pickup'
    check (fulfillment_type in ('pickup','delivery')),
  add column if not exists payment_method text not null default 'cash',
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','refunded'));

create index if not exists pd_cafe_orders_daddys_recent_idx
  on public.pd_cafe_orders (tenant_id, created_at desc);

drop policy if exists pd_cafe_tenants_manager_update on public.pd_cafe_tenants;
create policy pd_cafe_tenants_manager_update
  on public.pd_cafe_tenants
  for update to authenticated
  using (public.pd_cafe_is_manager(id))
  with check (public.pd_cafe_is_manager(id));

create table if not exists public.pd_cafe_order_rate_limits (
  tenant_id uuid not null references public.pd_cafe_tenants(id) on delete cascade,
  client_hash text not null check (length(client_hash) = 64),
  bucket_start timestamptz not null,
  request_count integer not null default 1 check (request_count > 0),
  primary key (tenant_id, client_hash, bucket_start)
);
alter table public.pd_cafe_order_rate_limits enable row level security;
revoke all on table public.pd_cafe_order_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.pd_cafe_order_rate_limits to service_role;

create or replace function public.pd_cafe_consume_order_rate_limit(
  p_tenant_id uuid, p_client_hash text, p_bucket_start timestamptz
)
returns integer
language plpgsql
security invoker
set search_path = public, pg_catalog
as $function$
declare v_count integer;
begin
  delete from public.pd_cafe_order_rate_limits
  where bucket_start < now() - interval '1 day';
  insert into public.pd_cafe_order_rate_limits (tenant_id, client_hash, bucket_start, request_count)
  values (p_tenant_id, p_client_hash, p_bucket_start, 1)
  on conflict (tenant_id, client_hash, bucket_start)
  do update set request_count = public.pd_cafe_order_rate_limits.request_count + 1
  returning request_count into v_count;
  return v_count;
end;
$function$;

revoke all on function public.pd_cafe_consume_order_rate_limit(uuid, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.pd_cafe_consume_order_rate_limit(uuid, text, timestamptz) to service_role;

create or replace function public.pd_cafe_submit_order_internal(
  p_tenant_slug text,
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_fulfillment_type text,
  p_customer_note text,
  p_items jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_catalog
as $function$
declare
  v_tenant public.pd_cafe_tenants%rowtype;
  v_item public.pd_cafe_menu_items%rowtype;
  v_line jsonb;
  v_item_id uuid;
  v_quantity integer;
  v_subtotal numeric(12,2) := 0;
  v_currency text := 'NPR';
  v_order_id uuid;
  v_order_code text;
begin
  if p_tenant_slug <> 'daddys-kitchen' then raise exception 'This ordering page is not available.'; end if;
  if coalesce(length(trim(p_customer_name)), 0) < 2 or length(p_customer_name) > 100 then
    raise exception 'Enter your name to continue.';
  end if;
  if p_customer_phone !~ '^[0-9+() .-]{7,25}$' then raise exception 'Enter a valid contact number.'; end if;
  if p_fulfillment_type not in ('pickup','delivery') then raise exception 'Choose pickup or delivery.'; end if;
  if p_fulfillment_type = 'delivery' and coalesce(length(trim(p_customer_address)), 0) < 8 then
    raise exception 'Enter your delivery address.';
  end if;
  if length(coalesce(p_customer_note,'')) > 500 then raise exception 'Special instructions must be 500 characters or fewer.'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'Your basket is empty or contains too many items.';
  end if;

  select * into v_tenant from public.pd_cafe_tenants
  where slug = p_tenant_slug and status = 'active';
  if not found then raise exception 'This kitchen is not currently accepting orders.'; end if;

  if not coalesce((v_tenant.features ->> 'online_ordering')::boolean, false)
     or not coalesce((v_tenant.settings ->> 'ordering_enabled')::boolean, false)
     or coalesce((v_tenant.settings ->> 'menu_is_draft')::boolean, true) then
    raise exception 'Online ordering is not open yet. Please try again later.';
  end if;

  for v_line in select value from jsonb_array_elements(p_items)
  loop
    begin
      v_item_id := (v_line ->> 'id')::uuid;
      v_quantity := (v_line ->> 'quantity')::integer;
    exception when others then raise exception 'One of the basket items is invalid.';
    end;
    if v_quantity < 1 or v_quantity > 10 then raise exception 'Each item quantity must be between 1 and 10.'; end if;
    select * into v_item from public.pd_cafe_menu_items
    where id = v_item_id and tenant_id = v_tenant.id and is_published = true and is_available = true;
    if not found then raise exception 'One of your selected items is no longer available. Refresh the menu and try again.'; end if;
    if v_currency <> v_item.currency and v_subtotal > 0 then raise exception 'The basket contains items with different currencies.'; end if;
    v_currency := v_item.currency;
    v_subtotal := v_subtotal + (v_item.price * v_quantity);
  end loop;

  if v_subtotal <= 0 or v_subtotal > 100000 then raise exception 'The basket total is outside the allowed range.'; end if;
  v_order_code := 'DK-' || to_char(now(), 'YYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.pd_cafe_orders (
    tenant_id, order_code, customer_name, customer_phone, customer_address,
    customer_note, order_type, fulfillment_type, status, subtotal, total,
    currency, source, payment_method, payment_status
  ) values (
    v_tenant.id, v_order_code, trim(p_customer_name), trim(p_customer_phone),
    coalesce(trim(p_customer_address), ''), coalesce(trim(p_customer_note), ''),
    'takeaway', p_fulfillment_type, 'new', v_subtotal, v_subtotal,
    v_currency, 'website', 'cash', 'pending'
  ) returning id into v_order_id;

  for v_line in select value from jsonb_array_elements(p_items)
  loop
    v_item_id := (v_line ->> 'id')::uuid;
    v_quantity := (v_line ->> 'quantity')::integer;
    select * into v_item from public.pd_cafe_menu_items
    where id = v_item_id and tenant_id = v_tenant.id and is_published = true and is_available = true;
    insert into public.pd_cafe_order_items (
      tenant_id, order_id, menu_item_id, item_name, unit_price, quantity,
      options, item_note, line_total
    ) values (
      v_tenant.id, v_order_id, v_item.id, v_item.name, v_item.price, v_quantity,
      '[]'::jsonb, '', v_item.price * v_quantity
    );
  end loop;

  return jsonb_build_object(
    'order_id', v_order_id, 'order_code', v_order_code,
    'subtotal', v_subtotal, 'total', v_subtotal, 'currency', v_currency, 'status', 'new'
  );
end;
$function$;

revoke all on function public.pd_cafe_submit_order_internal(text, text, text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.pd_cafe_submit_order_internal(text, text, text, text, text, text, jsonb)
  to service_role;

-- Enable the feature flag but keep the setting-level checkout gate closed.
update public.pd_cafe_tenants
set features = coalesce(features, '{}'::jsonb) || '{"online_ordering":true}'::jsonb,
    updated_at = now()
where slug = 'daddys-kitchen';

-- Create the tenant only if it does not already exist. Its menu remains a draft.
insert into public.pd_cafe_tenants (
  name, slug, business_type, status, layout_key, theme, features, settings
)
select
  'Daddy''s Kitchen', 'daddys-kitchen', 'restaurant', 'active', 'minimal-menu',
  '{"primary":"#263d31","accent":"#c66f4c","surface":"#f7f4ed","ink":"#202d26"}'::jsonb,
  '{"dine_in_qr":false,"online_ordering":true,"takeaway":true,"room_service":false,"item_customization":false,"online_payment":false,"multi_branch":false,"multi_language":false}'::jsonb,
  '{"tagline":"Good food. Generous portions. Good company.","ordering_enabled":false,"menu_is_draft":true,"menu_status":"needs_review","ordering_note":"Menu details and prices are awaiting confirmation.","address":"","phone":"","opening_hours":""}'::jsonb
where not exists (select 1 from public.pd_cafe_tenants where slug='daddys-kitchen');

insert into public.pd_cafe_categories (tenant_id, name, slug, sort_order, is_active)
select t.id, v.name, v.slug, v.sort_order, true
from public.pd_cafe_tenants t
cross join (values
  ('Momo & Starters','momo-starters',1),
  ('Momos & Starters','momos-starters',2),
  ('Mains','mains',3),
  ('Burgers & Sandwiches','burgers-sandwiches',4),
  ('Mains & Noodles','mains-noodles',5),
  ('Burgers & Snacks','burgers-snacks',6),
  ('Drinks & Desserts','drinks-desserts',7),
  ('Pizza & Pasta','pizza-pasta',8),
  ('Drinks','drinks',9),
  ('Desserts','desserts',10)
) as v(name,slug,sort_order)
where t.slug='daddys-kitchen'
on conflict (tenant_id,slug) do nothing;

insert into public.pd_cafe_menu_items (
  tenant_id,category_id,name,description,price,currency,image_url,
  dietary_labels,is_available,is_published,sort_order
)
select t.id,c.id,v.name,v.description,v.price,'NPR',v.image_url,
       v.dietary_labels,true,true,v.sort_order
from public.pd_cafe_tenants t
join (values
  ('momos-starters','Chicken Momo','Steamed chicken dumplings with house tomato achar.',260::numeric,'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=900&q=85',array['Popular']::text[],1),
  ('momo-starters','Chicken Steam Momo','Hand-folded chicken dumplings served with house tomato achar.',180::numeric,'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=900&q=85',array[]::text[],1),
  ('momo-starters','Buff Momo','Juicy buff dumplings with a warm, roasted sesame and tomato dip.',200::numeric,'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85',array[]::text[],2),
  ('momos-starters','Crispy Veg Momo','Crispy vegetable dumplings served with spicy achar.',220::numeric,'https://images.unsplash.com/photo-1563240649-181b7ad6b9b1?auto=format&fit=crop&w=900&q=85',array['Vegetarian']::text[],2),
  ('momo-starters','Crispy Chicken Wings','Golden chicken wings tossed in a house-style spicy glaze.',420::numeric,'https://images.unsplash.com/photo-1608039829572-78524f79c4c8?auto=format&fit=crop&w=900&q=85',array[]::text[],3),
  ('burgers-sandwiches','Daddy''s Classic Burger','A grilled patty, fresh lettuce, tomato and house sauce.',390::numeric,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',array['Popular']::text[],3),
  ('burgers-sandwiches','Grilled Chicken Sandwich','Grilled chicken, crisp greens and creamy house dressing.',360::numeric,'https://images.unsplash.com/photo-1553909489-cd47e0efdf62?auto=format&fit=crop&w=900&q=85',array[]::text[],4),
  ('mains-noodles','Chicken Chowmein','Wok-tossed noodles with chicken and seasonal vegetables.',320::numeric,'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=85',array[]::text[],5),
  ('mains-noodles','Chicken Fried Rice','Fried rice with egg, chicken and spring onion.',330::numeric,'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85',array[]::text[],6),
  ('burgers-snacks','Daddy''s Special Burger','A stacked chicken burger with crisp lettuce, cheese and house sauce.',390::numeric,'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',array[]::text[],6),
  ('pizza-pasta','Garden Veg Pizza','A crisp base topped with vegetables and mozzarella.',450::numeric,'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85',array['Vegetarian']::text[],7),
  ('burgers-snacks','Loaded Masala Fries','Crisp fries with house masala seasoning and a creamy dip.',280::numeric,'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85',array['Vegetarian']::text[],7),
  ('pizza-pasta','Creamy Mushroom Pasta','Pasta tossed with mushrooms, cream and herbs.',430::numeric,'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85',array['Vegetarian']::text[],8),
  ('drinks-desserts','Fresh Lime Soda','Fresh lime, a little sweetness and chilled soda.',150::numeric,'https://images.unsplash.com/photo-1513558161293-caf765edfd47?auto=format&fit=crop&w=900&q=85',array['Vegetarian']::text[],8),
  ('drinks-desserts','Iced Coffee','Chilled coffee with milk over ice.',220::numeric,'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',array['Vegetarian']::text[],9),
  ('drinks','Lemon Mint Cooler','A chilled lemon drink with fresh mint.',150::numeric,'https://images.unsplash.com/photo-1513558161293-caf765edfd47?auto=format&fit=crop&w=900&q=85',array[]::text[],9),
  ('desserts','Chocolate Brownie','A rich cocoa brownie with a soft centre.',180::numeric,'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',array[]::text[],10)
) as v(category_slug,name,description,price,image_url,dietary_labels,sort_order)
  on true
join public.pd_cafe_categories c on c.tenant_id=t.id and c.slug=v.category_slug
where t.slug='daddys-kitchen'
  and not exists (select 1 from public.pd_cafe_menu_items existing where existing.tenant_id=t.id and existing.name=v.name);

commit;
