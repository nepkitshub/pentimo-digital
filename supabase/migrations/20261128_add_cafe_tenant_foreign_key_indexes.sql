-- Cover tenant-composite foreign keys used by the café and hotel workspace tables.

CREATE INDEX IF NOT EXISTS pd_cafe_menu_items_category_tenant_fk_idx
  ON public.pd_cafe_menu_items(category_id, tenant_id);
CREATE INDEX IF NOT EXISTS pd_cafe_order_items_menu_tenant_fk_idx
  ON public.pd_cafe_order_items(menu_item_id, tenant_id);
CREATE INDEX IF NOT EXISTS pd_cafe_order_items_order_tenant_fk_idx
  ON public.pd_cafe_order_items(order_id, tenant_id);
CREATE INDEX IF NOT EXISTS pd_cafe_orders_location_tenant_fk_idx
  ON public.pd_cafe_orders(location_id, tenant_id);
