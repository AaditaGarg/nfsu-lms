/**
 * Programme admission settings layered on top of the course catalog: who may
 * apply, what it costs, and how long review takes. DUMMY DATA for the
 * application-flow prototype - not official NFSU admission criteria.
 */

/**
 * Every course is admitted by application. While true, the direct checkout
 * page forwards into the application flow instead of taking payment.
 */
export const REQUIRE_APPLICATION = true;

/** Minimum score (percent) on a module quiz to unlock the next module. */
export const QUIZ_PASS_MARK = 60;

export const QUALIFICATIONS = [
  { id: "class12", label: "Class 12 / Higher Secondary" },
  { id: "diploma", label: "Diploma" },
  { id: "bachelors", label: "Bachelor's degree" },
  { id: "masters", label: "Master's degree" },
  { id: "doctorate", label: "Doctorate" },
];

const DEFAULTS = {
  eligibility: [
    "Class 12 or equivalent from a recognised board",
    "Basic computer literacy and a working email address",
    "Open to learners in India and abroad",
  ],
  reviewTime: "3–5 working days",
  free: false,
};

// Per-course overrides. `free: true` waives the fee so the "skip payment" path
// can be demonstrated; it does not change the catalog price.
const OVERRIDES = {
  "dfir-essentials": {
    eligibility: [
      "Bachelor's degree (any discipline) or final-year undergraduate",
      "Comfort with operating-system basics and a command line",
      "No prior forensics experience required",
    ],
  },
  "malware-analysis": {
    eligibility: [
      "Bachelor's degree in computing, IT or a related field",
      "Working knowledge of at least one programming language",
    ],
  },
  "pgpd-crime-scene": {
    eligibility: [
      "Bachelor's degree in science, forensic science or a related field",
      "Police, CFSL and laboratory staff are welcome to apply",
    ],
    reviewTime: "5–7 working days",
  },
  "pgd-cyber-security": {
    eligibility: [
      "Bachelor's degree in computing, IT, engineering or science",
      "Basic networking knowledge helps",
    ],
    reviewTime: "5–7 working days",
  },
  "pgd-dna-csm": {
    eligibility: [
      "Bachelor's degree in life sciences, biotechnology or forensic science",
    ],
    reviewTime: "5–7 working days",
  },
  "fingerprint-analysis": {
    free: true,
    eligibility: [
      "Class 12 (Science) or equivalent",
      "Open to students, police trainees and early-career examiners",
    ],
  },
};

/** Admission settings for a catalog course. */
export function programFor(course) {
  if (!course) return null;
  const o = OVERRIDES[course.id] || {};
  const free = o.free ?? DEFAULTS.free;
  return {
    eligibility: o.eligibility || DEFAULTS.eligibility,
    reviewTime: o.reviewTime || DEFAULTS.reviewTime,
    free,
    fee: free ? 0 : course.price,
    // Pune programme names are official; their fee here is a placeholder.
    feeNote: course.official ? "Indicative fee. Check the notified fee at pune.nfsu.ac.in." : null,
  };
}
