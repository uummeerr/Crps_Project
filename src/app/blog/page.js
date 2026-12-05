import BlogList from "@/components/BlogList";
import { getFields, getPosts, toCard } from "@/lib/blog";
import PageTransition from "@/components/chrome/PageTransition";

export const metadata = {
  title: "Blog: writing on pain and its treatment",
  description:
    "Articles on pain medicine, CRPS, neuromodulation and rehabilitation, filterable by field.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const [posts, fields] = await Promise.all([getPosts(), getFields()]);

  return (
    <PageTransition>
      <BlogList posts={posts.map(toCard)} fields={fields} />
    </PageTransition>
  );
}
