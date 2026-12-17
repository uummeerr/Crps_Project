// Stock photos used as stand-ins until the clinic supplies its own. Each is
// credited on the Media credits page (no badge on the photos). Both licences require the
// credit below wherever the photo is published, so either replace the photo
// or keep the credit on the media credits page.

export const stock = {
  dalLake: {
    src: "/images/stock/dal-lake.jpg",
    alt: "Boats on Dal Lake in Srinagar with snow-covered mountains behind",
    credit: "Dal Lake, Srinagar, by Suhail Skindar Sofi",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Dal_Lake_Hazratbal_Srinagar.jpg",
  },
  scsXray: {
    src: "/images/stock/scs-xray.jpg",
    alt: "X-ray of the spine showing implanted spinal cord stimulator leads",
    credit: "Spinal cord stimulator X-ray by Mconnell",
    licence: "CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Anterior_thoracic_SCS.jpg",
  },
  crpsHand: {
    src: "/images/stock/crps-hand.jpg",
    alt: "A swollen, discoloured hand affected by CRPS beside the unaffected hand",
    credit: "CRPS hand by Patientenvereniging CRPS",
    licence: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:CRPS_002ms5.jpg",
  },
  scsLeads: {
    src: "/images/stock/scs-leads.jpg",
    alt: "X-ray showing implanted stimulator leads along the spine",
    credit: "Spinal cord stimulator leads X-ray by Marclackey",
    licence: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:St_Jude_medical_Spinal_Cord_Stim_leads.jpg",
  },
  ivInfusion: {
    src: "/images/stock/iv-infusion.jpg",
    alt: "A gloved clinician giving medicine into an intravenous line in a patient's arm",
    credit: "IV line by Calleamanecer",
    licence: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:ICU_IV_1.jpg",
  },
  handTherapy: {
    src: "/images/stock/hand-therapy.jpg",
    alt: "An occupational therapist measuring the movement of a patient's thumb",
    credit: "Hand therapy, U.S. Air Force photo by Elizabeth Baker",
    licence: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Occupational_therapist_restores_critical_skills_(6129227).jpg",
  },
};

// Stock video clips cut together into the film behind the lower half of the
// home page (components/passage/Passage.js; made by
// scripts/build-passage-film.sh, which also uses the X-ray above). All four
// are from Pexels, whose licence allows free use and editing and does not
// require a credit; the media credits page lists them. The scanner is a generic
// one, not Dr Tramboo's equipment.
export const footage = [
  { credit: "MRI scanner (two clips) by MART PRODUCTION", source: "https://www.pexels.com/video/mri-machine-used-for-diagnostic-7089596/" },
  { credit: "nerve network animation by Nicola Narracci", source: "https://www.pexels.com/video/abstract-neural-network-connections-animation-29184317/" },
  { credit: "fibre optic lights by Pachon in Motion", source: "https://www.pexels.com/video/vibrant-fiber-optic-light-display-32333921/" },
];
