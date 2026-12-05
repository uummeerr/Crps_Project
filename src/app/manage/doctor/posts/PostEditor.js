"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { makeSlug } from "@/lib/slug";
import { savePost } from "../actions";
import CoverPhoto from "./CoverPhoto";
import Spinner from "@/components/Spinner";

// The form for writing or editing one blog post. The article is a list of
// sections, each with an optional heading and its paragraphs; a blank line
// in the text starts a new paragraph. The first section usually has no
// heading, and its first paragraph is shown larger as the opening.

let nextKey = 0;
const blankSection = () => ({ key: nextKey++, heading: "", body: "" });

function toEditorSections(sections) {
  if (!sections?.length) return [blankSection()];
  return sections.map((section) => ({
    key: nextKey++,
    heading: section.heading ?? "",
    body: section.paragraphs.join("\n\n"),
  }));
}

export default function PostEditor({ post, defaultPublishedAt, fields, canUpload }) {
  const [state, formAction, saving] = useActionState(savePost, null);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  // "" is "None": the post belongs to no field.
  const [field, setField] = useState(post ? (post.field ?? "") : (fields[0]?.key ?? ""));
  const [author, setAuthor] = useState(post?.author ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [publishedAt, setPublishedAt] = useState(defaultPublishedAt);
  const [imageAlt, setImageAlt] = useState(post?.image?.alt ?? "");
  const [imageSrc, setImageSrc] = useState(post?.image?.src ?? "");
  const [uploading, setUploading] = useState(false);
  const [sample, setSample] = useState(Boolean(post?.sample));
  const [sections, setSections] = useState(() => toEditorSections(post?.sections));

  // An error stays shown until its field is changed.
  const [fixed, setFixed] = useState({ state: null, names: [] });
  const fixedNames = fixed.state === state ? fixed.names : [];
  const errors = Object.fromEntries(
    Object.entries(state?.fieldErrors ?? {}).filter(([name]) => !fixedNames.includes(name)),
  );
  function markFixed(name) {
    if (!name) return;
    setFixed((current) => ({ state, names: [...(current.state === state ? current.names : []), name] }));
  }
  const shownSlug = slugEdited ? slug : makeSlug(title);

  // Sent by hand rather than with <form action>, so a failed attempt doesn't
  // reset the form and clear what was chosen.
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  function updateSection(index, change) {
    setSections((list) => list.map((section, at) => (at === index ? { ...section, ...change } : section)));
  }
  function moveSection(index, by) {
    setSections((list) => {
      const next = [...list];
      const [moved] = next.splice(index, 1);
      next.splice(index + by, 0, moved);
      return next;
    });
  }
  function removeSection(index) {
    setSections((list) => (list.length > 1 ? list.filter((_, at) => at !== index) : [blankSection()]));
  }

  function errorProps(name) {
    return errors[name] ? { "aria-invalid": true, "aria-describedby": `post-${name}-error` } : {};
  }
  function errorText(name) {
    return errors[name] ? (
      <small id={`post-${name}-error`} className="field-error">
        {errors[name]}
      </small>
    ) : null;
  }

  return (
    <form
      className="editor"
      onSubmit={submit}
      onInput={(event) => markFixed(event.target.name || event.target.dataset.field)}
      noValidate
    >
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <input
        type="hidden"
        name="sections"
        value={JSON.stringify(sections.map(({ heading, body }) => ({ heading, body })))}
      />

      <div className="editor-top">
        <Link className="link" href="/manage/doctor">
          ← All posts
        </Link>
        {post ? (
          <Link className="link" href={`/blog/${post.slug}`} target="_blank">
            View on the blog
          </Link>
        ) : null}
      </div>

      {Object.keys(errors).length ? (
        <p className="form-error" role="alert">
          Some details need fixing. They are marked below.
        </p>
      ) : null}
      {state?.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="editor-grid">
        <div className="editor-main">
          <div className="field">
            <label htmlFor="post-title">Title</label>
            <input id="post-title" name="title" required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} {...errorProps("title")} />
            {errorText("title")}
          </div>

          <div className="field">
            <label htmlFor="post-excerpt">Summary</label>
            <textarea id="post-excerpt"
              name="excerpt"
              required
              rows={3}
              maxLength={400}
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              {...errorProps("excerpt")}
            />
            <small>One or two sentences. Shown under the title, on the blog card and in search results.</small>
            {errorText("excerpt")}
          </div>

          <fieldset className="editor-sections">
            <legend>Article</legend>
            {errorText("sections")}
            {sections.map((section, index) => (
              <div className="editor-section" key={section.key}>
                <div className="editor-section-head">
                  <strong>Section {index + 1}</strong>
                  <div className="editor-section-tools">
                    <button type="button" className="icon-btn" onClick={() => moveSection(index, -1)} disabled={index === 0}>
                      <ArrowUp aria-hidden="true" />
                      <span className="visually-hidden">Move section {index + 1} up</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => moveSection(index, 1)}
                      disabled={index === sections.length - 1}
                    >
                      <ArrowDown aria-hidden="true" />
                      <span className="visually-hidden">Move section {index + 1} down</span>
                    </button>
                    <button type="button" className="icon-btn danger" onClick={() => removeSection(index)}>
                      <Trash2 aria-hidden="true" />
                      <span className="visually-hidden">Remove section {index + 1}</span>
                    </button>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor={`section-${section.key}-heading`}>Heading {index === 0 ? "(usually left empty for the opening)" : "(optional)"}</label>
                  <input id={`section-${section.key}-heading`}
                    data-field="sections"
                    value={section.heading}
                    maxLength={200}
                    onChange={(event) => updateSection(index, { heading: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor={`section-${section.key}-body`}>Text</label>
                  <textarea id={`section-${section.key}-body`}
                    data-field="sections"
                    rows={8}
                    value={section.body}
                    onChange={(event) => updateSection(index, { body: event.target.value })}
                  />
                  <small>Leave a blank line between paragraphs.</small>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-light btn-small" onClick={() => setSections((list) => [...list, blankSection()])}>
              <Plus aria-hidden="true" />
              Add section
            </button>
          </fieldset>
        </div>

        <aside className="editor-side">
          <div className="field">
            <label htmlFor="post-field">Field</label>
            <select id="post-field" name="field" value={field} onChange={(event) => setField(event.target.value)} {...errorProps("field")}>
              <option value="">None</option>
              {fields.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
            {errorText("field")}
          </div>

          <div className="field">
            <label htmlFor="post-publishedAt">Publish date and time (IST)</label>
            <input id="post-publishedAt"
              type="datetime-local"
              name="publishedAt"
              required
              value={publishedAt}
              onChange={(event) => setPublishedAt(event.target.value)}
              {...errorProps("publishedAt")}
            />
            {errorText("publishedAt")}
          </div>

          <div className="field">
            <label htmlFor="post-author">Author (optional)</label>
            <input id="post-author" name="author" maxLength={100} value={author} onChange={(event) => setAuthor(event.target.value)} {...errorProps("author")} />
            {errorText("author")}
          </div>

          <div className="field">
            <label htmlFor="post-slug">Web address</label>
            <input id="post-slug"
              name="slug"
              maxLength={90}
              value={shownSlug}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(event.target.value);
              }}
              {...errorProps("slug")}
            />
            <small>/blog/{makeSlug(shownSlug) || "…"}</small>
            {errorText("slug")}
          </div>

          <div className="editor-cover">
            <CoverPhoto
              src={imageSrc}
              savedSrc={post?.image?.src ?? ""}
              onChange={(src) => {
                markFixed("image");
                setImageSrc(src);
              }}
              onUploading={setUploading}
              nameHint={shownSlug}
              canUpload={canUpload}
              error={errors.image}
              errorId="post-image-error"
            />
            {imageSrc ? (
              <div className="field">
                <label htmlFor="post-imageAlt">Photo description</label>
                <input id="post-imageAlt" name="imageAlt" maxLength={200} value={imageAlt} onChange={(event) => setImageAlt(event.target.value)} {...errorProps("imageAlt")} />
                <small>A few words saying what the photo shows, for people who can&apos;t see it.</small>
                {errorText("imageAlt")}
              </div>
            ) : null}
          </div>

          {post?.sample ? (
            <label className="check">
              <input type="checkbox" name="sample" checked={sample} onChange={(event) => setSample(event.target.checked)} />
              Mark as a sample article
            </label>
          ) : null}

          <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
            {saving ? "Saving…" : uploading ? "Wait for the photo…" : post ? "Save changes" : "Publish post"}
            <span className="btn-dot" aria-hidden="true">
              {saving || uploading ? <Spinner /> : <ArrowUpRight />}
            </span>
          </button>
        </aside>
      </div>
    </form>
  );
}
