# Brag Plan: NFSU LMS

## What is this app?
The official Learning & Examination Platform of the National Forensic Sciences University (an Institution of National Importance, Ministry of Home Affairs, Govt. of India) — one platform to learn from NFSU faculty, sit proctored exams, earn QR-verifiable certificates, run on-campus cohorts, and host CTF events.

## The angle
A national forensic university opened its gates to the world. The video treats the platform like a state-grade institution launching a flagship: quiet authority, navy and gold, serif headlines, and one continuous journey — a learner discovers a course, learns, sits an exam, and walks away with a credential the profession can verify by QR. The credential is the hero; everything builds toward the certificate landing on screen and getting stamped VERIFIED.

## Hook (first 2-3 seconds)
Dark institutional navy, faint evidence-grid backdrop. Gold overline fades up: "NATIONAL FORENSIC SCIENCES UNIVERSITY". Then the platform's real hero headline lands in large EB Garamond serif, two beats: "Forensic & cyber education," → "examined and credentialed." A slow scale-in (0.95 → 1.0) gives it trailer weight. The words are the university's own — no invented tagline.

## Key moments (the middle)
- **The enrolment click** — a real course card ("Cyber Law & Digital Evidence", price in ₹) slides in; a cursor clicks **Enroll** and the button confirms. Global commerce, one tap.
- **Learn → Examine** — a video-player frame with a gold progress bar filling, then a hard pivot to the exam runner: an MCQ with a live timer, an option gets selected, "Auto-graded" flashes.
- **The certificate builds itself** — the dark certificate card assembles piece by piece: crest ring, "This certifies that — Aarav Mehta", course line, cert ID `NFSU-GOA-2026-004821`, Distinction · 92%, QR code — then a gold **VERIFIED** stamp hits with a bell.

## Outro / punchline
Stats tick up fast (48,200+ learners · 12,940 certificates), then the lockup slams in: **NFSU LMS** — "Learn. Examine. Certify." — with the university motto in gold beneath: "Knowledge · Wisdom · Fulfilment". Hold, slow fade.

## User flow worth showing
1. **Discover & enroll** — course card in the catalog → Enroll click → paid enrolment (Razorpay).
2. **Learn, then sit the exam** — course player with progress → exam runner with timer and MCQ selection → auto-graded.
3. **Receive the verifiable credential** — certificate issued with ID + QR → verified.

This flow is the centerpiece: scenes 2–4 are the working app, not landing-page sections.

## Tone
- Preset: cinematic
- Creative direction (user's): premium, cinematic branding film — trustworthy, innovative, worthy of a prestigious national university; sleek UI animations, futuristic digital transitions, polished technology-brand aesthetic.
- Interpretation: cinematic scale with polished restraint — dramatic reveals and big serif type, but no chaos; motion is confident and unhurried, transitions are dramatic wipes/crossfades with subtle scale, and gold is used sparingly as the mark of authority.

## Format: landscape — 1920x1080
## Duration: 24 seconds (as built; plan drafted at 22s, scenes 2-4 lengthened for reading holds)

## Visual identity (from the project)
- Background: #0b1220 (dark institutional navy — the app's dark-mode base and certificate/sidebar surface)
- Primary navy: #1e3a5f (light-mode institutional navy) / #5a8ac0 (navy on dark)
- Accent (gold): #d4a72c on dark, #a16207 on light; gold-soft tint #fbf3e0
- Text: #e6ebf2 on dark, #0f1b2d on light
- Display font: EB Garamond (serif — the app's font-display)
- Body font: Inter; mono: JetBrains Mono (for certificate ID)
- Strongest visual element: the dark certificate preview card — gold-ringed crest, "Aarav Mehta", "Cyber Law & Digital Evidence", cert ID `NFSU-GOA-2026-004821`, "Distinction · 92%", QR code
- Secondary texture: the site's `bg-grid` — a faint 1px navy grid overlay

## Share copy (draft)
A national forensic sciences university, now one platform: learn from NFSU faculty, sit the exam, and earn a certificate anyone can verify by QR.

## Audio direction
- Role: cinematic support — steady premium bed carrying a continuous journey, with 3 big motion-matched hits
- Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (steady and clean; the polished/cinematic pick)
- Music treatment: start at 0s, volume ~0.32, short fade-in (~0.4s), fade out over the last 1.5s under the logo hold
- Music cue guidance: preset cue file read (`vol-12`, ~110 BPM). Strong-cue targets: **8.74s** (exam pivot / mid-journey beat), **17.47s** (VERIFIED stamp or logo slam), **22.93s** is past the 22s edit — use **19.66s** region for the final lockup settle instead. Beat-grid windows (~0.55s apart) may guide the certificate's sequential assembly, but each readable line must still hold ≥0.8s — snap accents, not text, to the grid.
- Audio-reactive treatment: subtle; music RMS/bass may make the gold glow and grid backdrop breathe slightly. No waveforms, no equalizer visuals, no pulsing text.
- SFX posture: sparse-cinematic — 3 big cues (hook land, verified stamp, logo slam) plus 2–3 quiet UI accents (enroll click, MCQ select, soft card assembly ticks)
- Audio-coupled moments: cursor click on Enroll (UI click), MCQ option select (click/switch), certificate elements arriving in sequence (soft drops, restrained), VERIFIED stamp (bell), logo lockup (deep bell)
- Restraint rule: never comedic, never dense; no sound on every element — the certificate assembly gets at most 2–3 soft ticks, not one per line; nothing louder than the three anchor hits.

## Storyboard

### Scene 1 — The Institution — 3.5s
Full-bleed #0b1220 with faint navy grid texture. Gold uppercase overline "NATIONAL FORENSIC SCIENCES UNIVERSITY" fades up (0.8s settled). The real hero headline lands in EB Garamond, large, two lines: "Forensic & cyber education," then "examined and credentialed." — second line arrives on a beat with gold color on "credentialed." Slow scale 0.95 → 1.0 across the scene.
Sequential/interaction: yes — overline first, then headline line 1, then line 2 (each holds ≥1.2s once settled).
Audio intent: authority arriving; the bed opens under a single soft deep hit as the headline lands.
Audio-coupled idea: one `impactSoft_medium` as line 1 lands; let line 2 ride the music.
Music: bed begins, low swell.
Transition mood: dramatic (soft wipe with scale) → Scene 2

### Scene 2 — Discover & Enroll — 4s
Light institutional surface (#f7f9fc) for contrast — the catalog moment. A real-looking course card slides in: category chip "Cyber Forensics", title "Cyber Law & Digital Evidence", instructor "NFSU Faculty", rating 4.7, price "₹4,999". A cursor moves to the navy **Enroll** button and clicks; the button flashes confirmation ("Enrolled ✓"). Small caption bottom-left: "Global enrolment · 190+ countries".
Sequential/interaction: yes — card slides in, cursor click on Enroll is simulated, button state changes.
Audio intent: precision; the platform responds instantly.
Audio-coupled idea: `ui/mouseclick1` on the click; soft drop for the card entrance.
Music: steady bed.
Transition mood: clean hard wipe → Scene 3

### Scene 3 — Learn, then Examine — 5.5s
Beat A (2.5s): dark player frame — video lesson UI titled "Module 4 · Digital Evidence Handling", gold progress bar fills 62% → 100%, "Module complete" tick.
Beat B (3s): pivot on the ~8.74s strong cue to the exam runner — dark exam UI, question header "Q 12 / 40", a short MCQ ("Which hash preserves evidence integrity?") with four options, a countdown timer chip top-right; option "SHA-256" gets selected with a click and locks in; a slim label stamps "Auto-graded".
Sequential/interaction: yes — progress bar fill; then simulated option selection in the exam.
Audio intent: focus and rigor; the pivot to the exam is the mid-film beat.
Audio-coupled idea: soft tick as the progress completes; `interface/click` on the MCQ selection.
Music: bed continues; the pivot lands on the strong cue.
Transition mood: dramatic → Scene 4

### Scene 4 — The Credential — 5s
Back to #0b1220. The certificate card (the app's real preview) assembles piece by piece, centered and large: (1) card frame with gold ring + "NFSU · Goa Campus / Certificate of Completion" header, (2) "This certifies that — **Aarav Mehta**" and course line "Cyber Law & Digital Evidence", (3) cert ID in JetBrains Mono `NFSU-GOA-2026-004821` + "Distinction · 92%", (4) QR code block. Then a gold **VERIFIED** stamp rotates/scales in over the corner near the ~17.47s strong cue. Assembly accents may ride the beat grid, but each text block holds ≥0.8s settled; the full card stays on screen ≥1.5s after the stamp.
Sequential/interaction: yes — four assembly steps then the stamp; this is the hero sequence.
Audio intent: gravity, then payoff — the most important 5 seconds of the film.
Audio-coupled idea: 2–3 soft drops across the assembly (not per element); `impactBell_heavy_000` on the VERIFIED stamp.
Music: bed swells slightly into the stamp.
Transition mood: soft crossfade → Scene 5

### Scene 5 — The Lockup — 4s
Stats flash in a single row and tick up fast (48,200+ learners worldwide · 12,940 certificates issued · 60 expert instructors), hold ~1.2s, then dissolve. **NFSU LMS** slams in, EB Garamond, full-scale, with "Learn. Examine. Certify." beneath and the motto "Knowledge · Wisdom · Fulfilment" in small gold caps under it. Hold to the end; music fades under the hold.
Sequential/interaction: yes — three stats arrive one by one (fast, ~0.3s apart, then the full row holds 1.2s); then the lockup.
Audio intent: the institutional close — one deep resonant hit, then quiet confidence.
Audio-coupled idea: subtle chip ticks on the stat count-ups (optional, quiet); `impactBell_heavy_003` on the NFSU LMS slam near the ~19.66s cue region.
Music: final swell, fade out over last 1.5s.
Transition mood: fade to dark.

**Scene durations as built: 3.3 + 4.3 + 5.5 + 6.0 + 4.9 = 24 seconds.**

**Music mood for this video:** cinematic — steady, clean, premium.
**Audio summary:** a single clean bed rises under an authoritative open, stays disciplined through the enrol/learn/exam journey with three quiet UI accents, swells into a bell-struck VERIFIED stamp, and closes on one deep hit under the NFSU LMS lockup before fading to dark.
