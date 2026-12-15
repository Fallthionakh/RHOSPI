-- Un agent modifie lui-même ses coordonnées, son contact d'urgence et sa photo (et rien d'autre de sa fiche).
create or replace function public.rh_mon_profil(p_org text, p_champs jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_ag text := public.rh_agent(p_org); v_ok jsonb; v jsonb;
begin
  if auth.uid() is null then raise exception 'Non connecté'; end if;
  if v_ag is null then raise exception 'Aucune fiche agent n''est reliée à ce compte.'; end if;
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into v_ok
    from jsonb_each(coalesce(p_champs, '{}'::jsonb))
   where key in ('tel','email','adresse','urgNom','urgLien','urgTel','photo')
     and jsonb_typeof(value) = 'string' and length(value #>> '{}') <= 400000;
  update public.rh_docs set data = coalesce(data, '{}'::jsonb) || v_ok
   where org_id = p_org and coll = 'a:agents' and id = v_ag and not supprime
  returning data into v;
  if v is null then raise exception 'Fiche agent introuvable.'; end if;
  return v;
end $$;
revoke all on function public.rh_mon_profil(text, jsonb) from public, anon;
grant execute on function public.rh_mon_profil(text, jsonb) to authenticated;
