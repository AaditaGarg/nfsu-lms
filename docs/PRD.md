# NFSU LMS — Product Requirements Document (PRD)

**Product:** NFSU Learning & Examination Platform (working name: *NFSU LMS*)
**Client:** National Forensic Sciences University (NFSU) — pilot deployment at **NFSU Goa Campus**, designed to scale to other campuses.
**Document status:** v1.0 — Draft for build
**Last updated:** 2026-07-22
**Owner:** Product (this PRD is the source of truth; tickets reference it)

> Scope note: This PRD is **product-focused and technology-agnostic**. It defines *what* the system must do and *how it should behave*, not the frameworks or languages. Stack, hosting, and infrastructure choices are delegated to the engineering team. Where a technical capability is required (e.g. video streaming, code sandboxing, AI grading), it is described as a **capability requirement**, not a prescribed implementation.

---

## 1. Overview & Vision

NFSU LMS is a single web platform that lets the National Forensic Sciences University sell and deliver its education globally, run its on-campus (offline) cohorts, and conduct competitive events (CTFs / hackathons) — all under one branded system with one identity, one wallet of certificates per user, and one admin backend.

The platform serves four connected purposes:

1. **Online courses (global, paid)** — Anyone in the world can discover, purchase, and complete NFSU courses (video + notes + quizzes + coding exercises), then sit a graded final exam and earn a downloadable, branded certificate.
2. **Offline module (on-campus cohorts)** — Students enrolled in NFSU's in-person programs access their course material, receive assignments/quizzes from instructors, submit work online, and sit exams — using the exact same content and examination engine as the online module.
3. **Events / CTF module** — NFSU publishes hackathons and Capture-the-Flag events; participants register (sometimes paid), pass a screening round, get selected, receive problem statements, submit solutions, and receive results and certificates — a full event-management lifecycle.
4. **Commercial & administrative backbone** — Payments (Razorpay), instructor revenue-share accounting ("what we owe each instructor"), role-based admin control, and reporting.

**Vision statement:** *Become NFSU's flagship digital campus — the single place where forensic, cyber, and allied-science education is bought, taught, examined, and credentialed, for both the world and the campus.*

### Why this matters / success looks like
- A learner in any country can go from **discover → pay → learn → exam → certificate** without human intervention.
- An NFSU instructor can build a course once and have it serve **both** paid global learners and their offline cohort.
- NFSU administration has a **single dashboard** for revenue, enrollments, instructor dues, events, and certificates issued.
- The certificate is credible enough to carry the **NFSU brand** without embarrassing the institution.

---

## 2. Goals & Non-Goals

### 2.1 Goals (V-complete product)
- G1 — Sell online courses globally with paid enrollment via Razorpay.
- G2 — Deliver structured course content (Udemy-style sections/lectures) with video, notes, quizzes, and coding exercises.
- G3 — Provide a unified **Question Engine** (MCQ, multi-select, true/false, typed/written, file/work upload, coding) reused by quizzes, assignments, exams, and events.
- G4 — Provide a graded **Exam module** that auto-evaluates every question type and issues a branded, downloadable PDF certificate stored in the user's profile.
- G5 — Provide an **Offline module** for on-campus cohorts: material access, instructor-posted assignments/quizzes, online submission, and cohort exams.
- G6 — Provide an **Events / CTF module**: public event listing, (optionally paid) registration, screening, selection, problem release, solution submission, results, and certificates.
- G7 — Track and display **instructor earnings and dues** per course sale, with a payout ledger.
- G8 — Provide a full **Admin panel** (RBAC) controlling users, courses, content moderation, pricing, events, finance, and certificates.
- G9 — Provide an **Instructor panel** to author courses, quizzes, assignments, exams, and event artifacts.
- G10 — Ship **responsive web first**; native mobile apps in a later phase.

### 2.2 Non-Goals (explicitly out of scope for now)
- N1 — Native iOS/Android apps in the first release (planned later; the web app must be responsive/PWA-ready to ease this transition).
- N2 — Live jeopardy-style flag scoring / dynamic per-team challenge containers for CTF. V1 CTF is **event-management + judged submissions** (live flag scoring is a documented future option).
- N3 — Multi-gateway payments (Stripe etc.). **Razorpay only** for V1; Razorpay handles international cards, so global purchase is covered.
- N4 — A social network / discussion forum product. (Basic Q&A / comments on lectures may be included; full community features are out.)
- N5 — Authoring of interactive SCORM/xAPI packages or importing third-party course standards.
- N6 — An open marketplace where external instructors self-register and publish freely. Instructors are **invited/approved by NFSU**; this is a curated institutional catalog.
- N7 — Proctoring via live human proctors or heavy webcam/AI-identity systems. V1 uses **lightweight integrity controls** (configurable per exam).

---

## 3. Users & Roles

### 3.1 Roles
| Role | Who they are | Primary surface |
|---|---|---|
| **Guest / Public** | Anyone browsing the marketing/catalog site | Public website |
| **Learner** | A registered user; can buy online courses, take exams, join events. Same account used across modules. | Learner dashboard |
| **Offline Student** | A learner account that is also a member of an on-campus **cohort** (provisioned/approved by admin or instructor). | Learner dashboard + cohort area |
| **Event Participant** | A learner (individual or team member) registered for a CTF/hackathon event. | Events area |
| **Instructor** | NFSU-approved course author & cohort teacher; may also be an event organizer/judge. | Instructor panel |
| **Admin (Super Admin)** | NFSU staff with full control. | Admin panel |
| **Staff / Sub-admin** | Scoped admin with a subset of permissions (e.g. Finance, Event Manager, Content Moderator, Support). Defined via **RBAC**. | Admin panel (scoped) |
| **System / AI Grader** | Automated actor that evaluates submissions and issues certificates. | (background) |

A single person has **one account** and may hold multiple roles (e.g. an instructor who is also a learner). Roles are additive.

### 3.2 Permissions matrix (summary)
| Capability | Learner | Offline Student | Instructor | Staff (scoped) | Admin |
|---|:--:|:--:|:--:|:--:|:--:|
| Browse & buy courses | ✅ | ✅ | ✅ | ✅ | ✅ |
| Access purchased course content | ✅ | ✅ | ✅ (own+assigned) | – | ✅ |
| Access cohort content | – | ✅ (own cohort) | ✅ (own cohort) | – | ✅ |
| Take graded exam / get certificate | ✅ | ✅ | ✅ | – | ✅ |
| Author courses/content | – | – | ✅ | – | ✅ |
| Create quizzes/assignments/exams | – | – | ✅ | – | ✅ |
| Manage cohorts & assignments | – | – | ✅ (own) | – | ✅ |
| Create/manage events | – | – | ✅ (if organizer) | ✅ (Event Mgr) | ✅ |
| View own earnings/dues | – | – | ✅ | – | ✅ |
| Process/record payouts | – | – | – | ✅ (Finance) | ✅ |
| Set pricing/coupons | – | – | proposes | ✅ (Finance) | ✅ |
| Approve/publish courses | – | – | – | ✅ (Content) | ✅ |
| Manage users & roles | – | – | – | scoped | ✅ |
| Issue/revoke certificates | – | – | – | scoped | ✅ |
| Full financial reports | – | – | – | ✅ (Finance) | ✅ |

RBAC is data-driven: Admin can define staff roles as permission sets. The matrix above is the default seed.

---

## 4. System Architecture (logical, technology-agnostic)

The stack is the engineering team's decision. This section defines the **logical components and capabilities** the system must provide, and the **conceptual data model**. It is a contract of *behavior*, not implementation.

### 4.1 Logical components

```mermaid
flowchart TB
  subgraph Clients["Clients (responsive web first, mobile later)"]
    Pub["Public site / Catalog"]
    Learn["Learner app"]
    Instr["Instructor panel"]
    Adm["Admin panel"]
  end

  subgraph Core["Core Platform Services (capabilities)"]
    Auth["Identity & Access (auth, RBAC, profiles)"]
    Catalog["Course Catalog & Content Delivery"]
    Learning["Learning & Progress (enrollments, progress, quizzes)"]
    QEngine["Question & Assessment Engine (shared)"]
    ExamSvc["Exam & Grading Orchestrator"]
    Cert["Certificate Service (generation, storage, verify)"]
    Cohort["Offline / Cohort Service"]
    Events["Events / CTF Service"]
    Commerce["Commerce (orders, coupons, tax, refunds)"]
    Payout["Instructor Earnings & Payout Ledger"]
    Notify["Notifications (email/in-app)"]
    Reports["Reporting & Analytics"]
    Audit["Audit Log"]
  end

  subgraph Integrations["External capabilities / integrations"]
    Pay["Razorpay (payments & payouts)"]
    Video["Video hosting & adaptive streaming"]
    Store["Object storage (uploads, PDFs, media)"]
    AIGrade["AI grading capability (LLM/rubric)"]
    Sandbox["Code execution sandbox (coding Qs)"]
    Mail["Transactional email / SMS provider"]
  end

  Clients --> Core
  Commerce --> Pay
  Payout --> Pay
  Catalog --> Video
  Core --> Store
  ExamSvc --> AIGrade
  QEngine --> Sandbox
  Notify --> Mail
```

### 4.2 Required platform capabilities
- **Adaptive video streaming** with signed/expiring access so paid content can't be freely hotlinked; resume-playback and playback-speed support.
- **Object storage** for user uploads (assignments, exam file answers, event solutions), generated certificate PDFs, and media, with access control.
- **Code execution sandbox** to run learner code against test cases for coding exercises/questions, isolated and resource-limited.
- **AI grading capability** to evaluate typed/written and upload-style answers against a rubric/model answer and produce a score + feedback. (See §7.3.)
- **PDF generation** for branded certificates, deterministic and reproducible.
- **Payments** via Razorpay for collection; **payout tracking** for instructor dues.
- **Notifications** via email (transactional) and in-app; optional SMS.
- **Audit logging** for every sensitive action (grading overrides, certificate issue/revoke, payouts, role changes, refunds).

### 4.3 Conceptual data model (core entities)

```mermaid
erDiagram
  USER ||--o{ ENROLLMENT : has
  USER ||--o{ ORDER : places
  USER ||--o{ EXAM_ATTEMPT : takes
  USER ||--o{ CERTIFICATE : earns
  USER ||--o{ COHORT_MEMBERSHIP : in
  USER ||--o{ EVENT_REGISTRATION : registers
  INSTRUCTOR ||--o{ COURSE : authors
  INSTRUCTOR ||--o{ EARNING : accrues

  COURSE ||--o{ SECTION : contains
  SECTION ||--o{ LECTURE : contains
  LECTURE }o--o{ CONTENT_ITEM : "video|notes|quiz|coding"
  COURSE ||--o{ ENROLLMENT : sold_as
  COURSE ||--|| EXAM : "final exam"
  COURSE ||--o{ REVIEW : has

  EXAM ||--o{ EXAM_QUESTION : includes
  QUESTION ||--o{ EXAM_QUESTION : referenced_by
  EXAM ||--o{ EXAM_ATTEMPT : attempted_as
  EXAM_ATTEMPT ||--o{ ANSWER : contains
  EXAM_ATTEMPT ||--o| CERTIFICATE : yields

  COHORT ||--o{ COHORT_MEMBERSHIP : enrolls
  COHORT ||--o{ ASSIGNMENT : has
  ASSIGNMENT ||--o{ SUBMISSION : receives

  EVENT ||--o{ EVENT_REGISTRATION : has
  EVENT ||--o{ PROBLEM_STATEMENT : releases
  EVENT ||--o{ EVENT_SUBMISSION : receives
  EVENT ||--o{ EVENT_RESULT : declares
  TEAM ||--o{ EVENT_REGISTRATION : as

  ORDER ||--|| PAYMENT : settled_by
  ORDER ||--o{ EARNING : generates
  EARNING }o--|| PAYOUT : paid_in
```

Key shared entity: **QUESTION** is a single reusable type consumed by quizzes (practice), assignments (offline), exams (graded), and event screening — guaranteeing "question styling same for exams and this and throughout LMS" as required.

---

## 5. Feature Spec — Online Module (Courses)

### 5.1 Public catalog & marketing site
- Home/landing with NFSU (and campus) branding, featured courses, upcoming events, testimonials.
- Course catalog with **search, filters** (category/domain — e.g. Forensic Science, Digital Forensics, Cyber Security; level; price; language; rating), and sorting.
- **Course detail page** ("Udemy-style"): title, promo video, price, rating & reviews, "what you'll learn", prerequisites, full curriculum outline (sections → lectures with durations and free-preview lectures), instructor bio(s), FAQ, certificate preview, and a clear **Enroll/Buy** CTA.
- **Instructor public profile**: bio, credentials, courses, ratings.
- SEO-friendly pages, shareable links, and Open Graph cards.
- Legal/support pages: terms, refund policy, privacy, contact.

### 5.2 Purchase & enrollment (global, Razorpay)
- Cart or direct checkout; **coupons/discount codes**; regional price display (currency shown to user; settlement per §9).
- Checkout via **Razorpay** (UPI, cards incl. international, netbanking, wallets).
- Applicable **taxes** (e.g. GST) computed and shown per §9.4.
- On successful payment: enrollment is granted instantly, receipt/invoice emailed, and the course appears in the learner's dashboard. Order and earning ledger entries are created (§8).
- Failed/abandoned payments recoverable; idempotent handling of payment webhooks.

### 5.3 Course consumption (learner)
- **Learner dashboard**: "My Courses" with progress %, continue-where-left-off, and certificate status.
- **Course player** with left-hand **curriculum tree** (sections → lectures), main content pane, and progress ticks:
  - **Video lectures** — adaptive streaming, resume, speed control, captions/subtitles (if provided), attachments/resources per lecture.
  - **Notes/reading lectures** — rich text/markdown, downloadable resource files (PDF, slides).
  - **Quizzes (practice/formative)** — ungraded or self-graded, immediate feedback, unlimited attempts, built on the Question Engine.
  - **Coding exercises** — in-browser code editor, run against sample/hidden test cases in the sandbox, instant pass/fail feedback, "where relevant" per course.
- **Progress tracking**: per-lecture completion, per-section and overall %, "course completed" state that **unlocks the final exam**.
- **Comments / Q&A per lecture** (optional, moderatable) — learners ask, instructor answers.
- **Reviews & ratings** — enabled after a completion threshold.

### 5.4 Course structure & authoring (instructor)
- Create course → add **sections** → add **lectures**; drag-to-reorder sections and lectures.
- Per lecture, attach one or more **content items**: video (upload/replace), notes, resource files, a quiz, or a coding exercise.
- Set free-preview lectures, course metadata (title, subtitle, description, learning outcomes, prerequisites, level, category, language, promo video, thumbnail), and **price** (subject to admin approval, §8/§10).
- Define the **final exam** for the course (via Exam module, §7) and the **certificate template/criteria**.
- Save as **draft**, submit for **admin review/approval**, then **publish**. Versioning so edits to a live course are controlled.

---

## 6. Feature Spec — Shared Question & Assessment Engine

A single engine powers **quizzes, assignments, exams, and event screening**. Consistent authoring and consistent learner-facing styling everywhere ("questions styling same … throughout LMS").

### 6.1 Question types
| Type | Learner answers by | Auto-evaluated how |
|---|---|---|
| **MCQ (single correct)** | selecting one option | exact match to key |
| **Multi-select (MSQ)** | selecting multiple | set match / partial-credit rule |
| **True/False** | choosing T/F | exact match |
| **Fill-in / short answer** | typing a short value | key match (with normalization / accepted-answers list) |
| **Written / long answer (typed)** | typing free text in a rich editor | **AI grading** against rubric/model answer (§7.3) |
| **Upload / work submission** | uploading file(s) — code, docs, images, reports | **AI grading**/analysis against rubric; file type & size validated |
| **Coding question** | writing code in an in-browser editor | executed in **sandbox** against test cases; score from passed cases |

### 6.2 Authoring features
- Rich content in question prompts (text, images, code blocks, attachments).
- Per-question: marks/weight, difficulty, tags/topics, negative marking (optional), model answer & **rubric** (for AI-graded types), test cases (for coding), accepted file types/size (for upload).
- **Question bank** per instructor/course/campus; reusable across quizzes/exams/assignments; import/duplicate.
- Question **pools & randomization**: an exam can draw N random questions from a pool; option shuffling.

### 6.3 Learner-facing rendering (uniform everywhere)
- Identical component styling for a question whether it appears in a course quiz, an offline assignment, an exam, or an event screening.
- Autosave of in-progress answers; navigation between questions; flag-for-review; countdown timer where configured.

---

## 7. Feature Spec — Exam Module & Certificates

### 7.1 Exam definition
- An exam belongs to a **course** (online final exam) or a **cohort** (offline exam), or is standalone.
- Configurable: question set (fixed or pooled/random), total marks, **pass threshold**, duration/timer, number of **attempts**, availability window, per-question marks & negative marking, result/feedback visibility rules.
- **Eligibility gate**: online final exam unlocks only after the learner completes the course (configurable completion criteria). Offline exams open when the instructor opens the exam window (§8).

### 7.2 Taking an exam — integrity controls (lightweight, configurable per exam)
Configurable per exam by the author/admin:
- **Fullscreen lock** and focus/tab-switch detection (count and flag).
- **Copy/paste and right-click restrictions** on exam surface.
- **Question & option randomization** to reduce sharing.
- **Timer** with auto-submit on expiry; **single attempt per window** (or configured attempt count).
- **Suspicious-session flagging**: excessive tab-switches, timing anomalies, or multiple-session detection are recorded and surfaced to instructor/admin (does not auto-fail; informs review).
- Autosave + resilience: an accidental disconnect resumes the same attempt within the window.
- *(No webcam/live proctoring in V1; architecture leaves room to add it later — documented in Open Decisions.)*

### 7.3 Grading — fully automated (AI grades all)
> **Locked decision:** grading is **fully automated** and a certificate is issued **immediately** on submission with no mandatory human in the loop. This is the required behavior. Safeguards below protect the branded credential.

- **Objective questions** (MCQ/MSQ/T-F/fill-in): graded by key match instantly.
- **Coding questions**: executed in the sandbox against test cases; score = weighted passed cases (plus optional static checks).
- **Written/typed & upload answers**: graded by the **AI grading capability** against the author-provided **rubric + model answer**, producing a score and written feedback per answer.
- The system aggregates all parts into a **final score**, compares to the **pass threshold**, and — if passed — **issues the certificate immediately** (§7.4) and records the result.

**Safeguards (required, because a wrong grade lands on an NFSU-branded certificate):**
- Every AI-graded answer stores a **score + rationale + confidence** and is fully auditable.
- **Per-exam optional "hold for review" toggle**: default OFF (instant issue, per decision); when an author turns it ON for a sensitive exam, AI produces a provisional grade that an instructor confirms before the certificate releases. This keeps the default automated while giving NFSU a lever for high-stakes exams.
- **Learner re-evaluation/dispute window**: a learner may request a re-check; an instructor/admin can override a grade, which **re-issues or revokes** the certificate and is logged.
- Instructors/admins can always **manually override** any auto-grade after the fact.
- Rubric quality guidance is provided to authors (good rubrics → reliable AI grades).

### 7.4 Certificates
- On passing, generate a **branded PDF certificate** with NFSU + campus branding, learner name, course/exam title, grade/score (or grade band), issue date, a **unique certificate ID**, and a **verification URL / QR code**.
- Certificates are **stored permanently in the learner's profile** and **downloadable as PDF** any time.
- **Public verification page**: anyone can verify a certificate by ID/QR (shows validity, holder, course, date; revoked certificates show as revoked).
- **Templates** are configurable per course/campus (admin-managed); support signatures and seals.
- **Revocation**: admin can revoke (e.g. proven cheating or grading dispute); revoked certs are invalidated in verification and flagged in the profile.
- Certificate numbering is unique, sequential/traceable, and non-forgeable.

```mermaid
flowchart LR
  A["Complete course"] --> B{"Eligible for exam?"}
  B -- yes --> C["Sit exam (integrity controls)"]
  C --> D["Submit"]
  D --> E["Auto-grade: objective + coding + AI(written/upload)"]
  E --> F["Aggregate score vs pass threshold"]
  F -- pass --> G["Generate branded PDF certificate"]
  G --> H["Store in profile + verifiable via ID/QR"]
  F -- fail --> I["Show result; retake per attempt policy"]
  H -.-> J["Dispute/re-eval → override → re-issue/revoke"]
```

---

## 8. Feature Spec — Offline Module (On-Campus Cohorts)

Reuses the same content, question, exam, and certificate engines; adds cohort/classroom management.

### 8.1 Cohorts
- Admin/instructor creates a **cohort** (batch) tied to a program/course and campus, with a roster.
- **Student provisioning**: bulk import (CSV) or invite; students accept and their account gains cohort membership. (Offline students don't pay per-course through the store by default; enrollment is admin-granted — configurable if a cohort is paid.)
- Cohort has: linked course material (same player as online), a schedule/announcements area, roster, and instructor(s).

### 8.2 Instructor cohort tools
- Post **announcements**.
- Grant access to **course data / notes / resources** for the cohort.
- Create and assign **quizzes and assignments** (built on the Question Engine): typed questions answered on-site, or upload-style ("upload their work"), or coding — same styling as everywhere.
- Assignments have **due dates**, attempts, and visibility rules; submissions are collected online.
- **Grade** submissions: auto-graded types are automatic; the instructor can review AI grades and override; grade with feedback and a gradebook per cohort.
- **Open an exam** for the cohort — identical exam experience and integrity controls as the online module (§7); on pass, the **same certificate flow** applies (if the cohort/exam is certificate-bearing).

### 8.3 Offline student experience
- Sees enrolled cohort(s), material, announcements, pending/submitted assignments and grades, and any open exams — in the same unified dashboard as online courses.

---

## 9. Feature Spec — Payments, Commerce & Instructor Payouts

### 9.1 Payments (Razorpay)
- All paid transactions (course purchases, paid event registrations) flow through **Razorpay**.
- Supports UPI, Indian & international cards, netbanking, wallets — enabling **global purchase**.
- Server-verified payments via signature/webhook; **idempotent** order fulfillment; automatic **invoice/receipt** generation and email.
- Orders have states: created → paid → fulfilled → (refunded/partially refunded/failed).

### 9.2 Coupons & discounts
- Admin/finance can create coupon codes: %-off or flat, per-course or global, usage caps, expiry, first-time-user, campaign tracking.

### 9.3 Refunds
- Refund policy (configurable window) enforced; admin/finance can issue full/partial refunds via Razorpay.
- A refund **reverses the related instructor earning** in the ledger (§9.5) so dues stay accurate.

### 9.4 Taxes & invoicing
- Configurable **tax (GST)** handling with tax-inclusive/exclusive display, tax breakup on invoices, and institutional invoice fields (GSTIN, address). Global buyers handled per NFSU finance policy (documented as an open decision for finance to confirm).

### 9.5 Instructor earnings & payout ledger (the "what we owe" requirement)
- **Configurable revenue-share** per instructor or per course (%). (Locked decision.)
- On each **paid sale**, the system computes the instructor's earning: `gross − gateway fee − applicable tax → × instructor share%`, and posts an **earning ledger entry** tied to the order and course.
- **Refunds/chargebacks** post reversing entries.
- **Instructor earnings dashboard**: total earned, paid, and **outstanding due**, per course and per period, with a transaction-level breakdown.
- **Admin/Finance payout view**: for each instructor, **clearly shows the amount owed**, the underlying sales, and a **"record payout"** action that marks earnings as paid (with reference/date/method) and moves them out of "outstanding."
- Optional: automated disbursement via **Razorpay payouts/route** (future enhancement); V1 minimum is accurate accounting + manual "mark as paid".
- Full statements exportable (CSV/PDF) for accounting.

```mermaid
sequenceDiagram
  participant L as Learner
  participant S as LMS
  participant R as Razorpay
  L->>S: Buy course
  S->>R: Create order
  R-->>S: Payment success (webhook, verified)
  S->>S: Grant enrollment + create Order
  S->>S: Compute instructor earning → ledger (outstanding)
  Note over S: Admin sees "owed to instructor" grow
  S->>S: Admin records payout → earnings marked paid
```

---

## 10. Feature Spec — Events / CTF Module

Full **event-management + judged-submission** lifecycle (no live flag scoring in V1).

### 10.1 Public events surface
- Public **events listing** on the site: hackathons, CTFs, workshops — created by admin/event managers.
- **Event detail page**: description, theme/rules, timeline, eligibility, prizes, individual-vs-team, registration fee (if any), and register CTA.

### 10.2 Registration
- **Individual or team** registration (configurable per event; team size limits, team creation/join by code).
- **Optional payment** via Razorpay when the event is paid; free events skip payment.
- **Custom registration questions** defined by admin per event: e.g. GitHub profile, portfolio links, institution, and **screening-round submissions** (upload a solution / code / write-up for the "screening round").

### 10.3 Screening & selection
- Organizers/judges review registrations and screening submissions.
- **Shortlist / select** teams or individuals; selection status communicated (email + in-app).
- Selected participants proceed to the conduction phase.

### 10.4 Conduction (offline event, online artifacts)
- Participants attend **offline** for the actual event.
- **Problem statements** are released on the LMS and **visible only to selected teams**, at a scheduled release time.
- Selected teams **upload their solutions** on the platform (files/repos/links), within submission deadlines; multiple rounds supported if configured.

### 10.5 Judging, results & certificates
- Judges score submissions (rubric-based; reuse Question/rubric concepts where useful) and record results.
- **Results declaration**: publish rankings/winners on the event page and to participants; **leaderboard** view.
- **Certificates** for participants/winners (participation, ranking) via the same certificate engine, stored in profiles and downloadable.
- Full **event management** for admin: manage registrations, communications, rounds, deadlines, judges, and results.

```mermaid
flowchart LR
  P["Public event listing"] --> R["Register (indiv/team, optional pay)"]
  R --> SC["Screening submissions (GitHub/solution)"]
  SC --> SEL["Judges shortlist & select"]
  SEL --> REL["Release problem statements to selected teams"]
  REL --> SUB["Teams upload solutions"]
  SUB --> J["Judging & scoring"]
  J --> RES["Results declaration + leaderboard"]
  RES --> CERT["Certificates issued to profiles"]
```

> **Future option (documented, not V1):** live jeopardy-style CTF with flag challenges, instant validation, dynamic scoring, and real-time leaderboards — plus per-team challenge infrastructure. The data model should not preclude adding a `challenge/flag/submission-scoring` sub-module later.

---

## 11. Feature Spec — Admin Panel

A comprehensive backend (RBAC-scoped) covering "all the obvious things":

- **Dashboard**: revenue, enrollments, active courses, certificates issued, upcoming events, outstanding instructor dues, recent activity.
- **User management**: view/search users, roles & RBAC assignment, suspend/reactivate, impersonate-for-support (audited), provision offline students.
- **Instructor management**: onboard/approve instructors, set revenue-share %, view their courses & earnings.
- **Course management**: review/approve/publish/unpublish courses, edit metadata, moderate content, feature courses, manage categories/tags.
- **Question/exam oversight**: view question banks, exams, and results; override grades; handle disputes; manage certificate templates and revocations.
- **Cohort/offline management**: create cohorts, assign instructors, manage rosters.
- **Events management**: create/edit events, define registration & screening questions, manage selection, release problems, manage judging, declare results, issue certificates.
- **Commerce/Finance**: pricing, coupons, taxes, orders, refunds, **instructor payout ledger & record-payout**, financial reports/exports.
- **Certificates**: templates, issued list, verification management, revocations.
- **Content/media**: manage uploads, storage, promo assets, site pages (CMS-lite for marketing/legal pages).
- **Notifications/communications**: email templates, announcements, event/cohort broadcasts.
- **Reports & analytics**: sales, enrollments, completion rates, exam pass rates, event participation, per-instructor earnings.
- **Settings**: branding (logo, colors, certificate seals), campus configuration (multi-campus ready), tax config, payment config, roles/permissions.
- **Audit log**: searchable trail of sensitive actions.

**Multi-campus readiness:** although the pilot is NFSU Goa, the data model and admin should support **campus scoping** (courses, cohorts, events, branding per campus) so other NFSU campuses can be added without redesign.

---

## 12. Feature Spec — Instructor Panel

- **Course authoring** (§5.4): sections, lectures, content items, quizzes, coding exercises, pricing proposal, submit for approval.
- **Question bank & assessment authoring** (§6): create/reuse questions, build quizzes and exams, define rubrics, model answers, and coding test cases.
- **Cohort teaching** (§8): manage assigned cohorts, post announcements, create/assign/grade assignments & quizzes, open exams, gradebook.
- **Exam management** (§7): configure exams, integrity settings, review AI grades, override, handle disputes.
- **Event organizing/judging** (§10, when assigned): manage screening/selection, release problems, judge submissions, declare results.
- **Earnings** (§9.5): view earned/paid/outstanding, per-course breakdown, statements.
- **Engagement**: answer lecture Q&A, view course reviews and completion/exam analytics for own courses.

---

## 13. Non-Functional Requirements

- **Responsive web first**; PWA-ready and mobile-friendly so learners can consume on phones; native apps in a later phase (§2 N1).
- **Performance**: catalog and course player must feel instant; video via adaptive streaming; large question banks and exams must load and autosave reliably.
- **Scalability**: designed for global traffic spikes (e.g. an exam deadline or event registration surge); horizontally scalable capabilities.
- **Availability**: exam-taking and payment flows are critical paths; must be resilient (autosave, idempotent payments, graceful recovery from disconnects).
- **Security**:
  - Protected/paid video and content must not be trivially downloadable (signed, expiring access).
  - Uploads scanned/validated (type, size, malware) and access-controlled.
  - Code sandbox strongly isolated and resource-limited (untrusted code execution).
  - Payment handling server-verified; no client-trust for entitlements.
  - PII protection, encryption in transit and at rest, least-privilege RBAC.
- **Data integrity & money-correctness**: financial ledgers (orders, earnings, refunds, payouts) must be **auditable, reconcilable, and never lose an entry**; certificate IDs unique and tamper-evident.
- **Privacy & compliance**: comply with Indian data-protection expectations for an INI/government-affiliated institution; clear consent for any stored integrity/monitoring data; retain exam/certificate records per NFSU policy.
- **Accessibility**: aim for WCAG-AA-level accessibility on core learner flows.
- **Internationalization**: global buyers — currency display, English-first with i18n-ready structure; time zones handled for exam/event windows.
- **Auditability**: sensitive actions logged (grading overrides, cert issue/revoke, payouts, refunds, role changes).
- **Observability**: monitoring/alerting on payments, grading, certificate generation, and exam availability.

---

## 14. High-level Roadmap / Phasing

All features above are **in scope** for the product. Suggested delivery order to de-risk (final sequencing is the delivery team's, but recommended):

| Phase | Focus | Key outcomes |
|---|---|---|
| **P1 — Foundation & Online core** | Auth/RBAC, catalog, purchase (Razorpay), course player (video/notes/quiz/coding), Question Engine, learner dashboard. | A learner can buy and complete a course. |
| **P2 — Exams, certificates, payouts** | Exam module + integrity, fully-automated grading (incl. AI + sandbox), branded certificates + verification, instructor earnings/payout ledger. | Buy → learn → exam → certificate; admin sees instructor dues. |
| **P3 — Instructor & Admin depth** | Full instructor authoring, admin panel breadth (finance, coupons, refunds, reports), content moderation/approval. | NFSU can run the catalog end-to-end. |
| **P4 — Offline module** | Cohorts, provisioning, assignments/quizzes, cohort exams, gradebook. | On-campus batches run on the platform. |
| **P5 — Events / CTF** | Event lifecycle: listing, registration (paid/free), screening, selection, problem release, submissions, judging, results, certificates. | NFSU runs hackathons/CTFs end-to-end. |
| **P6 — Mobile & enhancements** | Native mobile apps; optional Razorpay auto-payouts; optional webcam proctoring; optional live-flag CTF. | Reach + polish. |

---

## 15. Open Decisions (to confirm with NFSU stakeholders)

| # | Decision | Recommendation / note |
|---|---|---|
| OD1 | **Fully-automated certificate issuance risk** | Confirmed to auto-issue instantly. Recommend enabling the optional per-exam "hold for review" for high-stakes/flagship certificates, plus the dispute/re-eval flow, to protect the NFSU brand. |
| OD2 | **International tax/invoicing & currency settlement** | Needs NFSU Finance confirmation: display currency, whether prices are INR-settled, GST treatment for foreign buyers, invoice format. |
| OD3 | **Refund policy specifics** | Window length, partial-refund rules, event-registration refunds. Finance to define; system will enforce configured policy. |
| OD4 | **Offline cohort payment** | Default: admin-granted (free to student). Confirm whether any offline programs are paid through the platform. |
| OD5 | **Proctoring depth** | V1 lightweight. Decide if/when webcam proctoring is needed for specific high-value certificates (privacy/consent implications). |
| OD6 | **Instructor identity** | Curated/approved instructors only (not open marketplace). Confirm onboarding/approval workflow owner. |
| OD7 | **Multi-campus rollout** | Build campus-scoped now; confirm which campuses follow Goa and any per-campus branding/policy differences. |
| OD8 | **Video hosting choice** | Team decision; must satisfy signed/expiring, adaptive-streaming capability requirements. |
| OD9 | **AI grading provider/model & guardrails** | Team decision; must meet auditability (score+rationale+confidence) and override requirements; consider cost per graded answer. |
| OD10 | **Live-flag CTF** | Out of V1; keep data model extensible for a future flag-scoring sub-module. |

---

## 16. Decision Log (locked)

| # | Decision | Rationale |
|---|---|---|
| D1 | **Pilot at NFSU Goa, built multi-campus-ready.** | Start focused; avoid a rebuild to scale to other NFSU campuses. |
| D2 | **PRD is technology-agnostic; engineering team selects the stack.** | Manager directive: this document specifies product, not implementation. |
| D3 | **Payments via Razorpay only (V1).** | Best fit for an India-based institution accepting global payments (UPI + international cards + Indian methods), and supports payout tracking. Multi-gateway deferred. |
| D4 | **All modules (Online, Exams+Certs, Offline, Events/CTF, Payments/Payouts, Admin, Instructor) are in scope**, delivered via a phased roadmap (§14). | Manager directive: "a PRD, it has to have everything." |
| D5 | **Responsive web first; native mobile apps in a later phase.** | Fastest path to launch; PWA-ready to ease mobile later. |
| D6 | **Exam grading is fully automated; certificate issues immediately** (AI grades written/upload; sandbox grades coding; keys grade objective). Safeguards: audit trail, optional per-exam "hold for review", dispute/override → re-issue/revoke. | Manager directive, with guardrails to protect the branded credential. |
| D7 | **Lightweight, per-exam-configurable proctoring** (fullscreen lock, tab-switch/copy-paste detection, timers, randomization, single-attempt, flagging). No webcam in V1. | Balances credential integrity with speed/privacy for V1. |
| D8 | **Instructor payouts = configurable revenue-share % per instructor/course**, computed net of gateway fees/refunds/taxes, tracked in a ledger with admin "record payout". | Directly satisfies "admin should be shown how much they owe the instructor." |
| D9 | **CTF module = event management + judged submissions** (register → screening → select → problem release → upload → judge → results → certificates). No live flag scoring in V1. | Matches the described real-world workflow; keeps V1 tractable. |
| D10 | **One unified Question Engine** powers quizzes, assignments, exams, and event screening with identical styling. | Requirement: "questions styling same … throughout LMS." |
| D11 | **One account, additive roles; RBAC-scoped staff/sub-admins.** | Single identity across modules; flexible institutional administration. |
| D12 | **Certificates are branded PDFs, stored in-profile, downloadable, and publicly verifiable (ID/QR), revocable.** | Credential must be trustworthy and portable. |

---

## 17. Next steps

1. Circulate this PRD to NFSU stakeholders (academics, finance, exam/certification, events) and resolve **§15 Open Decisions**.
2. Run **`/draft-architecture`** to turn this PRD into the project's `CLAUDE.md` (architecture + build rules) once the engineering team picks the stack.
3. Run **`/draft-ticket <first thing>`** to create the first ticket — recommended starting point: *Auth/RBAC + course catalog + Razorpay checkout* (Phase 1 foundation).
