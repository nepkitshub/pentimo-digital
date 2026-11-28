-- Pentimo Digital public-read and administrator policy hardening.
-- Safe to apply more than once.

begin;

-- Do not let anonymous callers invoke the admin membership helper.
revoke execute on function public.pd_is_admin() from public, anon;
grant execute on function public.pd_is_admin() to authenticated, service_role;

-- The helper only reads the caller's own admin email, so it does not need SECURITY DEFINER.
create or replace function public.pd_is_admin()
returns boolean
language sql
stable
security invoker
set search_path to 'public'
as $function$
  select exists (
    select 1
    from public.pd_admins a
    where a.email = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  );
$function$;

drop policy if exists pd_admins_read_own_email on public.pd_admins;
create policy pd_admins_read_own_email
  on public.pd_admins for select to authenticated
  using (email = lower(coalesce(((select auth.jwt()) ->> 'email'), '')));

-- Split anonymous public reads from authenticated administrator-aware reads.
drop policy if exists pd_faqs_public_read_active on public.pd_faqs;
drop policy if exists pd_faqs_public_read_active_anon on public.pd_faqs;
drop policy if exists pd_faqs_read_active_or_admin_authenticated on public.pd_faqs;
create policy pd_faqs_public_read_active_anon
  on public.pd_faqs for select to anon
  using (is_active = true);
create policy pd_faqs_read_active_or_admin_authenticated
  on public.pd_faqs for select to authenticated
  using (is_active = true or public.pd_is_admin());

drop policy if exists pd_portfolio_public_read_published on public.pd_portfolio;
drop policy if exists pd_portfolio_public_read_published_anon on public.pd_portfolio;
drop policy if exists pd_portfolio_read_published_or_admin_authenticated on public.pd_portfolio;
create policy pd_portfolio_public_read_published_anon
  on public.pd_portfolio for select to anon
  using (is_published = true);
create policy pd_portfolio_read_published_or_admin_authenticated
  on public.pd_portfolio for select to authenticated
  using (is_published = true or public.pd_is_admin());

drop policy if exists pd_reviews_public_read_approved on public.pd_reviews;
drop policy if exists pd_reviews_public_read_approved_anon on public.pd_reviews;
drop policy if exists pd_reviews_read_approved_or_admin_authenticated on public.pd_reviews;
create policy pd_reviews_public_read_approved_anon
  on public.pd_reviews for select to anon
  using (is_published = true);
create policy pd_reviews_read_approved_or_admin_authenticated
  on public.pd_reviews for select to authenticated
  using (is_published = true or public.pd_is_admin());

drop policy if exists pd_services_public_read_active on public.pd_services;
drop policy if exists pd_services_public_read_active_anon on public.pd_services;
drop policy if exists pd_services_read_active_or_admin_authenticated on public.pd_services;
create policy pd_services_public_read_active_anon
  on public.pd_services for select to anon
  using (is_active = true);
create policy pd_services_read_active_or_admin_authenticated
  on public.pd_services for select to authenticated
  using (is_active = true or public.pd_is_admin());

commit;
