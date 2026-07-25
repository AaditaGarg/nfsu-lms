# Hyperframes Composition Brief: NFSU LMS

## Objective
Create a short cinematic launch-style brag video for NFSU LMS — the official Learning & Examination Platform of the National Forensic Sciences University.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080
- Duration: 24 seconds (as built)

## Source Material
- Project root: `/Users/ishank/AndroidStudioProjects/nfsu-lms` (app source in `lms-js/`)
- Primary files read: `lms-js/index.html`, `lms-js/src/index.css`, `lms-js/src/features/marketing/Landing.jsx`, `lms-js/src/data/seed.js`, `README.md`
- Product name: NFSU LMS
- Tagline / strongest claim: "Forensic & cyber education, examined and credentialed." — from an Institution of National Importance (Ministry of Home Affairs, Govt. of India)
- Key UI or visual moment to recreate: the dark certificate preview card (gold-ringed crest header "NFSU · Goa Campus / Certificate of Completion", recipient "Aarav Mehta", course "Cyber Law & Digital Evidence", cert ID `NFSU-GOA-2026-004821` in mono, "Distinction · 92%", QR code)
- Copy that must appear verbatim:
  - "Forensic & cyber education, examined and credentialed."
  - "NATIONAL FORENSIC SCIENCES UNIVERSITY"
  - "NFSU-GOA-2026-004821"
  - "Distinction · 92%"
  - "Knowledge · Wisdom · Fulfilment"
  - Stats: "48,200+ learners worldwide", "12,940 certificates issued"

## Creative Direction
- Tone preset: cinematic
- Creative direction (user's): premium, cinematic branding film — trustworthy, innovative, worthy of a prestigious national university; sleek UI animations, futuristic digital transitions, polished technology-brand aesthetic, premium sound design.
- Interpretation: cinematic scale with polished restraint — dramatic reveals, big serif type, confident unhurried motion; gold used sparingly as the mark of authority; no chaos, no comedy.
- Angle: a national forensic university opened its gates to the world. One continuous journey — discover a course, learn, sit the exam, receive a QR-verifiable credential. The certificate is the hero; everything builds to it being stamped VERIFIED.
- Hook: dark navy + faint grid; gold overline "NATIONAL FORENSIC SCIENCES UNIVERSITY"; the real hero headline lands in EB Garamond in two beats: "Forensic & cyber education," / "examined and credentialed."
- Outro / punchline: stats tick up, then the lockup: **NFSU LMS** — "Learn. Examine. Certify." — motto "Knowledge · Wisdom · Fulfilment" in gold caps. Hold, fade.
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals
  - Unrelated visual redesign
  - Comedic or playful notes — this is an institutional film

## Visual Identity
- Background (dark scenes): #0b1220; light catalog scene: #f7f9fc
- Text: #e6ebf2 on dark, #0f1b2d on light
- Primary navy: #1e3a5f (light surfaces) / #5a8ac0 (on dark)
- Accent gold: #d4a72c on dark, #a16207 on light; gold tint #fbf3e0
- Display font: EB Garamond (Google Fonts); Body font: Inter; Mono: JetBrains Mono (cert ID, timers)
- Visual references from the project: certificate preview card structure; `bg-grid` faint 1px navy grid texture; course-card layout (chip, title, rating, ₹ price, navy Enroll button); shield/QR motifs

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary:
1. The Institution — 3.3s — gold overline + two-line serif hero headline, slow scale-in
2. Discover & Enroll — 4.3s — light catalog surface; course card "Cyber Law & Digital Evidence" ₹4,999; cursor clicks Enroll → "Enrolled ✓"
3. Learn, then Examine — 5.5s — player UI with gold progress bar filling to 100%; pivot on strong cue to exam runner: MCQ "Which hash preserves evidence integrity?", timer chip, "SHA-256" selected, "Auto-graded" label
4. The Credential — 6.0s — certificate card assembles in 4 steps, then gold VERIFIED stamp hits on a strong cue
5. The Lockup — 4.9s — three stats arrive one-by-one and count up, dissolve; NFSU LMS lockup slams in with tagline + motto; hold and fade

## Audio
- Audio role: cinematic support
- Audio arc: bed rises under an authoritative open, stays disciplined through the enrol/learn/exam journey with quiet UI accents, swells into a bell-struck VERIFIED stamp, closes on one deep hit under the lockup, fades out over the last 1.5s.
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`
- Music treatment: start 0s, volume ~0.32, ~0.4s fade-in, fade out over final 1.5s
- Music cue guidance: bundled preset — `assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` (~110 BPM). Suggested strong-cue targets: 8.74s (pivot to exam), 17.47s (VERIFIED stamp), 19.66s region (lockup settle). Beat grid ~0.55s apart may guide certificate assembly accents — but text holds ≥0.8s; snap accents, not text.
- Audio-reactive treatment: subtle — music RMS/bass may make the gold glow and grid backdrop breathe. No waveform/equalizer visuals, no pulsing text.
- Audio-coupled moments:
  - Scene 1 headline land — one soft deep hit
  - Scene 2 Enroll click — mouse click
  - Scene 3 MCQ selection — UI click; progress-complete soft tick
  - Scene 4 certificate assembly — 2–3 soft drops (not per element); VERIFIED stamp — heavy bell
  - Scene 5 lockup slam — deep resonant bell; optional quiet ticks on stat count-ups
- SFX selection guidance: match the gesture; keep a coherent, restrained cinematic palette. Three anchor hits maximum; everything else quiet.
- SFX analysis guidance: `/Users/ishank/.claude/plugins/cache/brag/brag/0.2.2/skills/brag/assets/sfx/sfx-analysis.md` — prefer low high-frequency-risk files for repeated/polished moments.
- Exact SFX choice: Hyperframes chooses filenames, timestamps, density, volume based on the implemented animation.
- Audio files: copy chosen music and SFX into `brag-output/composition/assets/`

## Hyperframes Instructions
Follow hyperframes-core / hyperframes-animation / hyperframes-creative / hyperframes-keyframes / hyperframes-cli conventions. This is the /brag workflow — no intent interview, no generic promo routing.

Requirements:
- Show at least one real UI/copy element from the source project (certificate card + hero headline are mandatory).
- Keep all text readable in the final render (short label ≥0.8s settled; sentences ~0.3s/word).
- Keep the video at 24 seconds.
- Include the music + SFX layer as planned.
- Treat cue metadata as optional timing hints; 1–3 strong cue locks only.
- Use local assets for audio; never absolute paths.
- Run `npx hyperframes check` before render — it is brag's single gate.
