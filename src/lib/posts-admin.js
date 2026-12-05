import "server-only";
import { db } from "./db";
import { fromRow, selectPosts } from "./blog";

// Reads and writes for the doctor's blog pages (/manage/doctor). Unlike
// src/lib/blog.js these are never cached, so the doctor always sees the
// latest. Callers must check the login first (requireRole("doctor")).

export async function listAllPosts() {
  const sql = db();
  const rows = await sql`${selectPosts(sql)} order by p.published_at desc, p.id desc`;
  return rows.map(fromRow);
}

export async function findPost(id) {
  const sql = db();
  const [row] = await sql`${selectPosts(sql)} where p.id = ${id}`;
  return row ? fromRow(row) : null;
}

export async function insertPost(post) {
  const [row] = await db()`
    insert into posts (slug, title, field, author, excerpt, image_src, image_alt, sections, sample, published_at)
    values (${post.slug}, ${post.title}, ${post.field}, ${post.author}, ${post.excerpt}, ${post.imageSrc},
            ${post.imageAlt}, ${db().json(post.sections)}, ${post.sample}, ${post.publishedAt})
    returning id
  `;
  return row.id;
}

export async function updatePost(id, post) {
  await db()`
    update posts set
      slug = ${post.slug}, title = ${post.title}, field = ${post.field}, author = ${post.author},
      excerpt = ${post.excerpt}, image_src = ${post.imageSrc}, image_alt = ${post.imageAlt},
      sections = ${db().json(post.sections)}, sample = ${post.sample}, published_at = ${post.publishedAt},
      updated_at = now()
    where id = ${id}
  `;
}

export async function removePost(id) {
  const [row] = await db()`delete from posts where id = ${id} returning image_src`;
  return row ?? null;
}

// Fields, oldest first, with how many posts use each.
export async function listFields() {
  const rows = await db()`
    select f.key, f.label, f.hue, count(p.id)::int as posts
    from fields f left join posts p on p.field = f.key
    group by f.id order by f.id
  `;
  return rows.map((row) => ({ ...row }));
}

export async function fieldExists(key) {
  const [row] = await db()`select 1 from fields where key = ${key}`;
  return Boolean(row);
}

// How many posts have no field ("None").
export async function countPostsWithoutField() {
  const [row] = await db()`select count(*)::int as count from posts where field is null`;
  return row.count;
}

export async function insertField({ key, label, hue }) {
  await db()`insert into fields (key, label, hue) values (${key}, ${label}, ${hue})`;
}

// Changes the name shown on the site. The key stays, so posts keep the field.
// Returns true if the field was found.
export async function renameField(key, label) {
  const rows = await db()`update fields set label = ${label} where key = ${key} returning key`;
  return rows.length > 0;
}

// Removes a field. Its posts are kept and moved to "None". Returns how many
// posts were moved, or null if there was no such field.
export async function removeField(key) {
  return db().begin(async (sql) => {
    const moved = await sql`update posts set field = null, updated_at = now() where field = ${key} returning id`;
    const removed = await sql`delete from fields where key = ${key} returning key`;
    return removed.length ? moved.length : null;
  });
}

// True while some post still has this photo as its cover.
export async function imageInUse(src) {
  const [row] = await db()`select 1 from posts where image_src = ${src}`;
  return Boolean(row);
}
