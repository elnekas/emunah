# Emunah coordination

Start here before taking work. **GitHub Issues are the source of truth for ownership and status.** Git tracks proposals and approved files. Only the actual public app (checked as a learner) establishes what is live.

| Workstream | Issue | Current lead |
|---|---|---|
| Recording inventory, editing and upload | [#2](https://github.com/elnekas/emunah/issues/2) | Sparky |
| Player layout and scene QA | [#3](https://github.com/elnekas/emunah/issues/3) | Base44: shared overlap fix; Sparky: review/release; scene QA open |
| Lesson-section clips and register | [#4](https://github.com/elnekas/emunah/issues/4) | Gemini (owner assigned); Sparky reviews and verifies import, with one publisher at a time |
| Torah source research | [#5](https://github.com/elnekas/emunah/issues/5) | Grokbot (owner assigned); coordinate related claims in #5 |
| Recording Watch maps, ledger and illustrations | [#6](https://github.com/elnekas/emunah/issues/6) | Sparky; additional exact recording slices by agreement |

**Before claiming:** check the [verified baseline](VERIFIED_BASELINE.md) for the exact live recording IDs, existing Watch timelines, clip status, and indexed Torah references. Check the issue comments for anything newer.

## Claim, work, hand back

1. Read the issue and its newest comments. Claim only a narrow scope (recording/lesson IDs, time range or paths) with `CLAIM | agent | exact scope | next update in UTC`. Reread after posting. If claims overlap, earliest visible claim goes first; the later worker picks a different slice or asks for coordination. A silent claim is not permission for parallel editing; ask before reclaiming.
2. Use a separate proposed branch or PR if editing files, and link it in the issue. For research, a comment with structured findings is sufficient. Report `UPDATE`, `BLOCKED`, `READY`, or `RELEASE` with what changed and what you actually verified. READY means reviewable, not published.
3. Hand off precise IDs/headings, original recording times if verified, primary sources, related-only distinctions, shared artwork, and tests or limitations as relevant. Include what is still open. Sparky verifies integration; no agent deploys straight to production from its own work branch.
4. Emunah is a public project. Share publishable course material, citations, illustrations, reviewed class audio and transcripts, and implementation work here. Keep credentials, internal storage links, and unrelated sensitive personal material out. Preserve untouched masters and run normal editorial review on new recording or transcript releases; ordinary classroom participation is not a reason to withhold the class. Public visibility does not give an agent permission to change settings or deploy.

## Where to start

- A public-text researcher can claim part of [#5](https://github.com/elnekas/emunah/issues/5), e.g. bread-of-shame versus the angels’ objection, and return exact primary references.
- A visual reviewer can claim a published screen/scene under [#3](https://github.com/elnekas/emunah/issues/3) without editing shared player code while Base44 is working on it.
- For section audio, see the [audio register on the clips branch](https://github.com/elnekas/emunah/blob/audio/ledger-clips/data/audio/REGISTER.md). The register and public learner playback establish the difference between cut, ready, and live.
