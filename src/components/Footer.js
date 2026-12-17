import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { pages, site } from "@/content/site";

const moreLinks = pages.filter(({ href }) => href === "/blog" || href === "/contact");

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link className="brand" href="/" aria-label={`${site.clinic.name}, home`}>
              <span className="brand-mark logo">
                <Image src="/images/relief-pain-services-logo.png" alt="" width={56} height={56} />
              </span>
              <span className="brand-text">
                {site.clinic.name}
                <small>{site.clinic.role}</small>
              </span>
            </Link>
            <p>{site.tagline}</p>
            <nav className="footer-more" aria-label="Footer">
              <ul>
                {moreLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="footer-contact">
            <h2>Contact</h2>
            {/* WhatsApp and Twitter paths are from Simple Icons 9.21.0. */}
            <ul>
              <li>
                <a href={site.whatsappHref} aria-label={`WhatsApp ${site.phoneDisplay}`} title="WhatsApp">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} aria-label={`Email ${site.email}`} title="Email">
                  <Mail aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={site.twitter} aria-label="Twitter" title="Twitter">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21.543 7.104c.015.211.015.423.015.636 0 6.507-4.954 14.01-14.01 14.01v-.003A13.94 13.94 0 0 1 0 19.539a9.88 9.88 0 0 0 7.287-2.041 4.93 4.93 0 0 1-4.6-3.42 4.916 4.916 0 0 0 2.223-.084A4.926 4.926 0 0 1 .96 9.167v-.062a4.887 4.887 0 0 0 2.235.616A4.928 4.928 0 0 1 1.67 3.148 13.98 13.98 0 0 0 11.82 8.292a4.929 4.929 0 0 1 8.39-4.49 9.868 9.868 0 0 0 3.128-1.196 4.941 4.941 0 0 1-2.165 2.724A9.828 9.828 0 0 0 24 4.555a10.019 10.019 0 0 1-2.457 2.549z" />
                  </svg>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <strong>© {site.clinic.name}, {site.city}</strong>
          <Link href="/media-credits">Media credits</Link>
          <span>Information on this site is educational and does not replace medical advice.</span>
        </div>

        <a className="footer-credit" href="https://www.blumargins.com/" target="_blank" rel="noopener noreferrer">
          <Image src="/images/blumargins-logo.png" alt="BluMargins Technologies" width={288} height={122} />
          <span>
            Designed and Developed by <strong>BluMargins Technologies</strong>
          </span>
        </a>
      </div>
    </footer>
  );
}
