// Turns a title into the last part of a post's web address:
// "Why early treatment matters" → "why-early-treatment-matters".
// Used by the editor as you type and again on the server when saving.
export function makeSlug(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");
}
