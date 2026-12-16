-- Le super administrateur a accès à toutes les structures ; toute autre personne n'appartient qu'à une seule structure.
-- (migration appliquée : rhospi_une_structure_superadmin_global)
create or replace function public.rh_est_superadmin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.rh_membres m where m.user_id = auth.uid() and m.actif and m.role = 'superadmin')
$$;
revoke all on function public.rh_est_superadmin() from public, anon;
grant execute on function public.rh_est_superadmin() to authenticated;

create or replace function public.rh_orgs_de(p_roles text[]) returns setof text
language sql stable security definer set search_path = '' as $$
  select m.org_id from public.rh_membres m where m.user_id = auth.uid() and m.actif and m.role = any(p_roles)
  union
  select o.id from public.rh_orgs o where 'superadmin' = any(p_roles) and public.rh_est_superadmin()
$$;

create or replace function public.rh_role(p_org text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select m.role from public.rh_membres m where m.user_id = auth.uid() and m.org_id = p_org and m.actif),
    case when public.rh_est_superadmin() and exists (select 1 from public.rh_orgs o where o.id = p_org) then 'superadmin' end)
$$;

create or replace function public.rh_membres_une_structure() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  select coalesce(o.nom, m.org_id) into v
    from public.rh_membres m left join public.rh_orgs o on o.id = m.org_id
   where m.user_id = new.user_id and m.org_id <> new.org_id
     and (m.role <> 'superadmin' or new.role <> 'superadmin')
   limit 1;
  if v is not null then
    raise exception 'Cette personne appartient déjà à la structure « % ». Une personne ne peut appartenir qu''à une seule structure.', v;
  end if;
  return new;
end $$;
drop trigger if exists rh_membres_une_structure on public.rh_membres;
create trigger rh_membres_une_structure before insert or update of user_id, org_id, role on public.rh_membres
  for each row execute function public.rh_membres_une_structure();
