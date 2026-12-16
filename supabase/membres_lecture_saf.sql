-- Le Chef SAF (et les responsables de même niveau : AC, CG…) voit les comptes d'accès de sa structure.
drop policy if exists rh_membres_lecture on public.rh_membres;
create policy rh_membres_lecture on public.rh_membres for select using (
  user_id = (select auth.uid())
  or org_id in (select public.rh_orgs_de(array['superadmin','directeur','rh','saf']))
);
