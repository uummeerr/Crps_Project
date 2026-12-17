// Details about the doctor, used on the homepage and Expertise page. Merges the bio post, the bio page and
// the Twitter post from the previous site.

export const doctor = {
  name: "Dr Tariq Tramboo",
  credentials: ["MBBS", "MD", "FIPP (USA)"],
  roles: [
    { title: "Head", place: "Relief Pain Clinic, Srinagar, India" },
    { title: "Chair", place: "SpineLoop International" },
    { title: "Course director", place: "Pain procedure workshops" },
  ],
  bio: [
    "Dr Tramboo is a pain physician in Srinagar, Kashmir. He diagnoses and treats chronic pain, with a particular focus on Complex Regional Pain Syndrome.",
    "He is actively involved in research into the treatment of pain, and trains other pain physicians through hands-on procedure workshops.",
  ],
  // The bio as one statement, for the large opening text of the home page's
  // About section. Same wording as `bio`, without the sentence the hero has
  // already said just above it.
  statement:
    "Dr Tramboo diagnoses and treats chronic pain, with a particular focus on Complex Regional Pain Syndrome. He is actively involved in research into the treatment of pain, and trains other pain physicians through hands-on procedure workshops.",
  quote: "CRPS is in the brain and not in the limb.",
};

// "Notable achievements" on the Expertise page, from the doctor's own profile
// document. The patents beside it are in patents.js.
export const achievements = [
  { title: "Loop track for spinal stenosis", status: "Protected by international patents" },
  { title: "Loop track for carpal tunnel (CTS) release", status: "Protected intellectual property" },
  { title: "Zero-mobility spinal cord stimulation lead with a fixed distal end", status: "US patent granted, further protection pending" },
  { title: "Single-segment fixed loop for spinal cord stimulation", status: "Patents pending" },
];

// What he does, drawn from the three roles the previous site described. Used
// by the About section on the home page.
export const pillars = [
  {
    tag: "Pain physician",
    title: "Treats chronic pain",
    text: "Diagnosis and treatment of chronic pain, with a particular focus on Complex Regional Pain Syndrome.",
    href: "/expertise",
    cta: "Areas of expertise",
  },
  {
    tag: "Teacher",
    title: "Trains pain physicians",
    text: "Directs hands-on workshops in basic and advanced pain procedures under ultrasound and C-arm guidance.",
    href: "/workshops",
    cta: "Workshops",
  },
  {
    tag: "Researcher",
    title: "Researches pain treatment",
    text: "Actively involved in research into the treatment of pain.",
    href: "/blog",
    cta: "Read the blog",
  },
];
