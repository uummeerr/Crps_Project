-- Database tables for the site. Safe to run more than once:
-- `npm run db:setup` applies this file (scripts/db-setup.mjs).

-- Fields (topics) a post can belong to. Added, renamed and removed by the
-- doctor at /manage/doctor. `hue` is the badge colour, 0 to 360 on the colour
-- wheel. `key` never changes after a field is made, even when it is renamed.
create table if not exists fields (
  id         serial primary key,
  key        text not null unique,            -- stored on each post, e.g. "crps"
  label      text not null unique,            -- shown on the site, e.g. "CRPS"
  hue        integer not null,
  created_at timestamptz not null default now()
);

-- Blog posts, written by the doctor at /manage/doctor.
create table if not exists posts (
  id           serial primary key,
  slug         text not null unique,          -- the last part of the address: /blog/<slug>
  title        text not null,
  field        text,                          -- fields.key, or null for "None"
  author       text,
  excerpt      text not null,
  image_src    text,                          -- cover photo address, or null
  image_alt    text,
  sections     jsonb not null,                -- [{ heading?: string, paragraphs: string[] }]
  sample       boolean not null default false,
  published_at timestamptz not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Databases made before posts could have no field: allow "None". Removing a
-- field moves its posts to "None"; the posts themselves are kept.
alter table posts alter column field drop not null;

-- "Book a Call" requests from /contact, read by the receptionist at
-- /manage/receptionist.
create table if not exists leads (
  id           serial primary key,
  patient_name text not null,
  whatsapp     text not null,                 -- digits with country code, e.g. +919797212222
  slot_date    date not null,                 -- India date
  slot_time    text not null,                 -- India time, "HH:MM"
  status       text not null default 'new'
               check (status in ('new', 'contacted', 'done', 'cancelled')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Ticked by the receptionist once the WhatsApp confirmation has been sent.
alter table leads add column if not exists message_sent boolean not null default false;
-- Why the customer cancelled, written by the receptionist when marking a
-- request "Customer cancelled". Cleared if the request is reopened.
alter table leads add column if not exists cancel_reason text;

-- A slot can be held by only one request. Cancelling a request frees its slot.
create unique index if not exists leads_slot_taken
  on leads (slot_date, slot_time) where status <> 'cancelled';
create index if not exists leads_created on leads (created_at desc);

-- When the doctor is available for calls: one row per shift on a date, set
-- by the receptionist at /manage/receptionist/timings. Patients can book only
-- the slots inside these shifts. Times are India time, "HH:MM".
create table if not exists shifts (
  id     serial primary key,
  day    date not null,
  starts text not null,
  ends   text not null,
  check (starts < ends)
);
create index if not exists shifts_day on shifts (day);

-- One row per attempt, for limiting repeated logins and booking requests.
-- `key` holds a one-way hash of the visitor's address, never the address.
create table if not exists rate_hits (
  key        text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_hits_key on rate_hits (key, created_at);
