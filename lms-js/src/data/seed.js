/**
 * Seed content for the design sample / preview. Mirrors the shape of the real
 * Firestore documents so screens built against it port directly to live data.
 * Courses without an `image` fall back to a generated institutional card
 * (see CourseThumb) - most now carry a real cover image.
 */

export const CAMPUS = { id: "goa", name: "NFSU Goa Campus", short: "Goa" };

export let CATEGORIES = [
  { id: "digital-forensics", name: "Digital Forensics", icon: "HardDrive", accent: "#1E3A5F" },
  { id: "cyber-security", name: "Cyber Security", icon: "ShieldCheck", accent: "#0E7490" },
  { id: "forensic-science", name: "Forensic Science", icon: "FlaskConical", accent: "#A16207" },
  { id: "forensic-psychology", name: "Forensic Psychology", icon: "Brain", accent: "#7C3AED" },
  { id: "questioned-documents", name: "Questioned Documents", icon: "FileSearch", accent: "#2563EB" },
  { id: "cyber-law", name: "Cyber Law & Evidence", icon: "Scale", accent: "#15803D" },
];

export let COURSES = [
  {
    id: "dfir-essentials",
    slug: "digital-forensics-incident-response",
    title: "Digital Forensics & Incident Response",
    subtitle: "Acquire, preserve, and analyse digital evidence to a courtroom standard.",
    categoryId: "digital-forensics",
    level: "Intermediate",
    language: "English",
    instructor: { id: "dr-rao", name: "Dr. Neha Rao", title: "Professor, Digital Forensics" },
    rating: 4.8,
    ratingCount: 1284,
    price: 6999,
    priceOriginal: 12999,
    durationHours: 28,
    lectureCount: 96,
    studentsEnrolled: 8421,
    featured: true,
    hasCertificate: true,
    image: "https://firebasestorage.googleapis.com/v0/b/nfsu-lms.firebasestorage.app/o/courses%2Fdfir-essentials%2Fimages%2Fcover.jpg?alt=media&token=cb7e7f21-0add-4996-afd6-1be8d7ea21f2",
    outcomes: [
      "Build a forensically sound acquisition workflow",
      "Analyse disk, memory, and network artefacts",
      "Reconstruct incident timelines from evidence",
      "Write defensible expert reports",
    ],
  },
  {
    id: "malware-analysis",
    slug: "malware-analysis-fundamentals",
    title: "Malware Analysis Fundamentals",
    subtitle: "Static and dynamic analysis of malicious binaries in a safe lab.",
    categoryId: "cyber-security",
    level: "Advanced",
    language: "English",
    instructor: { id: "prof-iyer", name: "Prof. Karan Iyer", title: "Cyber Security Faculty" },
    rating: 4.7,
    ratingCount: 942,
    price: 8499,
    priceOriginal: 14999,
    durationHours: 34,
    lectureCount: 112,
    studentsEnrolled: 5310,
    featured: true,
    hasCertificate: true,
    image: "https://firebasestorage.googleapis.com/v0/b/nfsu-lms.firebasestorage.app/o/courses%2Fmalware-analysis%2Fimages%2Fcover.jpg?alt=media&token=2ee4bca0-8de9-4dbc-bb2c-15f948444388",
    outcomes: [
      "Set up an isolated analysis environment",
      "Perform static triage and unpacking",
      "Trace behaviour with dynamic analysis",
      "Extract IOCs and author YARA rules",
    ],
  },
  {
    id: "cyber-law-evidence",
    slug: "cyber-law-and-digital-evidence",
    title: "Cyber Law & Digital Evidence",
    subtitle: "The Indian legal framework for admissible digital evidence.",
    categoryId: "cyber-law",
    level: "Beginner",
    language: "English",
    instructor: { id: "adv-sharma", name: "Adv. Priya Sharma", title: "Cyber Law Expert" },
    rating: 4.9,
    ratingCount: 2103,
    price: 4999,
    priceOriginal: 7999,
    durationHours: 18,
    lectureCount: 64,
    studentsEnrolled: 11240,
    featured: true,
    hasCertificate: true,
    image: "https://firebasestorage.googleapis.com/v0/b/nfsu-lms.firebasestorage.app/o/courses%2Fcyber-law-evidence%2Fimages%2Fcover.jpg?alt=media&token=46a9a7f6-653a-4292-a762-76394296769d",
    outcomes: [
      "Apply the IT Act & BSA to digital evidence",
      "Establish chain of custody",
      "Draft Section 63 certificates",
      "Prepare evidence for court",
    ],
  },
  {
    id: "fingerprint-analysis",
    slug: "fingerprint-analysis",
    title: "Fingerprint Analysis & Classification",
    subtitle: "From ridge patterns to AFIS - the science of latent prints.",
    categoryId: "forensic-science",
    level: "Beginner",
    language: "English",
    instructor: { id: "dr-menon", name: "Dr. Anjali Menon", title: "Forensic Scientist" },
    rating: 4.6,
    ratingCount: 731,
    price: 3999,
    priceOriginal: 6999,
    durationHours: 15,
    lectureCount: 52,
    studentsEnrolled: 6890,
    featured: false,
    hasCertificate: true,
    image: "https://firebasestorage.googleapis.com/v0/b/nfsu-lms.firebasestorage.app/o/courses%2Ffingerprint-analysis%2Fimages%2Fcover.jpg?alt=media&token=53d92921-316f-4bf9-a812-f3c9915b6bb2",
    outcomes: ["Classify ridge patterns", "Lift and preserve latent prints", "Use AFIS matching", "Testify on print evidence"],
  },
  {
    id: "network-intrusion",
    slug: "network-intrusion-investigation",
    title: "Network Intrusion Investigation",
    subtitle: "Detect, scope, and attribute intrusions from packet to perpetrator.",
    categoryId: "cyber-security",
    level: "Intermediate",
    language: "English",
    instructor: { id: "prof-iyer", name: "Prof. Karan Iyer", title: "Cyber Security Faculty" },
    rating: 4.7,
    ratingCount: 588,
    price: 7499,
    priceOriginal: 11999,
    durationHours: 26,
    lectureCount: 88,
    studentsEnrolled: 4120,
    featured: false,
    hasCertificate: true,
    image: "https://firebasestorage.googleapis.com/v0/b/nfsu-lms.firebasestorage.app/o/courses%2Fnetwork-intrusion%2Fimages%2Fcover.jpg?alt=media&token=d1ea9871-4d6c-44ac-8d3e-41ec489e125a",
    outcomes: ["Analyse PCAP evidence", "Reconstruct attacker movement", "Correlate logs at scale", "Attribute with confidence"],
  },
  {
    id: "questioned-documents",
    slug: "questioned-document-examination",
    title: "Questioned Document Examination",
    subtitle: "Handwriting, forgery, and ink analysis for document disputes.",
    categoryId: "questioned-documents",
    level: "Intermediate",
    language: "English",
    instructor: { id: "dr-menon", name: "Dr. Anjali Menon", title: "Forensic Scientist" },
    rating: 4.5,
    ratingCount: 402,
    price: 5499,
    priceOriginal: 8999,
    durationHours: 20,
    lectureCount: 70,
    studentsEnrolled: 2980,
    featured: false,
    hasCertificate: true,
    image: "https://firebasestorage.googleapis.com/v0/b/nfsu-lms.firebasestorage.app/o/courses%2Fquestioned-documents%2Fimages%2Fcover.jpg?alt=media&token=2fc83bb9-cdec-41d1-a5cc-2a535648c2f0",
    outcomes: ["Examine handwriting", "Detect forgeries & alterations", "Analyse inks and papers", "Document findings"],
  },
];

/** The demo learner's enrolled courses with progress. */
export const MY_ENROLLMENTS = [
  { courseId: "dfir-essentials", progress: 62, lastLecture: "Memory acquisition with tools", completedLectures: 60, totalLectures: 96 },
  { courseId: "cyber-law-evidence", progress: 100, lastLecture: "Course complete", completedLectures: 64, totalLectures: 64, examUnlocked: true, certificateEarned: true },
  { courseId: "malware-analysis", progress: 24, lastLecture: "Unpacking UPX binaries", completedLectures: 27, totalLectures: 112 },
];

export const MY_CERTIFICATES = [
  {
    id: "NFSU-GOA-2026-004821",
    courseTitle: "Cyber Law & Digital Evidence",
    grade: "Distinction",
    score: 92,
    issuedAt: "2026-06-18",
    verifyUrl: "/verify/NFSU-GOA-2026-004821",
  },
];

export const UPCOMING_EXAMS = [
  { id: "ex-dfir", courseTitle: "Digital Forensics & Incident Response", kind: "Final Exam", opensAt: "2026-07-28", durationMins: 120, questions: 45, status: "eligible-soon" },
];

export const COHORT = {
  id: "dfir-goa-b3",
  name: "M.Sc. Digital Forensics - Batch 3",
  campus: "NFSU Goa",
  instructor: "Dr. Neha Rao",
  announcements: [
    { id: "a1", title: "Lab 4 submission extended to Friday", at: "2026-07-22", body: "The memory forensics lab deadline has moved to 25 Jul, 5:00 PM." },
    { id: "a2", title: "Guest lecture: Courtroom testimony", at: "2026-07-20", body: "Retired forensic examiner Shri R. Kulkarni joins us Thursday." },
  ],
  assignments: [
    { id: "as1", title: "Memory Forensics Lab Report", due: "2026-07-25", status: "pending", type: "upload" },
    { id: "as2", title: "Timeline Reconstruction Quiz", due: "2026-07-27", status: "pending", type: "quiz" },
    { id: "as3", title: "Chain of Custody Exercise", due: "2026-07-18", status: "submitted", grade: "A", type: "upload" },
  ],
};

export const EVENTS = [
  {
    id: "goa-ctf-2026",
    slug: "nfsu-goa-ctf-2026",
    title: "NFSU Goa Capture the Flag 2026",
    tagline: "48 hours. Real forensic challenges. National leaderboard.",
    mode: "Team (2–4)",
    registrationFee: 499,
    startsAt: "2026-08-15",
    status: "Registration open",
    seatsLeft: 42,
  },
  {
    id: "df-hackathon",
    slug: "digital-forensics-hackathon",
    title: "Digital Forensics Hackathon",
    tagline: "Build tooling that advances the field of digital investigation.",
    mode: "Individual or Team",
    registrationFee: 0,
    startsAt: "2026-09-05",
    status: "Screening",
    seatsLeft: 0,
  },
];

export const PLATFORM_STATS = [
  { label: "Learners worldwide", value: "48,200+" },
  { label: "Certificates issued", value: "12,940" },
  { label: "Expert instructors", value: "60" },
  { label: "Avg. course rating", value: "4.7 / 5" },
];

/** Hydrate catalog from Firestore at bootstrap (replaces the seed constants). */
export function hydrateCatalog({ courses, categories } = {}) {
  if (Array.isArray(courses) && courses.length) COURSES = courses;
  if (Array.isArray(categories) && categories.length) CATEGORIES = categories;
}

export function courseById(id) {
  return COURSES.find((c) => c.id === id);
}
export function courseBySlug(slug) {
  return COURSES.find((c) => c.slug === slug);
}
export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id);
}
