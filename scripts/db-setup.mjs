// Creates the database tables, and on first run copies the fields and posts
// in src/content/blog.js into the database so the blog is not empty.
//
//   npm run db:setup
//
// Reads DATABASE_URL from .env.local (run `npx vercel env pull` first).
// Safe to run again: tables are only created if missing, and fields and posts
// are only copied while their table is empty.

import { readFile } from "node:fs/promises";
import postgres from "postgres";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run `npx vercel env pull` first, or add it to .env.local.");
  process.exit(1);
}

const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, onnotice: () => {} });

try {
  const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
  await sql.unsafe(schema);
  console.log("Tables ready.");

  const [{ fieldCount }] = await sql`select count(*)::int as "fieldCount" from fields`;
  if (fieldCount === 0) {
    const { fields } = await import("../src/content/blog.js");
    for (const [key, field] of Object.entries(fields)) {
      await sql`insert into fields (key, label, hue) values (${key}, ${field.label}, ${field.hue}) on conflict do nothing`;
    }
    console.log(`Copied ${Object.keys(fields).length} fields from src/content/blog.js.`);
  }

  const [{ count }] = await sql`select count(*)::int as count from posts`;
  if (count === 0) {
    const { posts } = await import("../src/content/blog.js");
    for (const post of posts) {
      await sql`
        insert into posts (slug, title, field, author, excerpt, image_src, image_alt, sections, sample, published_at)
        values (${post.slug}, ${post.title}, ${post.field}, ${post.author ?? null}, ${post.excerpt},
                ${post.image?.src ?? null}, ${post.image?.alt ?? null}, ${sql.json(post.sections)},
                ${Boolean(post.sample)}, ${post.publishedAt})
      `;
    }
    console.log(`Copied ${posts.length} posts from src/content/blog.js.`);
  } else {
    console.log(`The posts table already has ${count} posts; nothing copied.`);
  }
} finally {
  await sql.end();
}
