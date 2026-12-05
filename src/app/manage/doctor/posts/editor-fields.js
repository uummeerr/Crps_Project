import "server-only";
import { listFields } from "@/lib/posts-admin";

// The fields (topics) a post can belong to, as options for the editor.
export async function editorFields() {
  return (await listFields()).map(({ key, label }) => ({ key, label }));
}
