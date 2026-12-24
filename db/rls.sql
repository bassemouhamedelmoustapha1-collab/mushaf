-- MUSHAF — Row Level Security.
-- Reference tables: readable by everyone (anon + authenticated), writable by nobody
-- through the API. They are loaded by the import script running with the service role.
-- User tables: each row belongs to auth.uid(); no cross-user access.

alter table surahs enable row level security;
alter table verses enable row level security;
alter table translations enable row level security;
alter table reciters enable row level security;
alter table audio_files enable row level security;
alter table tajwid_lessons enable row level security;

create policy "reference_read_surahs" on surahs for select using (true);
create policy "reference_read_verses" on verses for select using (true);
create policy "reference_read_translations" on translations for select using (true);
create policy "reference_read_reciters" on reciters for select using (true);
create policy "reference_read_audio" on audio_files for select using (true);
create policy "reference_read_tajwid" on tajwid_lessons for select using (true);

-- Own-row policy applied to every user table.
do $$
declare
  t text;
  user_tables text[] := array[
    'user_profiles', 'user_preferences', 'memorization_progress', 'verse_reviews',
    'memorization_sessions', 'revision_schedule', 'tajwid_progress', 'daily_activity',
    'bookmarks', 'ai_conversations', 'learning_goals', 'achievements'
  ];
begin
  foreach t in array user_tables loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy "own_rows_select" on %I for select to authenticated using (user_id = auth.uid())', t);
    execute format(
      'create policy "own_rows_insert" on %I for insert to authenticated with check (user_id = auth.uid())', t);
    execute format(
      'create policy "own_rows_update" on %I for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format(
      'create policy "own_rows_delete" on %I for delete to authenticated using (user_id = auth.uid())', t);
  end loop;
end $$;

-- Anonymous users get nothing from user tables (no policy = no rows).
-- Reference tables are read-only: no insert/update/delete policies exist for them.

-- recitation_tests: own rows only (no update policy: results are not edited).
alter table recitation_tests enable row level security;
create policy "own_rows_select" on recitation_tests for select to authenticated using (user_id = auth.uid());
create policy "own_rows_insert" on recitation_tests for insert to authenticated with check (user_id = auth.uid());
create policy "own_rows_delete" on recitation_tests for delete to authenticated using (user_id = auth.uid());
