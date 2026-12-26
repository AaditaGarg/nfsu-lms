/**
 * Event / CTF store - the full event-management lifecycle: registration →
 * screening → selection → problem release → submission → judging → results.
 * localStorage in dev (Firestore `events/*` in live). Cached-snapshot pattern.
 */
import { useSyncExternalStore } from "react";

const KEY = "nfsu-events";
const listeners = new Set();
let cacheRaw = null;
let cache = null;

function seed() {
  return {
    events: [
      {
        id: "goa-ctf-2026",
        slug: "nfsu-goa-ctf-2026",
        title: "NFSU Pune Capture the Flag 2026",
        tagline: "48 hours. Real forensic challenges. National leaderboard.",
        description:
          "A team-based, forensics-focused CTF hosted at NFSU Pune. Teams face challenges spanning disk and memory forensics, network analysis, steganography and reverse engineering. The strongest teams advance from an online screening round to the 48-hour on-campus finals.",
        mode: "team",
        teamSize: { min: 2, max: 4 },
        registrationFee: 499,
        startsAt: "2026-08-15",
        endsAt: "2026-08-17",
        status: "registration",
        seatsLeft: 42,
        eligibility: "Open to students and early-career professionals.",
        prizes: [
          { place: "1st", reward: "₹1,00,000 + internships" },
          { place: "2nd", reward: "₹50,000" },
          { place: "3rd", reward: "₹25,000" },
        ],
        timeline: [
          { label: "Registration closes", date: "2026-08-05" },
          { label: "Screening results", date: "2026-08-10" },
          { label: "On-campus finals", date: "2026-08-15" },
        ],
        screeningQuestions: [
          { id: "github", label: "Team lead GitHub profile", type: "url" },
          { id: "experience", label: "Relevant experience (2–3 lines)", type: "text" },
          { id: "writeup", label: "Screening challenge write-up (link or text)", type: "text" },
        ],
        problemStatement: { title: "Finals problem set", body: "Released to selected teams at the venue.", released: false, releasedAt: "2026-08-15" },
        registrations: [
          { id: "r1", uid: "s10", teamName: "0xForensics", members: ["Rhea", "Karan"], answers: {}, paid: true, selected: true },
          { id: "r2", uid: "s11", teamName: "BitHunters", members: ["Aditya", "Sara", "Neel"], answers: {}, paid: true, selected: null },
          { id: "r3", uid: "s12", teamName: "NullByte", members: ["Ishaan", "Tara"], answers: {}, paid: true, selected: false },
        ],
        results: [],
      },
      {
        id: "df-hackathon",
        slug: "digital-forensics-hackathon",
        title: "Digital Forensics Hackathon",
        tagline: "Build tooling that advances the field of digital investigation.",
        description:
          "Individuals or teams build open tooling for digital forensics over a screened, judged hackathon. Selected participants receive the problem theme and submit their solutions for judging.",
        mode: "both",
        teamSize: { min: 1, max: 3 },
        registrationFee: 0,
        startsAt: "2026-09-05",
        endsAt: "2026-09-07",
        status: "screening",
        seatsLeft: 0,
        eligibility: "Open to all.",
        prizes: [
          { place: "Winner", reward: "₹75,000 + incubation support" },
          { place: "Runner-up", reward: "₹40,000" },
        ],
        timeline: [
          { label: "Screening", date: "2026-08-28" },
          { label: "Build phase", date: "2026-09-05" },
          { label: "Judging & results", date: "2026-09-07" },
        ],
        screeningQuestions: [
          { id: "idea", label: "Your idea in one paragraph", type: "text" },
          { id: "repo", label: "Portfolio or repo link", type: "url" },
        ],
        problemStatement: {
          title: "Theme: Automated triage of disk images",
          body: "Build a tool that ingests a raw disk image and produces a prioritised triage report: user activity timeline, notable artefacts, and potential indicators. Submit a repository link and a short demo write-up.",
          released: true,
          releasedAt: "2026-09-05",
        },
        registrations: [
          { id: "r4", uid: "demo-learner", teamName: "SoloForensics", members: ["Aarav Mehta"], answers: { idea: "A triage tool that ranks artefacts by investigative value." }, paid: true, selected: true, submission: null },
          { id: "r5", uid: "s13", teamName: "ArtifactAI", members: ["Maya", "Rohit"], answers: {}, paid: true, selected: true, submission: { link: "https://github.com/…", at: "2026-09-06", score: 84 } },
        ],
        results: [],
      },
    ],
  };
}

export function eventSeed() { return seed(); }
let persist = null;
export function setEventPersist(fn) { persist = fn; }
export function hydrateEvents(state) {
  if (!state) return;
  cache = state;
  cacheRaw = JSON.stringify(state);
  localStorage?.setItem(KEY, cacheRaw);
  listeners.forEach((l) => l());
}

function read() {
  const raw = (typeof localStorage !== "undefined" && localStorage.getItem(KEY)) || null;
  if (raw && raw === cacheRaw) return cache;
  if (raw) { cacheRaw = raw; try { cache = JSON.parse(raw); } catch { cache = seed(); } return cache; }
  cache = seed();
  cacheRaw = JSON.stringify(cache);
  localStorage?.setItem(KEY, cacheRaw);
  return cache;
}
function write(state) {
  cacheRaw = JSON.stringify(state);
  localStorage.setItem(KEY, cacheRaw);
  cache = JSON.parse(cacheRaw);
  listeners.forEach((l) => l());
  persist?.(cache);
}
function subscribe(l) { listeners.add(l); return () => listeners.delete(l); }
function updateEvent(id, fn) {
  const s = read();
  write({ ...s, events: s.events.map((e) => (e.id === id ? fn(e) : e)) });
}

export function useEvents() { return useSyncExternalStore(subscribe, read, read); }
export function getEvents() { return read().events; }
export function getEventBySlug(slug) { return read().events.find((e) => e.slug === slug) || null; }
export function getEvent(id) { return read().events.find((e) => e.id === id) || null; }

export function createEvent({ title, mode = "team", registrationFee = 0, startsAt = "" }) {
  const s = read();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const event = {
    id: `ev-${Date.now()}`, slug, title, tagline: "", description: "", mode,
    teamSize: { min: mode === "individual" ? 1 : 2, max: 4 }, registrationFee, startsAt, endsAt: startsAt,
    status: "registration", seatsLeft: 100, eligibility: "Open to all.", prizes: [], timeline: [],
    screeningQuestions: [{ id: "about", label: "Tell us about yourself", type: "text" }],
    problemStatement: { title: "Problem set", body: "", released: false, releasedAt: startsAt },
    registrations: [], results: [],
  };
  write({ ...s, events: [...s.events, event] });
  return event;
}

export function registerForEvent(eventId, registration) {
  updateEvent(eventId, (e) => ({
    ...e,
    registrations: [...e.registrations, { id: `r${Date.now()}`, selected: null, paid: e.registrationFee === 0, submission: null, ...registration }],
    seatsLeft: Math.max(0, e.seatsLeft - 1),
  }));
}
export function myRegistration(event, uid) {
  return event.registrations.find((r) => r.uid === (uid || "demo-learner")) || null;
}
export function getMyEvents(uid) {
  return read().events.filter((e) => e.registrations.some((r) => r.uid === (uid || "demo-learner")));
}
export function setSelection(eventId, regId, selected) {
  updateEvent(eventId, (e) => ({ ...e, registrations: e.registrations.map((r) => (r.id === regId ? { ...r, selected } : r)) }));
}
export function releaseProblem(eventId, released) {
  updateEvent(eventId, (e) => ({ ...e, problemStatement: { ...e.problemStatement, released }, status: released ? "live" : e.status }));
}
export function submitSolution(eventId, uid, submission) {
  updateEvent(eventId, (e) => ({
    ...e,
    registrations: e.registrations.map((r) => (r.uid === (uid || "demo-learner") ? { ...r, submission: { at: new Date().toISOString().slice(0, 10), ...submission } } : r)),
  }));
}
export function scoreSubmission(eventId, regId, score) {
  updateEvent(eventId, (e) => ({ ...e, registrations: e.registrations.map((r) => (r.id === regId ? { ...r, submission: { ...(r.submission || {}), score } } : r)) }));
}
export function declareResults(eventId) {
  updateEvent(eventId, (e) => {
    const ranked = e.registrations
      .filter((r) => r.selected && r.submission?.score != null)
      .sort((a, b) => b.submission.score - a.submission.score)
      .map((r, i) => ({ rank: i + 1, name: r.teamName, score: r.submission.score }));
    return { ...e, results: ranked, status: "results" };
  });
}
