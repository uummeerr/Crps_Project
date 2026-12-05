import "server-only";

// The Vercel Blob store that holds blog cover photos.
//
// Every call uses the store's read-write token (BLOB_READ_WRITE_TOKEN). It
// works the same on Vercel and on a laptop, and it is required for photos
// that the doctor's browser uploads straight to the store (no size limit).
// The token is in the store's page on vercel.com → Storage → the store →
// ".env.local" tab.

export function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN || undefined;
}

export function blobConfigured() {
  return Boolean(blobToken());
}

// True for a photo stored in a public Vercel Blob store under blog/.
export function isBlogBlobUrl(src) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com") && url.pathname.startsWith("/blog/");
  } catch {
    return false;
  }
}
