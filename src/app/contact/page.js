import Image from "next/image";
import { ArrowUpRight, CalendarClock, Mail, MessageCircle, Phone } from "lucide-react";
import Headline from "@/components/Headline";
import PageHeader from "@/components/PageHeader";
import { site } from "@/content/site";
import PageTransition from "@/components/chrome/PageTransition";

export const metadata = {
  title: "Contact and consultations",
  description:
    "Book a consultation with Dr Tariq Tramboo at Relief Pain Clinic, Srinagar, by WhatsApp, phone or email.",
  alternates: { canonical: "/contact" },
};

const channels = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: site.phoneDisplay,
    note: "The quickest way to send reports and photos.",
    href: site.whatsappHref,
  },
  {
    icon: Phone,
    label: "Call",
    value: site.phoneDisplay,
    note: "For appointments in Srinagar.",
    href: site.phoneHref,
  },
  {
    icon: Mail,
    label: "Email",
    value: site.email,
    note: "For detailed histories and workshop enquiries.",
    href: `mailto:${site.email}`,
  },
  {
    icon: CalendarClock,
    label: "Remote Expertise",
    value: "Book a Call",
    note: "Request available dates and times in India Standard Time (IST, UTC+5:30).",
    href: `${site.whatsappHref}?text=${encodeURIComponent("I'd like to book a remote consultation. Could you share the available dates and times in India Standard Time (IST)?")}`,
  },
];

export default function ContactPage() {
  return (
    <PageTransition>
      <PageHeader
        className="page-head-compact contact-head"
        title="Book a consultation."
        accent="consultation."
        intro={`${site.shortName} sees patients at ${site.practice.name} in Srinagar and offers remote consultations worldwide. Send a short history and any reports by WhatsApp or email so he can review your case and advise on next steps.`}
      />

      <section className="section white tight" aria-labelledby="contact-details-title">
        <div className="wrap grid-2 contact-layout">
          <div className="contact-panel">
            <h2 id="contact-details-title" className="words contact-title">
              <Headline text="Contact details and clinic location." accent="clinic location" />
            </h2>
            <ul className="contact-details" aria-label="Contact options" data-stagger>
              {channels.map(({ icon: Icon, label, value, note, href }) => (
                <li key={label}>
                  <a className="card contact-card" href={href}>
                    <span className="icon-badge" aria-hidden="true">
                      <Icon />
                    </span>
                    <div>
                      <span className="tag">{label}</span>
                      <span className="contact-value">{value}</span>
                      <p>{note}</p>
                    </div>
                    <ArrowUpRight className="contact-arrow" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <figure className="photo" data-reveal style={{ "--d": "120ms" }}>
            <Image
              src="/images/relief-pain-clinic.png"
              alt="Building entrance with a Relief Pain Clinic sign"
              fill
              loading="eager"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1304px) 57vw, 700px"
            />
            <figcaption className="photo-text">
              <h3>{site.practice.name}</h3>
              <p>{site.practice.location}</p>
            </figcaption>
          </figure>
        </div>
      </section>
    </PageTransition>
  );
}
