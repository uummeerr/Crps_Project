"use server";

import { del } from "@vercel/blob";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { blobToken, isBlogBlobUrl } from "@/lib/blob";
import { POSTS_TAG } from "@/lib/blog";
import { UNIQUE_VIOLATION } from "@/lib/db";
import {
  fieldExists,
  findPost,
  imageInUse,
  insertField,
  insertPost,
  listFields,
  removeField,
  removePost,
  renameField,
  updatePost,
} from "@/lib/posts-admin";
import { makeSlug } from "@/lib/slug";

// Blog posts and fields. Only the doctor may change either: each action checks
// the login itself, whatever page it is called from.
//
// Cover photos are uploaded by the doctor's browser straight to Vercel Blob
// (src/app/manage/doctor/upload/route.js); the editor then sends the photo's
// address with the post.

async function deleteImage(src) {
  if (!isBlogBlobUrl(src) || !blobToken()) return;
  try {
    await del(src, { token: blobToken() });
  } catch (error) {
    console.error("Deleting a cover photo failed", error?.message);
  }
}

// [{ heading, body }] from the editor → [{ heading?, paragraphs }]. A blank
// line in the body starts a new paragraph. Empty sections are dropped.
function readSections(json) {
  let list;
  try {
    list = JSON.parse(String(json ?? "[]"));
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list
    .map((section) => {
      const heading = String(section?.heading ?? "").trim().slice(0, 200);
      const paragraphs = String(section?.body ?? "")
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
        .filter(Boolean);
      return heading ? { heading, paragraphs } : { paragraphs };
    })
    .filter((section) => section.paragraphs.length > 0);
}

// Creates or updates a post. Returns { error, fieldErrors } for the editor to
// show, or goes back to the post list when saved.
export async function savePost(_previous, formData) {
  await requireRole("doctor");

  const id = Number(formData.get("id")) || null;
  const title = String(formData.get("title") ?? "").trim();
  const slug = makeSlug(formData.get("slug") || title);
  // An empty value is "None": the post belongs to no field.
  const field = String(formData.get("field") ?? "") || null;
  const author = String(formData.get("author") ?? "").trim() || null;
  const excerpt = String(formData.get("excerpt") ?? "").trim().replace(/\s+/g, " ");
  const publishedInput = String(formData.get("publishedAt") ?? "");
  const sections = readSections(formData.get("sections"));
  const sample = formData.get("sample") === "on";
  const imageSrc = String(formData.get("imageSrc") ?? "").trim() || null;
  const imageAlt = String(formData.get("imageAlt") ?? "").trim() || null;

  const existing = id ? await findPost(id) : null;
  if (id && !existing) return { error: "This post no longer exists. It may have been deleted." };

  const fieldErrors = {};
  if (title.length < 3 || title.length > 200) fieldErrors.title = "Give the post a title (3 to 200 characters).";
  if (slug.length < 3) fieldErrors.slug = "The web address needs at least 3 letters or numbers.";
  if (field && !(await fieldExists(field))) fieldErrors.field = "This field was removed. Choose another, or None.";
  if (author && author.length > 100) fieldErrors.author = "Keep the author's name under 100 characters.";
  if (excerpt.length < 10 || excerpt.length > 400) fieldErrors.excerpt = "Write a short summary (10 to 400 characters).";
  const publishedAt = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(publishedInput) ? `${publishedInput}:00+05:30` : null;
  if (!publishedAt || Number.isNaN(Date.parse(publishedAt))) fieldErrors.publishedAt = "Choose the publish date and time.";
  if (sections.length === 0) fieldErrors.sections = "Write at least one paragraph.";
  // A photo is either the one the post already has (the sample posts use photos
  // kept with the site) or one just uploaded to the Blob store.
  if (imageSrc && imageSrc !== existing?.image?.src && !isBlogBlobUrl(imageSrc)) {
    fieldErrors.image = "Upload the photo again.";
  }
  if (imageSrc && !imageAlt) fieldErrors.imageAlt = "Describe the photo in a few words, for people who can't see it.";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const post = { slug, title, field, author, excerpt, imageSrc, imageAlt: imageSrc ? imageAlt : null, sections, sample, publishedAt };
  try {
    if (existing) await updatePost(id, post);
    else await insertPost(post);
  } catch (error) {
    if (error?.code === UNIQUE_VIOLATION) {
      return { fieldErrors: { slug: "Another post already uses this web address. Change it slightly." } };
    }
    console.error("Saving a post failed", error?.code ?? error?.message);
    return { error: "The post could not be saved. Please try again." };
  }

  // The old photo was replaced or removed: delete it from the store.
  if (existing?.image?.src && existing.image.src !== imageSrc) await deleteImage(existing.image.src);
  updateTag(POSTS_TAG);
  redirect(`/manage/doctor?saved=${encodeURIComponent(slug)}`);
}

export async function deletePost(formData) {
  await requireRole("doctor");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return;
  const removed = await removePost(id);
  if (removed?.image_src) await deleteImage(removed.image_src);
  updateTag(POSTS_TAG);
  redirect("/manage/doctor?deleted=1");
}

// A photo uploaded in the editor and then removed or replaced before the post
// was saved. Deleted from the store unless a saved post uses it.
export async function discardUpload(src) {
  await requireRole("doctor");
  if (!isBlogBlobUrl(src) || (await imageInUse(src))) return;
  await deleteImage(src);
}

// The badge colour for a new field: the hue furthest from those in use.
function freeHue(used) {
  if (!used.length) return 176;
  let best = 0;
  let bestGap = -1;
  for (let hue = 0; hue < 360; hue += 6) {
    const gap = Math.min(...used.map((other) => Math.min(Math.abs(hue - other), 360 - Math.abs(hue - other))));
    if (gap > bestGap) {
      best = hue;
      bestGap = gap;
    }
  }
  return best;
}

function readLabel(formData) {
  return String(formData.get("label") ?? "").trim().replace(/\s+/g, " ");
}

function checkLabel(label) {
  if (label.length < 2 || label.length > 40) return "Give the field a name (2 to 40 characters).";
  if (!makeSlug(label)) return "Use letters or numbers in the name.";
  if (label.toLowerCase() === "none") return "“None” is already the choice for posts without a field.";
  return null;
}

// A key no field has yet. A field keeps its key when renamed, so a new field
// may need a number added: "crps-2".
function freeKey(label, fields) {
  const base = makeSlug(label);
  const taken = new Set(fields.map((field) => field.key));
  let key = base;
  for (let n = 2; taken.has(key); n += 1) key = `${base}-${n}`;
  return key;
}

export async function addField(_previous, formData) {
  await requireRole("doctor");
  const label = readLabel(formData);
  const invalid = checkLabel(label);
  if (invalid) return { error: invalid };

  const fields = await listFields();
  if (fields.some((field) => field.label.toLowerCase() === label.toLowerCase())) {
    return { error: `There is already a field called “${label}”.` };
  }
  const key = freeKey(label, fields);
  try {
    await insertField({ key, label, hue: freeHue(fields.map((field) => field.hue)) });
  } catch (error) {
    if (error?.code === UNIQUE_VIOLATION) return { error: `There is already a field called “${label}”.` };
    console.error("Adding a field failed", error?.code ?? error?.message);
    return { error: "The field could not be added. Please try again." };
  }
  updateTag(POSTS_TAG);
  refresh();
  return { ok: true, label };
}

export async function updateField(_previous, formData) {
  await requireRole("doctor");
  const key = String(formData.get("key") ?? "");
  const label = readLabel(formData);
  const invalid = checkLabel(label);
  if (invalid) return { error: invalid };

  const fields = await listFields();
  if (fields.some((field) => field.key !== key && field.label.toLowerCase() === label.toLowerCase())) {
    return { error: `There is already a field called “${label}”.` };
  }
  try {
    if (!(await renameField(key, label))) return { error: "This field no longer exists. It may have been removed." };
  } catch (error) {
    if (error?.code === UNIQUE_VIOLATION) return { error: `There is already a field called “${label}”.` };
    console.error("Renaming a field failed", error?.code ?? error?.message);
    return { error: "The field could not be renamed. Please try again." };
  }
  updateTag(POSTS_TAG);
  refresh();
  return { ok: true, label };
}

// Removes a field. Its posts stay on the blog, with no field ("None").
export async function deleteField(key) {
  await requireRole("doctor");
  let moved;
  try {
    moved = await removeField(String(key ?? ""));
  } catch (error) {
    console.error("Removing a field failed", error?.code ?? error?.message);
    return { error: "The field could not be removed. Please try again." };
  }
  if (moved === null) return { error: "This field no longer exists. It may have been removed already." };
  updateTag(POSTS_TAG);
  refresh();
  return { ok: true, moved };
}
