-- Separate café / restaurant / hotel workspace with tenant-scoped menus and orders.
-- Each business receives its own tenant_id; RLS scopes all owner data to the signed-in user's membership.
CREATE TABLE IF NOT EXISTS public.pd_cafe_tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  business_type text NOT NULL DEFAULT 'cafe' CHECK (business_type IN ('cafe','restaurant','hotel')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused')),
  layout_key text NOT NULL DEFAULT 'warm-cafe' CHECK (layout_key IN ('warm-cafe','modern-bistro','hotel-room-service','minimal-menu')),
  theme jsonb NOT NULL DEFAULT '{"primary":"#294535","accent":"#b98258","surface":"#f5f1e8"}'::jsonb,
  features jsonb NOT NULL DEFAULT '{"dine_in_qr":true,"online_ordering":true,"takeaway":true,"room_service":false,"item_customization":true,"online_payment":false,"multi_branch":false,"multi_language":false}'::jsonb,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.pd_cafe_members (
  tenant_id uuid NOT NULL REFERENCES public.pd_cafe_tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'owner' CHECK (role IN ('owner','manager','staff')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id,user_id)
);
CREATE TABLE IF NOT EXISTS public.pd_cafe_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.pd_cafe_tenants(id) ON DELETE CASCADE,
  name text NOT NULL, slug text NOT NULL, sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,slug), UNIQUE (id,tenant_id)
);
CREATE TABLE IF NOT EXISTS public.pd_cafe_menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.pd_cafe_tenants(id) ON DELETE CASCADE,
  category_id uuid, name text NOT NULL, description text NOT NULL DEFAULT '',
  price numeric(12,2) NOT NULL DEFAULT 0 CHECK (price >= 0), currency text NOT NULL DEFAULT 'NPR',
  image_url text NOT NULL DEFAULT '', dietary_labels text[] NOT NULL DEFAULT '{}',
  allergens text[] NOT NULL DEFAULT '{}', options jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_available boolean NOT NULL DEFAULT true, is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pd_cafe_menu_category_tenant_fk FOREIGN KEY (category_id,tenant_id)
    REFERENCES public.pd_cafe_categories(id,tenant_id) ON DELETE SET NULL (category_id),
  UNIQUE (id,tenant_id)
);
CREATE TABLE IF NOT EXISTS public.pd_cafe_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.pd_cafe_tenants(id) ON DELETE CASCADE,
  name text NOT NULL, code text NOT NULL,
  location_type text NOT NULL DEFAULT 'table' CHECK (location_type IN ('table','room','counter','takeaway')),
  qr_token uuid NOT NULL DEFAULT gen_random_uuid(), is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,code), UNIQUE (tenant_id,qr_token), UNIQUE (id,tenant_id)
);
CREATE TABLE IF NOT EXISTS public.pd_cafe_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.pd_cafe_tenants(id) ON DELETE CASCADE,
  location_id uuid, order_code text NOT NULL, customer_name text NOT NULL DEFAULT '',
  customer_note text NOT NULL DEFAULT '',
  order_type text NOT NULL DEFAULT 'dine_in' CHECK (order_type IN ('dine_in','room_service','takeaway')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','accepted','preparing','ready','served','cancelled')),
  subtotal numeric(12,2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  total numeric(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  currency text NOT NULL DEFAULT 'NPR', source text NOT NULL DEFAULT 'qr',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pd_cafe_order_location_tenant_fk FOREIGN KEY (location_id,tenant_id)
    REFERENCES public.pd_cafe_locations(id,tenant_id) ON DELETE SET NULL (location_id),
  UNIQUE (tenant_id,order_code), UNIQUE (id,tenant_id)
);
CREATE TABLE IF NOT EXISTS public.pd_cafe_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.pd_cafe_tenants(id) ON DELETE CASCADE,
  order_id uuid NOT NULL, menu_item_id uuid, item_name text NOT NULL,
  unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  options jsonb NOT NULL DEFAULT '[]'::jsonb, item_note text NOT NULL DEFAULT '',
  line_total numeric(12,2) NOT NULL CHECK (line_total >= 0), created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pd_cafe_order_items_order_tenant_fk FOREIGN KEY (order_id,tenant_id)
    REFERENCES public.pd_cafe_orders(id,tenant_id) ON DELETE CASCADE,
  CONSTRAINT pd_cafe_order_items_menu_tenant_fk FOREIGN KEY (menu_item_id,tenant_id)
    REFERENCES public.pd_cafe_menu_items(id,tenant_id) ON DELETE SET NULL (menu_item_id)
);
CREATE INDEX IF NOT EXISTS pd_cafe_members_user_idx ON public.pd_cafe_members(user_id);
CREATE INDEX IF NOT EXISTS pd_cafe_categories_tenant_sort_idx ON public.pd_cafe_categories(tenant_id,sort_order);
CREATE INDEX IF NOT EXISTS pd_cafe_menu_items_tenant_category_idx ON public.pd_cafe_menu_items(tenant_id,category_id,sort_order);
CREATE INDEX IF NOT EXISTS pd_cafe_menu_items_public_idx ON public.pd_cafe_menu_items(tenant_id,is_published,is_available,sort_order);
CREATE INDEX IF NOT EXISTS pd_cafe_locations_tenant_idx ON public.pd_cafe_locations(tenant_id,sort_order);
CREATE INDEX IF NOT EXISTS pd_cafe_orders_tenant_status_created_idx ON public.pd_cafe_orders(tenant_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS pd_cafe_order_items_tenant_order_idx ON public.pd_cafe_order_items(tenant_id,order_id);
CREATE OR REPLACE FUNCTION public.pd_cafe_is_member(p_tenant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.pd_cafe_members m
    WHERE m.tenant_id = p_tenant_id AND m.user_id = (SELECT auth.uid()));
$$;
CREATE OR REPLACE FUNCTION public.pd_cafe_is_manager(p_tenant_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.pd_cafe_members m
    WHERE m.tenant_id = p_tenant_id AND m.user_id = (SELECT auth.uid()) AND m.role IN ('owner','manager'));
$$;
REVOKE ALL ON FUNCTION public.pd_cafe_is_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pd_cafe_is_manager(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pd_cafe_is_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pd_cafe_is_manager(uuid) TO authenticated, service_role;
ALTER TABLE public.pd_cafe_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pd_cafe_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pd_cafe_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pd_cafe_menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pd_cafe_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pd_cafe_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pd_cafe_order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS pd_cafe_tenants_public_active_read ON public.pd_cafe_tenants;
CREATE POLICY pd_cafe_tenants_public_active_read ON public.pd_cafe_tenants
  FOR SELECT TO anon USING (status = 'active');
DROP POLICY IF EXISTS pd_cafe_tenants_member_or_admin_read ON public.pd_cafe_tenants;
CREATE POLICY pd_cafe_tenants_member_or_admin_read ON public.pd_cafe_tenants
  FOR SELECT TO authenticated USING (public.pd_is_admin() OR public.pd_cafe_is_member(id));
DROP POLICY IF EXISTS pd_cafe_tenants_admin_insert ON public.pd_cafe_tenants;
CREATE POLICY pd_cafe_tenants_admin_insert ON public.pd_cafe_tenants FOR INSERT TO authenticated
  WITH CHECK (public.pd_is_admin());
DROP POLICY IF EXISTS pd_cafe_tenants_admin_update ON public.pd_cafe_tenants;
CREATE POLICY pd_cafe_tenants_admin_update ON public.pd_cafe_tenants FOR UPDATE TO authenticated
  USING (public.pd_is_admin()) WITH CHECK (public.pd_is_admin());
DROP POLICY IF EXISTS pd_cafe_tenants_admin_delete ON public.pd_cafe_tenants;
CREATE POLICY pd_cafe_tenants_admin_delete ON public.pd_cafe_tenants FOR DELETE TO authenticated
  USING (public.pd_is_admin());
DROP POLICY IF EXISTS pd_cafe_members_self_or_admin_read ON public.pd_cafe_members;
CREATE POLICY pd_cafe_members_self_or_admin_read ON public.pd_cafe_members FOR SELECT TO authenticated
  USING (public.pd_is_admin() OR user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS pd_cafe_members_admin_manage ON public.pd_cafe_members;
CREATE POLICY pd_cafe_members_admin_manage ON public.pd_cafe_members FOR ALL TO authenticated
  USING (public.pd_is_admin()) WITH CHECK (public.pd_is_admin());
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['pd_cafe_categories','pd_cafe_menu_items','pd_cafe_locations','pd_cafe_orders','pd_cafe_order_items']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',t || '_tenant_member_access',t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.pd_is_admin() OR public.pd_cafe_is_member(tenant_id)) WITH CHECK (public.pd_is_admin() OR public.pd_cafe_is_member(tenant_id))',
      t || '_tenant_member_access',t
    );
  END LOOP;
END $$;
DROP POLICY IF EXISTS pd_cafe_categories_public_active_read ON public.pd_cafe_categories;
CREATE POLICY pd_cafe_categories_public_active_read ON public.pd_cafe_categories FOR SELECT TO anon
  USING (is_active = true AND EXISTS (
    SELECT 1 FROM public.pd_cafe_tenants tenant WHERE tenant.id = tenant_id AND tenant.status = 'active'
  ));
DROP POLICY IF EXISTS pd_cafe_menu_items_public_available_read ON public.pd_cafe_menu_items;
CREATE POLICY pd_cafe_menu_items_public_available_read ON public.pd_cafe_menu_items FOR SELECT TO anon
  USING (is_published = true AND is_available = true AND EXISTS (
    SELECT 1 FROM public.pd_cafe_tenants tenant WHERE tenant.id = tenant_id AND tenant.status = 'active'
  ));
GRANT SELECT ON public.pd_cafe_tenants TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.pd_cafe_tenants,public.pd_cafe_members,public.pd_cafe_categories,
  public.pd_cafe_menu_items,public.pd_cafe_locations,public.pd_cafe_orders,public.pd_cafe_order_items TO authenticated;
GRANT SELECT ON public.pd_cafe_categories,public.pd_cafe_menu_items TO anon;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime'
       AND schemaname = 'public' AND tablename = 'pd_cafe_orders') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.pd_cafe_orders;
  END IF;
END $$;
