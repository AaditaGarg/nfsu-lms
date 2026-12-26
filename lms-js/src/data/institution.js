/**
 * NFSU institutional brand content - motto, vision, mission and leadership.
 * Sourced from NFSU's official identity so the platform reads as their own.
 */

export const INSTITUTION = {
  name: "National Forensic Sciences University",
  short: "NFSU",
  campus: "NFSU Pune Campus",
  motto: "Education through Investigation",
  mottoSanskrit: "विद्या अमृतं अश्नुते",
  tagline: "Knowledge · Wisdom · Fulfilment",
  status: "An Institution of National Importance",
  authority: "Ministry of Home Affairs, Government of India",
  establishment: "Established by the Government of India, Act 2020 (32 of 2020)",
  about:
    "The National Forensic Sciences University - the world's first and only university dedicated to forensic, behavioural, cyber security, digital forensics and allied sciences - established to meet the acute and growing demand for forensic experts in the country and around the world.",
  crest: "/brand/nfsu-crest.jpeg",
  emblem: "/brand/nfsu-emblem.png",
};

export const VISION = [
  "Fulfil the acute shortage of forensic experts in the country and the world.",
  "Make the world a better and safer place to live.",
  "Advance research in forensic science, crime investigation, security, behavioural science and criminology.",
];

export const MISSION = [
  "Education through investigation.",
  "Impart high-quality education of international standards.",
  "Strengthen the criminal-justice system through research and skilled manpower.",
];

/**
 * Leadership. Names & titles confirmed by the client. Messages are gracious,
 * institution-aligned tributes echoing NFSU's published vision and motto.
 */
export const LEADERSHIP = [
  {
    role: "Vice-Chancellor",
    name: "Prof. (Dr.) J. M. Vyas",
    title: "Vice-Chancellor",
    org: "National Forensic Sciences University",
    photo: "/brand/vice-chancellor.jpg",
    honour: "Padma Shri",
    blurb:
      "A distinguished forensic scientist and visionary institution-builder, Prof. (Dr.) J. M. Vyas established NFSU as the world's first university dedicated to forensic sciences - advancing India's leadership in investigation, security and justice.",
    quote: "To make the world a better and safer place through education and investigation.",
  },
];

/**
 * NFSU Pune Campus - facts taken from the official campus site,
 * https://pune.nfsu.ac.in (About, Contact, Departments, Programmes pages),
 * read Dec 2026. Keep these as published; don't embellish.
 */
export const PUNE_CAMPUS = {
  name: "NFSU Pune Campus",
  officialName: "Pune Campus, National Forensic Sciences University",
  established: "June 2022",
  about:
    "An off-campus academy of NFSU set up in June 2022 with DFSS, New Delhi and CFSL Pune. It runs from the Central Forensic Science Laboratory (CFSL) building, and classes are taught by NFSU faculty together with CFSL Pune scientists.",
  focus: ["Crime scene management", "DNA forensics", "Cyber security"],
  departments: ["Department of Forensic Sciences", "Department of Cyber Security and Digital Forensics"],
  facilities: ["Classrooms", "Laboratories", "Staff room", "Campus infrastructure"],
  address: [
    "C/O Central Forensic Science Laboratory, Gate No. 6",
    "Nanoli Chakan, Talegaon MIDC, near JCB Factory",
    "Maval, Pune 410507, Maharashtra",
  ],
  email: "info_pune@nfsu.ac.in",
  coordinatorEmail: "coordinator_pune@nfsu.ac.in",
  hours: "10:00 AM - 6:00 PM, Monday to Friday",
  website: "https://pune.nfsu.ac.in",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Central+Forensic+Science+Laboratory+Talegaon+MIDC+Pune",
  hq: { phone: "(079) 239 77100", email: "info@nfsu.ac.in", website: "https://www.nfsu.ac.in" },
};
