-- MUSHAF — PostgreSQL schema (Supabase).
-- Two zones:
--   * Reference (read-only for users): surahs, verses, translations, reciters, audio_files, tajwid_lessons
--   * User data (protected by RLS in rls.sql): everything else.
-- Run order: schema.sql, rls.sql, then seed (scripts/import-quran.mjs output).

create extension if not exists "pgcrypto";

-- ---------- Reference: Quran text ----------

create table if not exists surahs (
  number          smallint primary key check (number between 1 and 114),
  name_arabic     text not null,
  name_latin      text not null,
  verse_count     smallint not null check (verse_count > 0),
  revelation_type text not null check (revelation_type in ('meccan', 'medinan'))
);

create table if not exists verses (
  surah_number smallint not null references surahs(number),
  number       smallint not null check (number >= 1),
  text_uthmani text not null,           -- verified source text, diacritics preserved
  juz          smallint not null check (juz between 1 and 30),
  hizb         smallint not null check (hizb between 1 and 60),
  page         smallint not null check (page between 1 and 604),
  primary key (surah_number, number)
);
create index if not exists verses_page_idx on verses (page);
create index if not exists verses_juz_idx on verses (juz);

create table if not exists translations (
  id           uuid primary key default gen_random_uuid(),
  language     text not null check (language in ('fr', 'en', 'ar')),
  surah_number smallint not null,
  verse_number smallint not null,
  text         text not null,
  source       text not null,           -- attribution of the translation source
  foreign key (surah_number, verse_number) references verses(surah_number, number),
  unique (language, surah_number, verse_number, source)
);

create table if not exists reciters (
  id       text primary key,
  name     text not null,
  language text not null default 'ar'
);

create table if not exists audio_files (
  id           uuid primary key default gen_random_uuid(),
  reciter_id   text not null references reciters(id),
  surah_number smallint not null,
  verse_number smallint,                -- null = whole surah file
  url          text not null,
  unique (reciter_id, surah_number, verse_number)
);

create table if not exists tajwid_lessons (
  id          text primary key,
  position    smallint not null,
  title       text not null,
  body_md     text not null,
  source_note text                      -- reference for the rule
);

-- ---------- User data ----------

create table if not exists user_profiles (
  user_id                 uuid primary key references auth.users(id) on delete cascade,
  display_name            text,
  arabic_reading_level    text check (arabic_reading_level in ('none', 'letters', 'syllables', 'fluent')),
  memorization_level      text check (memorization_level in ('none', 'short_surahs', 'juz30', 'partial', 'advanced')),
  tajwid_knowledge        text check (tajwid_knowledge in ('none', 'basic', 'intermediate', 'advanced')),
  daily_minutes           smallint check (daily_minutes between 5 and 480),
  daily_verses_goal       smallint check (daily_verses_goal between 1 and 300),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create table if not exists user_preferences (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  language       text not null default 'fr' check (language in ('fr', 'en', 'ar')),
  theme          text not null default 'light' check (theme in ('light', 'dark', 'night')),
  font_size      smallint not null default 22 check (font_size between 14 and 48),
  reciter_id     text references reciters(id),
  notifications  jsonb not null default '{}'::jsonb
);

create table if not exists memorization_progress (
  user_id          uuid not null references auth.users(id) on delete cascade,
  surah_number     smallint not null,
  verse_number     smallint not null,
  level            text not null default 'discover'
                   check (level in ('discover', 'learning', 'consolidation', 'review', 'mastered')),
  repetitions      integer not null default 0 check (repetitions >= 0),
  successes        integer not null default 0 check (successes >= 0),
  consecutive_successes integer not null default 0 check (consecutive_successes >= 0),
  ease_factor      numeric(4,2) not null default 2.50 check (ease_factor between 1.30 and 3.00),
  interval_days    integer not null default 0 check (interval_days >= 0),
  last_reviewed_at timestamptz,
  next_review_at   timestamptz,
  primary key (user_id, surah_number, verse_number),
  foreign key (surah_number, verse_number) references verses(surah_number, number)
);
create index if not exists memorization_due_idx on memorization_progress (user_id, next_review_at);

create table if not exists verse_reviews (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  surah_number smallint not null,
  verse_number smallint not null,
  outcome      text not null check (outcome in ('unaided', 'assisted', 'failed')),
  reviewed_at  timestamptz not null default now(),
  foreign key (surah_number, verse_number) references verses(surah_number, number)
);
create index if not exists verse_reviews_user_idx on verse_reviews (user_id, reviewed_at);

create table if not exists memorization_sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  surah_number  smallint not null,
  from_verse    smallint not null,
  to_verse      smallint not null,
  started_at    timestamptz not null default now(),
  ended_at      timestamptz,
  stage         text not null default 'discovery'
                check (stage in ('selection', 'discovery', 'listening', 'guided', 'assisted', 'unaided', 'evaluation', 'validation')),
  check (to_verse >= from_verse)
);
create index if not exists sessions_user_idx on memorization_sessions (user_id, started_at);

create table if not exists revision_schedule (
  user_id      uuid not null references auth.users(id) on delete cascade,
  surah_number smallint not null,
  verse_number smallint not null,
  due_at       timestamptz not null,
  primary key (user_id, surah_number, verse_number),
  foreign key (surah_number, verse_number) references verses(surah_number, number)
);
create index if not exists revision_due_idx on revision_schedule (user_id, due_at);

create table if not exists tajwid_progress (
  user_id     uuid not null references auth.users(id) on delete cascade,
  lesson_id   text not null references tajwid_lessons(id),
  score       smallint check (score between 0 and 100),
  completed_at timestamptz,
  primary key (user_id, lesson_id)
);

create table if not exists daily_activity (
  user_id       uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  minutes       integer not null default 0 check (minutes >= 0),
  verses_learned integer not null default 0 check (verses_learned >= 0),
  verses_revised integer not null default 0 check (verses_revised >= 0),
  primary key (user_id, activity_date)
);

create table if not exists bookmarks (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  surah_number smallint not null,
  verse_number smallint not null,
  created_at   timestamptz not null default now(),
  unique (user_id, surah_number, verse_number),
  foreign key (surah_number, verse_number) references verses(surah_number, number)
);

create table if not exists ai_conversations (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  messages   jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists learning_goals (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  kind         text not null check (kind in ('daily_verses', 'daily_minutes', 'surah_target', 'juz_target')),
  target_value integer not null check (target_value > 0),
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

create table if not exists achievements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  code        text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, code)
);

-- Result of a reading test: counts and verses to review, computed from the transcript.
create table if not exists recitation_tests (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  page             smallint not null check (page between 1 and 604),
  words_total      integer not null check (words_total >= 0),
  words_found      integer not null check (words_found >= 0 and words_found <= words_total),
  verses_to_review jsonb not null default '[]'::jsonb,
  transcript       text not null,
  created_at       timestamptz not null default now()
);
create index if not exists recitation_tests_user_idx on recitation_tests (user_id, created_at);
