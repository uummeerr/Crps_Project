import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Headline from "./Headline";

// Header with a large title and optional breadcrumb and intro. `photo` is shown
// beside the title.
export default function PageHeader({ id, crumb, title, accent, photo, afterTitle, intro, className, children }) {
  const heading = (
    <h1 className="words" data-load>
      <Headline text={title} accent={accent} />
    </h1>
  );
  const text = (
    <div>
      {crumb ? (
        <nav className="crumbs" aria-label="Breadcrumb" data-load>
          <Link href="/">Home</Link>
          <ChevronRight aria-hidden="true" />
          <span aria-current="page">{crumb}</span>
        </nav>
      ) : null}
      {photo ? (
        <div className="title-row">
          {photo}
          {heading}
        </div>
      ) : (
        heading
      )}
      {afterTitle}
      {intro ? (
        <p className="lead" data-load style={{ "--d": "260ms" }}>
          {intro}
        </p>
      ) : null}
      {children}
    </div>
  );

  return (
    <header id={id} className={className ? `page-head ${className}` : "page-head"}>
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="dots" aria-hidden="true" />
      <div className="wrap">{text}</div>
    </header>
  );
}
