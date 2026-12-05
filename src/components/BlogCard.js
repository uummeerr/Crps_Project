import "@/app/blog.css";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, FileText } from "lucide-react";
import NewBadge from "./NewBadge";

// Nothing for a post with no field ("None").
export function FieldBadge({ label, hue }) {
  if (!label) return null;
  return (
    <span className="badge" style={{ "--h": hue }}>
      {label}
    </span>
  );
}

// Date, time and reading time, each with its icon. Used at the top of an article.
export function PostMeta({ post }) {
  return (
    <>
      <span>
        <CalendarDays aria-hidden="true" />
        {post.date}
      </span>
      <span>
        <Clock aria-hidden="true" />
        {post.time}
      </span>
      <span>{post.minutes} min read</span>
    </>
  );
}

// One post, as a card that links to its article.
//   order      staggers the entrance of cards in a grid
// Styles are in app/blog.css.
export default function BlogCard({ post, order = 0 }) {
  const byline = post.sample ? "Sample article" : post.author && `Written by ${post.author}`;

  return (
    <Link
      className="post"
      href={`/blog/${post.slug}`}
      prefetch
      style={{ "--h": post.hue, "--n": order }}
    >
      <span className="post-thumb" aria-hidden="true">
        {post.image ? (
          <Image src={post.image.src} alt="" fill sizes="(max-width: 760px) 48px, 64px" />
        ) : (
          <FileText />
        )}
      </span>
      <div className="post-body">
        <h3>{post.title}</h3>
        <div className="post-meta">
          <NewBadge publishedAt={post.publishedAt} />
          <FieldBadge label={post.fieldLabel} hue={post.hue} />
          {byline ? <span>{byline}</span> : null}
          <time dateTime={post.publishedAt}>{post.date}</time>
        </div>
      </div>
      <span className="post-go">
        View
        <ArrowRight aria-hidden="true" />
      </span>
    </Link>
  );
}
