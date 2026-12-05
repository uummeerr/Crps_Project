import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Pencil, Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import { requireRole } from "@/lib/auth";
import { countPostsWithoutField, listAllPosts, listFields } from "@/lib/posts-admin";
import StaffBar from "../StaffBar";
import DeletePostButton from "./DeletePostButton";
import FieldsManager from "./FieldsManager";

export const metadata = { title: "Blog posts" };

const published = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export default function DoctorPage({ searchParams }) {
  return (
    <PageTransition>
      <PageHeader
        className="page-head-compact manage-head"
        title="Blog posts."
        accent="posts."
        intro="Write, edit and delete the articles on the blog. Changes appear on the site as soon as you save."
      />
      <section className="section white tight">
        <div className="wrap">
          <Suspense fallback={<p className="manage-muted">Loading posts…</p>}>
            <Posts searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PageTransition>
  );
}

async function Posts({ searchParams }) {
  await requireRole("doctor");
  const [{ saved, deleted }, posts, fields, postsWithoutField] = await Promise.all([
    searchParams,
    listAllPosts(),
    listFields(),
    countPostsWithoutField(),
  ]);

  return (
    <>
      <StaffBar role="doctor">
        <Link className="btn btn-primary btn-small" href="/manage/doctor/posts/new">
          <Plus aria-hidden="true" />
          New post
        </Link>
      </StaffBar>

      {saved ? (
        <p className="form-note" role="status">
          Saved. <Link href={`/blog/${saved}`}>View the post on the blog</Link>.
        </p>
      ) : null}
      {deleted ? (
        <p className="form-note" role="status">
          The post was deleted.
        </p>
      ) : null}

      {posts.length === 0 ? (
        <p className="manage-empty">No posts yet. Use “New post” to write the first one.</p>
      ) : (
        <div className="manage-table-wrap">
          <table className="manage-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Field</th>
                <th scope="col">Published</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <th scope="row" data-label="Title">
                    {post.title}
                    {post.sample ? <span className="sample">Sample</span> : null}
                  </th>
                  <td data-label="Field">{post.fieldLabel ?? <span className="manage-muted">None</span>}</td>
                  <td data-label="Published">{published.format(new Date(post.publishedAt))}</td>
                  <td>
                    <div className="row-actions">
                      <Link className="icon-btn" href={`/blog/${post.slug}`} target="_blank">
                        <ArrowUpRight aria-hidden="true" />
                        View
                      </Link>
                      <Link className="icon-btn" href={`/manage/doctor/posts/edit?id=${post.id}`}>
                        <Pencil aria-hidden="true" />
                        Edit
                      </Link>
                      <DeletePostButton id={post.id} title={post.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FieldsManager fields={fields} postsWithoutField={postsWithoutField} />
    </>
  );
}
