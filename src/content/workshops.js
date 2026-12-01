// Everything on the "Workshops" page. Merges the two workshop announcements
// from the previous site. Both courses have already taken place.

export const overview = {
  intro:
    "Hands-on training for pain physicians, directly supervised by Dr Tramboo. The courses suit beginners and also offer advanced learning for those preparing for fellowship exams.",
  covers: [
    "Root blocks",
    "Ultrasound-guided blocks",
    "C-arm guided procedures",
    "RF ablations",
    "Trigeminal procedures",
    "SP blocks",
    "Neuromodulation",
    "CTS release",
  ],
};

export const courses = [
  {
    city: "Dubai",
    dates: "3–5 March 2023",
    title: "Advanced and basic pain procedures",
    venue: "Neuro Spinal Hospital, Al Barsha, Dubai",
    images: [
      { src: "/images/neuro-spinal-hospital.jpg", alt: "Exterior of Neuro Spinal Hospital in Dubai", position: "50% 28%" },
      { src: "/images/training-lab-stations.jpg", alt: "Numbered training stations at the Dubai venue" },
    ],
    facts: [
      "Eight training stations",
      "Basic and advanced procedures under ultrasound and C-arm",
      "Included an advanced procedure for CTS release",
    ],
    fee: "1,500 USD",
  },
  {
    city: "Srinagar",
    dates: "3–8 December 2022",
    title: "Live five-day pain procedures course",
    venue: "Srinagar, Kashmir",
    images: [
      { src: "/images/c-arm.jpg", alt: "C-arm X-ray equipment", caption: "Illustrative equipment photo" },
    ],
    facts: [
      "Hands-on and observation of live procedures",
      "10 to 20 procedures a day",
      "From simple root blocks to advanced neuromodulation",
    ],
    fee: "2,500 USD, including accommodation",
  },
];
