-- ============================================================================
-- Delete a Supabase auth user + clean up references in other tables.
--
-- The full DB schema is NOT in this repo (it lives behind the backend API),
-- so we don't hard-code table/column names — we ask Postgres what references
-- the user, review the output, then run targeted cleanup.
--
-- Run these sections IN ORDER in the Supabase SQL editor
-- (https://supabase.com/dashboard -> SQL Editor). Read each result before
-- moving to the next. This is irreversible against auth.users — no blind deletes.
--
-- Target user:
--   8bd7d768-e8b0-4014-abc5-ddfbbef3cac6
-- ============================================================================


-- ----------------------------------------------------------------------------
-- SECTION 1 — Inventory: declared foreign keys that reference auth.users.
--
-- confdeltype is the key column (the ON DELETE rule):
--   'c' = CASCADE   -> row auto-deletes with the user. No action needed.
--   'n' = SET NULL  -> column auto-nulls with the user. No action needed.
--   'a' = NO ACTION  \  these BLOCK the delete. You must clean these up first
--   'r' = RESTRICT   /  (NO ACTION is the Postgres default when unspecified).
-- ----------------------------------------------------------------------------
select
    con.conname                                   as constraint_name,
    (child_ns.nspname || '.' || child.relname)    as child_table,
    att.attname                                   as child_column,
    case con.confdeltype
        when 'c' then 'CASCADE (auto)'
        when 'n' then 'SET NULL (auto)'
        when 'a' then 'NO ACTION (BLOCKS — clean up)'
        when 'r' then 'RESTRICT (BLOCKS — clean up)'
        when 'd' then 'SET DEFAULT'
        else con.confdeltype::text
    end                                           as on_delete_rule
from pg_constraint con
join pg_class      child     on child.oid    = con.conrelid
join pg_namespace  child_ns  on child_ns.oid = child.relnamespace
join pg_class      parent    on parent.oid   = con.confrelid
join pg_namespace  parent_ns on parent_ns.oid = parent.relnamespace
join unnest(con.conkey) with ordinality as k(attnum, ord) on true
join pg_attribute  att on att.attrelid = con.conrelid and att.attnum = k.attnum
where con.contype = 'f'
  and parent_ns.nspname = 'auth'
  and parent.relname    = 'users'
order by on_delete_rule, child_table;


-- ----------------------------------------------------------------------------
-- SECTION 2 — Inventory: loosely-typed columns that likely hold a user id but
-- have NO foreign-key constraint (so Section 1 / the delete won't catch them).
-- These leave dangling references unless cleaned manually.
--
-- This only LISTS candidate columns. Section 3 checks which actually hold the
-- target id. Catches: user_id, owner_id, creator_id, created_by, author_id, etc.
-- ----------------------------------------------------------------------------
select
    table_schema || '.' || table_name as tbl,
    column_name,
    data_type
from information_schema.columns
where table_schema = 'public'
  and (
        column_name ~* '(^|_)(user|owner|creator|author)_?id$'
     or column_name ~* '_by$'
  )
order by tbl, column_name;


-- ----------------------------------------------------------------------------
-- SECTION 3 — Generate the cleanup statements (DOES NOT run them).
--
-- This emits a list of UPDATE/DELETE statements, one per place the target id
-- actually appears, by probing every candidate column found in Sections 1 & 2.
-- It defaults to DELETE for blocking FKs and UPDATE..SET NULL for nullable
-- loose columns. COPY THE OUTPUT, review each line, then run what you want.
--
-- Run as a single statement.
-- ----------------------------------------------------------------------------
do $$
declare
    target_id   constant text := '8bd7d768-e8b0-4014-abc5-ddfbbef3cac6';
    r           record;
    hits        bigint;
begin
    for r in
        -- candidate columns: anything in public whose name looks like a user ref
        select c.table_schema as sch, c.table_name as tbl, c.column_name as col, c.is_nullable
        from information_schema.columns c
        join information_schema.tables t
             on t.table_schema = c.table_schema and t.table_name = c.table_name
        where c.table_schema = 'public'
          and t.table_type = 'BASE TABLE'
          and (
                c.column_name ~* '(^|_)(user|owner|creator|author)_?id$'
             or c.column_name ~* '_by$'
          )
          and c.data_type in ('uuid', 'text', 'character varying')
    loop
        execute format(
            'select count(*) from %I.%I where %I::text = %L',
            r.sch, r.tbl, r.col, target_id
        ) into hits;

        if hits > 0 then
            if r.is_nullable = 'YES' then
                raise notice 'UPDATE %.% SET % = NULL WHERE %::text = ''%'';  -- % row(s) (orphans the rows)',
                    r.sch, r.tbl, r.col, r.col, target_id, hits;
            end if;
            raise notice 'DELETE FROM %.% WHERE %::text = ''%'';  -- % row(s) (removes the rows)',
                r.sch, r.tbl, r.col, target_id, hits;
        end if;
    end loop;
    raise notice 'Done probing. If nothing printed above, no public table references this id.';
end $$;


-- ----------------------------------------------------------------------------
-- SECTION 4 — After running the cleanup statements from Section 3, delete the
-- user. Prefer the admin script (scripts/delete-auth-user.mjs) so Supabase's
-- own internal tables are handled by its API, OR run the line below directly.
-- auth.identities / auth.sessions / etc. are ON DELETE CASCADE and self-handle.
--
--   node scripts/delete-auth-user.mjs 8bd7d768-e8b0-4014-abc5-ddfbbef3cac6 --confirm
--
-- Direct SQL alternative (uncomment to use):
-- delete from auth.users where id = '8bd7d768-e8b0-4014-abc5-ddfbbef3cac6';
-- ----------------------------------------------------------------------------
