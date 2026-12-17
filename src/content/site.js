// Site-wide details. This is Dr Tramboo's own website, so the brand is his
// name. Every page reads contact info and navigation from here, so a change
// to the phone number or menu is made in one place.

export const site = {
  name: "Dr Tariq Tramboo",
  shortName: "Dr Tramboo",
  role: "Pain physician",
  // The name and line beside the logo in the menu bar and the footer.
  clinic: { name: "Relief Pain Services", role: "Pain specialists" },
  city: "Srinagar, Kashmir",
  url: "https://www.crps.com",
  // The line under the logo in the footer.
  tagline:
    "World-renowned pain management and palliative care services based in Srinagar, Kashmir, treating chronic pain with advanced neuromodulation.",
  description:
    "Dr Tariq Tramboo, MBBS, MD, FIPP (USA), is a pain physician in Srinagar, Kashmir, treating chronic pain, including Complex Regional Pain Syndrome, with advanced neuromodulation.",
  // Where Dr Tramboo sees patients. Shown on the contact page only.
  practice: { name: "Relief Pain Clinic", location: "Srinagar, Kashmir, India" },
  phoneDisplay: "+91 88999 69997",
  phoneHref: "tel:+918899969997",
  whatsappHref: "https://wa.me/918899969997",
  email: "taria363@yahoo.com",
  twitter: "https://twitter.com/tariqtramboo",
};

// Links in the top menu. Contact is not listed here because the "Book a
// consultation" button beside the menu already goes to the contact page.
export const nav = [
  { href: "/expertise", label: "Expertise" },
  { href: "/workshops", label: "Workshops" },
  { href: "/blog", label: "Blog" },
];

// Every page, for the footer and the sitemap.
export const pages = [...nav, { href: "/contact", label: "Contact" }];
