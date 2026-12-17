import Image from "next/image";
import {
  ArrowDown,
  AtSign,
  Droplets,
  HandHeart,
  Mail,
  MessageCircle,
  Phone,
  Syringe,
  Waves,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Section from "@/components/Section";
import Headline from "@/components/Headline";
import Journey from "@/components/Journey";
import Progress from "@/components/fx/Progress";
import {
  types,
  questions,
  sourceNote,
} from "@/content/crps";
import { featured, advanced, otherOptions } from "@/content/treatments";
import { journey } from "@/content/journey";
import { doctor } from "@/content/doctor";
import { site } from "@/content/site";
import { getAvatar } from "@/lib/avatar";
import { stock } from "@/content/stock";
import PageTransition from "@/components/chrome/PageTransition";
import ExpertiseNav from "./ExpertiseNav";
import DoctorShowcase from "./DoctorShowcase";
import "./expertise.css";

export const metadata = {
  title: "Expertise: chronic pain, CRPS and neuromodulation",
  description:
    "What Dr Tariq Tramboo treats and how: Complex Regional Pain Syndrome, spinal cord stimulation, neuromodulation, nerve blocks and rehabilitation.",
  alternates: { canonical: "/expertise" },
};

const sections = [
  { href: "#doctor", label: "The doctor" },
  { href: "#crps", label: "CRPS" },
  { href: "#symptoms", label: "Symptoms" },
  { href: "#options", label: "Other options" },
  { href: "#pain-journey", label: "Pain journey" },
  { href: "#treatments", label: "Services" },
  { href: "#questions", label: "FAQs" },
  { href: "#with-patients", label: "With patients" },
];
const doctorIntroduction =
  "Pain physician in Srinagar, Kashmir, course director for hands-on procedure workshops, and chair of SpineLoop International.";
const doctorLinks = [
  { icon: MessageCircle, label: "WhatsApp", href: site.whatsappHref },
  { icon: Phone, label: "Call", href: site.phoneHref },
  { icon: Mail, label: "Email", href: `mailto:${site.email}` },
  { icon: AtSign, label: "Twitter", href: site.twitter },
];
const typeNumerals = ["I", "II", "N"];
const treatmentIcons = [Waves, Syringe, Droplets, HandHeart];

export default function ExpertisePage() {
  const avatar = getAvatar();

  return (
    <PageTransition>
      <PageHeader
        id="doctor"
        className="expertise-head"
        title={doctor.name}
        accent="Tramboo"
        photo={
          <span className="doctor-photo" data-load>
            <Image src={avatar.src} alt="Portrait of Dr Tariq Tramboo" fill sizes="80px" loading="eager" style={{ objectPosition: avatar.position }} />
          </span>
        }
        intro={doctorIntroduction}
      >
        <ul className="creds" data-stagger>
          {doctor.credentials.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="pill-links" data-reveal style={{ marginTop: 30 }}>
          {doctorLinks.map(({ icon: Icon, label, href }) => (
            <a className="pill-link" key={label} href={href}>
              <Icon aria-hidden="true" />
              {label}
            </a>
          ))}
        </div>
      </PageHeader>
      <ExpertiseNav sections={sections} />
      <DoctorShowcase />

      <section id="crps" className="section white" aria-labelledby="crps-title">
        <div className="wrap">
          <div className="crps-opening">
            <div className="crps-intro">
              <h2 id="crps-title" className="words">
                <Headline text="Complex Regional Pain Syndrome." accent="Pain Syndrome" />
              </h2>
              <p data-reveal>
                CRPS causes lasting pain, usually in an arm or a leg. After an injury, the pain can be much stronger or last much longer than expected. Sometimes the trigger is unclear.
              </p>
              <a className="btn btn-primary" href="#symptoms" data-reveal>
                See the signs
                <span className="btn-dot" aria-hidden="true"><ArrowDown /></span>
              </a>
            </div>
            <div className="crps-hook" data-reveal="right">
              <h3>When even a <span>bedsheet hurts.</span></h3>
              <p>For some people with CRPS, the light brush of fabric can feel painful. Clinicians call this allodynia.</p>
            </div>
          </div>
          <section id="symptoms" className="crps-subsection" aria-labelledby="symptoms-title">
            <div className="section-head">
              <h3 id="symptoms-title" className="words">
                <Headline text="Signs to watch for." accent="watch for" />
              </h3>
              <p data-reveal>
                Signs may include persistent burning pain, pain from light touch, swelling or changes in skin colour or temperature, and stiffness in the affected limb.
              </p>
            </div>
          </section>
          <div className="grid-3 crps-types" data-stagger>
            {types.map((type, index) => (
              <div className="card hover spot" data-tilt key={type.label}>
                <span className="type-num" aria-hidden="true">
                  {typeNumerals[index]}
                </span>
                <span className="tag block">{type.label}</span>
                <h3>{type.title}</h3>
                <p>{type.text}</p>
              </div>
            ))}
          </div>
          <section id="options" className="crps-subsection" aria-labelledby="options-title">
            <div className="section-head">
              <h3 id="options-title" className="words">
                <Headline text="What else a plan may include." accent="may include" />
              </h3>
              <p data-reveal>
                Medications used for CRPS are usually meant to deal with neuropathic pain. Depending on the patient, a plan may also draw on the following.
              </p>
            </div>
            <ul className="chips" data-stagger>
              {otherOptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a className="link crps-journey-link" href="#pain-journey" data-reveal>
              Follow the pain journey <ArrowDown aria-hidden="true" />
            </a>
          </section>
        </div>
      </section>

      <Journey steps={journey} />

      <Section
        id="treatments"
        title="The most advanced treatments possible."
        accent="treatments"
        sub="The goal is pain relief and restored function, with a plan tailored to each patient and started as early as possible."
      >
        <Progress as="ul" className="treatment-trail" start="top 78%" end="bottom 62%" aria-label="Treatment options">
          <li className="treatment-stop">
            <div className="card feature" data-reveal>
              <div className="feature-body">
                <span className="tag">{featured.label}</span>
                <h3>{featured.title}</h3>
                <p>{featured.text}</p>
              </div>
              <div className="feature-media">
                <Image src={stock.scsXray.src} alt={stock.scsXray.alt} fill sizes="(max-width: 1080px) 100vw, 560px" data-parallax="0.06" />
                <span className="sample">Sample image</span>
              </div>
            </div>
          </li>
          {advanced.map((item, index) => {
            const Icon = treatmentIcons[index];
            return (
              <li className="treatment-stop" key={item.title}>
                <div className="card hover spot treatment-card" data-reveal>
                  <span className="icon-badge" aria-hidden="true">
                    <Icon />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    {item.steps ? (
                      <ol className="steps-inline">
                        {item.steps.map((step, stepIndex) => (
                          <li key={step}>
                            <b>{stepIndex + 1}</b>
                            {step}
                          </li>
                        ))}
                      </ol>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </Progress>
      </Section>

      <Section id="questions" tone="white" title="Common questions about CRPS." accent="questions">
        <div className="faq" data-reveal>
          {questions.map((item) => (
            <details key={item.q}>
              <summary>
                {item.q}
                <i aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <p className="note">{sourceNote}</p>
      </Section>

      <Section id="with-patients" tone="tint" title="A moment together in Srinagar." accent="together">
        <div className="photo whole clinic-team" data-reveal="scale">
          <Image
            src="/images/clinic-team.jpg"
            alt="Six men standing together at the Relief Pain Services reception desk"
            fill
            sizes="(max-width: 1240px) 100vw, 1240px"
          />
        </div>
      </Section>
    </PageTransition>
  );
}
