import { Suspense } from "react";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import { requireRole } from "@/lib/auth";
import { blobConfigured } from "@/lib/blob";
import { indiaNow } from "@/lib/slots";
import { editorFields } from "../editor-fields";
import PostEditor from "../PostEditor";

export const metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <PageTransition>
      <PageHeader className="page-head-compact manage-head" title="New post." accent="post." />
      <section className="section white tight">
        <div className="wrap">
          <Suspense fallback={<p className="manage-muted">Loading…</p>}>
            <NewPost />
          </Suspense>
        </div>
      </section>
    </PageTransition>
  );
}

async function NewPost() {
  await requireRole("doctor");
  const now = indiaNow();
  const time = `${String(Math.floor(now.minute / 60)).padStart(2, "0")}:${String(now.minute % 60).padStart(2, "0")}`;
  return (
    <PostEditor
      post={null}
      defaultPublishedAt={`${now.date}T${time}`}
      fields={await editorFields()}
      canUpload={blobConfigured()}
    />
  );
}
