/**
 * App data layer - the single place that moves data between Firestore and the
 * app's in-memory caches. For this prototype the whole dataset is stored as a
 * handful of JSON documents under `appData/*`; at bootstrap we load them and
 * hydrate every module, and interactive stores persist their state back. The JS
 * seed files are only the initial seed source - at runtime the app reads from
 * Firestore, so nothing is hardcoded once seeded.
 */
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { slugify } from "@/lib/utils";

import {
  COURSES, CATEGORIES, MY_ENROLLMENTS, MY_CERTIFICATES, hydrateCatalog, courseById,
} from "@/data/seed";
import {
  allCourseContent, getCourseContent, flattenLectures, hydrateContent,
} from "@/data/courseContent";
import { EXAMS, hydrateExams } from "@/data/exams";
import { referenceSeed, hydrateReference } from "@/data/adminSeed";
import { financeSeed, hydrateFinance } from "@/data/finance";
import { cohortSeed, hydrateCohorts, setCohortPersist } from "@/lib/cohortStore";
import { eventSeed, hydrateEvents, setEventPersist } from "@/lib/eventStore";
import { authoringSeed, hydrateAuthoring, setAuthoringPersist } from "@/lib/authoringStore";
import { hydrateLearning, setLearningPersist } from "@/lib/learningStore";
import { applicationSeed, hydrateApplications, setApplicationPersist } from "@/lib/applicationStore";

const COL = "appData";
const clean = (v) => JSON.parse(JSON.stringify(v)); // drop undefined / functions

async function loadDoc(key) {
  const snap = await getDoc(doc(db, COL, key));
  return snap.exists() ? snap.data() : null;
}
async function saveDoc(key, data) {
  await setDoc(doc(db, COL, key), clean({ ...data, _updatedAt: Date.now() }));
}

// ---- Seed composition (from the JS seed sources) ----

function learningSeed() {
  const uid = "demo-learner";
  const enrollments = {};
  const progress = {};
  for (const e of MY_ENROLLMENTS) {
    enrollments[e.courseId] = { courseId: e.courseId, enrolledAt: Date.now() };
    const lectures = flattenLectures(getCourseContent(e.courseId));
    const total = lectures.length;
    const count = e.progress >= 100 ? total : Math.round((e.progress / 100) * total);
    const completed = lectures.slice(0, count).map((l) => l.id);
    progress[e.courseId] = { completed, lastLectureId: completed[completed.length - 1] || null };
  }
  const certificates = MY_CERTIFICATES.map((c) => ({
    id: c.id,
    courseId: COURSES.find((x) => x.title === c.courseTitle)?.id || "cyber-law-evidence",
    courseTitle: c.courseTitle, holder: "Aarav Mehta", grade: c.grade, score: c.score,
    issuedAt: c.issuedAt, campus: "NFSU Pune Campus",
  }));
  return { [uid]: { enrollments, progress, certificates, attempts: {} } };
}

async function seedAll() {
  await Promise.all([
    saveDoc("catalog", { courses: COURSES, categories: CATEGORIES, content: allCourseContent(), exams: EXAMS }),
    saveDoc("reference", { ...referenceSeed(), finance: financeSeed() }),
    saveDoc("learning", { state: learningSeed() }),
    saveDoc("authoring", { state: authoringSeed() }),
    saveDoc("cohorts", { state: cohortSeed() }),
    saveDoc("events", { state: eventSeed() }),
    saveDoc("applications", { state: applicationSeed() }),
  ]);
}

/** Force a re-seed from the JS sources (dev tool). */
export async function reseed() {
  await seedAll();
}

/**
 * Bootstrap: seed Firestore on first run, then load every document and hydrate
 * the modules + wire write-persistence. Returns true on success.
 */
export async function bootstrapAppData() {
  let catalog = await loadDoc("catalog");
  if (!catalog) {
    await seedAll();
    catalog = await loadDoc("catalog");
  }
  const [reference, learning, authoring, cohorts, events, applications] = await Promise.all([
    loadDoc("reference"), loadDoc("learning"), loadDoc("authoring"), loadDoc("cohorts"), loadDoc("events"), loadDoc("applications"),
  ]);

  // Hydrate reference data (runtime reads now come from Firestore).
  hydrateCatalog({ courses: catalog?.courses, categories: catalog?.categories });
  hydrateContent(catalog?.content);
  hydrateExams(catalog?.exams);
  if (reference) {
    hydrateReference(reference);
    hydrateFinance(reference.finance || {});
  }

  // Hydrate interactive stores + wire persistence back to Firestore.
  hydrateLearning(learning?.state);
  hydrateAuthoring(authoring?.state);
  hydrateCohorts(cohorts?.state);
  hydrateEvents(events?.state);
  hydrateApplications(applications?.state);

  setLearningPersist((state) => saveDoc("learning", { state }));
  setAuthoringPersist((state) => saveDoc("authoring", { state }));
  setCohortPersist((state) => saveDoc("cohorts", { state }));
  setEventPersist((state) => saveDoc("events", { state }));
  setApplicationPersist((state) => saveDoc("applications", { state }));

  return true;
}

// ---- Publish an authored course into the public catalog ----

function toCatalogContent(a) {
  const totalLectures = (a.sections || []).reduce((s, sec) => s + sec.lectures.length, 0);
  return {
    promoVideo: null,
    prerequisites: a.prerequisites?.length ? a.prerequisites : ["Curiosity and commitment"],
    includes: [
      { label: `${totalLectures} lectures` },
      { label: "Practice quizzes" },
      { label: "Final exam & certificate" },
      { label: "Lifetime access" },
    ],
    faq: [{ q: "Is the certificate verifiable?", a: "Yes — every certificate carries a unique ID and QR code." }],
    reviews: [],
    sections: (a.sections || []).map((sec) => ({
      id: sec.id,
      title: sec.title,
      lectures: (sec.lectures || []).map((l) => ({
        id: l.id, title: l.title, type: l.type, duration: l.duration || 300,
        freePreview: !!l.freePreview, video: l.video || undefined,
        notes: l.notes || undefined, quiz: l.quiz || undefined, coding: l.coding || undefined,
      })),
    })),
  };
}

function toCatalogCourse(a, instructorName, content) {
  const lectures = flattenLectures(content);
  const seconds = lectures.reduce((s, l) => s + (l.duration || 0), 0);
  return {
    id: a.id,
    slug: a.slug || slugify(a.title || a.id),
    title: a.title || "Untitled course",
    subtitle: a.subtitle || "",
    categoryId: a.categoryId,
    level: a.level || "Beginner",
    language: a.language || "English",
    instructor: { name: instructorName || "NFSU Faculty", title: "Instructor" },
    rating: 0, ratingCount: 0,
    price: a.price || 0, priceOriginal: a.price || 0,
    durationHours: Math.max(1, Math.round(seconds / 3600)),
    lectureCount: lectures.length,
    studentsEnrolled: 0,
    featured: false, hasCertificate: true,
    outcomes: a.outcomes || [],
    image: a.image || null,
  };
}

/** Upsert an authored course (+ its content) into the public catalog. */
export async function publishToCatalog(authoringCourse, instructorName) {
  const content = toCatalogContent(authoringCourse);
  const catCourse = toCatalogCourse(authoringCourse, instructorName, content);

  const catalog = (await loadDoc("catalog")) || { courses: [], categories: CATEGORIES, content: {}, exams: EXAMS };
  const courses = [...(catalog.courses || [])];
  const idx = courses.findIndex((c) => c.id === catCourse.id);
  if (idx >= 0) courses[idx] = catCourse; else courses.push(catCourse);
  const contentMap = { ...(catalog.content || {}), [catCourse.id]: content };

  await saveDoc("catalog", { ...catalog, courses, content: contentMap });
  hydrateCatalog({ courses });
  hydrateContent(contentMap);
  return catCourse;
}

// Dev helpers on window.
if (typeof window !== "undefined") {
  window.__nfsuReseed = reseed;
  window.__nfsuCheck = async () => {
    const [catalog, reference, learning] = await Promise.all([loadDoc("catalog"), loadDoc("reference"), loadDoc("learning")]);
    return {
      catalog: catalog ? { courses: catalog.courses?.length, exams: catalog.exams?.length, content: Object.keys(catalog.content || {}).length } : null,
      reference: reference ? { users: reference.users?.length, coupons: reference.coupons?.length } : null,
      learning: learning ? { users: Object.keys(learning.state || {}) } : null,
    };
  };
}
