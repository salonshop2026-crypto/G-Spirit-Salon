-- Preserve the deployed purchase and stock logic, including any later fixes.
-- Stop if this database has a different transfer implementation.
do $retire$
declare
  definition text := pg_get_functiondef('public.inventory_operation(uuid,bigint,text,jsonb)'::regprocedure);
  branch_start integer := strpos(definition, 'elsif p_action=''transfer'' then');
  branch_end integer := strpos(definition, 'else raise exception ''Unknown inventory operation''');
begin
  if branch_start > 0 then
    if branch_end <= branch_start or
       substring(definition from branch_start+5 for branch_end-branch_start-5) ~* '\melsif\M' then
      raise exception 'Unexpected inventory function. No changes applied.';
    end if;
    definition := left(definition,branch_start-1) ||
      'elsif p_action=''transfer'' then raise exception ''Branch supply is disabled''; ' ||
      substring(definition from branch_end);
    execute definition;
  else
    raise exception 'Expected branch supply operation not found';
  end if;
  if to_regprocedure('public.send_inventory_supply(bigint,bigint,jsonb)') is not null then
    revoke execute on function public.send_inventory_supply(bigint,bigint,jsonb) from public, anon, authenticated;
  end if;
end
$retire$;
