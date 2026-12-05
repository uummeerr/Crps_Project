// The only place pages read blog posts from. Posts and their fields live in
// the `posts` and `fields` tables (db/schema.sql), managed by the doctor at
// /manage/doctor.
//
// Everything here is cached under the "posts" tag and kept until a post or
// field changes; the actions in src/app/manage/doctor/actions.js refresh it
// with updateTag("posts").

import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export const POSTS_TAG = "posts";

// Dates are always shown in India time, whatever the visitor's timezone.
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

const WORDS_PER_MINUTE = 200;

function readMinutes(post) {
  const words = post.sections
    .flatMap((section) => [section.heading ?? "", ...section.paragraphs])
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

// Posts with their field's name and colour.
export function selectPosts(sql) {
  return sql`
    select p.*, f.label as field_label, f.hue as field_hue
    from posts p left join fields f on f.key = p.field
  `;
}

// A database row in the shape the pages use.
export function fromRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    field: row.field ?? null,
    author: row.author ?? undefined,
    excerpt: row.excerpt,
    image: row.image_src ? { src: row.image_src, alt: row.image_alt ?? "" } : undefined,
    sections: row.sections,
    sample: row.sample,
    publishedAt: new Date(row.published_at).toISOString(),
    // null when the post has no field ("None"): no badge is shown.
    fieldLabel: row.field ? (row.field_label ?? row.field) : null,
    hue: row.field_hue ?? 176,
  };
}

function prepare(post) {
  const published = new Date(post.publishedAt);
  return {
    ...post,
    date: dateFormat.format(published),
    time: `${timeFormat.format(published)} IST`,
    minutes: readMinutes(post),
  };
}

// All posts, newest first.
export async function getPosts() {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  const sql = db();
  const rows = await sql`${selectPosts(sql)} order by p.published_at desc, p.id desc`;
  return rows.map((row) => prepare(fromRow(row)));
}

// One post by its address. Cached per slug, so a post added after the site
// was built is read from the database rather than from the build-time list.
export async function getPost(slug) {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  const sql = db();
  const [row] = await sql`${selectPosts(sql)} where p.slug = ${slug}`;
  return row ? prepare(fromRow(row)) : null;
}

// Fields that have at least one post, with how many, oldest field first.
export async function getFields() {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  return db()`
    select f.key, f.label, f.hue, count(p.id)::int as count
    from fields f join posts p on p.field = f.key
    group by f.id order by f.id
  `.then((rows) => rows.map((row) => ({ ...row })));
}

// Up to `limit` other posts: the same field first, then the most recent.
// Cached per post, for the same reason as getPost().
export async function getRelated(post, limit = 3) {
  return relatedTo(post.slug, post.field, limit);
}

async function relatedTo(slug, field, limit) {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  const sql = db();
  const rows = await sql`
    ${selectPosts(sql)} where p.slug <> ${slug}
    order by coalesce(p.field = ${field}, false) desc, p.published_at desc, p.id desc
    limit ${limit}
  `;
  return rows.map((row) => prepare(fromRow(row)));
}

// The fields needed by the card and by blog search.
export function toCard(post) {
  const { slug, title, excerpt, field, fieldLabel, hue, date, publishedAt, image, author, sample } = post;
  return { slug, title, excerpt, field, fieldLabel, hue, date, publishedAt, image, author, sample };
}
