import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import { requireRole } from "@/lib/auth";
import { blobConfigured } from "@/lib/blob";
import { findPost } from "@/lib/posts-admin";
import { editorFields } from "../editor-fields";
import PostEditor from "../PostEditor";

export const metadata = { title: "Edit post" };

export default function EditPostPage({ searchParams }) {
  return (
    <PageTransition>
      <PageHeader className="page-head-compact manage-head" title="Edit post." accent="post." />
      <section className="section white tight">
        <div className="wrap">
          <Suspense fallback={<p className="manage-muted">Loading…</p>}>
            <EditPost searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PageTransition>
  );
}

// "2026-11-20T09:30" in India time, for the date and time box.
function toIndiaInput(iso) {
  const shifted = new Date(new Date(iso).getTime() + 330 * 60 * 1000);
  return shifted.toISOString().slice(0, 16);
}

async function EditPost({ searchParams }) {
  await requireRole("doctor");
  const id = Number((await searchParams).id);
  const post = Number.isInteger(id) && id > 0 ? await findPost(id) : null;
  if (!post) notFound();
  return (
    <PostEditor
      post={post}
      defaultPublishedAt={toIndiaInput(post.publishedAt)}
      fields={await editorFields()}
      canUpload={blobConfigured()}
    />
  );
}
