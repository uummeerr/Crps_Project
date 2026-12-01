import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import Headline from "@/components/Headline";
import ContactCta from "@/components/ContactCta";
import { overview, courses } from "@/content/workshops";
import PageTransition from "@/components/chrome/PageTransition";
import "./workshops.css";

export const metadata = {
  title: "Pain procedure workshops for physicians",
  description:
    "Hands-on workshops in basic and advanced pain procedures under ultrasound and C-arm guidance, directed by Dr Tariq Tramboo.",
  alternates: { canonical: "/workshops" },
};

export default function WorkshopsPage() {
  return (
    <PageTransition>
      <PageHeader
        className="workshop-hero"
        title="Hands-on procedure workshops."
        accent="workshops"
        afterTitle={(
          <ul className="chips workshop-procedures" aria-label="Workshop procedures" data-stagger>
            {overview.covers.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        intro={overview.intro}
      />

      <section id="past" className="section white tight workshop-history" aria-labelledby="past-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="past-title" className="words">
              <Headline text="Where we have taught." accent="taught" />
            </h2>
            <p data-reveal>Get in touch for upcoming workshop dates.</p>
          </div>
          <div className="grid-2 workshop-courses" data-stagger>
            {courses.map((course) => (
              <article className="card workshop-course" key={course.city}>
                <div className="workshop-course-media">
                  {course.images.map(({ src, alt, position, caption }) => (
                    <figure key={src}>
                      <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes={course.images.length > 1 ? "(max-width: 760px) 50vw, 310px" : "(max-width: 760px) 100vw, 620px"}
                        style={{ objectPosition: position }}
                      />
                      {caption ? <figcaption className="sample">{caption}</figcaption> : null}
                    </figure>
                  ))}
                </div>
                <div className="workshop-course-details">
                  <h3>{course.title}</h3>
                  <span className="tag">{course.city} · {course.dates}</span>
                  <p>{course.venue}</p>
                  <ul>
                    {course.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                  <div className="workshop-course-fee">
                    <span>Past course fee</span>
                    <strong>{course.fee}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactCta
        eyebrow={null}
        title="Ask about the next course."
        accent="next course"
        text="Send a message on WhatsApp or email for upcoming dates, faculty and fees."
      />
    </PageTransition>
  );
}
