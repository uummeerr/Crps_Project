"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { discardUpload } from "../actions";

// The cover photo in the post editor. A chosen photo is uploaded straight from
// the browser to Vercel Blob (any size; see ../upload/route.js) and shown
// here. Its address is sent with the post when it is saved.
//
//   src       the photo shown now ("" for none)
//   savedSrc  the photo the saved post has, so it is only deleted on save

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MULTIPART_FROM = 8 * 1024 * 1024;

export default function CoverPhoto({ src, savedSrc, onChange, onUploading, nameHint, canUpload, error, errorId }) {
  const [progress, setProgress] = useState(null);
  const [message, setMessage] = useState("");

  // Photos uploaded in this editor but not saved with the post are deleted when
  // they are replaced or removed, so they don't pile up in the store.
  function forget(url) {
    if (url && url !== savedSrc) discardUpload(url).catch(() => {});
  }

  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) {
      setMessage("Use a JPEG, PNG, WebP, AVIF or GIF photo.");
      return;
    }
    setMessage("");
    setProgress(0);
    onUploading(true);
    const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    try {
      const blob = await upload(`blog/${nameHint || "cover"}.${extension}`, file, {
        access: "public",
        handleUploadUrl: "/manage/doctor/upload",
        multipart: file.size > MULTIPART_FROM,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      forget(src);
      onChange(blob.url);
    } catch (uploadError) {
      setMessage(uploadError?.message?.replace(/^Vercel Blob: /, "") || "The photo could not be uploaded. Please try again.");
    } finally {
      setProgress(null);
      onUploading(false);
    }
  }

  function remove() {
    forget(src);
    onChange("");
  }

  const uploading = progress !== null;
  const shownError = message || error;

  return (
    <div className="cover-photo" aria-busy={uploading}>
      <span className="editor-label" id="post-image-label">
        Cover photo (optional)
      </span>
      <input type="hidden" name="imageSrc" value={src} />

      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="editor-cover-preview" />
      ) : null}

      {uploading ? (
        <div className="upload-progress" role="status">
          <progress max={100} value={progress} aria-labelledby="post-image-label" />
          <small>Uploading… {progress}%</small>
        </div>
      ) : canUpload ? (
        <div className="cover-actions">
          <label className="btn btn-light btn-small" htmlFor="post-image">
            {src ? <RefreshCw aria-hidden="true" /> : <ImagePlus aria-hidden="true" />}
            {src ? "Replace photo" : "Choose a photo"}
          </label>
          <input
            id="post-image"
            className="visually-hidden"
            type="file"
            accept={TYPES.join(",")}
            onChange={choose}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={shownError ? errorId : "post-image-hint"}
          />
          {src ? (
            <button type="button" className="icon-btn danger" onClick={remove}>
              <Trash2 aria-hidden="true" />
              Remove photo
            </button>
          ) : null}
        </div>
      ) : (
        <small className="manage-muted">Photo uploads are not set up yet.</small>
      )}

      {shownError ? (
        <small id={errorId} className="field-error">
          {shownError}
        </small>
      ) : (
        <small id="post-image-hint" className="manage-muted">
          {!src && savedSrc
            ? "The photo will be removed when you save."
            : "Any size. JPEG, PNG, WebP, AVIF or GIF. A wide (16:9) photo fits best."}
        </small>
      )}
    </div>
  );
}
