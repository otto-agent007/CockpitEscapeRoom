# Private flight log

## Purpose
Give the owner stage-level evidence of friction and completion with player choice.
## Current state
Production 0089364 saves locally. No historical events are available.
## Scope
Entry choice, progress counters, private storage, aggregate owner view and tests.
## Context and constraints
Owner approved anonymous gameplay analytics. Keep answers, full saves and identifiers off the wire. No change to progression, audio or art.
## Progress
Inspected the save model and deployment. Vercel denied storage creation via connector.
## Discoveries
Instrument failures reset after each correct answer. Count positive changes only.
## Decision log
Use one random ID per page run. Count resumes separately. Collect only after opt-in on the game domains. Use a bounded private log for the small family audience.
## Milestones
Instrument the client, validate and store snapshots, then check the protected report.
## Implementation steps
Use game state transitions, pause timers on hide, coalesce sends and reject stale writes.
## Validation plan
Test privacy boundaries, simulated concurrency, counts, dashboard layout and integration.
## Acceptance criteria
No tracking before consent. No public reads. Storage failures leave gameplay usable.
## Repair loop and stop conditions
Reproduce failures with small fixtures, recheck affected paths. Keep deployment disabled without credentials.
## Evidence
See validation notes below.
## Outcome and handoff
Provision a private store and production password before collecting data.

### Validation notes
Client, private handler and presentation implemented. The focused checks in TEST_REPORT.md passed. An initial browser package disabled web security by default and omitted Origin. Retested with that flag removed against a real local receiver, confirming Origin and same-origin metadata. No server validation was relaxed. Full game checks require the complete checkout in CI. The storage-backed production smoke is pending.

### PR #148 authentication review
The CodeQL job succeeded but its review still flagged a fast password hash. Compare the live Basic credentials directly with timingSafeEqual after checking byte lengths. The regression test reproduced a 503 for malformed non-string authorization before the fix. All five Node tests, the focused client test and privacy guard now pass. Check the latest review threads as well as the workflow status before deployment.

### PR #148 review fixes, 2026-12-25
- Storage now accepts BLOB_STORE_ID (Vercel's default OIDC connection) as well as BLOB_READ_WRITE_TOKEN. Requiring only the token returned 503 on a default connection.
- Owner approved removing the 90-second save and the 30-day blob expiry to reduce Blob operations. Old rows are hidden from the report and removed on the next write; an inactive file no longer deletes itself.
- The DC-9 `intro` stage is reported as Route briefing, not merged into Cinematic.
- The server tests moved to tools/flight-log/flight-log.test.mjs so `npm test` and CI run them. New regression tests failed before the fixes.
- CLAUDE.md records the exception. Storage-backed production verification is still pending.
