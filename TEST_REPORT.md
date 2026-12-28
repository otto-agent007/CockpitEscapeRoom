# Test report

## 2026-12-25 — Flight log review fixes (PR #148)

Five new or tightened regression checks failed on a6dcf492 and pass after the fixes: default Blob connection (BLOB_STORE_ID) accepted, no blob TTL, no timed saves with a single save on leaving, and every game stage accepted by the server with the DC-9 `intro` stage separate from the cinematic. The server tests now run in `npm test`. Full ESLint, typecheck, 1,119 unit tests and the privacy guard passed locally. Not verified: saving to a real private Blob store, which only runs in production.

## 2026-12-24 — Optional flight log

Focused checks passed on a source subset from 0089364. Vitest client privacy test, four Node handler checks, focused strict TypeScript, ESLint on changed TS/TSX, and privacy guard passed. Chromium with synthetic data showed no page overflow at 375, 768 and 1440 CSS px. A local HTTP receiver verified the browser sends a same-origin POST after opt-in. No real player events submitted. Full game CI and hosted private Blob verification remain separate. See plans/flight-log.md.

## 2026-11-11 — Arcade sound on iPhone, Restart round under Menu, smaller intro audio box

- **Owner (iPhone):** move the Restart round button under the Menu button; the sound in the fighting arcade is not working; the intro's sound/audio box at the bottom should be smaller, especially in landscape.
- **Sound:** the arcade, intro effects and Airbus effects use Web Audio, which iOS mutes with the Ring/Silent switch, while `<audio>`/`<video>` (film, greeting) play as media. Both the game and the arcade frame now set `navigator.audioSession.type = 'playback'` at startup (`src/game/audioSession.ts`; WebKit only, a no-op elsewhere).
- **Restart round:** moved into the Pause/Menu container. In portrait it sits directly under Menu (same x, width 134), and in landscape it takes its own cell under Menu in the right column (same x, width 93).
- **Intro audio box:** now a compact bottom-right corner box. The status line is kept for screen readers, and landscape drops the Volume label. It shrinks from 810×85 to **179×42** at 844×390 (from 21% to 2.3% of the screen) and from 371×85 to 227×44 at 390×844 ([evidence](preview-renders/arcade-sound-intro-box-2026-11-11/)).
- **Checks run:** `npm run check` passes (lint, typecheck, **1,110/1,110 unit tests**, build). Spoiler, privacy and budget guards pass (initial **585/600 KB**), as do `npm run assets:check` and `git diff --check`. Local production Chromium: **106 passed, 1 skipped (opt-in), 0 failed** across smoke (including intro-panel bounds and the ident-gag clearance), entry screen, arcade touch polish, layout, entry, selection, audio, backgrounds, Easter egg, accessibility and Home Screen mode. iOS audio-session behaviour cannot be emulated in Chromium; the owner verifies on the iPhone.

## 2026-11-11 — Arcade: no down buttons, automatic Restart round, no long-press callout

- **Owner (iPhone):** remove the down-arrow buttons that Scam Altman and Teflon Don showed; pop up a restart button when the round ends instead of going through the menu; stop the iOS Copy / Look Up / Translate / Search Web callout from appearing by accident.
- **Changes:** removed the P1/P2 down buttons and their visibility logic. The motion moves they fed are also on the native Special buttons, per the in-game help, and S still works on a keyboard. A `#round-restart` button (reusing the R command) appears 0.9 s after a K.O. or time-up, stays hidden while paused or while the menu is open, focuses for keyboard use and hides on restart (`src/dev/arcadeRoundRestart.ts`). The arcade page and, on touch screens, the main game set `user-select: none` and `-webkit-touch-callout: none` (typing fields excepted), and the arcade blocks `contextmenu` (Android).
- **Checks run:** `npm run check` passes (lint, typecheck, **1,107/1,107 unit tests**, build). Spoiler, privacy and budget guards pass (initial **584/600 KB**), as does `git diff --check`. Local production Chromium: **89/89** across the new `e2e/arcade-touch-polish.spec.ts` (no down button for either fighter; the restart pop-up on a fake-clock time-up, hidden behind the menu, restarting the round), arcade layout/entry/selection/audio/backgrounds/Easter egg, phone cockpit, accessibility, player copy, Home Screen mode and entry screen. A separate capture showed the pop-up after a CPU K.O. ([screenshot](preview-renders/arcade-touch-polish-2026-11-11/round-restart-844x390.png)). The iOS callout itself cannot be triggered in Chromium; the owner verifies on the iPhone.

## 2026-11-10 — iPhone film sound, Home Screen fullscreen, bigger landscape arcade

- **Owner (iPhone):** the film "should start with music automatically" (the greeting already played aloud), "can we get the full screen to work on the mobile browser?" (chose Home Screen mode after an explanation), and the arcade fighter screen should be "a little bigger in landscape and fill the screen more".
- **Film:** a shared film element is blessed for sound on taps in the Airbus and reward chapters (`src/game/mediaUnlock.ts`), and the film adopts it. The muted fallback and sound button remain.
- **Fullscreen:** a web app manifest plus Apple meta tags enable Home Screen mode. On iPhone, ⛶ opens a how-to; it is hidden in Home Screen mode. Desktop and Android keep real fullscreen; iPad gets the webkit fallback (`src/game/pageFullscreen.ts`).
- **Arcade:** in landscape, Pause and Menu moved into the side columns. The arena grows 466×326 from 391×274 at 844×340, and 537×376 from 463×324 at 844×390 ([evidence](preview-renders/iphone-film-fullscreen-arcade-2026-11-10/FIDELITY.md)).
- **Checks run:** `npm run check` passes (lint, typecheck, **1,104/1,104 unit tests in 101 files**, build). Spoiler, privacy and budget guards pass (initial **584/600 KB**; the manifest was scanned with no protected terms), as do `npm run assets:check` and `git diff --check`. Local production Chromium: **80/80** across arcade layout/entry/selection/Easter egg, Home Screen mode (3 new), film autoplay, reward, landscape film, viewer controls and entry screen. An earlier film/reward/Roboptimus/Engine-Out run passed 42/42. iOS sound permission and Home Screen launch cannot be emulated; the owner verifies on the iPhone.

## 2026-11-10 — Engine-Out: bank right, then bank right and thrust

- **Owner (iPhone):** the instrument scan and key are good. Engine-Out should be "banking right for the first part and the banking right and thrust for the 2nd part". The design was confirmed by preview before building.
- **Changes:** reverted #129's Engine-Out commits (back to #128's bank-cancels-drift). Added a SAFE RETURN speed bleed (0.35 × bank/25°, response 0.8/s). Paired thrust is real on phone and desktop, with D/A as thrust aliases in Engine-Out only. Copy and guidance teach "tap Increase".
- **Checks run:** `npm run check` passes (lint, typecheck, **1,095/1,095 unit tests**, build), including new tests for no-thrust energy failure, a phone tap rhythm completing SAFE RETURN with no unsafe time, shallow-turn overspeed, no bleed in Stabilization, D/A thrust aliases (Engine-Out only) and speed guidance. Spoiler, privacy and budget guards pass (initial **579/600 KB**), as does `git diff --check`.
- **Local production Chromium:** **42 passed, 1 failed** across Engine-Out, the phone cockpit specs, workload, Storm Line, player copy and accessibility. The failure is the pre-existing heavy-airbus flake (Captain Challenges heading checked within 5 s while the A320 loader fades). It precedes any flight input and fails identically on main's nightly. The new phone test passes: arrows and real thrust, with no Balance buttons. The SAFE RETURN completion e2e now holds the right trigger.

## 2026-11-10 — Phone instrument zoom, Captain's Key reach, Engine-Out phone balance

- **Owner (iPhone):** the locker is fixed. Asked for the mobile scan to zoom in on the airspeed indicator, the key to stop sitting off screen to the right, and Engine-Out to use the desktop arrow/D rhythm again. The owner chose "phone thrust buttons act as D".
- **Changes:** reverted the Engine-Out sidestick-drift change (`f991373`). Phone Increase/Decrease now hold right/left balance. Narrow-screen scan framing is fitted to the flight instruments. The DC-9 look stops are now 1.0 right and 0.30 down.
- **Measured** in local production Chromium with touch emulation ([evidence](preview-renders/phone-scan-and-key-2026-11-10/FIDELITY.md)): the key moves from (406, 750) off screen to (241, 545) on 390×844, and on 1440×900 from about (1003, 889) on the bottom edge (calculated from the camera geometry) to a measured (781, 614). The phone scan FOV is about 31° instead of 60°. The 1440 scan screenshot and camera state are byte-identical to `main`.
- **Checks run:** `npm run check` passes (lint, typecheck, **1,088/1,088 unit tests in 99 files**, build). Spoiler, privacy and budget guards pass (initial **579/600 KB**, total 188.4/190 MB), as do `npm run assets:check` and `git diff --check`. `e2e/mobile-cockpit.spec.ts` passes **17/17** against the candidate build, including the new "phone Engine-Out Increase balances the drift the way D does".

## 2026-11-09 — Locker lighting, iPhone Restart recovery, Engine-Out sidestick controls

- **Owner reports (iPhone, Brave, captainskey.vercel.app at `aaa6808`):** the locker cinematic and hat reveal were too dark; after Restart in the same tab the DC-9 rendered all black; in Engine-Out, keep working sidestick arrows and paired thrust and remove directional balance.
- **Locker.** The production GLB has no `LOCKER_HAT_LIGHT` (or cubby door), so the reveal switched a light that did not exist. A React-owned spot light now aims at the hat's world-space bounds centre, and locker-only tone-mapping exposure is 1.6, restored on unmount. Luminance census in local production builds ([evidence](preview-renders/locker-lighting-2026-11-09/FIDELITY.md)): at the real `hat-focus` reveal the hat-box median goes from 0.045 to 0.262 at 1440 and from 0.042 to 0.236 at 375. The watch view's lit median goes from 0.047 to 0.085. Pre-reveal frames are byte-identical with the hat light alone. The owner's visual review is pending.
- **DC-9 black screen.** The black screen does not reproduce on desktop: the DC-9 renders on three 0.186.1 and 0.187.0, and after Restart from the locker, with a live context. Restart now reloads when the save was really cleared (RESET first, so a late tick cannot re-save progress), and keeps the in-memory reset when storage refuses. A `webglcontextlost` notice offers Reload and clears on restore. Physical iPhone confirmation is pending.
- **Engine-Out.** A right bank cancels the drift (authority 1.0: any steady right bank from 2.5° to 25° keeps it within 0.45, which contains the 8-24° SAFE RETURN band). The directional axis, A/D keys, right-stick X and Balance holds are removed. Corridor failure is named before drift in Diversion. Bank response is unchanged (springs back on release, owner's choice). Paired thrust is unchanged.
- **Checks run.** `npm run check` passes (lint, typecheck, **1,082/1,082 unit tests in 98 files**, build). Spoiler, privacy and asset-budget guards pass (initial **578/600 KB**, total 188.4/190 MB). `npm run assets:check` passes, and so does `git diff --check`. Focused local-production Chromium 1248: **55/57**, then the two failures were fixed and rerun green: the arcade Restart persistence test passed after the RESET-before-reload fix, and the new context-loss test needed the lost-context extension handle kept. The new `e2e/graphics-recovery.spec.ts` was also run against the live production build, where both tests fail as they should.

## 2026-11-07 — PR124 ready-for-review CI repair

- Inspected live [CI run42420716684](https://github.com/otto-agent007/CockpitEscapeRoom/actions/runs/42420716684) at head9bb74ee: quality/CodeQL/Vercel/heavy browser groups passed; light-1 failed one old Airbus mobile-toggle assertion (four keyboard-entry cases recovered on retry), and light-2 failed two desktop-emulated orientation resizes while fullscreen. Browser-smoke reflected those failures.
- Updated only the Airbus test contract to preserve desktop toggling and assert the approved mobile native controls/geometry/accessibility. Film rotation tests now exit actual fullscreen before Playwright resizes its desktop window; native fullscreen/orientation coverage is unchanged. Both errors were reproduced before repair, including exact fullscreen protocol failures on bundled Chromium1248.
- Fixed a verified earned-access publication race: the storage flag could appear53ms before shortcut listener installation. Persistence now runs after the shortcut effect and retries each completion through a private request counter. New regressions fail before the publication/recovery fixes and pass afterward. Existing denied-storage, reload, restart and native-chord assertions remain intact. No approved visual, asset, rules or persistence-schema changes.
- Final default-Chromium1248 browser run passes **42/42 in2.2m with zero retries** (`/tmp/pr124-ci-repair-browser.log`). Fresh lint (unrelated `.worktrees/**` excluded), typecheck, **1078/1078 unit tests**, build, privacy/spoiler/budget checks pass (`/tmp/pr124-ci-repair-final-quality.log`), initial578/600KB. Independent review found no residual issue. The earlier screenshot receipt is unchanged historical evidence; [CI repair source receipt](preview-renders/mobile-arcade-film-2026-11-07/ci-repair-source.json) records the nonvisual delta. Physical-phone limitations remain unchanged. Fresh remote results will be recorded on the PR; no merge/promotion.

## 2026-11-07 — Mobile arcade and Model FLY landscape

- Owner selected arcade controls below the arena in portrait and beside it in landscape. The complete 320×224 arena stays clear of native ≥48px movement/attack controls; Pause/Menu remain reachable. Selection fits Start at 375×812. Menu pauses, clears held input, contains focus and keeps Resume explicit. Separate pointers/keyboard ownership and safe cancel/blur/hidden/resize/pagehide prevent stuck actions; native P2 controls stay available. No sprites, combat rules/timing/balance, audio or models changed.
- Earned mobile entry is a three-second hold on the completed tribute heading, with native keyboard/assistive activation and existing T+M+B preserved. Short/cancelled/moved-away holds, blur, backgrounding and unmount do not open it. Root App restores Return focus after React commits the game main. A trace reproduced the original retry failure: RAF focused the old non-focusable arcade main while the iframe was active; the original assertion is retained and passes after the fix (`/tmp/mobile-return-focus-2026-11-07/events.json`, `/tmp/mobile-secret-return-green.log`, 4/4 in 30.0 s).
- Model FLY now offers **Watch landscape** with supported fullscreen/orientation, native Safari video fullscreen or rotate-phone fallback. A compact strip below the picture keeps custom controls off the film. Rotation preserves time/sound; autoplay, sound recovery, retry, Skip, Replay and tribute remain intact. Stale API completions release only owned presentation. Guidance and accessible descriptions follow actual orientation. Browser API basis: [MDN ScreenOrientation.lock](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock), [Apple native video fullscreen](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/Using_HTML5_Audio_Video/ControllingMediaWithJavaScript/ControllingMediaWithJavaScript.html).
- Fresh full lint (`npm run lint -- --ignore-pattern '.worktrees/**'`), typecheck, **1,078/1,078 unit tests in 98 files**, and build pass (`/tmp/mobile-arcade-film-final-quality.log`). Asset/model/intro checks pass with existing unused-UV warnings; privacy/spoiler/budget guards pass at **578/600 KB initial**, 188.4/190 MB total (`/tmp/mobile-arcade-film-guards.log`, `/tmp/mobile-arcade-film-final-guards.log`). No dependencies, assets, test assertions or budget limits weakened.
- Final local-production Chromium passes **42/42 in 3.1 m** (`/tmp/mobile-arcade-film-production.log`), covering all new responsive/input/entry/API cases plus audio/controller, unlock/storage/retry, axe, reduced motion and the complete reordered journey. Earlier dev worker runs overlap and are not additive. [Final real screenshots, geometry and source fingerprints](preview-renders/mobile-arcade-film-2026-11-07/FIDELITY.md) pass a separate capture run **1/1 in 22.2 s** with no collected runtime/console errors. Runtime movie bytes/hash match disk; source fingerprints match current code. Independent full-diff and focus-fix review has no Critical/Important/Minor issue. Browser plugin unavailable; installed Chromium/mobile touch emulation used. Physical iOS/Android, Safari/Firefox and the protected hosted browser remain untested; orientation/native-Safari branches use stubs. Owner approved the mobile arcade layout and landscape film screenshot visuals on 2026-11-07 ("ok looks good"). Physical-phone validation and final complete-game review remain separate. No production merge/promotion.
- [Draft PR #124](https://github.com/otto-agent007/CockpitEscapeRoom/pull/124) is updated for code commit `ecd71fc43aff341963a2ad69e27448d4bacaee00`. The [review preview](https://cockpit-escape-room-734r8z3br-ottoagent007-gmailcoms-projects.vercel.app/) is READY (`dpl_7CryBLNrFUaJQi8VdArBxUkKpbd7`) with matching source metadata; authentication is unchanged. The four-view contact sheet is displayed in owned tmux pane %1. This receipt update changes documentation only. Actual browser tests used local production; production is unchanged.

## 2026-11-07 — Compact mobile Airbus controls

- Owner requested removing mobile pitch up/down, using bank arrows, and shrinking the whole box. Both Storm Line and Engine-Out now use a tray capped at **280px**, previously 380px. At 375×812 the cockpit is **532px tall**, previously 432px (**23% more cockpit height**). The 667×375 tray is 172px, previously 198px. The hold box fits its single button row; captions/spacing are tighter. Longer readouts/task details remain scrollable, with required actions first and route guidance persistent. Arrow buttons retain accessible names “Hold Bank left/right”. Native holds, thrust/balance, DC-9 departure pitch and desktop A320 pitch remain available. No simulator, camera, model or dependency changes.
- Fresh lint/typecheck/build, **35/35 focused Airbus simulation/input tests**, and asset budget pass (`/tmp/mobile-airbus-arrows-quality.log`, `/tmp/mobile-airbus-compact-quality.log`, `/tmp/mobile-airbus-compact-publish-build.log`, `/tmp/mobile-airbus-compact-final-lint.log`). Initial download is **578/600 KB**. Before/after browser checks reproduced the original pitch buttons, oversized tray and inherited landscape meter row; each fails before its fix. Final production Chromium checks pass **17/17 in 30.4 s**, covering five compact sizes, 1440 desktop restoration, later three-way route/corridor choices, longer live Engine-Out guidance, toolbar clearance, two-finger bank/thrust, Help/pause/focus, native keyboard, reload and axe (`/tmp/mobile-airbus-compact-final-production.log`). Browser plugin unavailable; installed Chromium with touch emulation used.
- [Updated actual production A320 captures and geometry](preview-renders/mobile-airbus-compact-2026-11-07/FIDELITY.md) are separate from the first arrow-only captures in `preview-renders/mobile-airbus-bank-controls-2026-11-07/` and the original milestone. The smaller phone image is displayed in owned tmux pane %1. Source fingerprints accompany both scenarios. Independent scoped review found no remaining Critical/Important/Minor issue after the landscape meter fix; `git diff --check` passes. Physical devices, Safari/Firefox and the protected hosted browser remain untested; the previous full journey/unit run is historical. Owner visual review remains pending. This refines draft PR #124; no production merge/promotion.
- Final real-GLB capture checks pass **2/2 in 2.2 minutes** (`/tmp/mobile-airbus-compact-final-capture.log`), producing four phone/landscape screenshots. They assert toolbar clearance after live guidance updates, collect no runtime/console errors, and their three source fingerprints match the current files.

## 2026-11-06 — Mobile cockpit touch controls

- Owner chose compact native controls below the cockpit, with instructions in Help. DC-9 control check shows its current axis; scan/shutdown keep visible wrong-answer coaching; Memphis retains the 1995 memory/live cue, phase controls and safe retry. A320 label cards, flight holds and required task actions use the reserved tray. Continuous buttons are at least 48px; utilities at least 44px. Two fingers can steer and adjust thrust independently, with safe lift/cancel/blur/unmount release. Native modal Help contains focus, resets at breakpoints and pauses flight for explicit Resume.
- Compact presentation covers 375×812, 667×375, 768×1024, 932×430 and 1024×768; 1440×900 retains the desktop interface. The actual canvas ends where the tray begins. In short landscape, auxiliary readout/task/long-guide details can scroll while essential actions/holds remain visible. No game rules, persistence schema, aircraft geometry/material/light/camera source, approved entry art or dependency changed. DC9 UI is deferred to its chapter to retain the existing initial-download limit; compact CSS loads with main styles to avoid a reload flash.
- Fresh constituent full check passes: lint excluding unrelated `.worktrees/**`, TypeScript, **1,060 unit tests in 96 files (4.53s)** and production build (`/tmp/mobile-cockpit-release-quality.log`). Fresh assets/58 intro assets/51 preloads, privacy/spoiler guards pass. Final build/guards (`/tmp/mobile-cockpit-publish-{build,guards}.log`) pass, with **577/600 KB** initial download and unchanged limits.
- Broader production Chromium regression run passes **29/29 in 1.8m**, including complete reordered journey, desktop native/keyboard controls, scan errors/hints, saved progress, native Storm/Engine-Out workloads, viewer help and chapter axe checks (`/tmp/mobile-cockpit-final-production.log`). After compact-only refinements, final mobile/layout/accessibility coverage passes **15/15 in 17.6s**, and the last non-overlap/visible-task/button-spacing cases pass **2/2 in 4.6s** across all five compact sizes (`/tmp/mobile-cockpit-final-mobile-production.log`, `/tmp/mobile-cockpit-publish-flight-tests.log`). Counts overlap; they are not additive.
- [Actual browser evidence](preview-renders/mobile-cockpit-controls-2026-11-06/FIDELITY.md) includes real DC-9/A320 GLBs at phone/landscape/tablet/desktop sizes, no-cache runtime bytes/hashes matching disk, and a successful phone tap on the real 3D sidestick with a placed-label screenshot. Browser plugin unavailable; installed Playwright/Chromium used against local production on port 4174. Independent source review has no Critical/Important residual. Fixed review findings include visible early coaching, modal focus/resize reset, landscape live cue, native accessible names, Help contrast, fallback target inset and non-overlapping touch areas.
- [Asset/presentation report](asset-reports/mobile-cockpit-touch-controls-2026-11-06.md) records the unchanged model authority and exact runtime hashes. Source files are fingerprinted in the evidence folder. Physical-device Safari/Firefox/audio and hosted-browser validation remain untested. Owner mobile playtest approval remains pending; no production merge/promotion. [Draft PR #124](https://github.com/otto-agent007/CockpitEscapeRoom/pull/124) is stacked on #123. Its [mobile preview](https://cockpit-escape-room-dauwqu3xv-ottoagent007-gmailcoms-projects.vercel.app/) is READY for code commit `bbc18848cfb0b3a4d490522416d3a17f7f90b151` (deployment `dpl_2v7JTw3nkfKokeTrxhjYcdCTZq49`). Authentication is unchanged; hosted readiness/source identity is verified, with browser proof from local production. The before/after is displayed in the existing tagged tmux pane.


## 2026-11-06 — Remove the entry sound helper line

- Owner requested removal of “Your flight begins with sound.” `GameEntry.tsx` now omits that paragraph and the Begin button's unused aria-describedby relationship; `styles.css` removes its dead selectors while preserving loading-status styles. The native sound-start action, font, art, icons and game state are unchanged.
- Fresh focused ESLint and TypeScript/production build pass (`/tmp/captains-key-no-sound-line-quality.log`). Existing entry/accessibility Chromium checks pass **8/8 in 11.3 seconds** (`/tmp/captains-key-clean-copy-browser.log`), including pointer/Enter audio, retries, reload/resume, reduced motion, font fallback and axe. Browser plugin unavailable; installed Playwright/Chromium used.
- [Actual page captures and measurements](preview-renders/captains-key-entry-clean-copy-2026-11-06/results.json) at 1440×900, 768×1024 and 375×812 confirm no helper text or dangling aria-describedby, no document overflow, decoded fonts, full title/art/Begin visibility, no runtime/console errors or external requests. Enter starts advancing, unmuted/unpaused audio (0.34986 s). Desktop/phone screenshots were visually inspected; desktop capture is in the existing tagged tmux pane. Initial budget passes **596/600 KB**; diff review/check passes. Full unit/journey suites and other browsers were not rerun for this small copy removal. The existing draft PR receives this change; production remains unchanged.


## 2026-11-06 — Owner-selected Bungee font revision

- The owner chose **B — Bungee** from three actual-page font previews. The title and Begin button now use Bungee 400; dedication, sound and retry/loading text use Barlow 500. Both WOFF2 fonts and original OFL licenses are hosted locally. Scoped CSS fits the wider title to its column; no game logic, selected artwork, icons, production dependency or budget limit changed. Files: `src/styles.css`, `index.html`, public font files, the existing missing-font browser fixture, and current design/provenance records.
- Fresh lint (`npm run lint -- --ignore-pattern '.worktrees/**'`), `npm run typecheck` and `npm run build` pass; `/tmp/captains-key-bungee-quality.log`. Production Chromium entry/accessibility checks pass **8/8 in 13.2 seconds** using `PLAYWRIGHT_PORT=4174 PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/home/user1/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome npm run test:e2e -- e2e/entry-screen.spec.ts e2e/accessibility.spec.ts --grep 'entry|intro cinematic'`; `/tmp/captains-key-bungee-browser.log`. This includes both fonts blocked, native audio activation/advancing sound, Enter/reduced motion, retry, reload, saved resume, artwork/icons and no serious/critical axe violations.
- [Current browser evidence](preview-renders/captains-key-bungee-entry-2026-11-06/FIDELITY.md) covers 1586×992, 1440×900, 1280×720, 901×900, 768×1024, 375×812 and 667×375. Both fonts decode; title, complete artwork and Begin remain visible; no horizontal/vertical document overflow, runtime/console errors or external requests. Enter starts the cinematic with unmuted/unpaused audio advancing to 0.352561 s. The 1440 px actual browser screenshot is displayed in the existing tagged tmux pane.
- `npm run assets:check`, spoiler/privacy guards, `node tools/ci/asset-budget.mjs` and diff checks pass; `/tmp/captains-key-bungee-guards.log`. Initial download is **597/600 KB**. Original art/icon bytes are unchanged. Independent scoped diff review finds no Critical/Important issue; one Minor font-character description was corrected to distinguish requested subset characters from the provider's actual glyph coverage. Unit/game-journey suites were not rerun for this CSS/font-only revision; their previous results below remain historical. Other browsers, physical devices and the protected hosted preview have not been browser-tested in this revision.


- Updated [Bungee preview](https://cockpit-escape-room-8qogsdllr-ottoagent007-gmailcoms-projects.vercel.app/) is READY for code commit `83d91edd2cc48ed1ad1f873b62decc834cd8a46d`; [draft PR #123](https://github.com/otto-agent007/CockpitEscapeRoom/pull/123) is updated. Protection remains unchanged. Vercel metadata verifies hosted build readiness/source identity; all actual browser checks used the local production build. Production is unchanged.

## 2026-11-06 — Owner-selected B and complete arcade entry restyle

- The owner reviewed three generated options in the tmux image pane, chose **B — Arcade Adventure**, requested the whole page share that style, and approved its full-page concept. The page now uses the original B source, a three-line pixel title, locally bundled pixel type, indigo/amber colors, stepped borders and a square beveled Begin control. The selected 32 px preview is copied unchanged as the tab icon. Source/encoder/font/license records are in [the selected artwork report](asset-reports/captains-key-arcade-entry-2026-11-06.md). Unselected A/C art remains local; no reward or cockpit model changed.
- Current `npm run lint -- --ignore-pattern '.worktrees/**'`, `npm run typecheck` and `npm run build` pass (`/tmp/captains-key-arcade-final-build.log`). Fresh full `npm run test` passes **1,060/1,060 tests in 96 files** (`/tmp/captains-key-arcade-final-checks.log`). Only independent local checkouts are excluded from lint, as in the earlier entry checkpoint; rules and product tests are unchanged.
- Current production Chromium passes **8/8 entry/accessibility cases in 11.1 seconds** (`/tmp/captains-key-arcade-final-browser.log`): real user-activation sound start, silence before Begin, Enter/reduced motion, asset retry, reload and later-save resume, decoded art/icons, full-viewport title/art/Begin, blocked-font fallback, and axe entry/intro checks. Existing GameIntro and journey rules are unchanged; the earlier complete-journey run was not repeated for this visual restyle.
- Independent review found no Critical/Important issues. It reproduced a minor Courier-fallback title overlap; a new focused browser regression failed RED at 901 px (`/tmp/captains-key-arcade-font-red.log`). Metric-adjusted local fallback fonts now pass the regression at 901/1024/1440. Viewport assertions were strengthened to require complete intersection and include the title. The report's WebP recipe now includes effort 6, which independent review verified reproduces the exact runtime bytes.
- Final screenshots were inspected against the approved concept at native **1586×992**, plus **1440×900, 1280×720, 768×1024, 375×812 and 667×375**. All retain full primary content, no horizontal/vertical overflow, no framework overlay, no page/console errors and no external requests. Native Enter starts advancing, unpaused, unmuted audio. Actual evidence and the eight-point visual/copy comparison are in [the fidelity record](preview-renders/captains-key-arcade-entry-2026-11-06/FIDELITY.md). Browser plugin unavailable; installed Chromium used. The actual browser screenshot is displayed in the existing tagged tmux pane `%1`.
- Assets, spoiler/privacy guards and budget pass: **58 intro assets / 51 preloads**, total build **188.4/190 MB**, initial **591/600 KB**, largest script **540/850 KB** (`/tmp/captains-key-arcade-final-checks.log`). An initial 603 KB result was corrected by palette-encoding the optional touch icon to 8,021 bytes; the selected 32 px icon and main art were not changed. No guard or limit was weakened. Old rejected display/icon assets are omitted from builds while their source history is retained.
- The owner-approved concept is implemented faithfully, including copy, native controls, pixel typography, palette, frame geometry, artwork placement and responsive adaptations; no material mismatches remain in inspected states. Safari/Firefox and physical-device audio output remain untested. PR #123 is the review vehicle; production merge/promotion is not part of this checkpoint.
- Hosted handoff: [PR #123](https://github.com/otto-agent007/CockpitEscapeRoom/pull/123) describes the final arcade implementation; [its preview](https://cockpit-escape-room-m3lt9qitl-ottoagent007-gmailcoms-projects.vercel.app/) is READY for code commit `1358538d703b4d517e6105b5c8a1f475b953731e`. Preview protection remains unchanged. Actual browser checks used the local production build; this documents hosted build readiness and exact source identity, not a hosted browser or other-browser pass.

## 2026-11-06 — Click to begin, soundtrack start and winged-key icon

- The owner chose a silent illustrated Begin page so the cinematic soundtrack starts from a real click or Enter press. `GameEntry` displays a generated gold winged key, the existing game title and a native Begin control; `GameIntro` keeps preloading but calls `audio.play()` only from that control. Initial-art failure disables Begin and retains retry. The cinematic, PRESS START handoff, chapter progress and saved later-chapter resume remain intact. Root guidance and current design docs now describe this owner-directed entry.
- Built-in image generation produced one square original retained in `art-source/branding/`. The entry uses its **640 × 640 / 27,370-byte WebP**; matching 16/32 px favicons and a 180 px touch icon derive from the same source. Source, exact prompt, derivative sizes and SHA-256 hashes are recorded in [the artwork report](asset-reports/captains-key-entry-art-2026-11-06.md). No production dependency or aircraft/reward asset changed.
- RED: the new real-browser test failed on the unchanged production code because the Game entry region did not exist (`/tmp/captains-key-entry-red.log`). After implementation, all **5/5 entry tests** passed (`/tmp/captains-key-entry-green.log`), observing no play requests and paused media at zero before Begin, then exactly one unmuted play request with **active native user activation** and advancing media time. Enter/reduced motion, initial-art retry, reload, later-save resume and favicon loading passed.
- Wider production Chromium coverage passes **30 tests, 1 optional owner-capture test skipped, in 1.5 minutes** (`/tmp/captains-key-entry-browser.log`). It includes entry and cinematic axe accessibility, both Airbus restart paths, sound rejection/retry, sound-control focus safety, pointer/Enter/Space/controller PRESS START, exact cinematic boundaries, deferred-art behavior, responsive intro controls, protected reward requests and the complete reordered journey.
- `npm run lint -- --ignore-pattern '.worktrees/**'`, `npm run typecheck`, `npm run test` (**1,060 tests in 96 files**) and `npm run build` pass (`/tmp/captains-key-entry-validation.log`). The initial `npm run check` was stopped while its unqualified `eslint .` scanned unrelated nested checkouts; every constituent check was then run, with only those independent checkouts excluded from lint. No product tests or lint rules were weakened. `npm ci` aligned this older root checkout with the current production lockfile. Existing npm deprecation and Vite configuration warnings are unrelated to this change.
- `npm run assets:check`, spoiler/privacy guards and the build budget pass (`/tmp/captains-key-entry-assets.log`): the TMB2 contract is **58 assets / 51 preloads**, total build **188.2/190 MB**, initial download **596/600 KB**. The icon links are included in that conservative initial-download measure. `git diff --check` passes.
- Actual production-preview screenshots at **375 × 812, 768 × 1024 and 1440 × 900** were inspected with no horizontal overflow, blank page, framework overlay or console/page errors. A mobile Enter press starts advancing, unpaused, unmuted audio. Screenshots and receipt: `/tmp/captains-key-entry/entry-375.png`, `entry-768.png`, `entry-1440.png`, and `results.json`. Browser plugin unavailable; existing Playwright and installed Chromium 1243 were used without installing another browser.
- Independent read-only full-diff review found **no Critical or Important issues** and verified the artwork hashes. It noted a pre-existing minor timing risk in the synthetic 5.999-second cinematic boundary assertion; that case passed in this run, and the fixture was left unchanged. Safari/Firefox and device-specific audio output were not tested. Owner visual review and production merge/promotion remain separate from local verification.

## 2026-11-04 — Arcade/audio polish PR handoff

The owner replayed the current arcade, approved it and requested a PR. Fetched `origin/main` remains `794a668`. Fresh `npm run test` passes **1,060 tests in 96 files** (`/tmp/arcade-pr-preflight-test.log`); the complete lint/types/test/build and **40/40 production browser** results below remain applicable because runtime source is unchanged. Source/runtime/build audio hashes remain bound by `SELECTION.json`. The PR includes approved Moonbase/name/tribute/audio work and its source/license/evidence trail. Rejected and unselected candidate media, demo mixes, local audition pages and `:memory:.ses` are excluded. Current local audio-control screenshots are preserved beside the earlier tribute/Moonbase captures in `preview-renders/arcade-tribute-polish/`. PR creation is authorized; merge and deployment promotion remain separate.

## 2026-11-04 — Selected Heavy hitters audio integrated and owner-approved

- Owner selected **Heavy hitters**, then explicitly approved announcer and character specials. All twenty accepted WAVs are copied byte for byte into `public/audio/mars-arcade-v1/` (**1,147,322 bytes**), with shipped credits and source/hash/license records. Selected-impact mapping, variation, announcer rules and separate versioned mute/volume preferences live in `marsArcadeSfx.ts`; `MarsArcadeSfxPlayer` owns Web Audio, bounded overlap, stale-load cancellation and teardown. The production harness connects actual contacts/blocks/misses/specials and native sound controls. A first-active presentation event adds reliable timing without changing combat results. Development tuning tools remain silent.
- Final `npm run check` passes lint/types, **1,060 tests in 96 files**, and build (exit 0, `/tmp/arcade-selected-audio-final-check.log`). Twelve new sound tests cover catch-up/freeze/denied meter, accepted character specials, hit/miss/guard/break, CPU-versus-human win calls, short hit streaks and invalid/denied preferences. Two timing cases failed before implementation. Existing event-list tests now include the added presentation cue while retaining timing/damage/KO checks.
- Final production Chromium passes **40/40 in 3.0 minutes** across `arcade-audio`, `arcade-selection`, `arcade-backgrounds`, and `mars-arcade-easter-egg` (`/tmp/arcade-selected-audio-final-browser.log`). The audio probes observe actual buffer decoding/source starts during real combat, announcer/variation/laser playback, mute persistence, silence while paused and before Start, late-load cancellation, missing files/Retry and missing Web Audio. Nearby checks cover native keyboard, controller pause, fullscreen refusal, reload/return, stage/storage failure, earned access, reduced motion, 375/768/1440 and landscape, and axe serious/critical accessibility checks.
- An earlier 36/39 run found three old assertions expecting internal fighter IDs in renamed visible readouts; current user-selected labels now match, while source-art ID checks remain. One later phone entry failed without a trace proving its cause, then passed three repeats. A controlled delayed 1.5-second timer exposed the positive test helper's fixed-delay key release; the new helper keeps keys held until entry is visible. That regression and all unchanged short-hold/modifier/blur/focus/visibility rejection cases pass in the final run. Product shortcut timing/gates were not changed.
- `npm run assets:check` passes with existing nonfatal model notices. Selected source/runtime/build byte comparison, spoiler/privacy guards and `git diff --check` pass. Budgets: **188.1/190 MB total**, **573/600 KB initial**. No production dependency, service, asset budget or initial-download increase. Independent audio review finds no blocking issue; its stale audition-status documentation note is corrected. Provenance and details: `asset-reports/mars-arcade-audio-2026-11-04.md`, source `SELECTION.json`, plans 0076/0077 and license manifest.
- Inspected production captures: `/tmp/arcade-selected-audio-final-evidence/production-{375,768,1440}.png`; visible owner screenshot/receipt: `/tmp/arcade-heavy-hitters-owner.{png,json}`. Opened the real earned arcade on port 5419 with Moonbase and sound on at 55%, all twenty sounds loaded and zero page errors. The owner played it and said **“Worked goo for me, good job!”**, approving the in-game audio. Browser plugin unavailable; installed Playwright/Chromium 1243 used. Full-journey, other-browser, screen-reader speech and hosted/release checks were not repeated. No publication, commit or merge was performed; the owner’s running review browser and unrelated work remain intact.

## 2026-11-04 — Revised fighting sound audition

- Owner feedback: first sounds were too generic for a fighting game. Preserved them and created `art-source/audio/arcade-fight-candidates-v2-2026-11-03/` with recorded CC0 punch/thwack/swish layers, **Arcade snap / Heavy hitters** combo comparisons, impact variations, separate guard/miss/break/knockdown cues, four character specials, and optional recorded announcer lines. Source authors/licenses/archive/source hashes are documented in its README/`sources.json` and the license manifest. No pack is selected; no gameplay integration was made.
- Generated **35 candidate WAVs / 4,274,702 bytes** from 23 selected original audio/license files. Every output and original-input hash matches; every PCM file contains signal, has correct 48 kHz mono/16-bit headers and has no clipped sample. Maximum candidate peak including demos: −1.94 dBFS. Generator uses existing local Python/NumPy/ffmpeg; no dependency, API or paid service was added.
- `/tmp/arcade-fight-v2-check.mjs` passes: all 35 files decode; all 32 individual variations/specials/announcer cues advance during native playback; both full combo candidates start by keyboard, Arcade snap reaches natural end, signature reel and Stop work, and reload starts silently. Responsive 375/768/1440 checks confirm no horizontal overflow, reachable combo demos and visible player/Stop. Screenshots were inspected; zero page/console errors. Browser plugin unavailable, installed Playwright/Chromium 1243 used. Evidence: `/tmp/arcade-fight-v2-browser.json`, `.log` and `-{375,768,1440}.png`.
- Opened the revised listening page on port 5418 in an isolated visible browser; native Arcade snap demo advances unpaused/unmuted at 55% volume with zero page errors (`/tmp/arcade-fight-v2-owner.json`). This proves delivery, not subjective owner approval. The pending decision is whether these recordings/mixes fit the fighting game. No production checks or unrelated game scenarios were repeated for the separate audition spike. Plan 0076 tracks the boundary and both rounds.

## 2026-11-03 — Arcade sound candidate listening spike

- The owner requested hearing candidates before finalizing gameplay sounds. Added a separate listening page and original procedural source under `art-source/audio/arcade-candidates-2026-11-03/`: **A Classic arcade**, **B Punchy arcade**, **C Orbital energy**. Each offers seven individual cues and the same 7.6-second demo. Candidate status remains pending owner selection; no gameplay audio, combat logic, production entry point or dependency changed.
- `python3 art-source/audio/arcade-candidates-2026-11-03/generate.py` produced 24 mono/48 kHz/16-bit WAVs, **3,174,816 bytes**. A focused PCM/header/hash check confirms every file contains signal, matches its recorded SHA-256 and has no clipped samples; measured peaks are −8.57 to −2.85 dBFS. Provenance and levels are in the adjacent README/manifest.
- `/tmp/arcade-sound-candidate-check.mjs` passes: all 24 files decode, every individual cue advances during native playback, all three demos start by keyboard, the complete B demo ends normally, Stop/quick switching work, and reload starts silently. Every demo is reachable at 375/768/1440 with zero horizontal overflow and visible native audio/Stop controls. Screenshots were inspected; browser receipt/logs are `/tmp/arcade-sound-candidates-browser.json` and `.log`. Browser plugin unavailable; installed Playwright/Chromium 1243 used. Zero relevant console/page errors.
- Visible audition is open at `http://127.0.0.1:5418/art-source/audio/arcade-candidates-2026-11-03/index.html` in an isolated browser profile. B was started through a native click; actual media time advanced unmuted at volume 0.55, with zero page errors (`/tmp/arcade-sound-candidates-owner.json`). This verifies playback delivery, not the owner's subjective approval. No full app rebuild or unrelated game tests were repeated for the audition. Plan 0076 records the pending owner selection and integration boundary.

## 2026-11-03 — Moonbase ground, fighter names and larger tribute

- Removed the full-width rust floor accent from Moonbase by limiting that stroke to Mars. The Moonbase panorama, floor coordinates, shadows, fighter artwork, combat rules and persistence are unchanged. Canonical roster/select and HUD/winner labels now use **TECHNOKING**, **SCAM ALTMAN** and **TEFLON DON**; internal IDs, moves and asset paths retain their contracts.
- Increased the final family message from 16–18.4 px to **25.6–40 px**, with a wider panel and comfortable leading. Exact tribute wording is unchanged. Actual production captures at 375×812, 768×900 and 1440×900 confirm those computed font sizes, zero horizontal overflow, keyboard Skip, native Replay and confirmed Restart. Phone/tablet include reduced-motion coverage.
- Fresh `npm run check` passes lint, typecheck, **1,048 tests in 95 files**, and build (`/tmp/arcade-tribute-polish-check.log`). Focused production Chromium passes **29/29** across `arcade-backgrounds`, `arcade-selection` and `reward` (`/tmp/arcade-tribute-polish-browser.log`): selected/fullscreen match, fullscreen refusal, native keyboard controls, background persistence/reload/return, corrupt storage, media/art failures and retry, reduced motion, real movie end/tribute/replay, and the existing Roboptimus escort.
- Additional actual-browser proof observes **zero rust floor strokes on Moonbase** at every width; Mars still draws its accent. Switching backgrounds while paused preserves the complete combat readout. All renamed cards/options and match titles render, and screenshots were inspected for HUD/name clipping and tribute readability. Evidence and computed measurements: `preview-renders/arcade-tribute-polish/receipt.json` and adjacent PNGs. The capture helper was corrected to accept the existing native Restart confirmation and expand closed Match options before selecting a stage; these were fixture assumptions, not product failures. Final proof completes with zero page errors. Browser plugin unavailable; installed Playwright/Chromium 1243 used.
- Independent full-diff review found no blocking issues; `git diff --check` passes. Test-written historical greeting screenshots were restored. No dependencies, model files or source art changed. Full-journey, other-browser and hosted checks were not repeated for this local cosmetic follow-up.
- The sound-effects request was a feasibility question: hit/block/projectile/guard-crush/round/KO events already exist and can drive a small Web Audio player, following the existing intro audio pattern. **No gameplay sound effects are implemented in this change.**
- Visible local review is open at **http://127.0.0.1:5419** in two tabs: **Family tribute — larger message** (40 px text, foreground) and **Moonbase — clean ground and fighter names** (SCAM ALTMAN vs TEFLON DON, paused). `owner-review.json` records zero page errors. An isolated review profile preserves the owner's other browser progress. Branch `fix/moonbase-ground-line` is local; no PR publication or merge was performed.

## 2026-11-03 — PR #121 screenshot-evidence repair

- [Hosted review-evidence](https://github.com/otto-agent007/CockpitEscapeRoom/actions/runs/41776410835/job/126398304341) on `5eed7df` passed the other 12 gate captures but failed the three completion sizes. The fixture still waited for `airbus-captain.glb`, deliberately absent from the new Roboptimus completion scene. Three sizes × three attempts × 240 seconds caused 36 minutes of the 40.7-minute run. A short local diagnostic reproduced the exact missing-model predicate.
- The fixture now requires both `roboptimus-guide.glb` and `roboptimus-hangar.glb`. It waits for the complete first draw and visible greeting, then checks those download contracts promptly. The existing all-downloads/byte-identical-frame checks and every 375/768/1440 capture remain. Looped real narration holds the transient greeting only inside evidence capture, and the model gate is released in `finally`. Native Reveal focus is restored. Existing committed visual baselines are unchanged.
- The complete gate suite passes **15/15 in 3.2 minutes**. Inspecting its captures exposed a reduced-motion bind pose: the paused action had never been evaluated. `OptimusGuideScene` now evaluates its authored first pose at time zero before freezing; normal animation is unchanged. After that repair, all three completion captures pass again (**3/3 in 27.2 seconds**) and were inspected with the intended neutral standing pose. Nearby reward cases pass **12/12 in 41.5 seconds**. The changed HTML fallback capture path passes **3/3 in 2.7 seconds** using temporary candidate snapshots; this is capture verification, not a claim that existing approved baselines match.
- Fresh `npm run check` passes lint/types, **1,048 tests in 95 files**, and build. Spoiler/privacy/budget/diff checks pass at **187.0/190 MB total** and **573/600 KB initial**. Independent review reports no important findings in the capture fixture or first-pose repair. Runtime no-cache byte/hash checks match the unchanged guide and hangar. Browser plugin unavailable; installed Playwright/Chromium used.
- Current inspected captures: `preview-renders/roboptimus-hangar-2026-11-03/review-evidence/`. Exact logs: `/tmp/review-evidence-stale-model-red.log`, `/tmp/roboptimus-full-gate-evidence.log`, `/tmp/roboptimus-final-gate-evidence.log`, `/tmp/roboptimus-gate-repair-reward.log`, `/tmp/roboptimus-html-capture-proof.log`, `/tmp/review-evidence-repair-check.log`. Historical test-generated screenshots were restored. Updated full hosted CI, including the screenshot job, is tracked on PR #121; merge remains with the owner.

## 2026-11-03 — PR #121 native click delivery follow-up

- The next hosted [light-2 run](https://github.com/otto-agent007/CockpitEscapeRoom/actions/runs/41774491642/job/126392169314) on `36d8aee` got past the stale Replay step but failed its walking assertion. Its retry trace shows Reveal click actionability taking **6.47 seconds**. The DOM was greeting/Reveal when resolved and walking/Skip immediately before pointer dispatch, so that delayed click skipped to film. Moving the byte check alone was insufficient.
- The explicit Reveal/fullscreen browser case now holds the first model request while setting the **real greeting audio** to loop and supplying a harmless native document gesture, then releases the scene. This keeps greeting/Reveal stable while the driver waits. It still checks real audio time, first-frame opacity, walking, actual fullscreen dimensions, advancing film and no-cache GLB bytes. Dedicated default/manual greeting and automatic completion cases retain their original behavior. Product code, assets and timeout/retry settings are unchanged.
- The revised native-click case passes **1/1 in 30.5 seconds**. A controlled stress with **nine seconds before native Reveal plus nine seconds on the duplicate model request** passes **1/1 in 46.7 seconds**. The complete normal reward browser suite passes **12/12 in 45.3 seconds**. An initial local priming attempt targeted a decorative pointer-disabled heading and timed out; the verified setup uses a harmless native background click. Those setup failures are excluded from acceptance.
- Exact logs: `/tmp/roboptimus-ci-loop-debug.log`, `/tmp/roboptimus-ci-native-click-stress-fixed.log`, `/tmp/roboptimus-ci-reward-final.log`. Fresh `npm run check` passes lint/types, 1,048 tests in 95 files and build (exit 0; `/tmp/roboptimus-ci-final-check.log`). Independent review reports no important findings; the model gate is released in `finally` and narration unmounts before the film. Diff checks pass and historical test-written screenshots are restored. Hosted follow-up is tracked on PR #121.

## 2026-11-03 — PR #121 hosted reward-test race

- Hosted [light-2 job](https://github.com/otto-agent007/CockpitEscapeRoom/actions/runs/41770985369/job/126380511311) on `887f031` passed 70 cases and failed the real escort/fullscreen test on all three attempts: Replay greeting was detached or already absent. The aggregate browser-smoke failure follows that failed job. Quality, CodeQL, dependency checks, heavy browser groups and light-1 passed.
- Root cause: the test re-downloaded the GLB to verify its byte length while the automatic six-second greeting (or eight-second silent caption) was advancing, then attempted Replay on the expired greeting controls. Holding only that duplicate request for nine seconds reproduced the same stale-button failure locally. It now waits for actual first-frame opacity, clicks native Reveal promptly, asserts walking, fullscreen bounds and advancing video, then verifies the same no-cache GLB bytes after film entry. Existing dedicated greeting cases retain manual/default-sound assertions. Product code, assets, timing and CI retry/timeout settings are unchanged.
- The controlled slow-download reproduction failed before repair and passes after repair (**1/1, 37.6 seconds**). The complete normal production reward suite passes **12/12, 41.1 seconds**, including the originally failed case, real manual audio, autoplay/fullscreen, mute/reload/keyboard, missing media/assets, reduced motion, 375/768/1440 layout, native film end and tribute. Fresh `npm run check` passes lint/types, **1,048 tests in 95 files**, and build. Scoped diff review and `git diff --check` pass. Historical test-generated screenshots are restored to their original bytes.
- Evidence logs: `/tmp/roboptimus-ci-repro-red.log`, `/tmp/roboptimus-ci-repro-green.log`, `/tmp/roboptimus-ci-reward-suite.log`, `/tmp/roboptimus-ci-repair-check.log`. This repairs test synchronization while preserving the owner-approved game sequence. Updated hosted results are tracked on [PR #121](https://github.com/otto-agent007/CockpitEscapeRoom/pull/121/checks); merge remains with the owner.

## 2026-11-03 — Final Roboptimus PR preparation

- Owner approved preparing the PR after the personal greeting, selected line/sound and complete-scene loading review. Final sequence is **personal greeting → closed-door walk → dance while doors open onto darkness → fade into automatically playing Model FLY → family tribute**. Blueprint, game design, plan 0075 and manifest now describe this final version, including the authored Blender source and exact current GLB/still hashes.
- Independent full-diff review found an inherited renderer-initialization failure gap. A scene-only error boundary outside Suspense now keeps captions/actions mounted and selects the direct film route if WebGL fails. The null-WebGL regression failed before repair, then passed; re-review found no remaining critical/high/important issue. The latest full `npm run check` after runtime repair passes lint/types, **1,048 tests in 95 files**, and build. Final test-only timing correction also passes fresh lint.
- Final affected production run on port 5419 exercised **31 cases** across `airbus-engine-out`, `film-autoplay`, `reward`, `roboptimus-hangar`, `roboptimus` and `viewer-controls`, excluding unrelated `@heavy` cases. First run passed **30/31**; the old 12-second movie-entry expectation omitted the added door dance (walk/dance/fade now take 14.7 seconds). Correcting that deadline to 20 seconds made the exact failed fullscreen/autoplay case pass **1/1 in 17.6 seconds**. All 31 affected cases are therefore verified across those runs; the earlier failing run is not represented as a clean 31/31 run. Coverage includes audible/muted autoplay, sound defaults/mute/reload, actual film end/replay, failure/retry/Skip, independent loading gates, either missing GLB, unavailable WebGL, keyboard, reduced motion, responsive layout and the complete escort.
- `npm run assets:check` passes with existing nonfatal notices; `npm run pipeline:evals` passes **6/6**. Spoiler/privacy guards, budgets and diff checks pass. Unchanged limits: **187.0/190 MB total**, **573/600 KB initial**. No dependency or budget increase. Browser plugin unavailable; installed Chromium 1243 used. Full-journey/heavy cockpit, other-browser and actual screen-reader speech checks were not repeated locally; hosted checks are independent.
- Current loading/scene screenshots, personal greeting pose inspections and owner-visible receipt are preserved under `preview-renders/roboptimus-hangar-2026-11-03/final/`. Earlier evidence directories document dated candidates. Historical test-written screenshots outside this work were restored to their original bytes. The visible local review has zero page errors and actual unmuted greeting playback. PR publication is authorized; merge and final complete-game/release review remain separate.

## 2026-11-03 — Roboptimus complete-scene loading

- Removed the standalone robot image from normal lazy-module/GLB loading. Both assets load together behind a neutral background; the Canvas starts transparent, renders the complete scene, then fades in over 180 ms. Reduced motion disables that transition. Greeting sound waits for actual readiness; the old four-second forced-ready timer is removed. Genuine asset failure/accessibility retain the current still, while native Reveal remains available during any delay.
- The cold-load regression failed before repair, then passed with independent scene-module/robot/hangar gates, a hangar held beyond four seconds, disabled premature greeting playback, first Canvas opacity zero and final opacity one. Actual screenshots at 375/768/1440 were inspected under `/tmp/roboptimus-scene-ready-proof/`; loading shows no robot and rendered views contain the full environment. No asset bytes, camera, animation or audio content changed in this repair.
- Fresh `npm run check` passed lint/types, **1,048 tests in 95 files**, and build (exit 0; `/tmp/roboptimus-scene-ready-check.log`). Final built-game Chromium verification on port 5419 passed **13/13**: real Engine-Out/autosound, manual autoplay recovery, mute/reload/keyboard, missing audio, greeting → walk → door dance → fade → advancing film/replay, early Reveal during held loading, complete first-frame visibility, either GLB failing and accessible mode. Command and output are in `/tmp/roboptimus-scene-ready-production.log`. `git diff --check` passes. Earlier focused development runs passed 3/3 loading/fallback, 6/6 sound/recovery and the responsive capture case.
- Reviewed the complete affected source/test diff for readiness races, native progression, accessibility and regressions; no new critical/high finding remains. Browser plugin unavailable; installed Chromium 1243 used. Full-journey/heavy Airbus, other browsers and screen-reader speech were not repeated. Current authored motion remains under owner review; PR publication stays on hold.

## 2026-11-03 — Roboptimus updated line and automatic sound

- Updated caption and locally regenerated Heart recording to end with **“Let's go check it out!”**. The new `roboptimus-greeting-heart.mp3` URL avoids cached earlier speech; the original recording remains preserved. Current file is 73,485 bytes, 24 kHz mono, 6.096 seconds including MP3 padding, SHA-256 `c1eab3809a444d31117b0f62b2cded9e96b0ce7f38494ccd3ddabeff1f34d617`.
- Greeting sound initializes on for each entry/reload even after an earlier muted celebration. The current mute button still works. The default-sound regression failed against the old preference-based initialization, then **6/6 focused browser cases passed**, including real Engine-Out completion with earlier mute and actual advancing unmuted audio without pressing Play, caption/new file, mute/reload/keyboard, browser refusal and file failure recovery. Typecheck, focused ESLint and diff checks pass.
- This is a scoped audio/copy update. The closer greeting, authored gestures and door-dance/fade sequence remain under visual review; their broader production/game checks and PR are pending. Asset provenance and exact tool are in `asset-reports/roboptimus-greeting-audio-2026-11-03.md`.

## 2026-11-03 — Roboptimus outside-hangar greeting, escort and final dance

- Owner sequence: **waiting outside → captioned Heart greeting → doors open / walk inside → automatically playing Model FLY film → dance beside the family tribute**. The earlier dancing completion card is replaced. The waiting pose is also used at both loading boundaries and in accessible/error paths; the retired waving art and early dance are never requested. Native Reveal/Skip, sound, film retry/replay, chapter persistence and reduced motion remain usable.
- The existing current robot's greeting/walk and dance GLBs, Heart track, protected movie and original Blender master are unchanged. A selected Blender hangar-only derivative cuts the source's closed facade, adds no vehicle, and retains its CC BY 4.0 attribution. Runtime environment: **2,063,528 bytes**, 25,606 triangles, six named nodes, three materials, one 1K atlas, zero glTF errors/warnings. The new standing RGBA still is 106,287 bytes. Source, hashes and reproducible export steps are in `asset-reports/roboptimus-hangar-escort-2026-11-03.md`.
- The hidden Airbus renderer no longer runs beneath the completed chapter. The voice waits for first-draw readiness; mute/unmount pauses it, and a ready transition cannot restart manual playback. A held-GLB regression first failed, then passed after early/failed loading was routed directly to film instead of starting a partial walk. The Engine-Out fake clock now stops at the completion boundary, preserving the greeting assertion before its automatic caption timer. Existing failure tests now target the greeting/walk asset.
- Actual desktop greeting, open doorway/walk and dance/tribute views were inspected, along with 768/375 greeting and finale views. No horizontal overflow or page errors were observed. Evidence is in `preview-renders/roboptimus-hangar-2026-11-03/`; Browser plugin unavailable, installed Chromium 1243 used. The full check passes lint, types, **1,048 tests / 95 files** and production build. Existing asset validation, spoiler/privacy guards and size limits pass at **186.8/190 MB total**, **572/600 KB initial**.
- Initial development regressions passed 25/28; two stale asset/clock expectations and the first-draw voice timing were corrected. The three failed cases then passed, as did the added early-reveal regression. The first production run exposed a historical build rule omitting the greeting/walk GLB (26/29 passed). A single Blender-exported combined guide now replaces both separate exports in the player build, preserves all five mesh/skin attribute streams byte for byte, and uses 1600px PBR maps. The final affected production cases pass **12/12**, covering the three prior failures, every handoff/fallback path, real movie end/replay and film autoplay. Other passing native Engine-Out/viewer/reward checks were not repeated after this packaging-only repair. Final lint/types/build, assets, spoiler/privacy/budget and diff checks pass; no failing earlier run is treated as acceptance.
- Independent source review found the delayed-load escort and audio lifetime edges; both are repaired and re-review found no remaining important findings. Full-journey/heavy Airbus, other browsers, actual screen-reader speech and hosted visual approval are outside this local pass. PR publication remains on hold for owner review.
- The visible **Roboptimus — hangar reveal** browser is open on port 5419 with the greeting running. Reload replays the full sequence in its isolated review profile. No browser autoplay-policy override or extra film Play click is used; the owner-visible receipt records zero page errors. Changes remain local and unpublished.

## 2026-11-03 — Model FLY automatic playback follow-up

- Owner clarified that the Model FLY film must start automatically when it opens. Removed the accessible/reduced-motion manual-only conditions from `RewardExperience` and its App props. Entry, retry and replay now attempt playback immediately. A refused audible attempt retries muted and offers **Turn film sound on** without seeking; Play remains available if muted playback is also refused. Native controls, Skip, progress and the protected reward boundary remain intact. A generation guard ignores stale playback promises after Skip/unmount.
- All three new entry/fallback regressions failed before implementation, then passed. Native Reveal reward entry plays unmuted in both reduced-motion settings. The policy-refusal case disables native autoplay only inside its test adapter and rejects every audible attempt until the sound action, including StrictMode retries; it verifies muted playback advances and enabling sound continues without restarting. Earlier one-shot/browser-policy simulations were invalid because native playback or repeated effects could bypass them; those runs are not accepted as passing evidence.
- Fresh `npm run check` passed lint, types, **1,048 unit tests in 95 files**, and production build. Spoiler/privacy/diff checks and asset budgets pass: **185.4/190.0 MB total**, **567/600 KB initial**. No media, GLB, texture, dependency or persisted-schema change was made by this follow-up; the Roboptimus correction remains intact.
- Fresh production Chromium on **port 5416** passed **26/26** cases across `film-autoplay`, `roboptimus`, `reward`, native `airbus-engine-out` and `viewer-controls`, excluding `@heavy-airbus`. Coverage includes actual film-clock movement without a second Play click, accessible/reduced-motion entry, muted fallback/unmute, responsive controls at 375/768/1440, load failure/retry, Skip/reload, film end/replay, robot cold loading and native Engine-Out completion.
- Independent source review found no concrete runtime regression. Dedicated browser cases for a browser refusing both audible and muted playback and for a delayed denial after Skip remain minor coverage gaps. Existing native Play recovery and cancellation guards were source-reviewed; the full journey and other-browser matrix were not rerun. The review launcher now uses normal browser settings and enters the movie through the actual **Reveal reward** action; its playback receipt is under `preview-renders/roboptimus-handoff-2026-11-03/film-autoplay-browser-check.json` after the visible review opens.
- Visible owner review confirmed automatic playback at 0.798334 seconds, unpaused and unmuted, with zero page errors and no extra Play click or browser autoplay-policy override. The **Model FLY — automatic playback** window is open at port 5416. This follow-up is local and unpublished.

## 2026-11-03 — Roboptimus loading flash and name

- Replaced the retired waving robot still in every lazy-module, GLB-loading, accessible and unavailable-WebGL branch with one shared transparent render of the current dancing guide. The new `roboptimus-guide-fallback.png` URL avoids cached retired art. The old PNG is preserved as history. Visible completion copy and the accessible greeting now call the guide **Roboptimus**; internal audio/model identifiers keep their provenance.
- Fresh `npm run check` passed lint, types, **1,048 tests in 95 files**, and production build. `npm run assets:check` passed with existing model notices. Spoiler/privacy guards, `git diff --check` and unchanged budget limits pass: **185.4/190.0 MB total**, **567/600 KB initial**.
- Fresh production Chromium on **port 5414** passed **20/20** cases across `roboptimus.spec.ts`, `reward.spec.ts` and `airbus-engine-out.spec.ts`, excluding the unrelated `@heavy-airbus` case. Coverage includes the real Engine-Out completion, independently held scene-module and GLB requests, retired-resource prohibition, current fallback under failed loading and accessible mode, keyboard reward entry, greeting playback/mute/replay, reduced motion, film loading/retry/end/replay, and reward gating. The focused new development regression also passed 3/3.
- The cold-load case failed before repair because the displayed source was the retired PNG. A first post-fix assertion counted the Canvas element's non-rendered fallback child; source inspection corrected the assertion to the displayed placeholder. An artifact run exhausted its original 60-second budget after saving seven screenshots; artifact-only capture now has 180 seconds while normal CI retains 60 seconds and skips optional viewport/screenshot work. Final production capture and all assertions passed.
- Inspected module loading, GLB loading and the real model at 375, 768 and 1440 px under `preview-renders/roboptimus-handoff-2026-11-03/`. All show the current model identity and Roboptimus label. The new 662×576 RGBA still is 95,634 bytes, SHA-256 `6486af9746878e61abc04686534deefde44915c9a17ac3f6c6fc74d1c218dd33`. A no-cache browser fetch matched the unchanged 4,991,096-byte GLB and SHA-256 `285f8a53e53a3594c11cc5eb2ebdb42d0d221bc2d9df08cdfba930c8b4e49b11`.
- Independent read-only source/asset review found no critical, important or minor findings. Reports and provenance are in plan 0074, `asset-reports/roboptimus-handoff-2026-11-03.md` and `LICENSES/ASSET_MANIFEST.md`. No new dependency, GLB, Blender, animation, camera, lighting or Heart audio change was made. Historical test-generated handoff screenshots were restored to their original bytes.
- Browser plugin is unavailable; validation used installed Playwright with Chromium 1243. This is local verification; full-journey, other-browser and actual screen-reader speech checks were not repeated. No hosted publication or merge was performed for this fix.
- The corrected Engine-Out completion is open in a visible review browser at `http://127.0.0.1:5414/`. Its Roboptimus heading and animated model are visible. Console capture reported zero page errors and two existing Three.js Clock deprecation warnings. The separate local review profile preserves the owner's existing browser progress and tabs.

## 2026-11-03 — Model FLY ending and arcade selection/fullscreen

- Final film: **Upgraded Transport** above white **Model FLY**; ending reward summary now says **Model FLY is unlocked.** Accessible media copy follows the same name. The movie bytes and the family tribute paragraph are unchanged. The spoiler guard now includes Model FLY; its added fixture failed before the regex correction and passed afterward.
- Arcade: every earned entry opens player/opponent and Mars/Moonbase selection first. Simulation and fight inputs stay suspended until **Start fight**. The arena fills the iframe/browser viewport, requests fullscreen from Start, and keeps that layout when fullscreen is refused. Native Controls and Match options expand over the arena; **Change player / battlefield** freezes the match and opens selection for a fresh round. Initial heading focus keeps phone users at the player choices.
- Final `npm run check` passed **lint, types, 1,048 tests in 95 files, and production build**. `node tools/ci/spoiler-guard.mjs`, `node tools/ci/privacy-guard.mjs`, `node tools/ci/asset-budget.mjs` and `git diff --check` pass. Existing budgets remain **185.3/190.0 MB total**, **567/600 KB initial**.
- Fresh final production Chromium at **http://127.0.0.1:5412** passed **55/55** cases across `arcade-selection`, `arcade-backgrounds`, `mars-arcade-easter-egg`, `reward`, `airbus-engine-out` and `viewer-controls` (excluding `@heavy-airbus`). These exercise real granted fullscreen, refused fullscreen at 375×812/768×900/1440×900/900×375, selection freeze, actual selected fighter/scenery, keyboard, controller pause, native combat, reload/return, denied/corrupt storage, media/art failures and retry, reduced motion, film playback/end/replay, tribute, and axe serious/critical checks.
- An earlier production run passed 52/53; one 375 px reduced-motion entry could not find Start fight during overlapping build/browser work. The cause was not established. With serial verification, that exact case passed **three consecutive repeats**, then passed again in the final 55-case run. The earlier run is excluded from final acceptance.
- Independent source review found two important accessibility regressions introduced by disclosures: hidden live feedback and intercepted Space activation. Both new browser regressions failed before repair and passed afterward. Essential statuses now sit outside closed disclosures; native summary Space/Enter activation takes precedence over the arcade pause shortcut. No critical or important finding remains unresolved in this scoped review.
- Runtime changes: `RewardExperience.tsx`, `rewardCopy.ts`, `MarsArcade.tsx`, `src/arcade/main.ts`, `src/arcade/player.css`, `mars-arcade.html`, `arcadeHarness.ts`, `styles.css`; corresponding existing/new browser cases and the spoiler guard were updated. Plans 0072/0073, README, game design, lesson log and the ending UI asset report document the result. No dependency, gameplay tuning, source art, Blender file or GLB changed. Test-generated unrelated Optimus screenshots were restored to their original bytes.
- Browser plugin is unavailable; installed Playwright used Chromium 1243 explicitly. Final production screenshot evidence and console/response results live under `preview-renders/ending-ui-2026-11-03/`. Pixel art keeps its aspect ratio, so portrait screens contain the complete stage without cropping fighters or the HUD. Focused Chromium coverage is local; the full journey, heavy Airbus rendering, other browsers, actual screen-reader speech and hosted/release review were not rerun. No new personalization placeholder or publication was introduced.
- Final console cleanup removed the redundant iframe `allow` attribute while retaining native `allowFullScreen`. The full check passed again, followed by **7/7 production selection/fullscreen/accessibility rechecks**. Final screenshot capture reports **zero page errors, zero console warnings/errors and zero failed HTTP responses**. One preceding follow-up check process exited 143 during typecheck; it was not counted as passing, and the fresh complete rerun exited 0.

## 2026-10-31 — PR #118 Vercel arcade packaging repair

- GitHub CI, CodeQL and dependency checks passed on commit `e0d22dc`, but its Vercel preview failed. The Vercel build log identified the exact cause: `[plugin mars-arcade-assets] ENOENT` for `art-source/arcade/booster/normalised-sleek-ready/anchor/anchor-00.png`. `.vercelignore` intentionally excludes `art-source/`, so the prior plugin's source read could only succeed locally and in GitHub CI.
- The 184 equipped PNGs now have deployable copies under `runtime-art/arcade/`, outside Vercel's excluded source tree. Every source, runtime and built copy was byte-compared; all 184 match and total 3,867,922 bytes. The Vite plugin reads every referenced runtime copy and emits its existing URL. No sprite art, rules, or URL changed. `.vercelignore` also excludes tracked preview screenshots from upload.
- Fresh `npm run check` passed lint, types, 1,048 tests in 95 files and build. The unchanged asset budgets still pass at **185.3/190.0 MB total** and **567/600 KB initial**; `git diff --check` passed. Fresh Chromium on port 5400 passed the production four-fighter artwork/control case at 375 px and the Moonbase camera-edge case, **2/2**, after the final `runtime-art/` path was selected. The Vercel build-step test passed 10/10 under Vitest.
- Follow-up commit `8fbd125` passed hosted GitHub CI, CodeQL and the dependency guard. Vercel deployment `dpl_7XL2GNgGwQ7fb5o9HbHoCBwmcGbU` reached **READY** at `https://cockpit-escape-room-fk9nvi9jf-ottoagent007-gmailcoms-projects.vercel.app/`; its build log lists the arcade PNG output and completed deployment. The protected preview could not be opened through the connected fetch tool, so hosted HTTP and owner visual acceptance are not claimed.

## 2026-10-30 — PR #118 ending plus earned hidden Mars arcade

- The draft ending branch now earns a versioned local Mars unlock only after the complete tribute. A continuous T+M+B hold opens the optional four-fighter arcade; the standalone URL and first play stay locked. Mars/Moonbase choice persists independently. The existing PR gamepad path was restored in the production renderer. Return preserves the chapter and the film or tribute stage, even when storage writes fail.
- Fresh `npm run check` passed lint, types, **1,048 tests in 95 files**, and production build. A final `npm run lint` and `git diff --check` also passed after the browser-test adjustment. `npm run assets:check` passed with existing nonfatal GLB notices; `npm run arcade:validate` found 58 clips, 202 frames, 164 drawings, 0 errors, and four retained candidate warnings. CI's Python tool suites, spoiler guard, and privacy guard passed locally.
- The unchanged asset budgets pass: **185.3/190.0 MB total** and **567/600 KB initial download**. Historical unused public files and source maps remain outside the deployable build; their source files remain versioned. The Tesla runtime movie is 38,596,084 bytes, with the same 85.416667-second cut and byte-identical AAC packets as the original. A full decode and 2,050-frame comparison passed (SSIM mean 0.990039, minimum 0.969956). Original and optimized hashes are in the film asset report.
- Production Chromium on a **fresh PR-branch preview at port 5397** passed **40/40** focused cases: initial/direct lock, 1.5-second chord and cancellation, reload/Restart, denied storage, loading retry, native controls, connected-controller pause, four fighter artwork, Moonbase persistence/fallback/camera edges, reduced motion, keyboard and axe checks, 375/768/1440 layouts, Optimus handoff, fullscreen/autoplay film, failed media and tribute. A separate fresh preview at port 5398 passed the **complete reordered journey 1/1**. The first run on port 5370 reused an older preview and is excluded from PR-branch evidence; the fresh run corrected this.
- Current branch screenshots under `preview-renders/mars-arcade/pr118-2026-10-30/` were opened at 375, 768 and 1440 px. No horizontal overflow or missing stage art was observed. The code and asset diff was reviewed against source references, local permissions, spoiler protection, persisted-state recovery, unused-output allowlist and no-new-dependency constraints; no critical or high issue remains in this local review.
- Draft owner gates remain: robot appearance and motion, final complete-game visual acceptance, Tripo distribution rights and soundtrack rights. Hosted CI and Vercel preview are checked after the push; a green local run does not grant release approval.

## 2026-10-06 — Captain jab/heavy/normal guard adopted; full-set goal ongoing

- Latest separate review prototype: **932 tests in82 files/lint/types/build pass**. Fresh review findings corrected: real zero-stun hit stop now keeps impact drawing/rules parity on both sides/reduced modes; flyby uses any available cell. Both regressions failed before fixes and passed afterward; reviewer recheck39tests, no new findings. Six native flyby cases pass, including missing frames0and2 together. Main remains unchanged and art/box decisions remain pending.

- Owner kept normal guard art and approved its head/torso/leg hurt regions, collision and standing guard boxes. Appended reviewed `captain:block` while preserving all30 prior clips. Actual check now passes **lint/types/912 tests in79 files/build**; validator **31 clips/105 frames/98 drawings,0 errors/10 existing candidate warnings**.
- Eight native guard cases also pass on **actual5360**: both sides, incoming light/heavy, normal/reduced motion, ready/absorb drawings, correct99/97HP, idle return and jab retry, all5 backdrop layers, zero console/page errors. Snapshots/proof: `preview-renders/mars-arcade/captain-full-set-2026-10-05/block/main-adoption/`.
- Revised forward stride uses alternating contact/passing, lowered passing boots and8 ticks per pose. Four cell gates and32-tick audit pass; owner art review pending. First pose103px versus104px others, torso column51/baseline119 throughout. Isolated5362 native preview is unreviewed and has no main binding.
- Heavy-block3/hit3/jump3 candidates pass unchanged cell gates and audits; heavy-block return guard and hit recovery reuse exact accepted PNGs. Jump apex correction reduced torso offset58→52 (reference51); optional jump selection TDD failed on placeholder, then51 focused tests in4 files pass. Four native5362 jump cases pass, actual rise/apex/fall, fixedx, landing/idle, both sides/reduced, no errors. Art/box review is still pending; these previews remain separate from main.

- Owner accepted corrected attack art, approved jab6/3/10, damage5/chip1/reach34, approved both attacks' boxes, and confirmed no unsaved original gym edits. Appended only these two reviewed clips to latest28; all prior clips and owner Booster `jab-art-baeea189` preserved. Before snapshots: `preview-renders/mars-arcade/captain-full-set-2026-10-05/adoption/before/`.
- Actual `npm run check`: **lint/types/910 tests in79 files/build pass**. Actual `npm run arcade:validate`: **30 clips/103 frames/96 drawings,0 errors/10 existing candidate warnings**. Tuning schema3 migrates only legacy Captain composure values after validating all input; current zero-damage edits and unrelated tuning remain intact.
- Actual arcade5360: **24 native combat cases +12 continuity cases pass**. Both attacks, both sides, hit/block/whiff, all5 poses, correct damage/chip, reduced motion, all5 backdrop layers, keyboard, reset/reload/native replay, missing active-drawing fallback, startup interruption/retry,375/768/1440 without overflow; zero unexpected page/console errors. Proof scripts/logs/screenshots/JSON under `adoption/`.
- First four-pose forward walk passes4 cell gates and24-tick audit; **owner requested stride revision, so it remains unbound/unreviewed**. Revised alternating contact/passing art is generating. Guard brace00/01/02 failed tiny-hole gate; third repair changes arm/chin geometry and its two-cell candidate passes cell gates/audit, pending appearance/box review. These sources are review-only5362.
- Scoped attack diff self-review and `git diff --check` pass. Full Captain goal/tasks3–7, final review and verified full-set recovery remain open. No hosted preview, production cabinet integration, commit/push/merge/deploy claimed. Current report: `asset-reports/mars-arcade-captain-full-set-2026-10-06.md`.

## 2026-10-05 — Captain full-set goal, initial heavy integration (plan 0055; ongoing)

- Goal active for approved jab/heavy combat integration, walks, guard/reactions, jump, flyby/effect, victory/knockout and idle polish. Owner approved jab proposal 6/3/10, damage 5, chip 1, reach 34, and the displayed coffee-heavy regional hurt/cup-only attack boxes. No final complete-Captain approval is claimed.
- Heavy now works in the **isolated review arcade on 5362**: shared authored-attack selector extended to Captain while missing movement/guard/special states keep their fallback. Exact sprite/rules frame parity and immutability regression failed before code (placeholder returned), then passed. Source/tests/table snapshots are saved under `preview-renders/mars-arcade/captain-full-set-2026-10-05/heavy-boxes/implementation-src/`; original worktree source/table and owner tabs stay unchanged.
- Reviewed heavy retains 9/3/11, damage 9, chip 2, reach 36. Cup box is cell x91/y51/w9/h12 on active pose only, including disclosed 1px forward padding. Bounds-on maximum connect gap is now 55 versus Booster and 51 versus Oracle; all other pinned gaps stay unchanged. Old Captain-placeholder/fallback fixtures updated to still-unauthored special or explicit missing-heavy data; true missing-clip reach fallback remains tested.
- Actual review `npm run check`: **lint/types/906 tests in 78 files/build pass**. Earlier 65-file partial fixture suite had four expected legacy-assumption failures; repaired without weakening authored behavior. Complete fixture type/check initially exposed missing unchanged tools/TMB2 inputs; copied those inputs and reran to green. Logs retain every failure.
- **Twelve native heavy browser cases pass**: P1/P2 Captain, hit/block/whiff, reduced motion on/off; all five poses/three phases, actual damage 91/98/100 remaining defender HP, idle return, zero console/page errors. Initial screenshots lacked optional backdrop inputs; restored original layers and captured a separate desktop hit with an explicit **five rendered layers** assertion. Owned tmux pane now shows the full-stage active hit screenshot.
- First new normal-guard source generated with **built-in image_gen**, fixed canonical/accepted references, prompt and hash retained under `art-source/arcade/captain/generated/full-set-v1/`. One normalized cell passes unchanged sprite gate; `block-candidate` wired in review gym, unreviewed. Heavy/guard sequence audits pass; guard brace and owner art/box review remain pending. New Captain sources exist in actual art-source; no production binding or source overwrite.
- Still unrun for this code checkpoint: Captain missing-image/reset/reload/responsive completion proof, final integration into actual source/table after live-state preservation, final scoped code review, complete-set owner review, recovery checkpoint, hosted/production checks. Goal remains active.

## 2026-10-05 — Captain corrected jab/heavy appearance accepted (plan 0052)

- Used the existing gym correction/save tools to produce new copies from preserved originals: idle-reference height/alignment plus hat/trouser/shoe palette matching. All ten cells are 104px tall, stand on baseline 119, and keep foot pivot 64 within 1px. Active cup strike retains a disclosed 1px body difference. Existing 5/4/3/5/6 holds and phases are preserved; new copies remain unbound with boxes unreviewed.
- Owner response to the tmux comparison: **“Looks consistent; keep this art candidate.”** Acceptance covers these corrected copies' appearance. Their drawings, recipes/source hashes and gate logs are retained under `art-source/arcade/captain/gym-edits/4ddcbf2f-cbfd-4c05-b99a-48ba2ec0d175/` and `e8899500-bf4d-4c22-9694-a1eacbedbda7/`.
- Actual `npm run check`: lint, types, **904 tests / 77 files**, production build pass. Cell gates: **10 checked / 0 failures**. Both sequence audits: **2 pass / 0 failing**. Review table validator: **29 clips / 99 frames / 92 drawings, 0 errors / 11 box-review warnings**; actual original table validator: **27 / 89 / 82, 0 errors / 9 warnings**.
- Nine artifact/browser proof checks pass: exact recipe/export bytes, same regional reference colors, unchanged original table/all 82 PNG hashes/all 27 clips, all five poses playing through tick 22, selected-copy reload, mirrored/375/768/1440 views with no overflow, keyboard step/mirror, reduced-motion manual playback, and **zero console/page errors or Vite overlays**. Browser plugin is unavailable; installed Playwright verifies the existing local gym without changing the owner's visible tab.
- Separate review gym on **5362**, original gym/arcade on **5360**. Review fixture/table is isolated to preserve unsaved owner timing/box/loop edits. Main animation table is unchanged. Evidence, exact acceptance, replay/proof scripts, screenshots, audit GIFs, and saved review table: `preview-renders/mars-arcade/captain-gym-consistency-2026-10-05/`. Owned tmux pane `%1` shows `corrected-sequences.png`.
- Saved `RESUME.md`, a **1,222,078-byte** local review-gym archive and SHA-256 manifest. Fresh archive extraction reproduces the table and every accepted drawing/recipe/gate file exactly. Scoped full-diff self-review and `git diff --check` found no critical/high issue; all unrelated local work is preserved.
- Box sign-off, final jab frame data and combat binding remain open. No production journey E2E, general 3D asset check, hosted preview, commit or publication is claimed for this art-only pass.

## 2026-10-05 — Learning and recurrence prevention (plan 0054)

- Owner requested ongoing learning without repeating mistakes. Added a standing requirement
  in `AGENTS.md` and `docs/CODEX_WORKFLOW.md` to consult relevant lessons before nontrivial
  work/retries and record meaningful feedback, causes, evidence and prevention checks.
- New `docs/LESSONS_LEARNED.md` preserves current Captain decisions and ten scoped findings
  covering anatomy, consistency, alignment, palette skips, shading limits, exact pixels,
  save baselines, live drafts and visual acceptance. Detailed histories remain in plans/reports.
- Node filesystem check: **24 local Markdown links resolve** across four guidance files.
  Full documentation diff review and `git diff --check` **pass**; no critical/high finding.
  Reviewed duplicate-arm, skipped-color, preview/export and stale-state scenarios against
  their evidence and prevention checks. This is a documentation review, not an automated
  proof that future sessions will comply. Runtime tests were not rerun for documentation edits.
- No art, live browser state, application behavior, skills, global memory, commit or publication
  changed. Existing runtime validation below remains historical evidence.

## 2026-10-05 — Gym shoe palette matching repair (plan 0053 follow-up)

- Reproduced gray shoe highlights surviving repeated matches: their distance from the fixed
  reference exceeds tolerance 45. Added **Match all colors in selected area**, an explicit
  palette-only bypass. Legacy recipes retain their original tolerance behavior. The editor
  reports real changed/skipped pixels and avoids empty recipe/Undo steps on repeated clicks.
- Focused pixel/decoder/save tests **16 pass**; red tests first reproduced unchanged gray
  pixels and missing feedback. `npm run check`: lint/types, **904 tests / 77 files**, build
  **pass**. Isolated art browser proof **15 ok / zero console or page errors** checks actual
  light gray shoe pixels becoming dark reference colors, unchanged alpha/trousers, keyboard,
  Undo, no-op repeats, draft reload, real gated copy Save/reopen, and 375/768/1440 layouts.
- Fresh existing gym regression **13 ok / no console errors**. Actual validator remains
  **27 clips / 89 frames / 82 drawings, 0 errors / 9 existing review warnings**. All **119**
  previous Captain source/candidate hashes verify. Full cumulative diff self-review finds
  no critical/high issue; `git diff --check` passes. No new dependency or production change.
- Owner drafts backed up; shoe-only all-color corrections preview on all five jab drawings,
  using idle as fixed reference. All five existing heavy shoe previews already match that
  palette; a repeated all-color match changes zero pixels and adds no empty step. Owned
  tmux pane `%1` shows the actual editor.
  Original PNGs/table remain intact; actual save tests used disposable workspaces. Palette
  mapping can merge bright shades into the nearest dark reference shade; it does not recover
  details changed by earlier manual replacements or approve final art. Jab still measures
  height 105 against idle 104 and body difference 1px; unrelated artwork gates remain open.
- Guide `docs/ARCADE_GYM_ART.md`; report `asset-reports/mars-arcade-gym-shoe-fix-2026-10-05.md`;
  logs, browser proof and before/after drafts/screenshots `preview-renders/mars-arcade/gym-shoe-fix/`.
  No production-journey E2E, general 3D asset check, hosted preview, commit or publication.

## 2026-10-04 — Character gym art correction tools (plan 0053)

- Owner requested direct fixes for Captain's changing shoe/hat/trouser colors, heavy height
  and off-center motion. Added fixed-reference comparison, region palettes, sampled color
  replacement, height/body alignment/nudges, drawing/clip scope, original/reference overlays,
  Undo/reset and reloadable local art drafts. Exact PNG decoding avoids translucent RGB
  rounding, so saving and reopening preserves the displayed correction pixels.
- Corrected-copy Save replays recipes into new PNGs, runs the unchanged sprite gate and
  appends an unbound/unreviewed candidate with provenance/hashes and newly seeded body/hurt
  boxes. Original clips/art, move timing/reach/balance remain intact. Stale/missing/changed
  sources/reference, clipping, malformed requests and failed gates refuse without partial
  table adoption; concurrent writes are serialized. Other unsaved review edits stay local.
- Focused pure/decoder/save tests **14 pass**. `npm run check`: lint/types, **902 tests /
  77 files**, build **pass**. Isolated real art-editor browser proof **14 ok / zero console
  or page errors**; byte-identical preview after save/reopen; keyboard, Undo/reset, repeated
  refusal, draft reload, both facings, reduced-motion editing and 375/768/1440 layouts with
  no overflow. Actual saves/gates/provenance run in a disposable workspace.
- Existing fresh gym proof **13 ok / no console errors**. Actual `npm run arcade:validate`:
  **27 clips / 89 frames / 82 drawings, 0 errors / 9 existing review warnings**. All 27
  pre-tool clips unchanged; both owner's looping preferences restored locally. All 119
  previous artifact hashes verify. Full diff self-review/generic whitespace check pass.
- Live Captain heavy preview uses fixed idle, height 104, baseline 119, foot center 63.5;
  active torso still differs by 1px, exposed in the readout. No art copy was written to the
  owner's table. The owned tmux pane shows the real editor. Art quality/shape refinement,
  pose/boxes and future jab/control/combat gates remain open; tool tests do not approve art.
- Guide: `docs/ARCADE_GYM_ART.md`; report: `asset-reports/mars-arcade-gym-art-tools-2026-10-04.md`;
  logs/screenshots/fixture output/owner snapshots: `preview-renders/mars-arcade/gym-art-tools/`.
  No production-journey E2E, general 3D asset check, hosted preview, commit or publication.

## 2026-10-04 — Captain jab/heavy appearance repair (plan 0052)

- Owner accepted the corrected cup action but declined its color/character mismatch with
  the palm jab. Four built-in image_gen source edits now include the same original jab and
  Captain anchor references on every call. Five heavy slots reuse the lift on retract;
  earlier sources remain saved. Jab/idle art, holds, reach, tuning and controls are unchanged.
- Full-colour gate **5/0**; both Captain candidate audits **pass**. Baseline 119 throughout,
  heavy head width 32, height 105–106, torso back 52–53, measured alignment deltas at most
  one pixel. Jab head width 31/height 105 and idle height 104 remain recorded visual deltas.
- `npm run arcade:validate`: **27 clips / 89 frames / 82 drawings, 0 errors / 9 warnings**.
  `npm run check`: lint/types, **888 tests / 74 files**, build **pass**.
- Fresh gym browser proof **13 ok / no console errors**. Visible gym playback reaches
  `lower-cup` at tick 22; all five source/phase/hold values match the table. Active captures
  at 1440, mirrored 768 and 375 have no horizontal overflow. Owner's unsaved looping preview
  was captured and restored locally; no Save POST approved art or rewrote the table.
- Full diff/provenance review: **25 original clips equal HEAD**, jab equals its prior
  snapshot; heavy changes source paths and machine-seeded body/hurt boxes only. No moveId,
  attack box, combat binding or reviewed flag. Four prompt/output records and selected reuse
  verify; new and prior source/normalization SHA manifests verify; `git diff --check` passes.
- Evidence: `preview-renders/mars-arcade/captain-consistency-v3/`; raw sources/prompts:
  `art-source/arcade/captain/generated/consistency-v3/`; report/hashes:
  `asset-reports/mars-arcade-captain-consistency-2026-10-04.*`. Custom tmux pane `%1` refreshed
  with idle/jab/previous/revised comparison. Combined visual acceptance, boxes, final jab
  frame data/light-control replacement and combat proof remain pending. No hosted preview,
  production-journey E2E, commit or publication in this candidate slice.

## 2026-10-04 — Captain coffee-heavy correction and palm-jab candidate (plan 0052)

- Owner requested cup contact for the heavy and chose the earlier palm art for a jab replacing
  the light composure action. That control decision is recorded; gameplay wiring/frame data
  remains pending. The two gym candidates are unbound, have no attack boxes and remain unreviewed.
- Owner caught two right arms in the first cup draft. Rejected that source and both startup
  drafts. All selected new cup poses now show one cup-bearing arm/hand, far arm hidden.
  Nine built-in image_gen calls, exact prompts, source corrections and rejected normalizations
  retained; four distinct new drawings across five playback cells, with lift reused on retract.
- Five coffee-heavy cells pass the unchanged full-colour gate. Both Captain candidate audits
  pass. Heavy holds 5/4/3/5/6; all new cells height 106/head 32/baseline 119, torso-back 52.5–53;
  active/retract shift +1/-1 horizontal, zero vertical. Reach extent 35 matches reach 36 tolerance.
  Existing idle remains 104/head 31; size/shading and idle transition await visual review.
- Validator: 27 clips / 89 frames / 82 drawing paths, 0 errors / 9 review warnings. Full
  `npm run check`: lint/types, 888 tests / 74 files and build pass. Existing fresh-context gym
  browser proof: 13 ok, zero console errors. Visible native frame controls confirm all five
  phases/poses/holds; playback reaches lower-cup, reviewed false. Active and return captures at
  1440, mirrored 768 and 375 have no page overflow. No Save approval was used.
- Full data review: all 25 original clips exactly match HEAD; no combat/tuning/selector changes.
  Source/prompt/reference manifest checks pass, recovery reuse is byte-identical; hashes saved.
  Corrected the prior checklist prose/provenance to the normalizer's recorded bilinear sampling.
- Evidence: `preview-renders/mars-arcade/captain-coffee-heavy-v2/`; report, generation provenance
  and hashes: `asset-reports/mars-arcade-captain-coffee-heavy-2026-10-04.*`. Contact sheet shown
  through the custom tmux sidepane. Pose/box approval, fight wiring and jab frame data remain
  pending. No hosted preview, production-journey E2E, commit or publication.

## 2026-10-04 — Captain checklist pose candidate (plan 0052)

- This historical checkpoint is now retained as `captain:jab-candidate` after owner feedback;
  its original art/preview holds remain unchanged. The new coffee-heavy section above is current.
- Added `captain:heavy-candidate` to the gym: five frames at 5/4/3/5/6 holds, matching
  the move's 9/3/11 rhythm. It has no move binding or attack boxes, remains unreviewed,
  and all 25 existing clips, combat rules, tuning and sprite-selection code are unchanged.
- Three new selected drawings plus existing idle; the ready drawing is reused on retract.
  Raw generation attempts and prompts are retained. Alpha-gap corrections used image_gen;
  no cell was hand-patched and no gate threshold changed. The separate recovery attempts
  remain rejected. Owner pose and subsequent box acceptance are pending.
- Five normalized cells pass the full-colour gate. Sequence audit passes with stable row-119
  feet and a +1/-1 pixel settle into the exact existing idle. Active art extends 35 pixels
  from the pivot, within reach-36 tolerance. Validator: 26 clips / 84 frames / 77 paths,
  0 errors / 8 review warnings, including one new seeded-box review warning.
- `npm run check` passes lint/types, 888 tests / 74 files and build. The existing gym browser
  proof passes 13 checks. Visible candidate inspection confirms all five poses/holds and
  playback to the final frame; captures cover 1440, mirrored 768 and 375 without page overflow.
- Diff review confirms one application-data addition only; no default candidate override,
  moveId, attack box, balance change or unrelated clip edit. `git diff --check` passes.
- Evidence: `preview-renders/mars-arcade/captain-checklist-v1/`; source/report provenance in
  `asset-reports/mars-arcade-captain-checklist-2026-10-04.md`. The comparison is displayed via
  the custom tmux image sidepane and the live gym is on the candidate. Combat integration,
  production journey E2E and hosted preview remain outside this pose-review slice.

## 2026-10-03 — Bounds and hit stop enabled (plan 0050)

- Owner requested both rules after accepting the current combat boxes. Code and shipped
  tuning now enable both; reset and reload restore them. The existing Oracle walk stays.
  Version-1 tuning imports retain historical disabled rules. No art, box coordinates,
  move timing, damage, or other balance numbers changed.
- Heavy guard anticipation now uses the engine's box lookup and overlap check. A boxed
  Booster heavy beyond legacy reach can show its brace; Oracle's low sweep goes through
  standing guard without showing a block brace. Hit/block reactions hold through impact
  pauses before completing their existing beats. Legacy rule comparisons remain covered.
- Defaults/reset tests failed before activation. Four mirrored guard-cue cases failed
  before repair. Focused rules/presentation suites then passed 101 tests in five files.
  `npm run check` passes lint, types, 888 tests in 74 files, and build.
  `npm run arcade:validate`: 25 clips / 79 frames / 72 drawings, 0 errors / 7 existing
  cosmetic/candidate review warnings. Proof-script lint and `git diff --check` pass.
- Actual local browser proofs pass gym, playground, recorded exchange, native heavies,
  and heavy-hit reactions. They cover action/reaction poses, pause/step/reset/reload,
  missing-art fallback, reduced motion, and relevant responsive widths. The Oracle
  standing-block heavy scenario explicitly disables bounds for its legacy comparison;
  the enabled-rules proof separately verifies the low sweep bypassing standing guard.
- The enabled-rules browser proof covers load/reset/reload, the 49.5 px jab beyond legacy
  reach, hit-stop freeze/resume and flash, low sweep defense, responsive controls at
  375/768/1440, candidate off, and reduced motion with freeze but no flash.
- Fresh-context full-diff review found no critical/high findings or actionable regressions.
  Reviewed rendered browser screenshots. Independent metadata comparison confirms only
  the two rule flags changed in tuning; animation metadata and source art are unchanged.
- Evidence: `preview-renders/mars-arcade/rules-enabled-2026-10-03/`. The live local pages
  remain `/dev/arcade.html` and `/dev/gym.html` on port 5360. This is dev-harness activation;
  cosmetic box review and Captain move art remain future work.

## Arcade box owner acceptance (checkpoint `2777914`)

- Owner feedback: "box feel looks good for now". Marked the 15 revised clips / 51 frames
  reviewed for continued work. Box coordinates, art, timing, attacks, tuning, and both
  default rule switches remain unchanged from `d321a21`.
- The pre-acceptance proof below remains historical evidence. The proof now accepts an
  explicit `--accepted` mode, verifies reviewed flags in the gym, and preserves the draft
  screenshots while storing current captures under the evidence directory's `accepted/`.
- Acceptance metadata validation passes: 51 focused tests, proof-script lint,
  `arcade:validate` (0 errors / 7 remaining cosmetic/candidate review warnings), and
  `box-draft-proof.mjs --accepted` at 375/768/1440. All 51 approved frames show reviewed
  status; edit/undo, connect boundaries, invalid Save/reload and defaults still pass.
  `git diff --check` passes. The JSON diff changes only the 15 review flags.

## 2026-10-03 — Arcade combat box draft (plan 0049)

- Drafted hurtboxes for 51 frames in 15 clips: idle/walk, both heavies, Oracle jab,
  Booster special, and both fighters' hit/jump clips. Separate head/body/leg/limb regions
  remove empty-air hits from long feet and arms. Oracle-heavy sweep/settle body outlines
  follow their current drawings; both existing silhouette warnings are fixed.
- The owner's current Oracle walk art stays. Drawings, holds, phases, strikes, guards,
  tuning, rule defaults, candidates, and previously reviewed Booster jab/block and Oracle
  block are preserved. Revised clips stay unreviewed; Oracle heavy's old flag is cleared.
- Five new regressions failed on prior boxes, then passed: both mirrored forward strides
  miss jabs above their feet but can be swept; Oracle crouch leaves no hurtbox above its
  head and includes its raised shoe; two extended arms do not fill the air below them.
  Focused animation/bounds/connect suite passes 51 tests, including mirrored engine jab
  hit/miss at 56/57 and existing airborne, guard, reach fallback and hit-stop paths.
- `npm run check`: lint/types, 884 tests in 74 files, build pass. `arcade:validate`:
  25 clips / 79 frames / 72 drawings, 0 errors / 22 pending owner-sign-off warnings.
  Idle bounds-on distances shrink 1-3 px where appropriate; reach-only distances stay
  the same. Full before/after tables and explanation are in the asset report/evidence.
- Final gym/playground/bounds browser commands pass (13/7/6 ok). Expanded
  `box-draft-proof.mjs` visits all 51 frames at 375/768/1440 under reduced motion and checks
  box counts, pending flags, mirror/onion, keyboard undo, four hit/miss boundaries,
  repeated invalid Save/reload, defaults and no overflow/page errors. Responsive captures
  are representative, with separate before/draft comparison images for every revised frame.
- Full animation metadata preservation is asserted against `9d7e649`. Unchanged art,
  tuning, fighter content and `git diff --check` pass. Independent full-diff review:
  no findings. Inspected the actual overlay and responsive captures.
- Evidence: `preview-renders/mars-arcade/box-review-2026-10-03/`; asset report:
  `asset-reports/mars-arcade-box-draft-2026-10-03.md`. Owner box judgment and combat-feel
  choices remain open. Cosmetic heavy-block/outcome boxes, Captain move art, projectile
  boxes, low-defense mechanics and production cabinet integration follow separately.
  Hosted preview and production journey E2E were not run for this dev-only pass.

## 2026-10-03 — Arcade tooling continuation (plan 0048)

- Continued from merged main `9b0743f` on `fix/arcade-tooling-continuation` in
  `.worktrees/animation-workflow`. The owner reaffirmed that the shipped Oracle walk stays.
  Drawings, animation JSON, tuning JSON, and the default rule switches are unchanged.
- Combat console: light/heavy/special are native fieldsets with three-column control grids.
  Rendered checks at 375, 768, and 1440 px passed: three move groups, 21 correctly labeled
  fields, no field/page overflow, keyboard tab order, invalid tuning and repeated invalid
  Save, reset, and reload under reduced motion. Inspected the actual screenshots.
- Native config: direct Node import initially failed with `ERR_MODULE_NOT_FOUND`. Explicit
  `.ts` imports, the JSON import attribute, and `import.meta.dirname` fix the imported graph
  and save paths. `node --input-type=module -e 'await import("./vite.config.ts")'` now exits 0.
  Started Vite with `--configLoader native` on 5361 from `/tmp` using the absolute project
  root; startup took 193 ms, with none of the previous native-loader warnings. The ordinary
  bundled loader on 5360 also passes. Both reject GET (405), malformed/invalid tuning (400),
  and a validly shaped animation with invalid holds (422); unchanged valid payloads round-trip
  to the intended project files. Animation/tuning bytes were verified unchanged afterward.
- Picker: `python3 tools/assets/pick-arcade-frames.test.py` exits 0 (20 checks). First-last-frame
  mode, provenance, count=1, closing-frame exclusion, conflicting options, default measured
  cycles, action/hold picking, and MP4 extraction are covered. The feature's tests failed
  before implementation. Review found that `--fps` can discard endpoint poses; its new
  conflict test failed before the fix and passes now. A temporary mutant permitting the
  closing frame fails the repeated-anchor test, while the other checks still pass.
- Real archived Wan video: `python3 tools/assets/pick-arcade-frames.py
  art-source/arcade/oracle/generated/walk-video-wan-v1/clip.mp4 /tmp/arcade-single-cycle-proof
  --frames 4 --policy cycle --single-cycle` selects dense frames 0, 8, 16, 24 with period 32.
  This is a tooling proof only; it does not wire or promote the rejected walk.
- `npm run check`: lint, TypeScript, 879 tests in 74 files, and production build pass.
  `npm run arcade:validate`: 25 clips / 79 frames / 72 drawings, 0 errors and the existing
  23 warnings (unreviewed boxes and two Oracle-heavy silhouette findings).
- Focused browser commands on port 5360: `check-arcade-gym.mjs` (13 ok),
  `check-arcade-playground.mjs` (7 ok), and `check-arcade-bounds-rules.mjs` (6 ok), all exit 0.
  They cover keyboard, onion skin, playback, invalid Save, live tuning/reset, candidate
  isolation, hitbox overlays, low guard, hit stop, and reduced motion. `git diff --check` passes.
- Full-diff independent review found the FPS issue above; fixed with RED/GREEN evidence.
  The closing-frame test was strengthened. No critical/high findings remain.
- Evidence: `preview-renders/mars-arcade/tooling-continuation-2026-10-03/`, including
  `layout/combat-{375,768,1440}.png`, full playground captures, and check logs. An ad hoc
  browser proof checked responsive layout and both save endpoints. Its initial fixtures
  assumed the wrong table key and parser status; corrected to test the actual schema.
  Saving imported tuning restarts Vite, so the proof polls through that expected restart.
- Remaining: owner review of seeded boxes and decisions on the existing optional rule
  switches. Production journey E2E and hosted previews were not run for this dev-tool slice.

## 2026-09-26 — Wan first-last-frame Oracle walk (candidate)

- Generated on `multimodalart/wan-2-2-first-last-frame` with the owner's Hugging Face token
  (environment only; `generation.json` and `selection.json` checked for it: 0 matches), the
  shipped walk's source drawing as first and last frame, seed 7, 2.1 s: 33 frames, 1111 s queued.
- Picks dense 0, 8, 17, 24 (period 32 by construction; 16 swapped for 17 over a 1 px
  resampling hole, recorded in `selection.json`). Normalised cells: gate 4/4 pass; audit pass
  (tops 16/15/16/15, torso 49.0 on all four, largest pop 0,+1); the shipped walk also passes.
  Wired as `oracle:walk-forward-video` (replacing the LTX cells, kept as evidence);
  `npm run arcade:validate` 0 errors / 23 warnings.
- Normaliser: the spill clamp now runs again on the downsampled cell. Before it, the Wan cells
  failed the gate on 1-2 px at magenta-ness 16-17. New tests: two in-ceiling pixels average
  over it; the cell clamp fixes that pixel and touches nothing else, alpha never.
- `check-arcade-playground.mjs` jab step was flaky before this change: 1 of 4 runs failed on a
  clean `main` worktree (daae44b) and 3 of 10 on this branch, always at the same assertion (a
  fixed 90 ms wait landed a frame before or after the 3 active frames). It now steps the paused
  fight a frame at a time to the active frame; 8 of 8 runs pass. The candidate step now looks
  for the Wan folder.
- `npm run check`: 879 tests / 74 files, lint, types, build — exit 0. All 15 arcade browser
  checks exit 0 (Vite 5381, evidence to scratch). Python clip-tool suites exit 0.
- Owner verdict after the side-by-side: the shipped walk stays; the Wan walk remains a candidate
  only. The token is saved at `~/.cache/huggingface/token` (0600, outside the repo);
  `generate-arcade-video.py` now falls back to it when `HF_TOKEN` is unset. Verified with
  `HF_TOKEN` unset: the tool's lookup finds it and Hugging Face `whoami` accepts it. No new
  generation was run.
- CI's CodeQL check failed on one new high alert, `js/regex-injection` in `arcade-anim.mjs
  wire` (rescued from #99): the pose name was stripped with a RegExp built from the cells
  folder's name, a command-line argument. Replaced by a plain prefix test. Re-wiring the Wan
  clip leaves the table byte-identical; old vs new on sample names agree for ordinary names and
  differ only where the RegExp was wrong (`a.c` stripped `abc-` from `abc-00`; `walk(v2)` failed
  to strip `walk(v2)-`). eslint exit 0.

## 2026-09-25 — PR #99 rescue and the per-drawing nudge

- **Rescue.** PR #99 merged at `1bf19c8`; its last five commits (video walk trial, `arcade-anim
  wire`, picker period fix, playground candidate switch, resume notes) were pushed after and
  never reached `main`. Cherry-picked onto this branch; conflicts only in the plan,
  `arcade-anim.mjs` (both sides added a command) and `arcadeHarnessSprites.ts`, where M3 had
  moved clip lookup into `src/game/marsArcadePose.ts`. The candidate override moved there with
  it, so the rules read a candidate's boxes while its drawings are on screen. New tests: the
  video walk is listed as a candidate; the rules frame follows the override on and off.
  Mutation (lookup ignores the override): that test fails.
- `check-arcade-pilot.mjs` hard-coded 68 failed drawings for its all-art-blocked page; the
  rescued clip makes 72. It now reads the total from the page's own "N/N sprites ready" and
  expects exactly that many failures ("all 72 failed image requests use visible box fallback").
- **Nudge.** `normalise-arcade-clip.py --nudge INDEX:DX,DY` (repeatable, recorded as `nudge`
  beside the rule's `anchor` with the combined `offset`, vertical moves announced). Tests: in
  planted-foot and preserve-canvas, the nudged drawing moves exactly −3,+1, the others are
  byte-identical, the report records it; malformed, out-of-range and doubled nudges are usage
  errors. Mutation (nudge sign flipped): both "moved exactly" checks fail.
- **Applied to the video walk, it cannot rescue it.** The committed cells reproduce byte for
  byte from the picks. None of the 81 gate-legal nudge sets (no vertical move, torso within
  1 px) passes the audit; the vertical pops (−3, +4) are a 4 px bob in the drawings. The
  smallest audit-passing set found by exhaustive search (`2:-2,-1 3:2,1`) failed the gate on both
  nudged drawings (feet rows 118/120, torso 47/51 vs 49) and was reverted. Cells unchanged;
  details in `asset-reports/mars-arcade-walk-video-trial-2026-09-24.md`.
- Python suites: normalise-arcade-clip, audit-arcade-clip, normalise-popt-frame,
  check-popt-frames-fullcolour, pick-arcade-frames — all exit 0. `npm run arcade:validate`:
  25 clips, 72 drawings, 0 errors, 23 warnings (the new one is the candidate's unreviewed boxes).
- All 15 arcade browser checks exit 0 on this branch (Vite 5381, evidence to scratch), pilot
  after the sprite-count fix. `npm run check`: 879 tests / 74 files, lint, types, build — exit 0.

## 2026-09-25 — Stale arcade browser checks (exchange, pilot)

- `check-arcade-pilot.mjs` was not stale, it caught a real regression from the dev shell
  restyle (79bc339): the harness chose the stage's integer scale from the viewport's
  `clientWidth`, which includes the 16 px padding the restyle added, so at 375 px the 320 px
  stage was squashed by `max-width: 100%` to 301 px (0.94x). Fixed in the harness (scale from
  the content box) and in `dev/arcade-shell.css` (no side padding on the stage viewport at
  480 px and below). Measured after: 320 / 640 / 960 px at 375 / 768 / 1440, no overflow.
  Boundary probe at 1012 px (viewport 970 wide, 938 usable): the old rule asked for 960 and
  would be squashed to 938; the new rule renders 640. Gym at 375: no overflow, its free-scaling
  canvas now 333 px wide (was 301).
- `check-arcade-exchange.mjs` was stale: #99 renamed Oracle's "guarded backward shuffle" to
  the shared walk-back clip's label "backward shuffle", which either fighter can now show.
  Both assertions now match `artwork +backward shuffle` in Oracle's half of the readout only,
  so they still pin the old label's fighter.
- Before: pilot TimeoutError after its first PASS (canvas never 320 at 375), exchange
  AssertionError at frame 163. After: pilot 12 PASS, exchange 7 PASS.
- All 15 `tools/assets/check-arcade-*.mjs` against this build (Vite on 5381, Chromium 1243,
  evidence to scratch): every script exit 0 — booster-continuity 2, bounds-rules 6 ok,
  exchange 7, gym 13 ok, heavy-block 7, heavy-hit 6, heavy 13, hud 10, movement 5,
  oracle-heavy-continuity 2, outcomes 12, pilot 12, playground 6 ok, space-laser 11, stage 9.
- `npm run check`: lint, types, 877 tests / 74 files, build — exit 0.
- Not run: full-journey e2e (the arcade is dev-only and not in the production bundle).

## 2026-09-24 — Arcade rules read the boxes (plans/0047, plan 0046 M3)

- Both new rule switches ship **off**; the whole prior suite passed unchanged with them off
  (arcade vitest 19 files / 217 tests before and after, no expectation edited). The only
  test-file edit to existing specs is two projectile fixtures gaining the new required
  `guardHeight` / `hitstopFrames` fields.
- New unit tests: `marsArcadeBoundsRules.test.ts` 20 (switches ship off; jab lands at 59 and
  misses at 60 by boxes, 41/42 by reach; boxes read are the drawings in play; jumping clears
  the sweep by boxes, not maxHeight; captain falls back to reach; low sweep passes a standing
  guard, mid is blocked, off blocks both; pushbox from content; hit stop freezes fighters,
  frame and timer for exactly N frames on hit and block, buttons not consumed, trade freezes
  both, cleared when the blow ends the round; tuning v1 migration, inherited-key fighter,
  bad switch, hit stop out of range). `marsArcadeConnect.test.ts` 3 (off column == reach for
  every row; pinned "on" table; rules restored). Rules-frame parity with the harness sprite
  for 100+ states, and the captain's undrawn move is null. Hit-flash helper 1.
- Mutation checks, each run and each failing named tests: overlap forced true (5 fail) and
  false (5), guard stops everything (1), no hit stop (4), constant pushbox (1), static idle in
  the rules pose (1), freeze advancing the frame (1), no clear on KO (1), unguarded v1
  fighter lookup (1).
- `npm run check`: lint, types, 877 tests / 74 files, build — exit 0. Production bundle
  contains no arcade code (`grep` for `hardCutoff` / `hitstopFrames` in `dist/`: 0 files).
- CLI: `npm run arcade:validate` 0 errors / 22 warnings (unchanged); `node
  tools/assets/arcade-anim.mjs connect` prints the table in plans/0047.
- Browser (dev server on 5371, Chromium 1228 via the main checkout's Playwright):
  `check-arcade-bounds-rules.mjs` 6 ok — switches load off; jab at 49.5 px whiffs off, lands
  on with `stop 2f`, `FROZEN 2/2f` then `1/2f` with the frame counter held; flash 20,371 vs
  4,778 bright px; cornered guarding booster blocks Hard Cutoff off and is hit through the
  guard on; reduced motion freezes without flashing (4,778 vs 4,778); no console errors.
  Screenshots at 1440 and 768 in `preview-renders/mars-arcade/bounds-rules-v1/`.
- Regression, existing arcade browser checks against this build (evidence written to scratch,
  not over committed proof): playground, heavy, heavy-block, space-laser, outcomes, movement
  all PASS. `check-arcade-exchange.mjs` (expects the old label "guarded backward shuffle") and
  `check-arcade-pilot.mjs` (TimeoutError after its first PASS) fail identically on a clean
  `origin/main` 1034432 worktree, so they are pre-existing and not caused by this change.
- Not run: full-journey e2e (the arcade is dev-only), 375 px (dev tool), the remaining
  arcade check/record scripts.

## 2026-09-24 — Arcade animation workflow v2 (table, gym v2, clip pipeline)

- Unit: `marsArcadeAnimations.test.ts` 21 tests (shipped table has 0 errors; hold sums equal
  the frame data for every move clip; v1 boxes pinned; parser rejects escaping/NaN/fractional
  boxes, attack on inactive, hold 0, foreign src, bad loop, old version; validator mutation
  tests for hold-sum, active-without-attack, reach ± exception, collision-baseline,
  attack-without-move / -reach, block-without-guard, move-loop, foreign-move, unknown-move,
  missing-boxes as warning). `arcadeGymManifest.test.ts` rewritten: preload == table sources,
  every move clip plays in table order on table holds. All prior harness tests unchanged and
  green on the table-driven selector.
- `npm run check`: lint, types, 845 tests / 71 files, build — see the entry's own line below.
- Python: `audit-arcade-clip.test.py` 4/4, `normalise-arcade-clip.test.py` 14/14,
  `pick-arcade-frames.test.py` 8/8 (ffmpeg present); existing `check-popt-frames-fullcolour.test.py`
  and `normalise-popt-frame.test.py` unchanged.
- CLI: `npm run arcade:validate` 0 errors / 22 warnings; `audit-arcade-clip.py --all` 0 failing.
- Parity: clip normaliser `feet` mode reproduces the shipped Oracle jab cells, 0 px differ.
- Browser (dev server on 5360, Chromium 1228 via the main checkout's Playwright):
  `check-arcade-gym.mjs` 13 ok at 1440 and 768; booster continuity 2 PASS; Oracle heavy
  continuity 2 PASS. Not run: the other twelve arcade check scripts, full-journey e2e,
  3D asset suite, 375 px (dev tool).
- Report: `asset-reports/mars-arcade-animation-workflow-2026-09-24.md`.
- CI fix (PRs #98/#99, same commit on both): heavy-scenes and heavy-storm failed on locker,
  storm and orientation specs the arcade never touched — one real locker race (camera settled
  before the intro stage; the skipped cinematic never left) and two sub-frame transients
  asserted on per-frame canvas attributes at CI's ~1 fps. Locally, with Chromium 1228 via
  `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`: locker 288 PASS, orientation 170 PASS, storm 444 runs to
  its final console-error assertion and fails only on two `/favicon.ico` 404s the full local
  Chromium requests (CI's headless shell does not).
- Dev shell restyle: gym and playground share `dev/arcade-shell.css` after the reference's
  layout; the gym repaints per tick without rebuilding controls. `check-arcade-gym.mjs` 13 ok at
  1440 and 768 after the restyle; both pages load with no console errors.
- Fighter playground + tuning: `marsArcadeTuning.test.ts` 6 tests (shipped file == baked
  content; overrides reach the fight loop: a tuned walk of 3 px/frame moves 3 px; parser
  rejects negative speed, NaN damage, a missing move, an old version). `npm run check`: lint,
  types, 851 tests / 72 files, build PASS. Browser `check-arcade-playground.mjs` 6 ok: shipped
  tuning loaded, walk-speed edit felt (37.5 px at 1.25 → 75.0 px at 2.5 over 30 frames), reset,
  authored boxes drawn on sprites, console collapse, no console errors.
- Video route trial (free): LTX-Video space produced a consistent in-place Oracle walk (295 s
  queue); picker, torso-aligned normalise, gate 3/4 (one 2 px speck), audit FAIL on 3–4 px body
  sway — the real remaining defect. Wan 2.2 refused anonymously (ZeroGPU quota). Report:
  `asset-reports/mars-arcade-walk-video-trial-2026-09-24.md`.
- Candidate switch + wire: `check-arcade-playground.mjs` now 7 ok, including "a ticked
  candidate clip plays in the fight in place of the shipped one" (the video walk draws only
  once ticked). Picker: the first picks played backwards (guessed spacing 10 on a measured
  28-frame cycle); `pick-arcade-frames.py` measures the period now, picks 6/13/20/27;
  `pick-arcade-frames.test.py` 8/8. `arcade-anim.mjs wire` added; table 25 clips / 79 frames /
  72 drawings, 0 errors; manifest + table + sprite tests 42/42.

## 2026-09-23 — Oracle heavy motion (sweep + settle)

- Selector: RED 2 fail / 2 pass against the previous selector, GREEN after (frame boundaries,
  both facings, both motion preferences, unchanged state, real simulated attack draws all
  five poses then idles).
- Art gate: 2 new cells, 0 failures. Chamber and retract rejected after bounded attempts
  (retract on source head width). A contact redraw and a reach change to 52 were made and
  then reverted the same day, after a head census showed my sneaker-based "contact is 15%
  small" reading was wrong. Rules match origin/main.
- Hitbox bug: the new poses had shifted `oracle:heavy`'s saved boxes (contact attack box on
  the sweep). Bounds migrated; new guard test RED on the shifted file, GREEN on both the
  old and the migrated layout.
- `npm run check`: 831 tests / 70 files, lint, types and build PASS.
- Browser at 68 sources: new Oracle heavy continuity 2 PASS; heavy 13 (now also requires the
  Oracle sweep/settle draws and blocks them in its missing-art run); booster continuity 2;
  outcomes 12 + missing; pilot 12; movement 5; exchange 7; heavy-block 7; space-laser 11;
  heavy-hit 6 + 7; HUD 10; stage 9. Gym: `oracle:heavy` 5 frames, no page errors.
- Same Playwright 1.61 / Chromium 1228 caveat as the outcomes entry. Not run: full-journey
  e2e, 3D asset suite, real-time recording.
- Report: `asset-reports/mars-arcade-oracle-heavy-motion-2026-09-23.md`.

## 2026-09-23 — Oracle round outcomes (win + KO)

- Selector: RED 4 fail / 6 pass against the Booster-only selector, GREEN after. Covers
  Booster/Oracle on both sides, every beat boundary, reduced motion, timeout resting on the
  fighter's own anchor, preload membership and an unchanged frozen state.
- Art gate (unchanged fixed-scale full-colour checker): 5 Oracle cells, 0 failures.
- `npm run check`: 831 tests / 70 files, lint, types and build PASS.
- Native-input browser (`check-arcade-outcomes.mjs`, now with the Booster-vs-Oracle
  matchup): 12 groups PASS, missing-outcome-art fallback PASS. Adjacent arcade suites PASS at
  66 sources: pilot 12, heavy 13, movement 5, exchange 7, heavy-block 7, space-laser 11,
  continuity 2, heavy-hit 6 (Oracle defends) + 7 (Booster defends), HUD 10, stage 9. Gym
  probe lists `oracle:victory` and `oracle:knockout` with no page errors.
- Browsers ran on Playwright 1.61 / Chromium 1228 from the main checkout: main's newer
  Playwright wants Chromium 1243, whose download timed out in the sandbox. Not rerun:
  full-journey e2e, 3D asset suite, a real-time recording.
- Report: `asset-reports/mars-arcade-oracle-outcomes-2026-09-23.md`.

## 2026-09-23 — Open items: separation cap, gym, Oracle walk

- Fighters can no longer walk off screen: `maxSeparation` 272. Tests prove the retreating
  fighter stops without dragging the opponent, that a ranged knockback can't pass the limit,
  and that both fighters stay whole at every legal position; the last one fails if the limit
  is set to 400.
- Gym: the peer session's finished manifest was ported and extended with Booster's walk,
  heavy-block and special. The 7 manifest tests pass, and a headless probe loads all 22
  animations clean.
- Oracle walk: 4 + 4 drawings with torso alignment, gate 8 / 0 failures. Report:
  `asset-reports/mars-arcade-oracle-walk-2026-09-23.md`.
- `npm run check`: 804 tests / 65 files, build PASS. All arcade browser suites PASS at 61.
- PR #78 had merged into an already-merged base, so its block commit was missing from #80.
  #79, which carries it, was retargeted onto `feat/mars-arcade-stage-hud`.

## 2026-09-23 — Professional CI/CD (plans/0045-pro-ci-cd.md)

- actionlint + shellcheck: 4 workflows, 0 findings. `npm run check`: 797 tests / 68 files, build PASS.
- Guard tests (19) prove each guard rejects a planted violation: spoiler (entry, static
  import, index.html, preload; allowlist only covers reviewed text), privacy (SDKs, network
  APIs, remote URLs, tracking packages), new production dependency (label approval), budgets
  (each measure, an unlisted model). All pass against the real build.
- Accessibility (axe, WCAG 2.1 A/AA, serious and critical): 5 chapter screens PASS, and a
  planted-violation test proves the sweep can fail. Gate screenshots: 15/15 captured locally.
- Not yet run: the sharded suite and the review-evidence job in real CI.
## 2026-09-23 — Booster walk cycle

- 4 forward and 4 backward step-and-drag drawings replace the two-drawing lunge flip. New
  opt-in torso alignment in the normaliser and in-place gating in the gate, each with
  tests in both directions. Gate: 8 frames / 0 failures. Report:
  `asset-reports/mars-arcade-booster-walk-2026-09-23.md`.
- `npm run check`: 792 tests / 64 files, build PASS. All arcade browser suites PASS at 57
  sprites. The exchange check was updated from the retired walk files.
- Open: owner review; gym entries.

## 2026-09-23 — Booster blocked-heavy reaction

- New compress and settle drawings (settle needed 2 corrections for a trapped slit). Gate:
  2 frames / 0 failures. Report: `asset-reports/mars-arcade-booster-heavy-block-2026-09-23.md`.
- 3 RED → GREEN. `npm run check`: 791 tests / 64 files, build PASS.
- `check-arcade-heavy-block.mjs`: with Booster defending 6 PASS, with Oracle defending 7 PASS.
  All other arcade suites PASS at 51 sprites.
- Open: owner review; gym entries; the walk cycle is next.

## 2026-09-23 — SPACE LASER art: Booster poses, satellite, beam, impact

- Owner: "too generic". Generated 3 Booster poses (1 correction), a Starlink satellite, a beam
  and a 4-frame impact via Codex built-in image_gen. Pose gate 3 frames / 0 failures. The
  new `normalise-arcade-effect.py` handles effects. Report:
  `asset-reports/mars-arcade-space-laser-2026-09-23.md`.
- `npm run check`: 788 tests / 64 files, build PASS; the selection test was RED first.
- `check-arcade-space-laser.mjs`: 11 PASS across guard, airborne/keyboard, reduced motion
  at 768, 375, and blocked effect art (drawn fallback). The actual drawn images are asserted.
- The arcade suites pass with the sprite count at 49: pilot 12, stage 9, HUD 10, movement 5,
  exchange 7, heavy 13, heavy-hit 6+7, heavy-block 7, continuity 2, outcomes 7.
- HUD check fixed: stale colours since `5e26066` on #76, thresholds unchanged; it now
  honours `ARCADE_EVIDENCE_DIR`.
- Open: owner review; gym entries once the gym manifest lands; satellite array contrast.

## 2026-09-22 — Booster SPACE LASER replaces ORBITAL INSERTION

- Owner direction: Booster's signature special is a Starlink laser that hits with no delay
  and no escape. Rules: 0 startup, strikes on the press frame; lock-on ignores facing,
  reach and height; unblockable, guard untouched; 15 damage for 40 meter, a smaller hit per
  meter than the captain's flyby (asserted). The landing window and launcher went with the
  old move; the contract drops their 5 outcome drawings and budgets 3 poses + `fx.spaceLaser`.
- RED: 7 engine tests failed before the move existed. GREEN: `npm run check` lint, types,
  785 tests / 64 files, build PASS.
- `check-arcade-space-laser.mjs` (real controls, meter earned by landing heavies): 4 cases,
  guarding/1440 by button, airborne/1440 by keyboard, reduced motion/768, standing/375.
  Each: about 173 px apart, -15 on the first stepped frame, no block event, beam pixels
  over the defender for 14 frames and never over the booster; reduced motion keeps one width.
  The check failed twice for real reasons while it was being written (below). Evidence:
  `preview-renders/mars-arcade/space-laser-v1/`.
- `check-arcade-stage.mjs` 9 PASS and `check-arcade-pilot.mjs` 12 PASS on this branch.
- Found, not fixed: fighters can walk further apart than the 320 px screen (480 px stage,
  no separation cap), leaving both partly off screen. That is how the first run failed.
- Placeholder: Booster has no special pose art yet; the harness shows his idle frames.
  No owner visual review, no deploy, no full-journey run.

## 2026-09-22 — Booster received-heavy reaction

- New stagger/recovery drawings complete three-beat hit reaction before ready stance.
  Both pass fixed-scale asset gate;46runtime sources. Rules and original art unchanged.
- Recovery required two targeted imagegen corrections for alpha holes; all attempts saved.
- RED2fail/5pass → GREEN26focused tests. Fullcheck: lint/types,778tests/63files, build PASS.
- Native Booster-hit7/Oracle-hit6/Oracle-block7/pilot12 groups PASS, including KO priority,
  both facings, reduced motion, pause/step/reset/reload, missing art and375/768/1440layouts.
- Normal/half-speed recordings and sidebar sheet saved. Full-diff self-review has no
  critical/high finding. Final heavy hit/block/whiff/fallback regression:13PASS groups.
- No deploy or full-journey proof; owner visual review remains open. Provenance/prompts:
  `asset-reports/mars-arcade-booster-hit-2026-09-22.md`.

## 2026-09-22 — Oracle blocked-heavy reaction

- Added validated compression/settle poses with existing brace/guard;44runtime sources.
  Blockstun14/chip3/guard damage16 unchanged; no game-rule edits.
- Two initial imagegen sources pass unchanged fixed-scale gate without corrections.
- RED2fail/2pass → GREEN23focused tests. Fullcheck passes lint/types,
  775tests/63files and build. Final browser-script lint and diff check PASS.
- Native block7/clean-hit6/heavy13/pilot12 browser groups PASS: both facings,
  repeated guard crush, reduced motion, pause/step/reset/reload, missing art,
  keyboard and375/768/1440widths. Normal/half-speed video and sidebar sheet saved.
- Full-diff review has no critical/high finding. Owner visual review remains open;
  no production deploy or full-journey proof. Art/prompts/evidence:
  `asset-reports/mars-arcade-heavy-block-2026-09-22.md`.

## 2026-09-22 — Oracle heavy-hit exchange

- New recovering cell and event-driven presentation easing connect Oracle's recoil
  to stance; both facings, reduced motion, reset and missing-art fallback covered.
- Rules unchanged. Selected cell passes fixed-scale gate. Separate stagger source
  remains rejected after bounded corrections; no failed art integrated.
- RED3fail/1pass → GREEN19focused tests. Final fullcheck: lint/types,
  771tests/62files and build PASS. Native heavy-hit6/heavy13/pilot12groups PASS.
- Before/after normal and revised half-speed recordings, browser sheet and sidebar
  saved. Full-diff review fixed shadow layering; final checks rerun. Diff check PASS.
- No deploy/full-journey proof. Owner visual review and separate stagger art remain.
- Details: `asset-reports/mars-arcade-heavy-hit-2026-09-22.md`.

## 2026-09-22 — Booster heavy drive revision

- Added drive and settle drawings; eight-pose heavy retains 11/4/18 timing and rules.
- Both selected cells pass unchanged asset gate; original heavy art byte-identical.
- Selector RED→GREEN (15 focused tests); `npm run check` passes lint/types,
  767 tests / 61 files and build. Native browser heavy13, continuity2, exchange7,
  pilot12 groups PASS; normal/half-speed motion recordings pass in both directions.
- Responsive 375/768/1440, reduced motion, keyboard and missing-art checks pass.
- Before/after video and sidebar sheet saved; full-diff self-review has no critical/high
  finding. Owner visual review remains open. No deployment or full-journey proof.
- Details: `asset-reports/mars-arcade-heavy-drive-2026-09-22.md`.

## 2026-09-22 — Booster heavy recovery in-between

- Added one built-in imagegen retraction cell for move frames15–18, bridging contact
  and follow-through. All approved heavy sprites byte-identical;11/4/18 timing,
  damage13,reach38, other fighters and game rules unchanged.39runtime sprites.
- Unchanged source-alpha/bilinear normalizer at14.038461538461538 scale produces
  128×128 cell with104px figure; full-colour gate1frame/0failures.
- Selector boundary regression RED→GREEN. Final `npm run check`: lint/types,
  745tests/60files, production build PASS. `git diff --check` PASS.
- Native Chromium browser groups:continuity2,heavy13,exchange7,movement5,pilot12,
  outcomes7 PASS. Covers hit/block/whiff,both facings,375/768/1440layouts,
  reduced motion, missing art, keyboard,pause/step/speed,restart/reload and timeout.
- Fixed pre-existing outcome probe that watched fillText although PR76 draws a pixel
  font. It now observes actual glyph draws and checks presence/clearance. A browser-only
  y34→134 banner mutation fails the same assertion(bottom175), preserving the gate.
- Saved before/after normal-speed and revised half-speed recordings plus inspected
  motion samples; actual-browser comparison remains in tmux pane %1.
- Full-diff self-review found no critical/high issue. No new dependency, production
  wiring, deploy, commit/push, full-journey e2e or3D asset-suite run. Owner visual
  approval and broader animation polish remain open.
- Evidence/provenance: `asset-reports/mars-arcade-heavy-recovery-2026-09-22.md` and
  `preview-renders/mars-arcade/heavy-recovery-v1/`.


## 2026-09-22 Animation checkpoint PR preparation

- Based on current main14eca18 (includes PR73 arcade foundation and PR74 build filter).
- Fresh `npm run check` on this base passed lint/types,705tests in57files and build.
  Python normalizer3, Sam repair2, heavy repair3 and checker negative fixtures pass;
  `git diff --check` passes. Existing outcome and adjacent browser proof is retained.
- PR contains selected source/runtime assets and regression fixtures. Rejected raw art,
  duplicate recordings and draft sheets stay local; historical report paths may refer
  to that local archive. All38 runtime asset paths are included in the commit.
- Draft dev-only checkpoint; whole-journey e2e and3D assets checks not rerun. Vercel's
  production build does not expose `/dev/arcade.html`; local browser media is the visual
  proof. Sam/Captain outcomes, specials, effects and further visual polish remain open.

## 2026-09-22 Mars arcade — Booster victory and knockdown

- Five new selected drawings plus existing recoil form three-beat victory/knockdown;
 38unique runtime sprites. Fixed scale/contract and accepted V4 heavy contact unchanged.
 Nine raw sources, corrections and exact prompts preserved; no manual pixel edits.
- Five new selector tests RED then GREEN. Fullcheck: lint/types,696tests/56files,
 build PASS. Unchanged asset gate:5frames,0failures. Saved V4contact checksum PASS.
- Native KO both winners/reduced-motion settings, pause/step/half-speed/resume/reset,
 actual timeout draw/winner, missing-art fallback and375/768/1440layouts checked.
 Combat readout stays frozen while the presentation clock runs. Healthy losers stand.
- Adjacent heavy13/continuity2/exchange7/movement5/pilot12 browser groups PASS.
 Real-time both-winner23.28s video saved. Independent review found no blocking issue;
 banner overlap fixed with RED/GREEN browser proof. Sidebar uses the six-pose sheet.
- Dev-only art milestone, not full journey/production/owner approval. Sam/Captain
 outcomes, specials, FX, in-between polish and prior eye-tint feedback remain open.
- Source, commands, evidence and limitations:
 `asset-reports/mars-arcade-outcomes-2026-09-22.md`.

## 2026-09-21 Mars arcade — V4 contact integrated after owner reach acceptance

- Owner accepted the one-pixel shortfall from the earlier art minimum. Selected contact
  now exactly matches V4 C2:104px tall,34px art reach. Gameplay reach38, timing11/4/18,
  damage13, other sprites, normalizer and global contract unchanged. No pixel edits.
- Fresh `npm run check`: lint/types,691tests in55files and build PASS. Selected four
  heavy cells pass unchanged alpha/silhouette gate. Exact source/runtime byte proof PASS.
- Heavy browser13groups and exact paused five-beat2groups PASS. Hit/block/whiff,
  reduced motion, missing-art fallback and375/768/1440widths checked. Both facing
  recordings at1×/0.5× complete two cycles each with no page errors; five-pose sidebar
  refreshed. Browser plugin absent; existing Playwright used. No fulljourney rerun.
- Independent review found no new blocking/critical/high issues and confirmed accepted
  shape continuity. Full animation polish and older red-eye concern remain open.
- Evidence: `asset-reports/mars-arcade-heavy-contact-v4-2026-09-21.md` and V4 preview folder.
  All following entries are earlier checkpoints, not current runtime selection.

## 2026-09-21 Mars arcade — V4 arm direction approved, reach still short

- Owner approved initialV4 arm shape. Two built-in-imagegen corrections preserved;
  finalC2 height104 matches adjacent103px poses, but fist reach34 fails minimum35.
- C1 and C2 each pass unchanged full-colour checker(1frame,0failures), no tiny holes.
  Passing alpha checks do not waive the separate reach failure. No pixel editing.
- Fixed14.038461538461538scale and normalizer/contract unchanged. New portrait guide,
  exact prompts, raw/normalized attempts and five-pose sidebar comparison saved.
- No runtime replacement, combat change, browser/fullcheck rerun or playback success
  claimed. Previous V3 evidence below remains historical; V3 runtime art still rejected.
- Bounded two-correction batch stopped. Further reach correction pending owner direction.
  See `asset-reports/mars-arcade-heavy-contact-v4-2026-09-21.md`.

## 2026-09-21 Mars arcade — five-beat code verified, contact artwork still rejected

- Booster now has wind-up/swing/contact/follow-through/guard beats inside unchanged
  11/4/18timing;33sources. V2 and V3 contact artwork were both explicitly owner-rejected.
  Do not interpret the passing checks below as a completed visual fix.
- Fresh fullcheck: lint/types,691tests/55files and production build pass. Heavy13 and
  exact frozen-tick five-beat2 browser groups pass; normal/half-speed native videos saved.
  Adjacent exchange7/movement5/pilot12 finalV3 groups pass. Responsive375/768/1440,
  missing-art fallback, keyboard/reload/reduced-motion paths covered by these scripts.
- Owner individually approved V2pixel70,31 and V3pixel74,67. Three Python tests prove
  exactly one changed pixel per output, immutable source and safe overwrite refusal.
  No eye-pixel cleanup authorized or performed. Red-eye concern remains open.
- Review found misleading racing screenshots and an ever-drawn guard assertion; fixed
  with per-tick actual draw observation and frozen captures. SeparateV3evidence folder.
- V3 source/body lean did not satisfy owner anatomy judgment. V4 now restarts from an
  original shoulder/elbow/wrist guide instead of another edit of the bowed sleeve.
  See asset-reports/mars-arcade-heavy-contact-v3-2026-09-21.md for rejectedV3evidence.
- V4 fresh joint-guided draft shown in sidebar, not integrated. Alpha gate passes but
  fixed-scale height84/reach44 expose incorrect output size and out-of-tolerance reach.
  Waiting for owner anatomy judgment before further pose/dimension work. No visual fix
  or anatomy acceptance claimed; V3 remains a rejected preview, not approved artwork.

## 2026-09-21 Mars arcade — Booster arm-continuity repair incomplete

- Owner found near-arm startup switching to far-arm contact. Generated two replacement
  poses plus two corrections each; all six sources/prompts and normalized attempts saved.
- Final drafts visibly retain the foreground striking arm and tucked far glove, confirmed
  by independent read-only review. Contact fist reach27 fails target38±3; its silhouette
  max29 is the boot. Recovery still has2tiny alpha holes. Unchanged checker:2frames,
  1silhouette failure; reach fails separately. No acceptance criteria relaxed.
- Retry cap exhausted. No new ready cells, runtime selector changes, pixel repairs,
  balance changes or deployment. The reported arm swap remains in current gameplay.
- Source-version assertion initially RED1/3, then restored to the unchanged runtime after
  rejecting the candidates; existing4heavy tests pass. Browser assertions also restored.
  No fullcheck/browser/motion rerun claimed for rejected art. Recorder prepared but unrun.
- Final before/candidate comparison shown in existing sidebar. Evidence, hashes, failed
  gate log and provenance: `asset-reports/mars-arcade-heavy-continuity-2026-09-21.md`.
  Further artwork attempts require a new owner decision beyond this bounded batch.

## 2026-09-21 Mars arcade — heavy-attack key poses

- Six new key poses: Elon overhand and Sam low sweep, startup/contact/recovery each;
 32sprites loaded. Heavy reach38/40, timing11/4/18 and13/3/20, damage13/11 unchanged.
- Four new tests RED then GREEN. Full `npm run check`: lint/types,691tests/55files,
  build pass. Existing unauthored-pose assertion now exercises the still-unauthored special.
- All six ready cells pass unchanged full-colour gates. Fixed scale/baseline119/pivot64;
  active drawings measure40/42px, within respective±3tolerances. These lean/crouch poses
  are not standing-height clips (Elon active101px). No pixel edits or gate changes.
- Browser heavy13PASS groups: both players' hit/block/whiff with reduced motion on/off,
  all phases actually canvas-drawn, idle return, six missing images recover safely.
  Existing exchange7/movement5/pilot12 PASS groups pass with32sprites, no uncaught errors.
  375/768/1440layouts inspected; native keyboard/pointer/reload/pause/step checks pass.
- Initial proof-script failures were wrong event-log locator and insufficient approach;
  corrected against actual DOM/state. Range precondition uses legal reach, not exact wall
  separation (observed22.8 while pushing). No engine modifications to accommodate proof.
- Native-input half-speed video and pose sheet saved. Independent reviewer found no
  blocking findings; independently checked gates/copy identity and unchanged rules.
  Centered hits replace wall-clipped hit evidence; wall block captures remain diagnostic.
- Evidence/source report: `asset-reports/mars-arcade-heavy-2026-09-21.md`. Thirteen raw
  generations, exact prompts and failed attempts preserved; no source overwrites.
  Production exclusion/whitespace pass. No whole-journey e2e/3D asset rerun or deployment.
  Key-pose pilot only: heavy in-betweens, specials, outcomes, FX and Captain remain.

## 2026-09-21 Mars arcade — movement and jumps

- Eight new dev-only cells: Sam forward shuffle2, Elon/Sam airborne rise/apex/fall3each.
  Approved clothes, reach40/41, damage/timing and460-frame counterattack unchanged.
- Five movement tests RED then GREEN;66focused tests pass. Full `npm run check` passes:
  lint, types,687tests/54files, production build. Initial typecheck failed on widened
  pose-array indexing; fixed with tuples/fallback and reran the entire command GREEN.
- All eight cells pass unchanged full-colour arcade checks; Sam forward standing104px.
  Fixed scales and baseline119 retained; originals/corrections preserved, no pixel repairs.
  Selected source-to-runtime copies byte-identical;20source/runtime hashes saved.
- Fresh actual-browser movement5/exchange7/pilot12 PASS groups after type repair:
  all26load, both facings, real jumps/landing,375/768/1440, reduced motion, keyboard/pointer,
  missing apex/all-image fallback, reload, pause/step and original combat events.
- Native-input half-speed recording saved. Pose sheet and responsive/runtime captures
  inspected; existing tmux sidebar shows new poses. Independent review found no blocking
  code findings. Sam rise proportions and apex-to-fall extension remain a polish item.
- Production exclusion and whitespace checks pass. Full-journey e2e/3D asset checks not
  rerun; no deployment. Heavy/special, KO/win, effects and Captain animation remain open.
- Source/evidence: `asset-reports/mars-arcade-movement-2026-09-21.md` and
  `preview-renders/mars-arcade/movement/`. This is not complete animation approval.

## 2026-09-21 Mars arcade — approved40px Sam counterattack integrated

- Five new poses: Sam wind-up/active jab/pullback and Elon guard/recoil. Sam reach40 matches
  accepted artwork; damage4/chip1/timing5/2/8 unchanged. Elon's41px jab/wardrobe preserved.
  No new generation or pixel repair after owner40px decision; accepted copies byte-identical.
- RED then GREEN:61focused tests. Full `npm run check`:lint/types,682tests/53files,build pass.
  All18runtime cells pass unchanged gates; Python normalizer3/repair2 and7negative gates pass.
- Actual-browser exchange7PASS/pilot12PASS groups,375/768/1440,reduced-motion,missing-image,
  keyboard/pointer,reload,replay/pause/step checks pass. Original events167/227 preserved;
  Sam block336/hit416; idle at460. Normal/half-speed recordings saved with the same events.
- Independent read-only review: no blocking findings; copy hashes verified. Reviewer test
  rerun blocked by EROFS, so61/682test results above are coordinator runs. Production exclusion
  and whitespace checks pass. Existing sidebar shows actual Sam counterpunch.
- Evidence: `asset-reports/mars-arcade-counterattack-2026-09-21.md` and
  `preview-renders/mars-arcade/counterattack/`. Dev-only; full animation and owner motion
  review remain open. No production wiring/deploy/commit/push/PR or whole-journey/3D rerun.

## 2026-09-21 Mars arcade — counterattack art gate, incomplete

- Generated five requested poses and three targeted corrections using built-in imagegen;
  all eight sources/prompts and normalized attempts saved separately. No runtime/code edits.
- Sam wind-up/pullback and Elon block/recoil pass unchanged silhouette/standing gates.
  Sam jab attempts reach39,27,40px against unchanged34±3; final jab NOT integrated.
  Two-correction cap reached. Original recovery's two holes fixed by generation, not pixel edits.
- Fixed scales, existing13sprites and combat rules unchanged. Sidebar comparison saved to
  `preview-renders/mars-arcade/counterattack/pose-review.png`. Source hashes and commands:
  `asset-reports/mars-arcade-counterattack-2026-09-21.md`.
- No fresh npm/full-game/browser-motion pass claimed. Counterattack implementation and its
  tests remain pending a valid jab; no production integration/deploy/commit/push/PR.

## 2026-09-20 Mars arcade — Sam guarded backward footwork

- Two new104px Sam shuffle cells alternate during guarded walking only; block/recoil
  keep priority. Both facings and reduced motion covered. Existing likeness/outfit,
  block/recoil pixel repairs, Elon's41px jab and all fight rules unchanged.
- Regression RED on fixed-guard selection, then GREEN. Focused52tests and
  `npm run check` pass: lint/types, **673 tests / 53 files**, build.
  All13 runtime cells pass unchanged gates; normalizer3tests, Sam repair2tests and
  clean-plus7negative gate fixtures pass. No corrective generations/manual pixel edits.
- Browser exchange6PASS/pilot12PASS groups: both Sam frames actually drawn, reaction
  priority, native input, pause/step, replay/cancel, reload,375/768/1440, reduced motion
  and failed-image fallback verified. Real-time normal/half-speed videos saved.
- Independent review found no issues and separately validated the two sprites.
  Production exclusion and diff whitespace pass. Sidebar comparison updated.
- Evidence: `asset-reports/mars-arcade-sam-footwork-2026-09-20.md` and
  `preview-renders/mars-arcade/sam-footwork/`. Full animation/owner motion acceptance
  remain open; no production integration/deploy/commit/push/PR. Main-game e2e/3D checks not rerun.

## 2026-09-20 Mars arcade — approved sleek outfit and 41px jab

- Seven matching Booster cells integrated; all eleven runtime sprites pass unchanged gates.
  Owner accepted41px extension; hit range41, damage5/chip1 and timing4/3/7 unchanged.
  Dedicated early pullback; no outfit switching on movement or placeholder fallback.
- RED then GREEN for outfit/recovery,40/41/42px hit-whiff boundaries in both facings,
  guard at41 and recorded approach spacing. Fresh `npm run check`: lint/types,
  **672 tests / 53 files**, build pass. Normalizer3tests, prior Sam repair2tests and
  clean-plus7negative gate fixtures pass. No new manual pixel edits or validator relaxation.
- Real Chromium exchange6PASS groups and pilot12PASS groups; actual canvas pose draws,
  keyboard/pointer, replay/cancel, pause/step, reduced motion, reload,375/768/1440 and
  missing-image fallback pass. Normal/half-speed videos saved; block167, hit227, idle290.
- Independent code review: no findings; reviewer separately checked7cells and41px extent.
  Production exclusion and diff whitespace checks pass. Sidebar shows fresh in-game result.
- Evidence: `asset-reports/mars-arcade-sleek-jab-2026-09-20.md` and
  `preview-renders/mars-arcade/wardrobe-sleek/`. Earlier incomplete logs are historical.
  Full animation/owner motion acceptance remain open. No Vercel/deploy/commit/push/PR;
  main-journey e2e and3D asset checks not rerun.

## 2026-09-20 Mars arcade — short exchange continuation

- Dev-only walking/jab/guard/recoil pose selection now follows the actual engine. Native
  `Play exchange` demonstrates one block, one clean hit, then both idle; fixed-tick sampling
  preserves short presses through slow render frames. Free-play, pause/step and cancellation tested.
- Owner explicitly approved exact localized repairs: one transparent pixel in each of Sam's
  block/recoil copies. SHA-verified originals untouched; all other pixels identical, no blanket
  fill, no checker relaxation. All ten loaded cells pass unchanged gates.
- `npm run check`: lint/types, **664 tests / 53 files**, build pass. Python repair **2 tests**,
  normalizer **3 tests**, clean gate fixture plus **7 rejection fixtures**, all pass.
- Both browser scripts pass (**6 exchange + 12 pilot PASS groups**): actual canvas pose draws,
  real block/hit, replay/cancel, paused stepping, responsive375/768/1440, reduced-motion essential
  poses, missing image behavior, native keyboard/pointer input, reload, no uncaught page errors.
- Visual finding: shorten second recorded approach to prevent crowding; new test RED at26px
  post-hit separation then GREEN at30.8px. Rules unchanged. Browser timing observations corrected
  to real contact frames167/227, not guessed166/226.
- Real-time normal/half-speed videos and fresh screenshots saved under
  `preview-renders/mars-arcade/exchange-*`; existing tmux sidebar refreshed with the review sheet.
- Independent code review findings resolved; original repair tests independently rerun.
  Production exclusion scan and `git diff --check` pass. No main-game/public/dependency changes.
- Full Wave1/owner visual acceptance remain open. No deploy/Vercel preview/commit/push/PR;
  whole-journey e2e and3D asset checks not rerun. Details/provenance:
  `asset-reports/mars-arcade-exchange-2026-09-20.md`.

## 2026-09-20 Mars arcade Wave 1 likeness pilot — full animation incomplete

- Four first animation probes plus three corrective outputs saved with exact prompts.
  Active jab now matches reach (28 vs 30±3), but one tiny transparency hole remains at the
  two-correction cap. Walk registration also needs work. Neither is integrated. Bulk Wave 1
  generation stopped at the failed sample checkpoint; remaining fighter poses/FX not generated.
- Added opt-in source-alpha normalization with exact-color rounding; Python regression **3/3**,
  default magenta/Lanczos exports byte-identical, seven existing negative gate fixtures rejected.
  All four images actually loaded by the dev pilot pass the unchanged standing sprite gate.
- `/dev/arcade.html` displays accepted Elon/Sam/Pop T anchors and the clean Booster idle frame.
  Combat/outcome art explicitly remains anchor placeholders. Native controls, mirror preset,
  responsive integer canvas scaling, reduced-motion idle, and missing-image box fallback added.
  No fight-rule, main-app, persistence, public-asset, dependency or preload changes.
- Fresh `npm run check`: lint, types, **657/657 tests in 52 files**, build pass. Production
  output excludes arcade source/identifiers and has no `dist/dev`; `git diff --check` passes.
- Reproducible browser script `tools/assets/check-arcade-pilot.mjs` passes: loading, pause/step,
  375/768/1440 no-overflow layouts, keyboard hit/block/jump/landing, paused native attacks,
  pointer hold/release outside, blur cancellation, restart/mirror/fighter selection, box toggle,
  reduced motion/reload, all-four-image failure fallback, and no uncaught page errors.
- Browser checks now wait for actual ResizeObserver/media-query delivery after two test-timing
  failures. agent-browser smoke passes using isolated container-compatible Chromium launch.
- Independent read-only review: no actionable code defects in the bounded pilot; reviewer
  independently passed Python 3 and focused Vitest 9 tests. Art completeness/full accessibility
  not approved. Both special landing outcomes and complete win/loss animation proof remain open.
- Evidence and screenshots: `preview-renders/mars-arcade/wave-1-pilot-*`; detailed asset report:
  `asset-reports/mars-arcade-wave-1-pilot-2026-09-20.md`. Existing owned tmux pane refreshed.
  No deployment, Vercel preview, commit, push, PR, or production integration.

## 2026-09-20 Mars arcade Wave 0 identity candidates — incomplete art gate

- **Final cleanup checkpoint:** owner confirmed the likeness direction. Investigation
  traced the 3/1 specks to Lanczos downsampling of intact source silhouettes. Added an
  opt-in `--resample bilinear` normalizer path with float precision before unpremultiplication;
  default output remains byte-identical. All three separate `normalised-clean` candidates
  now pass the unchanged checker. Source images, locked scales and runtime code unchanged.
- New `normalise-popt-frame.test.py`: RED on missing option, then on edge-colour precision;
  GREEN **2 tests**, each covering all three real images. Existing gate mutation test still
  rejects all seven injected defects. Fresh `npm run check` passes lint, types, **653 tests /
  51 files**, and build (2.41 s); completed `dist/` excludes arcade content. Full scoped
  diff and clean image comparison reviewed. No new production dependency.
- Latest review sheet `preview-renders/mars-arcade/wave-0-clean-review.png` displayed in
  tmux pane `%1`, confirmed active. Latest log `preview-renders/mars-arcade/wave-0-clean-check.log`.
  This is static sprite proof, not gameplay, Vercel, or final visual approval. The failures
  below are historical and preserved in earlier outputs.

- **Later owner revision:** Booster should resemble Elon Musk and Oracle Sam Altman.
  Generated and saved separate likeness candidates and prompts; Captain unchanged.
  Fresh normalisations passed. Oracle's likeness sprite passes the unchanged checker;
  Booster's fails on three transparent specks. New scales are 14.0385 (1460 / 104) and
  13.6058 (1415 / 104). Updated comparison:
  `preview-renders/mars-arcade/wave-0-likeness-review.png`. The project checks below
  preceded these art-only revisions; there have been no runtime or tooling changes.

- Continued Claude's `07081b7` handoff in the existing `feat/mars-arcade-fight-loop`
  worktree. Built-in image generation produced three attempts each for Booster, Oracle,
  and Captain; raw outputs and final 128×128 RGBA candidates are saved under
  `art-source/arcade/`. No runtime, fight-rule, persistence, or preload changes.
- Unchanged `normalise-popt-frame.py --derive-scale` exited 0 for all three, producing
  104 px standing height at row 119. Source scales: Booster 13.9519, Oracle 13.5000,
  Captain 13.9904. Exact derivations are in `asset-reports/mars-arcade-wave-0-2026-09-20.md`.
- Unchanged `check-popt-frames-fullcolour.py` against the arcade contract: Oracle passed
  (exit 0); Booster failed with two enclosed transparent specks and Captain failed with
  one (exit 3 each). These failures are preserved; no checker or normaliser changes.
- Fresh `npm run check` passed ESLint, TypeScript, **653/653 tests across 51 files**, and
  the production build. A scan of completed `dist/` found no arcade strings/modules and
  no `dist/dev` directory. `git diff --check` passed. Check log:
  `preview-renders/mars-arcade/wave-0-check.log`.
- Visually inspected all attempts and the browser-rendered side-by-side review sheet,
  `preview-renders/mars-arcade/wave-0-identity-review.png`; displayed it in the existing
  tmux preview pane `%1` and confirmed the pane active. This is a static art review,
  not gameplay browser proof, a Vercel preview, or owner approval.
- Full scoped diff review: only source PNGs, review evidence, and documentation changed;
  runtime files, sprite tooling and contracts remain unchanged. Remaining art findings:
  residual soft shading, Booster torso not fully side-on, uneven Booster/Captain soles,
  and Captain head/hat proportions. Two corrections per fighter exhausted the brief's
  regeneration limit. Identity approval, corrected sprite gates, Wave 1, and the later
  Mars mission/cabinet placement decision remain open.

## 2026-09-07 First-entry cockpit orientation and natural player copy

- Fresh normal-motion entries now give the DC-9 right seat and Airbus A320 left seat independent
  4.5-second automatic cockpit looks. Gameplay HUD, native controls, canvas targets, drag, and
  manual look stay gated until settlement; a focused native **Skip cockpit tour** control completes
  the same durable path. Schema 16 records each cockpit independently, migrates old saves by phase,
  and resumes/reloads without replay.
- Reduced-motion and `skip3d=1` accessible fallback complete immediately without an animated wait.
  The later Airbus familiarization-to-Storm camera move remains separate and was observed changing
  from `transitioning` to `storm` in the browser.
- Player-facing uses natural challenge/memory language: **Captain Challenges**, **Captain task**,
  **Challenge paused**, **1995 MEMPHIS MEMORY**, and **ENG 1**. A manual allowlist audit found no
  remaining retired simulator/non-operational wording in runtime display sources, README, or the
  two current living design documents. Internal identifiers and historical evidence were preserved.
- TDD evidence: reducer/storage RED failed on the absent schema-16 field/action and normalization;
  GREEN passed 154/154. Camera-sampler RED failed on the absent module; GREEN passed 6/6. Activation
  RED failed on the absent decision module; GREEN passed 7/7. Copy browser RED failed to find
  **Captain Challenges** against the former UI; the final focused copy/workload run passed 2/2.
- Expanded focused Vitest passed 186/186. Fresh `npm run check` passed lint, typecheck, 596/596
  Vitest tests across 46 files, and the production build. `npm run assets:check` passed with only
  existing informational validator output. `git diff --check` passed.
- Dedicated orientation Playwright passed 4/4: both camera sweeps, semantic progress, input/HUD
  gates, completion, reload persistence, keyboard skip, reduced motion, accessible fallback, and
  the unchanged Storm transition. Nearby regression evidence passed 7/7 DC-9/journey cases, 1/1
  production Airbus placement/camera case, and the focused Airbus challenge cases.
- Twelve production-preview screenshots were inspected at 375, 768, and 1440 px under
  `preview-renders/cockpit-orientation/`. The overlays are readable, seat identity is correct,
  gameplay UI is absent during travel, settled controls are usable, and horizontal overflow is
  absent at all three widths.
- Full-diff review repaired an accidental effect dependency change, added explicit progressbar
  semantics, and found no critical/high defect, unsafe DOM insertion, new dependency, generated
  asset edit, progress loss, input leakage, or Model Y spoiler. At this initial validation point no
  Vercel preview, deployment, push, or PR had been performed; the owner subsequently authorized PR
  #72.
- PR #72 follow-up CI RED: `browser-smoke` reported 79 passed, 10 skipped, and four failed after
  retries. One assertion expected retired Engine-Out copy; the production workload fixture modeled
  an in-progress Airbus challenge without marking its new first-entry tour complete; and both tour
  tests began observing only after a cache-warming navigation, allowing a loaded CI worker to miss
  the short overlay or compare one camera frame with itself. A focused local RED reproduced both
  workload failures while the tour cases passed, confirming the production tours were not the
  shared cause.
- Follow-up GREEN is test-contract only: progressed workload fixtures now set both orientation
  flags, the copy assertion matches **This checkpoint is holding for your decision**, and each tour
  state is installed before its first navigation while browser animation frames collect independent
  camera/progress evidence. All four workload cases passed across two 2/2 subsets; repaired tour
  tests passed 2/2 and then 4/4 with `--repeat-each=2`. Fresh `npm run check` passed lint,
  typecheck, 596/596 Vitest tests, and production build. Hosted replacement CI remains the
  authoritative full-E2E confirmation.
- PR #72 replacement CI RED: run `34156582087` completed 81 passed and 10 skipped with one failure
  and one flaky orientation case. In both, the real tour had already exposed gameplay, but a
  Playwright-side persistence poll retained its default five-second budget; one retry also began
  observing after the 4.5-second overlay had disappeared. The failure moved between aircraft and
  retries under the full software-rendered suite, identifying a short-lived observation race rather
  than an aircraft-specific runtime failure.
- Second test-contract repair holds the requested real cockpit GLB until Playwright has registered
  its overlay assertion and an in-page mutation observer. The observer retains intermediate camera
  poses and normalized progress even if the camera completes and returns to its authored seat pose
  before the CI runner's next polling turn. Persistence checks use an explicit 30-second CI budget;
  the real models, production camera code, HUD/input gate, skip control, reload, and Storm transition
  remain exercised. Focused DC-9 passed 1/1; focused Airbus passed 2/2; the complete orientation spec
  passed 8/8 with `--repeat-each=2` in 5.4 minutes. Fresh `npm run check` passed lint, typecheck,
  596/596 Vitest tests, and production build.

## 2026-08-28 Task 9 cockpit-first Memphis scene integration

- TDD RED: `npm test -- --run src/scenes/dc9MemphisVisuals.test.ts` failed before production
  implementation because `./dc9MemphisVisuals` did not exist. GREEN passes **9/9** pure visual
  tests covering the ordered five-anchor contract, finite coordinates, exact checkpoint knots,
  curved path continuity, inverse-world attitude, bounded lateral/heading offsets, climb
  altitude/pitch, reduced-motion zero vibration, and malformed transient normalization.
- The approved environment URL is
  `/models/dc9-memphis-legacy-departure.glb?v=73b80e6f`. It is requested only while the durable
  stage is `memphisDeparture`. Runtime staging creates an independently owned geometry, material,
  and texture clone from the cached source, requires each stable scene node and unique `game_id`,
  converts exported anchor coordinates back to the pure authored space, applies the initial pose
  before display, and then changes one environment root per frame.
- The DC-9 cockpit and `CAM_DC9_FIRST_OFFICER_GAME` remain fixed with normal gameplay FOV, limited
  seat look, and direct yoke drag. Route, gauge, shutdown, and key raycast interactions are disabled
  during the memory. Memphis daylight is declarative and the parked background/lighting remounts
  after exit; cockpit GLB materials are not changed by the environment integration.
- Canvas telemetry publishes `data-dc9-memphis-model-state`, `data-dc9-memphis-beat`, and a JSON
  `data-dc9-memphis-world-pose`, mutating each field only when its value changes. Environment
  progress and errors are nested beside the primary cockpit state and reach only the native Memphis
  panel; cockpit failure keeps its generic recovery visible. A load or contract failure leaves
  qualitative guidance and **Restore checkpoint** available, disposes any staged clone, clears the
  loader/progress cache, and uses Restore to remount and retry without changing authoritative
  gameplay completion. Normal unmount keeps the successful source cache live.
- Verification passed: focused visual/rules Vitest **31/31**; `npm run lint`; `npm run typecheck`;
  full `npm test` **552/552 across 42 files**; `npm run build`; `npm run assets:check` with only the
  model validator's existing informational warnings; and `git diff --check`.
- Source integration commit: `8d38b86` (`feat(dc9): render cockpit-first Memphis departure`). No
  Playwright, browser screenshot, responsive, frame-budget, Vercel, push, or PR claim belongs to
  Task 9; those remain explicit Task 10/11 work.
- Review-fix RED: the three-file focused run failed on three nonzero-attitude inverse-pose cases,
  four missing ownership/lifecycle/dataset helpers, and the missing independent load-state module.
  GREEN passes **18/18** across `dc9MemphisVisuals`, `Dc9MemphisEnvironment`, and
  `dc9MemphisLoadState`. The pose tests now prove `qInverse * p + t = 0` at a checkpoint, taxi turn,
  and initial climb, with vibration isolated as the only non-reduced-motion residual.
- Review-fix resource tests prove shared source resources become shared-within-clone but separately
  owned geometry/material/texture instances, and disposing the staged scene leaves every cached
  source resource live. An asynchronous unmount-during-load regression proves a stale rejection
  cannot clear or log over a replacement request; current failure and explicit retry still evict.
- Fresh review-fix verification: focused **18/18**; full Vitest **561/561 across 44 files**;
  `npm run lint`; `npm run typecheck`; `npm run build`; `npm run assets:check` with existing
  informational validator output; cached and working diff checks. Fix commit: `f28b56f`
  (`fix(dc9): harden Memphis scene lifecycle`). Browser proof remains unrun by Task 9.

## 2026-08-28 Task 6 Memphis source-boundary repair

- Review finding reproduced by inspection: the source inspector accepted arbitrary source, cache-work,
  tracked-output, and manifest CLI paths. RED: the expanded ordinary-Python source-inspector suite
  failed with `ImportError: cannot import name 'require_approved_paths'`.
- GREEN: `python3 -m unittest tools.blender.cockpit_pipeline.tests.test_xplane_obj8_convert`
  passed **10 tests**. `require_approved_paths()` resolves all arguments against the repository root,
  follows symlinks before comparison, accepts only the exact Task 6 cache/output/manifest paths, and
  rejects changed source, work, output, manifest, and resolved-escape paths before Blender is imported
  or files are written.
- No-write approved-path preflight passed for the four exact command paths. This repair deliberately
  did not regenerate or alter the owner-approved candidate artifacts.
- Source proof remains immutable: archive SHA-256
  `fc403141223be066094814d9ea06d820f75477fea419870b04ffd65153434b95`;
  selected Concourse B meshes measure **178 / 30 / 24** triangles; candidate GLB SHA-256
  `6cc30543653173d64b2997468009677e72e8923a184aaf886d01b1a842249177`; metadata SHA-256
  `70740b2137ac30e06611e39d4f119ada0b889d853e80d4f5d408767a7b200c32`.
- `validate-gate reference-authority`, `validate-job`, and `validate-manifest` passed;
  `gltf-transform validate` reported no errors, warnings, infos, or hints. The pipeline transition
  `sourcing_complete -> source-approved` and exact approval-to-manifest/file hash consistency check passed.
- Owner approval is limited to source geometry/orientation for neutral assembly. Source textures and
  final fidelity remain unapproved; this repair creates no assembly, ramp, path, anchors, or materials.

## 2026-08-27 Automatic console-style opening

- Owner direction removed the pre-intro DC-9 first-officer station and its outer **Start Game**
  button. Fresh and explicitly restarted sessions now mount the TMB2 cinematic immediately and
  start it exactly once after the 23-image initial tier decodes. The reducer's `briefing` phase is
  retained as the transient save-compatible container, so persisted DC-9, locker, Airbus, and
  reward phases still resume directly.
- The cinematic's authored **PRESS START** remains available from 6 seconds and is still the only
  handoff into the DC-9 Final Flight Log. Pointer, Enter, Space, and standard-controller Start all
  retain the same guarded one-shot fade/load transition. The Model Y request remains protected
  until reward state.
- Audible playback is attempted automatically. Chromium's no-gesture rejection moves the visuals
  onto the existing monotonic fallback clock instead of stalling them, announces that playback is
  continuing without sound, and exposes **Retry sound**. An initial PNG decode failure now appears
  over the cinematic shell with the exact failed id/path and a clickable retry; it no longer falls
  back to the retired station page.
- TDD RED evidence: `fresh games start the cinematic without a DC-9 station gate` timed out against
  the old implementation because the `Game intro` region did not exist before clicking Start Game.
  The GREEN implementation plus migrated opening harness then passed all 18 focused intro cases,
  including initial decode failure/retry, rejected-audio continuation/retry, early golden-plaque
  handoff, deferred story-art streaming, all four Start inputs, reduced motion, and 375/768/1440
  layout checks.
- Independent review found that the previous full tier decoded 51 images sequentially and merged
  only at the end. Review-driven RED proof held `plate-right-seat-glow` pending at the 10.9-second
  `card-cap-a` beat and observed only 9 illustrated pixels. The opening gate remains the same 23
  deterministic images, while the other 28 now decode concurrently and merge one-by-one. The
  browser regression passes above 15,000 illustrated pixels. The same repair pass proved the
  silent fallback clock advances before **Retry sound** and changed a failed initial load from
  `aria-busy=true` to a settled `role=alert` state.
- Cross-flow Playwright passed 5/5: both Airbus restart surfaces return directly to the intro, a
  later reward save resumes without an early Model Y request, the fresh opening auto-mounts, and
  the complete intro → DC-9 → locker → Airbus journey remains playable.
- Production-preview visual QA used repository Playwright because the Browser plugin was absent.
  At 375×812, 768×900, and 1440×900 the captured first ident frame had no station DOM, no outer
  Start button, zero horizontal overflow, no framework overlay, and no console/page errors. The
  same run exercised **PRESS START** and observed the `DC-9 Final Flight Log` heading. Ephemeral
  proof is under `/tmp/cockpit-auto-intro-proof/automatic-intro-{375,768,1440}.png`.
- Fresh validation: `npm run check` passed lint, typecheck, 473/473 Vitest tests across 36 files,
  and the production build. `npm run assets:check` passed with the existing validator information
  only and the TMB2 contract at 58 hash-bound assets / 51 preloads. `git diff --check` passed.
  Follow-up independent review found no remaining critical, high, or important defects and marked
  the code ready from a review perspective; the owner visual gate remains open.

No Vercel preview, deployment, commit, or push was performed. Owner review of the automatic entry
remains the visual gate.

## 2026-08-26 Intro cut swap and golden instrument-glow finale

- The 15.528 suit-up beat now cuts to the aviators, while the 29.2 walk-out beat now cuts to the
  gold watch. The measured accents, scene boundaries, 53.04-second media clock, Start/Skip path,
  and reduced-motion behavior are unchanged.
- The 47.496 right-seat cut remains quiet. At 49.704 it now resolves to a distinct 320×224 DC-9
  instrument-glow plate plus a separately composited 248×54 winged plaque. The plaque is textless
  generated art in polished gold (champagne edge highlights, saturated gold body, amber shadow);
  `THE CAPTAIN'S KEY` is still rendered from game config and the plaque/title zoom together during
  the 650 ms Start handoff.
- TDD evidence: the three focused files started at 47/47 green. New behavior tests then failed in
  the six expected places against the old cut/finale. After implementation, the focused runtime
  plus asset contract run passed 55/55.
- `npm run build` passed. `npm run assets:check` passed with the existing model-validator
  informational warnings and the intro contract at 58 hash-bound assets / 51 preloads.
- Fresh `npm run check` passed: lint, typecheck, 472/472 tests across 36 files, and production
  build. Its first run caught two stale full-tier census assertions (49 assets before this slice,
  51 after); the repaired contract explicitly registers both new assets. Independent review then
  caught that an early Start at 6 s needs the plaque before the asynchronous full tier resolves.
  The 20 KB plaque is now opening-tier; the 92 KB late glow plate remains deferred. A
  delayed-full-tier browser regression proves early handoff still draws the complete golden mark.
- Targeted production-browser run:
  `npx playwright test e2e/smoke.spec.ts --grep "TMB2 cinematic" --workers=1` passed 13/13.
  The first run passed 11/12 and correctly exposed that the old visual probe counted only neutral
  white title pixels; the rendered gold mark was present. The probe now compares warm gold pixels
  against the pre-title seat frame and the unchanged flow passes.
- Browser proof used the repository Playwright fallback because `agent-browser` could not create
  its default socket directory in the managed read-only home mount. At 1440×900, 768×900 and
  375×812 the title scene rendered at presentation scales 4, 2 and 1 with zero horizontal overflow.
  Reduced motion held the same finale at 768. Page identity was `The Captain's Key`, no framework
  overlay appeared, and captured console/page errors were empty.
- Evidence: `preview-renders/tmb2-intro-golden-finale/intro-shades-early-1440.png`,
  `intro-watch-late-1440.png`, `intro-finale-gold-{1440,768,375}.png`, and
  `intro-finale-gold-reduced-motion-768.png`.

Owner visual approval remains the open gate; no deployment or push was performed.

## 2026-08-24 The cheer at every milestone, and weather you can hear (branch feat/celebration-and-storm-audio)

**Owner:** put the celebration sound on the other milestones too — the locker room and the Airbus.
Then: "can't really hear any sound in the airbus scenes. Would like to hear some kind of
rain/thunderstorm in the storm line part."

### The cheer on all three milestone cards

- The crowd cheer that shipped on the Captain's Key was wired into one component. It is now
  `src/components/CelebrationSound.tsx`, mounted as the `aside` of all three milestone cards, so
  `CaptainsKeyReveal`, `CaptainHatCelebration` and `AirbusCompletionCelebration` behave identically:
  one play at `volume 0.55` on open, stopped when the card closes, a **Sound on/off** toggle, and no
  `<audio>` element fetched at all while muted. `CaptainsKeyReveal` lost 50 lines to the move and its
  behaviour is unchanged.
- One preference for the whole game. `cockpit-escape-room:sound:v1` is shared, so Sound off at the
  locker is still Sound off at the Airbus — asserted in `smoke.spec.ts` across the phase change.
- **No accessible-name collision.** The Airbus card renders while the HUD is still mounted, and the
  simulator topbar has its own **Sound on** button. It does not clash: completing Engine-Out sets
  `location: 'hub'`, and the Simulator Hub has no sound control. Asserted directly — exactly one
  `Sound on|off` button on screen while the completion card is open.
- **The playback proof has to click its way to the card.** Seeding a celebration into view and
  reloading leaves it silent, because Chromium blocks playback until the document has been
  interacted with. Two tests written that way failed with `paused: true` and were rewritten onto the
  real click paths: the locker cheer is proved in `locker-room.spec.ts` after Submit answer, and the
  Airbus cheer in `airbus-engine-out.spec.ts` after the diversion corridor click. Both assert the
  element is really running — not paused, `currentTime` advancing more than 0.3 s over 800 ms, and
  `duration` between 9.5 and 10.5 s — via the shared `e2e/celebrationAudio.ts` helper the Captain's
  Key test now also uses.
- The locker card's Tab trap pinned focus on its single button. With a sound toggle it has two, so
  the assertion was updated to the cycle the trap already implements: Continue → Sound on → Continue.

### Airbus ambience: rain, wind, and thunder

- **Why it was inaudible.** The bed was a 56–72 Hz sine plus a 56 Hz sawtooth behind a 260–980 Hz
  lowpass. A laptop speaker reproduces almost nothing below ~150 Hz, so the honest fix was content
  higher up, not more gain on the rumble.
- **Graph restructured.** `master` is now a pure mute (1 or 0) with the engine bed on its own gain
  below it, so weather layers mix in absolute terms instead of underneath an engine fader. One
  full-scale white-noise loop feeds a rain chain (highpass 750–1450 Hz, lowpass 7.6 kHz) and a wind
  band (bandpass, Q 0.7). Muting still takes everything down at one node — asserted.
- **Drawn from the weather the scene already draws.** `stormAudioBed(precipitation, turbulence)`
  reads the same `deriveAirbusWeatherDynamics` field as the clouds, so rain tracks precipitation
  (0.28 at Weather entry, up to 0.97 in the core) and wind tracks turbulence. Engine-Out and the hub
  get `CLEAR_AIR_BED`: no rain, but airflow, which is what makes that scenario audible too.
- **Thunder answers the lightning.** `airbusLightningFlash` moved from `src/scenes/` to
  `src/game/airbusLightning.ts` (re-exported from the visuals module, which imports it unchanged) so
  sound and vision share one strike schedule instead of two copies of the jitter maths that could
  drift apart. Each bolt gets one clap, keyed on the strike index and fired from the frame loop —
  the flash window is 0.62 s, which a 12.5 Hz published-state effect would miss. Distance is drawn
  from the same jitter, so strike 7 is always the same distance away: 0.4–4.0 s of delay, a crack
  under ~0.4 of the range and rumble only beyond it, a resonant lowpass rolling from 900 Hz down as
  it fades. Retrying a checkpoint rewinds the clock, so the remembered strike index is cleared or
  the first bolt of the retry would land in silence.
- **Reduced motion suppresses the flash, so it suppresses the clap.** The rain and wind stay.
  Asserted: over 30 s in the storm core — three lightning periods — exactly two buffer sources have
  started, which is the bed and nothing else.

### Measurement, and two things it caught

Measured in Chromium through a destination tap: an `AnalyserNode` on everything reaching
`ctx.destination`, peak from `getFloatTimeDomainData` and per-band level from
`getFloatFrequencyData`.

- **`smoothingTimeConstant` defaults to 0.8, and that is a measurement trap.** Each read blends with
  the previous one, so a once-a-second poll showed the rain band climbing −79 → −63 dBFS over twelve
  seconds and still rising. Nothing was fading in; the analyser was converging. Set to 0, the same
  reading is −65 dBFS immediately and flat.
- **The first thunder level was scheduled, played, and inaudible.** At `rumbleLevel 0.16` the claps
  fired on time — five in 40 s, visible as extra buffer sources at the right audio-clock offsets —
  and moved the 90–420 Hz band by nothing at all against the rain. Raised to 0.85 near / 0.39 far,
  the same window shows a clean swell and decay at every clap.
- Numbers, storm core, 40 s: peak median **0.326**, max **0.48** (was 0.055–0.155 of engine gain);
  largest band swell over the running median **12.4 dB** at the shipped level against **4.1 dB** at
  the inaudible one. The e2e threshold is 8 dB, and the inaudible variant was re-run to confirm it
  fails there — it passed a 2.5 dB threshold, which is why that one was not kept. Storm entry, the
  lightest leg: peak 0.17, rain band −65 dBFS. Muted: peak exactly 0, rain band −200.

### Commands run

- `npm run lint`, `npm run typecheck` — clean.
- `npm run test` — **472 passed, 36 files** (12 new in `airbusStormAudio.test.ts`).
- `npx playwright test --grep-invert "production"` — **63 passed, 1 skipped**, on `PLAYWRIGHT_PORT=4311`.
- The production-GLB e2e tests were **not** run: they drive the 38 MiB cockpit through SwiftShader at
  roughly 1 fps and cost ~25 minutes each. Nothing here touches GLB loading or the scene graph.

### Limitation

Levels were chosen by measurement, not by listening — no audio output is available here. The storm
core is audibly louder than the old bed by a wide margin and has headroom to spare, but whether it
is *pleasantly* loud is an owner call.

## 2026-08-24 The walk toward the aircraft: order, then evenness (branch fix/intro-walk-cycle)

- **Owner, round 1:** the walk as Pop T heads for the plane "looks bad and needs some work."
  **Round 2, on the first fix:** "better but still a little shakey. Not smooth enough yet."
- **Fault 1 — the drawings were played in the order they were packed, which is not the order they
  animate in.** `deploy-scramble-intro.py` interleaves Wave S4 pose 1, S16 tween 1, pose 2, tween 2 …
  on the assumption that each generated sheet held its poses in walk-cycle order. Neither did; the
  image model ignored the prompt's "classic six-phase order". Measuring where each drawing plants its
  boot — the boot's x against the head centre, taken on the source art where the figure is 554 px
  (poses) and ~950 px (tweens) tall, so a tenth of a sprite pixel resolves — the played order swung
  that boot **+3.8, −2.3, −0.8, +4.2, +2.5, −1.0**: the legs scissored back and forth instead of
  striding. Sorted by that measurement they sweep the boot from +4.20 to −2.25 exactly once — one
  clean step, confirmed by rendering the sorted strip.
- **Fault 2 — the travel was a straight lerp with no relation to the drawings.** 120 px across the
  shot's 4.04 s while the drawings carried the boots 33 px: a **3.6x moonwalk**.
- **Fault 3, and this one was mine: the first fix's root motion was itself the judder.** Driving the
  body straight off the boot sweep is exact for foot-plant and replays the drawings' uneven phase
  spacing as body velocity — the head crawled 0.01 px on one drawing, lurched 2.7 px on the next, and
  stepped *backwards* on 10 of 241 rendered samples. Flattening that to a constant velocity only
  moved the problem: `drawSprite` rounds the sprite to whole stage pixels, so at 12.5 px/s and 25
  drawings/s he moved a pixel on every SECOND drawing, and the on-stage silhouette change alternated
  14%, 23%, 9%, 11%, 15%, 18% — a lurch every other frame.
- **The fix is arithmetic, not taste.** Whole-pixel positions mean motion is even only when every
  drawing carries exactly one pixel, which fixes `drawings per step = step length x cadence`. The art
  fixes the step at 6.45 px, and a walking cadence of ~2.2 steps/s therefore wants **six drawings a
  step, at 75 ms** — not the twelve the sheet holds. Choosing which six by exhaustive search over all
  924 subsets, scoring the on-stage silhouette change for evenness: the winner (cells 6, 7, 8, 4, 10,
  2) changes 20.0, 20.1, 23.9, 19.1, 22.2, 22.7% — a coefficient of variation of **0.08 against
  0.38** — and still spans the full drawn stride. The six dropped are the ones that duplicate a kept
  neighbour: two transitions in the twelve measured 4.4% and 5.2%, i.e. a held drawing. **This
  reverses the 2026-08-21 six-to-twelve change**, which raised the drawing rate but could not fix an
  order nobody had measured; six correctly ordered at 13.3 fps beats twelve mis-ordered at 25.
- **Two measurements were thrown away rather than reported, both landmark-tracking.** A boot-group
  slip metric matched *different physical boots* between frames as the legs cross, and reported the
  fix as worse than the bug (16.3 px/65 ms against 10.4). A hair-centroid trace reported a 2 px head
  wobble that does not exist: cross-correlating the rigid upper bodies (rows 0-28) says every cell's
  best whole-pixel shift is 0, at IoU 0.91-0.997 — the gold blob's *extent* changes, the head does
  not move. Silhouette IoU on a rigid region is trustworthy here; a blob's bounding-box centre is not.
- **Measured in the browser, not just in source** (`vite preview` on a private port 4318, the
  `render-verified.mjs` puppet, 160-200 frames of the walk per round). Charting the sole row (stage
  rows 194-195, luminance < 40) frame by frame: **before**, the footprint advances on every single
  sample and never rests; **after**, it holds still while a boot is planted. He also stops clear of
  the nose gear he used to end the shot standing inside.
- **Tests, all with control experiments proving they can fail.** `orders the walk drawings into one
  clean step and plants the boot on it` — every drawing distinct, boot sweep strictly monotonic, full
  6.45 px stride retained, and the planted boot's world x drifting ≤ 1 px inside each support phase;
  fails at **4.31 px** against the old lerp. `walks him forward one whole pixel per drawing, never
  lurching or sliding back` — every change exactly +1 px, spaced exactly one drawing apart; fails at
  a **2 px jump at 240 ms** against the boot-driven motion. The e2e now asserts the six cycle cells
  and *only* those; re-packing the clip in sheet order fails it (4 cells wrong).
- **Deliberately not done: no vertical bob.** The art has none — all six source figures are exactly
  554 px tall and `cell_pack` pins every cell's feet to the same row — and adding one at the sprite
  level would lift the planted boot off the tarmac by the same pixel, trading a stiff walk for a
  hopping one. A real bob needs the body raised inside the drawings, which is an art change.
- `npm run lint` clean. `npx vitest run`: **460 passed / 35 files**. `PLAYWRIGHT_PORT=4319 npx
  playwright test e2e/smoke.spec.ts -g "TMB2|cinematic|intro"`: **15 passed, 1 skipped** (the
  owner-review proof capture, gated as always).

## 2026-08-23 Engine-Out guidance + default-on ambience (branch pr/airbus-storm-usability, round 2)

- **Owner feedback after playing round 1:** Storm Line approved; Engine-Out needs the same
  treatment; "neither have sound playing."
- **Engine-Out guidance:** `deriveEngineOutRouteGuidance` joins the shared guidance module (types
  generalized to `AirbusRouteGuidance`, meter end-labels data-driven): a directional-drift meter
  through recognition/stabilization whose green band IS the enforced ±0.45 envelope, then a bank
  meter during diversion whose green band IS the 8–24° arc that accrues SAFE RETURN, with drift
  warnings prioritized mid-turn. Briefing/captions/coaching now name directions ("the nose will
  drift LEFT — hold Balance right", "SAFE RETURN is to the right").
- **Sound root cause was double:** the ambience was opt-in (default off — the audio graph was only
  ever created by clicking the toggle) AND near-inaudible when on (72 Hz sine + lowpassed noise at
  master gain 0.018–0.053 — nothing laptop speakers reproduce). Now default ON, graph auto-created
  when a scenario activates (pointer/key resume listeners cover autoplay policy), plus a sawtooth
  hum whose harmonics ride the intensity-modulated lowpass, at master gain 0.055 + intensity×0.1.
  Toggle and the WebAudio-unavailable fallback (button stays "Sound off", flight unaffected) kept.
- **Audibility is measured, not assumed** (per the synthesized-audio-envelopes memory): a new e2e
  taps every destination connection with an `AnalyserNode` and requires waveform peak > 0.04 —
  a threshold both silent variants fail (no graph: 0; the old whisper: ≈0.02) — then requires the
  toggle to decay it below 0.005. The old WebAudio-unavailable check installed its throwing stub
  after the graph already existed; it now installs before load and actually exercises the fallback.
- **Pre-existing blocker found by measuring, in BOTH scenarios:** between ~620 and ~900 px the
  control deck laid its groups in one non-wrapping row and overflowed its own box. Engine-Out by
  492 px — the Directional-balance buttons sat at x 988–1109, entirely outside a 768 px viewport,
  in flight, for the exact control the exercise teaches — and Storm Line by 155 px, running the
  thrust controls off the right edge. The responsive e2e only ever entered flight at 375 px, which
  is how both shipped. `.storm-control-deck` now wraps for both (Balance right measured back at
  x 402–607; deck overflow 0 at 375/768/1440, no off-screen hold controls).
  - A first attempt scoped the wrap to Engine-Out only; measurement showed that left Storm Line's
    155 px overflow in place, so both wrap.
  - Wrapping makes each deck taller. Guidance shelves were re-measured against real deck tops, not
    guessed: storm 621–900 px `bottom` 6.2rem → 7.8rem (deck top y=785 in a 900 px viewport),
    engine-out 10.8rem (deck top y=737) and 9.3rem at ≤620 px (deck top y=673).
  - Regression guard: the responsive e2e now asserts, at every width, deck `scrollWidth` ≤
    `clientWidth` and every `.storm-hold-control` inside the viewport.
- `npm run check` — pass: ESLint, tsc, **442/442 across 34 files** (9 new Engine-Out guidance
  tests), build.
- e2e: storm-line + engine-out first run 11/14 — the three failures were two assertions staled by
  intended copy/default changes (old briefing text; old Sound labels in the gamepad case) and the
  production case's tightest waiting budget (5 s ≈ 4 SwiftShader frames for the keyup→dataset
  recenter, now sharing the machine with the audio thread) — raised to the sibling polls' 15 s,
  threshold unchanged. After repair: **all three pass** (production case 12.5 min under load),
  cumulative storm-line + engine-out green, including the new audibility, fallback, and tablet
  deck cases. Workload responsive and smoke Airbus regression runs recorded in plans/0039.
- Layout verified by DOM measurement at 768×900 and 375×812 (probe script): all hold controls
  in-viewport, guidance box clear of deck, tools, and task panel at both widths; engine-out
  guidance shelf raised to measured deck tops (10.8rem / 9.3rem). Fresh screenshots
  `04-engine-stabilization-balance-*` / `05-engine-diversion-bank-*` inspected in
  `preview-renders/airbus-storm-usability/`.

## 2026-08-23 Airbus Storm Line usability (branch pr/airbus-storm-usability)

- **Scope:** qualification instruction box announcing the drag/drop start; Storm Line briefing
  rewritten around "the west gap is off your left wing"; a live Route guidance line + drift meter
  driven by new pure rules in `src/game/airbusRouteGuidance.ts`; sector buttons relabeled
  "West (left) / Center (ahead) / East (right)"; stronger gap hint names the left third of the ND;
  a soft gap-lane glow on the storm ND; Weather-Entry gate eased from −0.35 to −0.25 via the new
  exported `STORM_ENTRY_GATE_LATERAL` (owner-requested difficulty ease; the drift-meter green band
  is drawn from the same constants the flight model enforces).
- `npm run check` — pass: ESLint, tsc, **433/433 Vitest across 34 files** (10 new
  `airbusRouteGuidance` tests; new entry-gate boundary tests on both sides of the threshold),
  production build.
- `npx playwright test e2e/airbus-workload.spec.ts e2e/airbus-storm-line.spec.ts` — first run
  **9/10**: the one failure was the new guidance-box geometry assertion at 375 px, where the box
  (fixed `top: 13rem`) overlapped the wrapped captain-task panel and instrument mirror. Repaired by
  pinning the guidance above the flight-control deck at ≤900 px instead of using fixed tops; two
  further capture-inspection passes moved its right edge clear of the floating "?"/fullscreen scene
  tools (right: 6rem at ≤620 px, 7rem at 621–900 px — the tools sit ~5.8rem inboard). After repair:
  workload **4/4** (including the 5.1 min production-GLB ND/ECAM mesh-click case) and the
  responsive/no-WebGL geometry case green at 375/768/1440.
- `npx playwright test e2e/smoke.spec.ts -g "Airbus"` — **3/3**, including the production A320 GLB
  load and the card-placement case that now asserts the instruction-box copy.
- Screenshots inspected (not just captured) in `preview-renders/airbus-storm-usability/`:
  `01-qualification-instruction-{1440,768,375}.png`, `02-storm-entry-guidance-*.png`,
  `03-storm-core-corridor-*.png` (via the env-gated `e2e/airbus-usability-captures.spec.ts`), plus
  production 1440 evidence `storm-entry-range-40-1440.png`, `storm-core-west-gap-1440.png` (WEST
  boxed green on the live ND with the gap-lane glow, Route line reading "In the corridor"),
  `engine-recognition-acknowledged-1440.png`, `engine-diversion-right-safe-return-1440.png`, and
  `native-storm-core-{375,768,1440}.png`.
- Reduced motion (responsive case runs under `reducedMotion: reduce`), reload persistence, wrong
  answer → hint escalation, checkpoint-failure coaching, and keyboard flight are covered by the
  passing suites above. Engine-Out regression run recorded in plans/0039.

## 2026-08-23 Captain's Key cheer swapped to the owner's own recording, first ten seconds

The owner rejected the public-domain Commons clip and supplied their own download instead.

- **Source**: `/mnt/2TBHDD/Downloads/storegraphic-crowd-cheers-314919.mp3`, 22.07 s, 256 kbps,
  44.1 kHz stereo. Measured as genuinely crowd-led rather than applause-led: voice/bright energy
  ratio **15-30 across the whole clip**, against 0.02-0.5 for the clapping stretches of the file it
  replaces.
- **Kept the first ten seconds as asked** — `-t 10.0` from the start, so the recording's own
  swell-in from near silence over the first second is preserved rather than trimmed away. The crowd
  is still at full level at ten seconds, so a hard cut chopped it mid-cheer: measured tail RMS
  0.068 with a short fade, flagged abrupt by the check. A 1.2 s fade from 8.8 s brings the tail to
  **0.023** while leaving full level intact to 8.8 s.
- **Kept in stereo**, unlike the previous mono clip, because the source is a stereo crowd recording
  and the width is most of what makes it read as a room full of people. Deterministic `volume=0.80`
  puts the shipped file at **-3.7 dBFS**. Final asset: 128 kbps CBR, 44.1 kHz stereo, 10.00 s,
  160,958 bytes.
- **Licence: public domain, no attribution required**, confirmed by the owner on 2026-08-23. Both
  files land in the same place, but by different routes: the Commons clip's terms were verifiable
  through their API, while this one carries no embedded tags and no machine-readable per-file
  licence, so the owner's confirmation is what `public/audio/README.md` and
  `LICENSES/ASSET_MANIFEST.md` record as the basis.
- **Playback bound to the card's lifetime.** The reveal pauses the element on unmount, so taking
  the key early cuts the cheer short instead of leaving a crowd cheering over the locker scene.
- E2E updated for the new length and re-run: playback asserted as not paused, `currentTime`
  advancing more than 0.3 s over 800 ms, and `duration` between 9.5 and 10.5 s. Sound off still
  silences it, persists to `cockpit-escape-room:sound:v1`, survives a reload, and a muted game
  never fetches the file.
- **`npm run check`** and the **Captain's Key e2e tests** — results below.


## 2026-08-23 Captain's Key celebration: a real public-domain cheer replaces the synthesized chord

The owner rejected the synthesized fanfare and asked for actual cheering. The synth path is
deleted, including the optional envelope fields added for it, so `introSfx.ts` and
`introSfxPlayer.ts` are back to exactly what the ident gag needs.

- **Licence verified before download, not assumed.** Sourced from Wikimedia Commons because its
  API publishes per-file terms: the chosen file reports `LicenseShortName: Public domain`,
  `AttributionRequired: false`, `Restrictions: none`. Six candidates were compared; two CC0 and
  three public-domain options were available, and the CC BY-SA one was passed over.
- **The cut was chosen by measurement.** A per-window band analysis of the 9.8 s source (voice
  200-1100 Hz against bright 3-8 kHz) put the vocal "hurray" at **6.25-7.60 s**, ratio **1.5-8.1**
  where clapping-only stretches sit at **0.02-0.5**. The shipped clip is `-ss 6.15 -t 3.30`, so it
  opens on the cheer and resolves through the loudest applause.
- **Headroom took two attempts.** `alimiter` auto-levels its output by default and returned the
  peak to 0 dBFS twice. A deterministic `volume=0.66` gives the shipped **-2.8 dBFS**, measured
  after MP3 encode rather than assumed. Final asset: 128 kbps CBR, 44.1 kHz mono, 3.30 s,
  53,960 bytes.
- **Provenance recorded** in `public/audio/README.md` (source and deployable SHA-256, reproducible
  ffmpeg command) and `LICENSES/ASSET_MANIFEST.md`; the original is preserved under
  `.cache/cockpit-pipeline/sources/audio/key-celebration/original/`.
- **The e2e test proves playback, not intent.** It asserts the element is not paused, that
  `currentTime` advances by more than 0.3 s over 800 ms, and that `duration` is the 3.3 s cut. The
  previous "play() was called" style of check is exactly what let the inaudible version ship. It
  also asserts Sound off silences it immediately, persists to `cockpit-escape-room:sound:v1`,
  survives a reload, and that a muted game never fetches the file at all.
- **A keyboard bug found while adding the toggle.** The celebration card traps Tab and pinned it to
  the primary button, which would have left the new control unreachable. The trap now cycles
  through every enabled control; covered by a new e2e test asserting Tab and Shift+Tab both move
  between the two buttons.
- **`npm run check`** and the **full Playwright suite** — results below.


## 2026-08-23 The Captain's Key fanfare was inaudible — envelope, and a test that could not fail

The owner reported no sound on the key reveal. The e2e assertion added the same day passed
throughout, which is the interesting part.

- **The check could not fail.** It recorded that `AudioContext` was created and that five
  oscillators called `start()`. Both were true. Neither says anything about whether a sound came
  out. Replaced with a tap on the graph's path to `destination` and a measurement of the actual
  output level over the whole cue.
- **The sound was real but collapsed.** Measured peak 0.37 at 60 ms, **0.044 by 300 ms, 0.011 by
  480 ms** — a click, then silence for the remaining second.
- **Cause: the envelope, not the notes.** `IntroSfxPlayer` gives every voice the ident gag's PSG
  shape — 5 ms attack, then an exponential ramp to 0.0001 across the whole duration. Right for a
  40–400 ms blip; for a one-second chord it is at one percent of peak a third of the way in.
  `IntroSfxSound` now takes optional `delaySeconds` and `sustainSeconds`; both absent reproduces
  the old shape exactly, so the intro is untouched and its tests pass unchanged.
- **The fanfare is now a staggered, held C major arpeggio.** Four notes entering 90 ms apart,
  each holding roughly half its length before releasing. Re-measured: builds 0.16 → 0.38 → 0.51,
  **holds 0.43–0.51 from 330 ms to 610 ms**, releases to silence by 1.3 s.
- **Threshold chosen from three measured envelopes, not invented.** Peak in the 0.45–0.70 s
  window: shipped **0.47**, held notes removed **0.057**, neither (the original) **0.024**. A
  peak-only assertion separates none of them — all three attack above 0.2. The test asserts above
  0.15 in that window.
- **The new test was run against all three envelopes**: passes on the shipped one, fails at 0.056
  with the sustain disabled, fails at 0.013 on the original. It can fail, and it fails on the bug
  it was written for.
- Also fixed: `dc9KeyFanfareDurationSeconds` ignored the new per-voice delay, so the AudioContext
  was released at 1.45 s while the top note ran past 1.22 s.
- **`npm run check`** and the **Playwright smoke spec** — results below.


## 2026-08-23 DC-9 round two: strip up the yoke, key click rectangle, key fanfare, bare markers

Five owner follow-ups after seeing the overhead work in the browser. Three found real defects
underneath them.

- **Marker captions removed** — naming each switch on the panel gave the puzzle away. The boxes and
  their next/complete states are unchanged.
- **"With both hands on the yoke" dropped** from the control-check completion line.
- **Route strip raised up the yoke, chosen by rendering rather than arithmetic.** Rendered at
  +0.030, +0.038 and +0.045 m against the shipped 0.320 centre and compared side by side: +0.045
  puts the paper over the yoke's centre hub and the wheel stops reading as a wheel; +0.030 is barely
  clear of where it was. **+0.038** puts the strip's top edge at 0.433, just under the wheel's
  0.4404 top, hub still visible. All fifteen nodes the pipeline places from one `card_center` move
  together — the strip, six rows, the submit target and seven hit volumes — or the rows stop lining
  up with the paper.
- **Key click target is now a rectangle, and that exposed a real defect.** The shipped hit volume is
  0.109 x 0.020 x 0.050 against a key of 0.185 x 0.033 x 0.085 — barely half its length, so the
  key's ends were never clickable. Invisible while the trigger was a fixed 80 px circle drawn at the
  volume's centre; obvious the moment the trigger became a rectangle projected from it. The collider
  is now fitted to the key plus 8%. Measured at 1440: **80x80 circle → 220x204 rectangle** at the
  first padding, trimmed to 8% because the key lies diagonally and its axis-aligned box is already
  generous.
- **A unit test caught the fitting scaling the wrong axes.** `Object3D.scale` applies on the node's
  own axes and the key's quarter turn has swapped those against the world's, so comparing world
  sizes stretched X where Z was wanted — one axis came out 1% off. Both boxes are now measured in
  the collider's frame.
- **The cue's "you are at the stop" rule was wrong and the fix removed a magic number.** The
  previous 0.06 rad overshoot threshold fixed the phone and broke 1440: at the mid-pan pose the key
  is 72 px off a 1440-wide screen — 0.05 rad, under the threshold — so the cue flipped to "down"
  while the player was still clearly meant to keep panning. At 375 at the yaw stop the overshoot is
  0.03 rad. **No angle separates them.** The projector now reads the seat's remaining travel through
  a shared look-state ref and only offers a direction the seat can still move in. Re-measured:
  1440 reads `right` at the start, **`right` at mid-pan**, `down` after the pan, none after looking
  down; 768 and 375 read `right → down → none`.
- **Celebration sound on the Captain's Key reveal**, synthesized rather than shipped as a file —
  same approach as the intro's gag, so no binary asset and no licensing question. Asserted in the
  browser by recording what the page starts on its AudioContext: one context, three triangle
  oscillators, one square, one noise source, and **nothing before the card opens**. Run against a
  production build, which confirms React StrictMode's development double-invoke does not ship.
- **`npm run check`** — ESLint, `tsc -b`, **435/435 Vitest across 34 files** (ten new), production
  build: pass. **Playwright smoke spec** — see below.
- Screenshots at 1440 / 768 / 375 in `preview-renders/dc9-strip-key-polish/`.
- **Working-tree note.** A sibling Claude session briefly switched this shared checkout to
  `origin/main` and back while some captures were running. The tree was verified file-by-file
  afterwards, the dev server restarted and confirmed to be serving the current sources, and every
  browser measurement re-run — all reproduced byte-identical. Screenshots taken in that window were
  re-captured rather than trusted.
- Known and not fixed: the fanfare has no mute. It is the only sound outside the intro and the
  intro's own mute is component-local, so there is nothing to inherit; a real game-wide sound
  preference is its own piece of work.


## 2026-08-23 DC-9 overhead switch markers, look-down key cue, key laid along the ledge

- **Yellow markers on the three shutdown switches, measured on the real GLB at 1440x900.**
  `apuBuses 88x63 at 243,484`, `apuMaster 85x63 at 418,523`, `battery 81x60 at 496,558`; exactly one
  carries `is-next`, and securing the APU buses moves `is-next` to the APU master while the first
  box turns `is-complete` — every box stays at the same coordinates. The markers are
  `pointer-events: none` so the click still reaches the switch in the 3D scene, which the
  real-asset e2e test now asserts alongside the mesh click it already made.
- **The cue rule had to be measured twice, and the first version was wrong on every narrow screen.**
  The trigger is the key's angle below the view centre as a fraction of the vertical half-angle, not
  its visibility: after a full pan right the key is on screen but 1 px from the bottom edge behind
  the status bar. Measured after the pan: **0.92** of the half-angle at 1440x900 and **0.78** at both
  768x1024 and 375x812 (narrow screens use the 76-degree field); after pitching down to the seat's
  limit, **0.62** and **0.52**. A threshold of 0.80 passed at 1440 and silently failed at 768 and
  375; it is now **0.70**, with 0.08 of margin either side.
- **A second narrow-screen bug found by the same sweep.** At 375x812 the horizontal half-angle is
  0.35 rad, so at the right-hand yaw stop the key is still 0.028 rad past the edge — the cue kept
  saying "keep panning right" when there was no pan left. Horizontal excess under 0.06 rad now
  counts as a finished pan. The component also no longer invents a "right" arrow when the projector
  has no opinion, which is what had been hiding the stuck state.
- **Journey re-measured at all three widths**, panning in strokes that fit the viewport (Playwright
  clamps pointer coordinates, so one long drag silently pans a fraction as far on a phone):
  1440x900, 768x1024 and 375x812 all read **right → down → clear**.
- **Key rotation.** Read from the GLB with `@gltf-transform`: mesh 0.185 x 0.033 x 0.084 on X/Y/Z
  with identity rotation, so it was already flat but lying across the fore-and-aft ledge. Corrected
  with a runtime `+90°` yaw on both the prop and its collider, covered by four unit tests
  (position unchanged, long axis moves from lateral to fore-and-aft, thickness unchanged so it
  cannot have been stood on edge, collider still coincident, idempotent). Before/after render
  captured.
- **`npm run check`** — ESLint, `tsc -b`, **425/425 Vitest across 33 files**, production build:
  pass. **`npx playwright test e2e/smoke.spec.ts`** — **30 passed, 1 skipped**, including the
  2.5-minute real-GLB DC-9 test.
- One e2e assertion had to change rather than be dropped: the old cue was one glyph run and the test
  asserted `font-size >= 56`, which is meaningless for chevrons drawn from borders. It now asserts
  the cue's rendered box is at least 56 px on its long edge, that it has three arrows, and — new
  coverage — that it turns from `right` to `down` after the pan and clears only after the player
  looks down.
- Owner-review screenshots at 1440 / 768 / 375 in `preview-renders/dc9-overhead-and-key/`.
- Known and not fixed: at 375x812 only the battery marker draws, because the shutdown stage's
  approved framing leaves the other two outside the frame or within the 48 px edge clearance a
  labelled marker needs. Changing that means changing approved camera framing.


## 2026-08-23 DC-9 loading page, clean chapter frame, Legacy Route Record facelift

- **Loading page proved against the real 36.1 MB GLB, not a stub.** Chromium with a 6 Mbit/s CDP
  throttle, at 1440 / 768 / 375: the read-out advanced through
  `Preparing the DC-9-32 flight deck / 37% / 13.3 of 36.1 MB downloaded` (1440),
  `39% / 14.1 of 36.1 MB` (768) and `36% / 13.0 of 36.1 MB` (375), the page then detached on its
  own and the live cockpit rendered behind it. Byte counts come from a new
  `observeCockpitModelProgress` subscription, which replays the last known position because the
  DC-9 download is already in flight (preloaded from the opening screen) by the time the chapter
  subscribes.
- **Two bugs the change surfaced, both fixed and both re-measured:**
  - The route record's hint paragraph was rendering **`rgb(191, 201, 187)` on cream** — the global
    `p { color: var(--text-soft) }` meant for the dark cockpit panels, roughly 1.5:1 against the
    paper. Now `rgb(94, 61, 28)`. `.dc9-document__question` is untouched at `rgb(40, 33, 23)`,
    which is what the existing e2e contrast assertion checks.
  - `Minneapolis–St. Paul` was clipped at 1440 (`scrollWidth` 148 in a 135 px cell). Trading the
    "Open entry"/"Selected" words for a tick box gave the city 187 px; every city now measures
    `scrollWidth == clientWidth`.
- **A regression I introduced and caught on the evidence pass, not by a test.** One-line ledger rows
  overlapped their tick box and stamp at 768 px, where `.dc9-document`'s `min(47vw, 43rem)` leaves
  only a 361 px page. The grid is now one column by default and two only from 1240 px, where the
  document is finally wide enough. Swept **375 / 480 / 640 / 768 / 900 / 1024 / 1180 / 1239 / 1241 /
  1366 / 1440 / 1920** with one stop stamped and one selected: columns flip 1 → 2 between 1239 and
  1241, **zero clipped rows and zero child boxes outside their row at every width**.
- **Dialog height** (the e2e bound is 650 at 1440×900): 499 px at 1440×900, 709 px at 768×1024,
  608 px at 375×812. Scroll overflow 497/497, 707/707 and 613/606 — at 375 the whole form including
  the stamp button is reachable, where before the narrow-screen tightening it was 669 px of content
  in a 578 px frame.
- **`npm run lint`, `npx tsc -b`, `npx vitest run` — clean, 421/421 across 33 files.**
- **Full `npx playwright test` (preview servers killed first): 60 passed, 1 skipped, 1 failed.** The
  failure was mine and real: `smoke.spec.ts:304` hit a strict-mode violation because the loading
  page's `h1` and the chapter title bar's `h1` both read `DC-9 Final Flight Log` — a genuine
  duplicate accessible name, not a test artefact. Fixed in the app by giving the loading page the
  journey's full name, **DC-9 First-Officer Final Flight Log**. `npx playwright test
  e2e/smoke.spec.ts` then passed **30/30 (1 skipped)**, and again after the two-column fix — both
  runs including the 2.5-minute real-GLB
  `DC-9 production cockpit stages the Final Flight Log with the existing registry`.
- Owner-review screenshots at all three widths in `preview-renders/dc9-loader-route-record/`.
- The `GREYBOX` chip, the canvas `.prototype-badge`, the `DC-9-32 · safely parked` eyebrow and the
  `Commemorative, non-operational…` footer are gone; the "do not remove the greybox label" rule in
  `CLAUDE.md`, `AGENTS.md` and `README.md` was retired at the same time so it is not reinstated.


## 2026-08-21 Fringe fix swept across every Pop T sprite

- The coverage fix that sharpened the walk was applied to the rest of the set. Pale edge across all
  deployed sprites: **14.9% → 11.5%** of silhouette edge. Per sprite, before → after: skid
  16.5→10.0, blinded 17.6→12.4, forearm 9.4→7.4, flick 16.7→11.4, crooked 17.8→12.0, salute
  18.9→13.8, tip 13.8→9.3, cover 22.1→16.5, fall 15.9→10.1, swing 19.0→15.0, landed 18.2→12.1,
  run sheet 13.3→8.6.
- **Safe because `--coverage` drops pixels after the resample**, so no output canvas size can change:
  verified after the rebuild that no sprite changed size, no lowest-opaque row moved (pivots stay
  valid), and the two sprites that are two pieces — `popt-fall` and `popt-flick`, where the cap is
  off his head — were already two pieces before. Area fell 3–5% per sprite, which is the fringe.
- **Which source made which sprite had to be recovered by reproduction.** Aspect arithmetic left
  seven ambiguous; rebuilding every candidate slice and diffing against the shipped file identified
  **25 of 27 with mean absolute difference 0.00**. Five needed a forced output size — they were
  scaled off a shared reference whose rounding an aspect-preserving resize cannot reproduce — which
  is why `--target WxH` was added. The mapping now lives in
  `art-source/intro/tmb2/scramble/sprite-sources.json`, driven by
  `tools/assets/rebuild-popt-sprites.py`.
- **Two deliberate exclusions.** `spr-popt-cap` and `spr-popt-gag-lookup` have no reproducible
  source (hand-derived from other sprites) and were left untouched; the cap measures 0% pale edge
  anyway. `spr-popt-backlit` keeps the old threshold by per-sprite override and is byte-identical to
  what shipped: its bright rim is authored backlight for the doorway, and at 128 it halves and breaks
  into gaps.
- `npm run check`: ESLint, tsc, **418/418 across 33 files**, build — pass. `npm run assets:check`:
  56 assets / 49 preloads. Full `npx playwright test`: **60 passed, 1 skipped, 1 failed** — the same
  pre-existing `airbus-workload.spec.ts:242` width assertion, unchanged by this work.
    **Corrected 2026-08-21 — this attribution was wrong.** `airbus-workload.spec.ts:242` is not pre-existing. Bisect: passes at `0719d8e`, fails at `3dbd47d`, so it was introduced by the Airbus radar/storm commit — the Restart button turned the topbar into a five-button grid at 621-900 px (143 px tall to 184 px) and the absolutely-positioned task panel, progress bar and instrument mirror, pinned at a hardcoded 9.1rem, went underneath it. The stash-and-rerun that "proved" it pre-existing stashed only the intro work, so the tree it re-ran on still contained the cause. Fixed in PR #58 by moving the band clear.
- Fresh verified render with the swept sprites:
  `preview-renders/tmb2-intro-overhaul/intro-sharp-sprites-2026-08-21.mp4` — 1591 frames each
  asserting its own clock and audio state, then 20 checkpoints re-extracted from the delivered file
  and diffed against those frames (0 mismatches, worst MAD 2.43).

## 2026-08-21 Fresh verified render of the intro

- The candidate at the owner gate predated the walk work, so a new one was captured:
  `preview-renders/tmb2-intro-overhaul/intro-walk-12frame-2026-08-21.mp4` (1280x896, 30 fps, h264 +
  AAC, 53.033 s, 12.1 MB).
- Captured with a rebuilt puppet harness, now kept in the repo as `tools/intro/render-verified.mjs`
  so it cannot be lost again: `currentTime` is a plain variable and `play()` resolves, so the MP3
  decoder can never drop the runtime into wall-clock fallback and make the render lie about the
  edit. **Every one of the 1591 frames asserts** that the canvas reports the exact time requested
  and that `data-audio-failed` is still `false`; the browser session is recycled every 400 frames;
  each scene is pre-warmed so no plate arrives late and records a black stage. 1591 frames in 227 s.
- Scene progression sampled during capture matched the edit: ident at 0 and 5 s, ritual at 10,
  suit-up at 15, doors at 20, walk-out at 25 and 30, walk at 35, inserts at 40 and 45, title at 50.
- **The delivered file was verified, not just the capture**: 20 checkpoints spanning all twelve
  scenes were extracted from the mp4 and diffed against the captured frame of the same index. Worst
  mean absolute difference **2.44** (h264 quantisation), zero mismatches.

## 2026-08-21 The pale fringe outside the arms, and the quiet shot back on the grid

- Owner note on the walk proof sheet: white pixels outside the arms, not sharp. Diagnosed as a
  **normaliser bug affecting every Scramble sprite since Wave S4**, not the new tweens:
  `normalise-scramble-sprite.py` BOX-averages the downsample and kept any output pixel reaching
  alpha 60 of 255, so a cell only **24% inside the figure** became fully solid — a sliver of white
  sleeve turned into a solid white pixel outside the silhouette. Threshold raised to 128 (at least
  half the cell inside) via a new `--coverage` option, default unchanged for every other asset.
- Measured on the twelve-cell walk sheet: pale edge pixels **20.6% → 12.8%** of the silhouette
  edge, opaque pixels 7359 → 6886, every cell still a single connected component, every figure
  still 48 px tall with feet on the pivot row. Browser before/after captured at 1440x900.
- A modal-vote downsample was built, measured (one-off pixels 58% → 29%) and **rejected**: it
  stamps hard black notches where a cell straddles a shadow line, and at display scale the
  character reads damaged. Removed from the tool rather than left as an unused flag. The suspected
  "blue speckle" in the trousers was measured and dismissed — ±1 compression noise in the source.
- Rediscovering the walk's real source was necessary first: the deployed frames come from slicing
  `s4-walk-sheet.png` (253x552 per figure → exactly 22x48), not from the 1254x1254 single-figure
  generations, which normalise to 24x48. Re-normalising from the wrong source silently rescaled the
  character; the slices are now committed so the chain is reproducible.
- Still carrying the same fringe, not swept here: the gag poses at 15–22% pale edge and the run
  sheet at 13.3%.
- Owner call on the quiet shot: the `standing-alone` push-in is retired and the shot holds dead
  still, guarded by a test that walks all 144 frames of the scene and requires the identity camera.
  Pixel exactness across the intro rises from **88.0% to 91.0%** of frames; the remaining 4.75 s of
  fractional zoom is all accent punch envelopes, which plan 0030 kept by design.
- `npm run check`: ESLint, tsc, **418/418 Vitest across 33 files**, production build — all pass.
  `npm run assets:check`: 56 assets / 49 preloads. Walk guard re-run in the browser: passed.

## 2026-08-21 Walk cycle doubled to twelve drawings, and the cut acts' runtime retired

- A motion census over the whole 53.04 s timeline (per-scene content-change rate, longest hold, and
  per-scene sprite frame rate, with camera accents excluded so punches and shake did not report
  every scene as busy) found exactly one under-sampled animation: the walk, six drawings over a
  780 ms stride — **7.7 a second**, against the ident run's 25 after the owner asked for more frames
  there. Nothing was wrong with the art: the six poses differ by 8.1–13.5% of their silhouettes, all
  normalise to 48 px on one shared scale, and the head centroid varies 0.23 px across the cycle.
- Wave S16 generated six in-betweens. The first attempt — all six on one sheet, the shape that
  worked for the S13 run tweens — was **rejected on measurement**: three of the six strode wider
  than any approved frame (boot spans 206, 186, 208 px against the cycle's 112–171), the figures
  came back 7% shorter, and the prompt's inherited "four gold stripes" and "round badge" rules put a
  cap badge and shoulder stripes into a shot filmed from behind, where the approved art shows
  neither. Regenerated as six per-pose deltas against two-frame references built from the approved
  sheet; ten generations in total, gated on stride-within-bracket and head-size measured **in
  deployed pixels**. All six accepted frames land within 1.7 px of target at 48 px tall.
- The deployed sheet is twelve 26x50 cells: every figure 48 px tall with its feet on the pivot row,
  widths 20–22 px, frame-to-frame silhouette change 7.9–16.1%. The clip plays 12 frames at 65 ms —
  the **same 780 ms stride**, so his walking speed is unchanged; a test now pins the frame count,
  the stride total and the equal frame lengths.
- Retired with the acts that were cut in 0035: the `contrail`, `exhaust` and `nav-strobe` fx kinds
  with their layer entries and draw cases; `pixelCollapse`, its draw command and `drawPixelCollapse`;
  `EMBLEM_REVEAL_STYLE`; the stale winged-globe and DC-9-sprite comments; the vestigial
  `data-jet-frame` read in an e2e assertion; and seven retired jet sprites that were still deployed
  into `public/` and hash-bound in the manifest. A new sweep test asserts the intro's fx vocabulary
  is exactly `beacon`, `beacon-sweep`, `radial-rays`, `sparkle` — it fails if a retired kind returns
  **or** if a live one disappears. The pixel-collapse assertion was deleted with the machinery
  rather than left as a check that cannot fail; the property it guarded (the intro holds its title)
  is still asserted directly.
- `npm run check`: ESLint clean, `tsc -b` clean, **417/417 Vitest across 33 files**, production
  build OK. `npm run assets:check`: **56 assets / 49 preloads** (was 63/49).
- Browser: new guard `e2e/smoke.spec.ts` "TMB2 cinematic plays the walk at twelve drawings a stride"
  samples one whole stride every 32.5 ms and requires all twelve drawings — it sees six and fails on
  the old sheet. Proof capture at 1440x900 on the production build:
  `preview-renders/tmb2-intro-overhaul/walk-12frame-proof.png`, twelve consecutive 65 ms samples
  each asserting its own `data-time`, `data-scene` and `data-audio-failed=false`
  (`walk-frames/manifest.txt`). The first capture attempt recorded a black stage at 31.620 s — the
  walk plate had not finished decoding — so the harness now proves the plate is on screen before it
  records anything.
- Full `npx playwright test`: **60 passed, 1 skipped, 1 failed**. The failure is
  `e2e/airbus-workload.spec.ts:242`, the pre-existing width assertion (topbar bottom 183.94 against
  a 145.59 limit) — the identical numbers recorded when it was proven pre-existing on a clean tree
  during plan 0034. Not introduced and not fixed here.

## 2026-08-20 Owner-gate sweep: responsive and reduced motion

- Responsive sweep at 375x667, 768x1024 and 1440x900, sampling seven story beats at each width (ident, suit-up, gates, logbook, reveal, throttles up, title). Asserted per sample: **zero horizontal overflow**, a **whole-number stage scale** (the pixel-grid invariant), and that the intro audio controls never cover a stage row above 200 — the rows the story acts on. All 21 samples clean.
- Reduced motion verified across eleven timestamps spanning every scene: each resolves to its own curated held frame (ident, ritual, suit-up, doors, standing-alone, walk-out, walk, aircraft-reveal, inserts, right-seat, title), the canvas reports `data-reduced-motion="true"` throughout, and **zero AudioContexts are constructed** — the synthesized gag effects stay silent as designed.
- The sweep harness reuses the puppeted media element from the verified renderer, so these checks run against an exact clock rather than a decoder that can drop into wall-clock fallback.
- Proof: `preview-renders/tmb2-intro-overhaul/gate-responsive-reduced-motion.png`.

## 2026-08-20 Intro milestone status for the owner gate

- Suites: `npm run check` 417/417 across 33 files; `npm run assets:check` 63 assets / 49 preloads; `e2e/smoke.spec.ts` 29 passed / 1 skipped.
- Known outstanding, not introduced by this work: `airbus-workload.spec.ts:242` (width assertion, topbar bottom 183.94 against a 145.59 limit), re-verified as pre-existing by stashing this arc's changes and reproducing the identical failure on the clean tree.
  **Corrected 2026-08-21 — this attribution was wrong.** `airbus-workload.spec.ts:242` is not pre-existing. Bisect: passes at `0719d8e`, fails at `3dbd47d`, so it was introduced by the Airbus radar/storm commit — the Restart button turned the topbar into a five-button grid at 621-900 px (143 px tall to 184 px) and the absolutely-positioned task panel, progress bar and instrument mirror, pinned at a hardcoded 9.1rem, went underneath it. The stash-and-rerun that "proved" it pre-existing stashed only the intro work, so the tree it re-ran on still contained the cause. Fixed in PR #58 by moving the band clear.
- Candidate for owner review: `preview-renders/tmb2-intro-overhaul/intro-fastopen-2026-08-20.mp4` — verified frame-by-frame during capture and re-verified at 16 checkpoints from the delivered file.
- Nothing pushed. The branch holds six commits awaiting the owner gate.

## 2026-08-20 E2E after the fast-opening cut: two stale intro tests repaired

- Full suite: **57 passed, 1 skipped, 3 failed**. Two failures were stale intro assertions this arc had missed; the third is the known pre-existing Airbus one.
- `smoke.spec.ts` "follows exact boundaries" was a SECOND boundary test carrying its own copy of the original scene table (hangar-reveal, shades, the flight-case summary) and asserting the attract loop restarted at the ident on `ended`. It now derives its samples from `introScenes` itself — the duplicated list only ever restated what the config already says, and it had drifted twice — and asserts the ending HOLDS the title scene instead of looping.
- `smoke.spec.ts` "renders the storyboard laser grid and emblem finale" still tested the retired emblem and takeoff act. Replaced by assertions on the two moments that now matter: the floodlit aircraft reveal at 37 s, and the runtime-lettered title over the empty right seat. One repair inside that rewrite: counting non-background pixels could not discriminate the title band because the seat plate fills the frame at both sample times (both returned exactly 2880, the full band area), so it counts BRIGHT pixels — the near-white lettering against the dark navy plate — and checks the band is at least twice as bright with the title up as without.
- `airbus-workload.spec.ts:242` re-verified as pre-existing by stashing all of this work and re-running on the clean tree, where it fails identically. Not introduced here and not fixed here.
  **Corrected 2026-08-21 — this attribution was wrong.** `airbus-workload.spec.ts:242` is not pre-existing. Bisect: passes at `0719d8e`, fails at `3dbd47d`, so it was introduced by the Airbus radar/storm commit — the Restart button turned the topbar into a five-button grid at 621-900 px (143 px tall to 184 px) and the absolutely-positioned task panel, progress bar and instrument mirror, pinned at a hardcoded 9.1rem, went underneath it. The stash-and-rerun that "proved" it pre-existing stashed only the intro work, so the tree it re-ran on still contained the cause. Fixed in PR #58 by moving the band clear.
- Full `e2e/smoke.spec.ts` re-run after the repairs: **29 passed, 1 skipped**.

## 2026-08-20 Fast opening, inside-the-cockpit departure, and CAPT. POP T restored

- Owner changes: speed the opening by moving the four stripes and the watch check ahead of the gates; keep the gates pinned to the 18 s "standing there alone" vocal; add the headset after the logbook; cut the runway lineup act; bring the nacelle spool in before the throttles; and put CAPT. POP T back on the logbook.
- The opening now cuts at ~1.39 s a beat (boots 7.512, coffee 8.898, cap flip 10.284, wings 11.67) so the four stripes take the track's largest hit at 13.056 and the watch lands at 15.528, both before the doors part at 18.
- Cutting the runway left the +9.1 dB and +20.1 dB hits at 45.12 and 46.008 with nothing on them, so the departure moved INSIDE the cockpit: panel wakes 38.52, overhead sweeps on 39.96, nacelle spools through its three states from 42.12, hand settles on the throttles 44.28, throttles pushed up on 45.12, and the panel surges with a whole-pixel airframe rumble on the 46.008 rotate before the hard cut to the empty right seat. No exterior plate appears anywhere in the intro, asserted by a sweep test.
- `plate-runway-lineup` retired along with the now-dead `runway-lights` and purpose-built `landing-lights` effects and their renderer cases. The headset, overhead and three nacelle cards returned from the shelf.
- CAPT. POP T is lettered beneath FLIGHT LOG on both the settled and the lifted logbook, restoring the personalisation that was lost when the flight-case card was cut.
- `npm run check` passed ESLint, TypeScript, **417/417 Vitest tests across 33 files**, and the production build. `npm run assets:check` passed at 63 assets and 49 preloads.
- Verified render captured in a single session with every frame's time and audio mode asserted, then the mp4 independently frame-extracted at 16 checkpoints — all matched: `preview-renders/tmb2-intro-overhaul/intro-fastopen-2026-08-20.mp4`.
- An e2e run started before these edits was discarded as meaningless (it exercised the previous code); the suite was re-run against this state.

## 2026-08-20 TMB2 ident: half-size logo, wordmark removal, and the hat gag

- The ident logo is now 160x44 centred at (80, 78) — half the 320 px stage width, matching the SEGA ident proportion it is modelled on, down from 288x79 filling 90% of the stage. The three mask layers are re-derived from the owner-approved `TMB2logo.png` at the new size by `tools/assets/build-tmb2-ident-assets.py`, not squashed at draw time, so they stay on the pixel grid; the source SHA-256 guard passed unchanged.
- The PRODUCTIONS wordmark was removed entirely at the owner's request: the builder function and its inline bitmap font, `tmb2-productions.png`, the `logo-productions` asset id, and every renderer branch, manifest entry and test that referenced it.
- The ident gag was replaced. Pop T sprints in, skids as the logo slams, the gust drops his cap over his eyes, it slides onto his forearm, he flicks it back up, it lands crooked, he straightens it and salutes before sprinting off. Beats sit on the measured 0.72 s accent grid at 1.776 / 2.496 / 3.216 / 3.936 / 4.656 / 5.376, all inside the 6 s window that gates PRESS START. The cap never crosses the floor; it is on him or in his hands throughout, and a test pins his bare-headed time under 1.6 s.
- Every Pop T sprite in the ident was regenerated to the canonical identity defined in Wave S6 (`art-source/intro/tmb2/scramble/refs/identity-popt-canonical.png`): blond eyebrows, four epaulette stripes, the badged captain's hat. Four generations across two sheets, each needing one delta pass. The retired `popt-tap` pose and asset are gone with the tap gag.
- Two pipeline defects were found and fixed. `normalise-scramble-sprite.py` scaled every frame by its own bounding box, so a cycle's crouched and upright poses were both forced to the target height and the character grew and shrank between frames; it now takes `--ref` to derive one shared scale. Separately, run frame 4 normalised one pixel wider than the 44 px cell, which `cell_pack` would have clipped silently, so the cell and its pivot moved to 46.
- Sound effects are synthesized in WebAudio rather than shipped as audio files: square, triangle and band-passed noise voices, no binary assets, nothing downloaded. The cue table in `src/game/introSfx.ts` is pure and each cue is test-pinned to the animation beat it scores, so a moved beat fails a test instead of drifting silently. `deriveDueIntroSfx` refuses backwards jumps, stalls over 0.5 s and non-finite input so a dropped frame never dumps overdue sounds.
- `npm run check` passed ESLint, TypeScript, **415/415 Vitest tests across 33 files**, and the production Vite build. `npm run assets:check` passed at 52 assets and 48 preloads.
- Browser sound proof, instrumenting AudioContext and stepping the intro clock across 0–6 s: all seven cues fired at their beats, one AudioContext created, voices square x5, triangle x3, noise x8, matching the cue table. Under `reducedMotion: 'reduce'`: 0 contexts, 0 oscillators, 0 noise sources. The probe itself needed a repair — it first reported every oscillator as `sine` because it read `node.type` at creation, before the player assigns it.
- Full e2e: 56 passed, 1 skipped, 2 failed. `e2e/smoke.spec.ts:248` failed on three stale wordmark expectations and was updated to the new geometry; it now also proves on the rendered canvas that the wordmark band and both side margins are pure background, which the old test could not. That emptiness check runs at t=1.5 s because at 4.8 s Pop T stands in the band the wordmark used to occupy. Re-run of the full spec: 27 passed, 1 skipped.
- `e2e/airbus-workload.spec.ts:242` fails on this branch (topbar bottom 183.94 against a 145.59 limit). Verified **pre-existing** by stashing all of this work and re-running on the clean tree at `3dbd47d`, where it fails identically. Not introduced and not fixed here.
  **Corrected 2026-08-21 — this attribution was wrong.** `airbus-workload.spec.ts:242` is not pre-existing. Bisect: passes at `0719d8e`, fails at `3dbd47d`, so it was introduced by the Airbus radar/storm commit — the Restart button turned the topbar into a five-button grid at 621-900 px (143 px tall to 184 px) and the absolutely-positioned task panel, progress bar and instrument mirror, pinned at a hardcoded 9.1rem, went underneath it. The stash-and-rerun that "proved" it pre-existing stashed only the intro work, so the tree it re-ran on still contained the cause. Fixed in PR #58 by moving the band clear.
- Responsive: 375 / 768 / 1440 captured with **0 px horizontal overflow at all three**, and the gag reads clearly at every one.
- Correction: an earlier note in this milestone claimed the intro controls hid the gag at 375 px. That was wrong — it came from a 375x248 viewport, a shape no phone has. Measured across real viewports on the unmodified layout, counting covered stage rows out of 224: 360x640, 375x667, 390x844, 414x896, 375x550 and 375x480 cover **0 rows**; coverage starts only at 375x400 (7) and 375x320 (47); landscape phones cover the bottom 19-22 rows, which are empty because Pop T's feet sit on row 196. A stacked narrow-width layout built in response was reverted. The regression test written alongside it passed with the fix removed, which is what exposed the finding as an artifact; it was replaced by a test that measures the invariant that matters — the topmost stage row the controls cover must stay at or below row 200 — checked at portrait and landscape phone sizes and proven to fail at a 224 threshold (landscape measures 201.7).
- Owner proof: `preview-renders/tmb2-intro-overhaul/ident-hat-gag-beats.png`, `ident-gag-sprites.png`, `ident-logo-sizes.png`, `popt-identity-sheet.png`, `popt-face-mismatch.png`, `ident-responsive.png`, `ident-160-tap-y78.png`. Not pushed; the owner gate still applies.

## 2026-08-20 Watch card: canonical Pop T and the gold Rolex GMT-Master

- `card-watch` regenerated against the Wave S6 identity sheet plus the previous card as a scene-only reference, closing two owner punch-list items in one generation: the pilot in the shot was a different man from the opening sprite, and the watch was a plain steel chronograph instead of the locker's Rolex GMT-Master. The face now matches the canonical Pop T — blond hair with temple spikes, deep-gold eyebrows, rounded boyish face, button nose, dark navy eyes, warm peach skin — and the watch is a gold GMT-Master with a black dial, gold markers and hands, and the split red-and-blue bezel. It is described by shape and colour only; the asset pack bans brand marks and lettering.
- Four epaulette stripes were correct on the first generation, the first time in this arc, after the stripe count was stated as its own line rather than folded into the uniform description. One delta pass was still needed: the model embossed the letter "M" on the hat's gold cord slide, against the standing no-text rule.
- Normalisation method was inferred rather than assumed — candidate pipelines were compared against the existing normalised card, and a direct BOX resize to 320x224 matched closest (mean absolute difference 0.64 versus 0.77 for crop-then-resize).
- `npm run check` passed 415/415 across 33 files. `npm run assets:check` passed at 52 assets and 48 preloads. Intro e2e after the swap: 4 passed. Browser proof at the 24.552 watchCheck cue: `preview-renders/tmb2-intro-overhaul/watch-card-gold-rolex.png`.

## 2026-08-20 Intro ending: off-camera departure, the empty right seat, and the game's title

- The takeoff act and the winged-globe emblem are both retired. The departure now happens off camera — landing lights blaze across the empty tarmac on `throttlesUp`, lift away on `rotate` — then a hard cut inside to the DC-9's empty right seat with its harness hanging loose and its panel awake, and on the 49.704 hit the instrument glow resolves into the game's own title, "The Captain's Key". The last frame before the loop is the seat the player takes when they press start.
- Why the aircraft went away rather than being redrawn: a regenerated, model-correct DC-9 was produced first and compared against the old one at runtime sizes. At 160 px it was clearly better; at 80 px and 48 px both were mush. A pale grey-and-white airliner cannot survive being drawn 48 px wide against a night sky, so the limit was the concept rather than the art. Evidence: `preview-renders/tmb2-intro-overhaul/dc9-liftoff-old-vs-new.png`.
- All seven jet sprites, the emblem card and the night-sky plate are gone, along with `JET_CLIPS`, `jetActor`, `JetClipId`, the `jet` frame field, `strobeOn`, `IntroCardFrame` and `emblemCardScale`. Cues were renamed to what they now host — `jetPass` to `intoTheSeat`, `emblemStamp` to `titleCard` — with their measured values unchanged and still test-locked. Scene `takeoff` split into `departure` and `right-seat`.
- The title is lettered at runtime from `gameCopy.title`, the same route the case nameplate uses, so no generated art carries text and the intro cannot disagree with the opening screen — asserted by test. The Start handoff, which used to zoom the emblem, now zooms the title.
- The new right-seat plate was generated against the game's own first-officer render for cockpit content and an existing intro card for drawing style. It returned at a 1.78 aspect against the stage's 1.43 and is centre-cropped rather than squashed; a direct resize would have distorted it by 24%.
- The landing-lights beat took four attempts and the first three were the wrong approach: `beacon-sweep` plus `radial-rays` gave full-frame searchlight shafts, `radial-rays` alone read as a sunburst, and bare `sparkle` pairs were too small to carry the beat. The root cause was that no existing fx primitive expresses "a light approaching", so a purpose-built `landing-lights` fx was added — two hot cores with a flat three-step cone of spill opening toward the camera, no gradients, inside the existing cel-shaded language.
- `npm run check` passed ESLint, TypeScript, **416/416 Vitest tests across 33 files**, and the production build. `npm run assets:check` passed at **44 assets and 40 preloads**, down from 52 and 48. Full `e2e/smoke.spec.ts`: **29 passed, 1 skipped**, after updating the scene-boundary test for the renamed scenes and raising a 20 s preload timeout to 60 s.
- Browser proof at all six ending beats: `preview-renders/tmb2-intro-overhaul/intro-ending-right-seat.png`. Not pushed; the owner gate still applies.

## 2026-08-20 Intro reorder: owner sequence, case and photo cut, all-gold watch

- Cut at the owner's direction: the flight-case ritual stills (both cards), the family-photo cockpit insert, and the red/blue split bezel on the watch. The watch is now all gold — gold case, gold bezel, gold bracelet, black dial — regenerated as a one-change delta off the approved card.
- Consequence recorded rather than hidden: the `CAPT. POP T` nameplate existed only on the flight-case card, so his name no longer appears anywhere in the intro. The now-dead runtime-lettering machinery for it was removed rather than left wired to nothing. The logbook card is its natural new home if the owner wants it back.
- Scene order rebuilt to the owner's sequence: boots, coffee, cap flip, wings, four stripes, watch, logbook, aviators, doors opening, standing alone, the walk, then the aircraft. The scene table is now ritual / suit-up / doors / standing-alone / walk / aircraft-reveal / inserts / departure / right-seat / title / loop-reset. The old `hangar-reveal` and `engine-start` scenes merged into `aircraft-reveal`, which slams the floodlights on at 35.64 and lights the engine off at 37.08.
- **The silhouette beat was placed by measurement, not by eye.** The owner asked for it to land where the music dies down under the "standing there alone" lyric. RMS was measured over the whole track in 0.5 s windows: the deepest sustained quiet in the body of the song is **30.5–32.0 s, mean −28.6 dB, bottoming at −30.8 dB**, against roughly −24 dB either side. The `standing-alone` scene now sits at 30.48–31.5 and deliberately carries no accent, no shake and no flash — only a slow push-in — so the stillness reads as intended.
- Which beat sits on which accent changed; the accent times themselves did not. The measured values stay locked by test, and the four captain's stripes now inherit the track's largest hit at 13.056 (+28.6 dB).
- `npm run check` passed ESLint, TypeScript, **415/415 Vitest tests across 33 files**, and the production build. `npm run assets:check` passed at **41 assets and 37 preloads**, down from 44 and 40.
- Delivered as a real render with sound rather than silent stills: 636 frames captured at 12 fps from the live production build and muxed with `public/audio/intro-audio-53s.mp3`. Output `preview-renders/tmb2-intro-overhaul/intro-reorder-2026-08-20.mp4`, verified by ffprobe at 53.000 s, 1280x896 H.264 + AAC, 10,008,990 bytes.

## 2026-08-20 Intro pacing, no attract loop, and real frames in the ident gag

- **The attract loop is gone.** The intro plays once and holds its final frame — the title over the empty right seat — until the player starts. Before changing it I confirmed the loop was deliberate and correctly timed: the mp3 measures 53.040 s against `INTRO_DURATION_SECONDS` 53.04. Two changes were needed together: `sampleIntroRuntime` pins at the duration instead of reporting a loop, and `normalizeIntroTime` clamps instead of wrapping, because a modulo at 53.04 snapped the held frame back to the ident. The `loop-reset` scene and its pixel collapse retire; `title` runs 49.704 to the end. `resetIntroRuntimeLoop` survives for the audio-failure retry path.
- **Pacing was measured, over-corrected, and then corrected properly.** A sweep of the derived animation found 27.6 s of 53.04 (52%) on six single-image holds, the worst 9.96 s on the doorway. The first fix cut the walk-out into six equal beats, which measured 22 of 29 shots under 1.6 s with a 1.44 s median — a metronome. The shipped version is four beats with a deliberate shape (1.44 s, 1.58 s, then 2.87 s and 3.06 s) before the 1.02 s quiet. Mean shot length 1.62 s → 2.13 s. Both failure modes are now guarded by tests: no shot in the body may exceed 4.7 s, and the last two walk-out beats must be clearly longer than the first two.
- Six new cards generated first time and on style: door release, headset, chocks, wands, shadow, overhead panel. Two returned at the wrong aspect and were cropped rather than squashed — `card-shadow` came back portrait 1024x1536, and its top crop now carries the standing-alone beat. The headset card is shelved unused in `art-source` after the pacing correction.
- **The ident gag was measured before being fixed:** 6 distinct poses over 3.22 s (1.9 per second) and a run cycle of 6 frames at 80 ms (12.5 fps). The run choppiness was NOT an artifact of a 12 fps video capture as first assumed; it was genuinely 12.5 fps at source. Twelve in-between drawings across two sheets take the run to 12 frames at 40 ms (25 fps) and the gag to 12 poses (3.7 per second).
- **The cap's flight is no longer animation frames at all.** The airborne pose separated cleanly (opaque row bands 0-12 cap, 42-104 body), so the cap is now its own sprite drawn on an interpolated parabola with continuous rotation over a bare-headed body pose. It moves at the browser's draw rate, which no number of generated frames could match. A test asserts the cap's position and rotation change between samples and that it arcs higher mid-flight than at either end.
- `npm run check` passed ESLint, TypeScript, **416/416 Vitest tests across 33 files**, and the production build. `npm run assets:check` passed at **53 assets and 49 preloads**.
- Evidence: `preview-renders/tmb2-intro-overhaul/ident-hat-flip-30fps.mp4` (ident only, 30 fps) and the full-length render with the real track.

## 2026-08-20 Intro re-timed around the vocal at 18 s

- The owner placed the "standing there alone" lyric near 18 s and asked for the doors to open onto it. Re-measured at 0.25 s resolution, the arrangement thins from 15.25 s to 18.0 s — buckets at -30.4, -32.3, -29.5 and -28.8 dB against roughly -21 dB either side, with a downbeat at 18.0. That is a sparse vocal passage. An earlier measurement using 1.5 s rolling averages had pointed at 30.5 s instead; averaging over a wider window smoothed this passage away and favoured a uniformly quiet stretch. The owner's ear was right and the first measurement was the wrong instrument for the question.
- Surfaced the arithmetic rather than silently choosing: the ground act runs 7.512 to 42.84, which is 35.3 s fixed at both ends by measured accents. It holds 19 images, so the ceiling is 1.86 s per shot. "Slow it down dramatically" and "don't shelve anything" cannot both hold at once.
- Resolution, agreed with the owner: an uneven shape rather than a uniform speed. The ritual and suit-up cut fast against the busy arrangement, everything stops at the doors for the vocal, and the walk out to the aircraft plays long. Measured result: **1.28 s per shot before the doors over 9 shots, 2.31 s after over 10 shots**, with a 2.42 s hold on the doorway silhouette across the vocal and a 7.44 s walk.
- New `ramp` scene carries the chocks and the wands at 2.4 s each; the shadow card carries the standing-alone beat at 21 s. Nothing was shelved.
- **A mistake worth recording:** restoring the four cards with `git checkout --` on four files reverted them to HEAD, silently discarding this session's edits to `introAssets.ts`, `build-intro-manifest.mjs`, `deploy-scramble-intro.py` and `intro-asset-contract.test.mjs` — the sprite registrations, the 12-frame run packing, the manifest preloads and the ident-geometry contract. All four were rebuilt by hand and verified against the suites. A targeted edit would have been the right tool.
- `npm run check` passed ESLint, TypeScript, **418/418 Vitest tests across 33 files**, and the production build. `npm run assets:check` passed at 63 assets and 49 preloads.

## 2026-08-20 Root cause: the render pipeline could silently lie about timing

- Forensic frame extraction from the delivered `intro-slowed-2026-08-20.mp4` proved it did not show the source timeline at all: the entire 53 s story played in the first ~14 s of video (doors at t=9, walk at t=12, takeoff at t=14) and the title over the right seat sat frozen for the remaining ~37 s — exactly the "rapidly going through and freezing the last scene" the owner reported. The slowed timeline had never actually been seen.
- Root cause: the render harness scrubbed `audio.currentTime` and trusted the result. If `audio.play()` failed or was interrupted in the headless browser, the intro runtime silently entered its wall-clock fallback mode, where the rAF tick recomputes time from real elapsed time and overwrites every scrubbed position. Because a captured frame takes several times longer than 1/30 s of real time, the animation raced ahead of the video timeline and then held its final frame. The live game is unaffected — fallback runs at 1x there — only renders could lie, and intermittently, which is why several earlier renders were honest and this one was not.
- Fix: a verified render harness (`render-verified.mjs`). It launches with `--autoplay-policy=no-user-gesture-required`, refuses to start when the runtime reports the audio fallback ("continuing without sound"), and asserts on every frame that the canvas `data-time` matches the requested scrub time within 50 ms, aborting rather than producing a lying video. Renders now fail loudly instead of misleading.
- Two genuine timeline nits from the honest cut table were fixed alongside: the door-release card flashed for 0.6 s (doorsParting moved 18.6 → 19.2, giving the release a 1.2 s beat), and the departure plate was truly static for the 2.3 s before throttles-up (the runway lights now idle-crawl, reading as the slow roll into position).
- `npm run check` 417/417 across 33 files.

## 2026-08-20 Verified render pipeline: the full diagnosis and the honest video

- The drift was reproduced and instrumented rather than re-tuned around. A `play()`-tracing probe showed nothing was restarting playback; per-frame verification then caught the runtime reporting `data-audio-failed=true` with **`mediaError=3` (MEDIA_ERR_DECODE) at t≈6.7 s, every session**. Chromium's MP3 decoder dies when scrubbed rapidly across that position in the track; the element fires `error`, the app correctly enters its wall-clock fallback, and every subsequent scrubbed frame renders the wrong time. The live game never seeks, so players are unaffected — only scrub-rendering could lie, intermittently before today and deterministically now.
- A WAV substitute served by route interception refused to land seeks at all. Final fix: the render harness **puppets the media element** — `HTMLMediaElement.currentTime` becomes a plain variable via an init-script property override, `play()` resolves immediately — so the app runs its genuine media-mode code path against an exact clock with no decoder involved. The harness asserts `data-time` and `data-audio-failed` on every frame and recycles the session on any degradation.
- `GameIntro.tsx` now exposes `data-audio-failed` on the intro section so harnesses and tests can assert the runtime's audio mode directly.
- Result: all 1591 frames rendered in one session with every frame verified, and the delivered `intro-verified-2026-08-20.mp4` was then independently frame-extracted at 18 timestamps — every one matches its expected scene, boots at 9 s through the title at 51.5 s.
- `npm run check` 417/417 across 33 files; `git diff --check` clean.

## 2026-08-20 The reading pile, the gates on the vocal, and the animated pick-up

- The gate opening replaced the release-lever insert on the 18 s "standing there alone" downbeat, at the owner's direction; the leaves now grind open around the silhouette through the whole vocal passage.
- The logbook beat became a four-stage animated story at the owner's direction: the reading pile (the Isaacson Musk biography, redrawn from the real cover the owner supplied — black jacket, face filling the frame, steepled fingers — plus two Reacher paperbacks), the mid-sweep, the hand on the bare log, and the log lifted in the hand. Wave S14 took three generations (the jacket design was guessed wrong twice before asking for the real cover); Wave S15's two motion frames landed first try as next-frame deltas.
- A new runtime `label` frame kind letters every cover — ELON MUSK, REACHER, LEE CHILD, FLIGHT LOG — because the pack forbids generated text. All positions measured off 5 px zoom grids of the deployed 320x224 cards after eyeballed placement missed by 6-10 px; the lift frame's lettering was measured separately for the raised cover. No labels ride the sweep frame, whose covers are mid-slide.
- `npm run check` 418/418 across 33 files; asset contract 65 assets / 45 preloads. Proofs: `preview-renders/tmb2-intro-overhaul/logbook-four-stages.png` and the verified full render.

## 2026-08-18 Scramble round 3 — hat unified in gold, montage reordered for continuity

- Owner gate round 2 continued: the captain's hat differed across scenes (flip cards silver-trimmed, watch card wearing an invented cap, shades/sprites gold-banded) and the trim must be gold; separately, the watch scene had to follow the hat scene, since it shows the hat being worn. Wave S5 (5 delta generations) unified every hat appearance on the canonical design — game-hat shape, gold braided chin cord, gold oak-leaf visor spray, red-ringed badge with gold wings — with the watch card's badge needing a second targeted delta that passed the flip card in as the badge reference. The suit-up montage was reordered: cap flip opens on the 14.544 accent, then stripes → logbook → wings, and the watch check closes on 24.552 into the doors. Cues renamed to their content (capFlip/logbookSnap/watchCheck), measured values test-locked and unchanged; scene summary and e2e copy updated to match.
- `npm run check` exit 0 (266/266, build clean); `npm run assets:check` 49 hashed / 45 preloads. Reordered montage captured in the browser (8 stills, `preview-renders/tmb2-intro-overhaul/stills-scramble-r3/`); hat congruence verified across all five hat appearances at stage scale.
- Playwright e2e after the reorder: **51 passed, 1 skipped, exit 0** — baseline held. The emblem finale card was then replaced on owner direction ("new emblem, get rid of the key"): a transparent 220×94 winged-globe sprite in the film's design language at the same asset path, verified stamped over the rays and contrail in the browser; `npm run check` and assets:check green after the swap (asset-content change only — scene logic, text, and timings untouched). Remaining open: the nacelle-girth soft flag. No push before owner approval.

## 2026-08-18 Scramble round 2 — owner punch list repaired end to end

- Owner gate round 1 verdict: "decent, but room for a lot of improvement," with nine notes, plus two mid-wave directions (cut the harness entirely; match the flip cap to the game's captain's hat). All addressed: the ident now runs on new 64 px run/skid/tap sprites (single-sheet cycle generation, legacy 256-cell sheets deleted); the gloves card is replaced by the watch and the harness by the logbook snapping shut on the 19.368 click (a deliberate foreshadow of the DC-9 Final Flight Log chapter); the cap flip is a three-frame action using the game's actual captain's hat as an image reference; the walk is a new 48 px cycle at a stride-matched pace; the case-shut and shades cards are exact-framing deltas (shut latches, blond temples); and the takeoff was restaged — the jet recedes down the runway through 52/36/26 px pre-rendered sizes, rotates off the painted horizon with exhaust, the overhead pass sweeps up-right through 160/320 px (the first build's pass flew against the sprite's attitude), and a 48 px silhouette climbs out riding the contrail tip.
- `npm run check` exit 0 (ESLint after one no-useless-assignment fix, TypeScript, 266/266 Vitest, production build); `npm run assets:check` passed — 49 hashed assets, 45 preloads, hash-bound list derived from `introAssets.ts`. Round-2 browser proof: 19 stills at the changed moments, production build, clock-driven — `preview-renders/tmb2-intro-overhaul/stills-scramble-r2/`.
- Open at the owner gate: the emblem finale card still carries the retired key art (regenerate vs keep as callback), and the S2 nacelle-girth soft flag. Playwright e2e re-run after the round-2 integration: **51 passed, 1 skipped, 17.1 m, exit 0** — baseline held. No push before owner approval.

## 2026-08-18 Scramble intro runtime — new design implemented, suites green, owner gate open

- The owner retired the duffel-and-key chase after its structural failure was diagnosed (the bag was painted into the background plate — immobile, out of scale, no contact point), reviewed three new designs, chose the launch-sequence "Scramble", approved its full-length greybox animatic, and iterated the generated assets through four waves (36 accepted generations across S0 anchors, S1 plates, S2 cards, S3 sprites, with owner-directed fixes: Northwest livery, modern flight case, landing gear, blond photo pair, lit instrument state). Plan `plans/0031-ink-and-altitude-intro.md`; prompts, attempts, and per-asset evidence in `asset-reports/scramble-intro-prompt-pack.md`.
- Runtime replaced wholesale on the same measured 53.04 s track: `introMusicCues.ts` renamed to the Scramble cue set with the measured values test-locked so a rename can never move an accent, and grid-derived cues asserted against the 0.72 s beat grid; `introConfig.ts` carries 13 scenes whose boundaries sit exactly on cues; `introAnimation.ts` and `introRenderer.ts` rewritten (beat-locked card cuts, two-state reveals for the floodlight slam and instrument wake, sliding door leaves over the backlit silhouette, runtime nameplate lettering over the generated blank plate, beacon/strobe/exhaust/contrail/runway-light FX, a jet actor that swaps pre-rendered 80/160/320 px sprites so scales stay whole, 1 px integer roll rumble, SEGA hitstop on the jet pass). The 0–6 s ident is kept verbatim; the key mascot is fully retired and the Start handoff now zooms through the emblem.
- Pixel-grid invariants held and extended: the whole-timeline sweep asserts integer scales for both Pop T and the jet; camera offsets stay integers; zoom rests at exactly 1 with the identity ceiling moved 0.15 → 0.2 for the montage's extra accent punches (held zooms remain structurally impossible). Sprite quality was verified by measurement before integration: zero chroma spill on all 11 sprite files, walk-cycle feet locked to one baseline row with ±0.7 px centroid drift, and every sprite exactly one connected component after alpha hardening (now built into `tools/assets/normalise-scramble-sprite.py`).
- `npm run check` exit 0: ESLint, TypeScript, 266/266 Vitest across 25 files, production build. `npm run assets:check` passed — 54 hashed assets, all 42 runtime images hash-bound through the manifest preload (builder list now derived from `introAssets.ts`). `npx playwright test --project=chromium`: **51 passed, 1 skipped, 17.1 m, exit 0**, identical to the pre-rewrite baseline, with the spec's scene table and reduced-motion pose checks evolved to the new scenes.
- Real-browser proof against the production build with the clock-driven method: 29 story captures plus reduced-motion and 375/768 viewport stills, zero page errors — `preview-renders/tmb2-intro-overhaul/stills-scramble/` and `scramble-browser-proof-sheet.png`. Verified in-browser: the lettered nameplate, the row-slam mid-reveal, the instrument wipe mid-wake, the walk sprite on the tarmac, runway FX over the bare plate, and the hitstop-frozen pass.
- Test evolutions recorded, never weakened; one guard consciously narrowed: the word "cockpit" left the scene-copy regex because the insert shots are cockpit content by design — every reward-protection term stays.
- Open at the owner gate: the kept `emblem-finale.png` card is the retired design's art (old-style Pop T holding the golden key) and now reads incoherent as the Scramble title card — regenerate or keep as a callback, owner's call. Plus the two soft S2 flags (case-shut reframe, nacelle girth). No push before owner approval.

## 2026-08-17 Pixel-safe punch camera — intro pixel-exact on 93.3% of frames

- The owner asked for the fractional punch-camera zoom to be scoped, then approved the change with the Pop T contract amended first. Scoping measurement, over 5305 frames sampled at 100 Hz: the camera was doing two unrelated jobs. Nine scenes each held a constant fractional zoom as a framing choice, accounting for 61.5% of frames with no motion at all; another 27.4% was a slow ease toward that baseline; only 11.1% was punch. Per-frame screen movement of a fixed world point measured 0.02–0.36 px on average — sub-pixel drift nobody perceives — while resampling the whole stage continuously. The runway's tracking camera swept its focal 128 px to move the world 18.3 px across a six-second scene.
- Landed: all nine held baselines retired to 1.0 (`runway` 1.14, `duffel` and `final-pursuit` 1.10, `ballpark`, `city-finance` and `sky` 1.08, `tmb2-ident` and `catch` 1.06, `key-escape` 1.02/1.04); a new `punchZoom` helper with a 0.02 dead zone, so zoom cannot structurally be lifted by anything but an accent; and `accentShake` rounded to whole stage pixels. Camera census after the change: 93.0% identity, 0.3% integer shake only, 6.7% (3.6 s) inside a punch envelope — **93.3% pixel exact against 6.4% before**. Punch peaks preserved and relatively stronger, because the same lift now starts from a wider rest: ballpark is a 1.23× push from 1.0 where it was a 1.22× push from 1.08.
- Two deviations from the scope, both driven by measurement. Focal tracking was kept rather than deleted: with the baseline at 1 the focal is inert except while a punch runs, and during a punch it is what aims the push-in at its subject, so the drift the scope objected to was already removed by retiring the zoom. And re-staging was one line rather than nine scenes: actors sit near their focals, so the apparent shift from the widened framing is 1–7 px, and all nine scenes were inspected in a real browser and read correctly as staged.
- One genuine staging repair. Overlay bands measured in the live page, in stage rows: the Press Start button occupies 188–195 and the audio controls 204–219, leaving a 9-row gap for a cart that needs 16. The runway cart moved from row 208 to 182, crossing just above the button at Pop T's shin, and the near-miss now reads. The 0028 attempt could only lower the focal, because the held 1.14 zoom pushed the cart further down the frame the more the camera tried to include it.
- Test evolutions recorded, never weakened. `lands a camera punch, flash, or hitstop on every measured accent` asserted `chase.camera.zoom > 1.05` at t=18, which pinned the held runway framing — the thing being retired; it is now `toBe(1)` alongside the existing assertion that the near-miss lifts it, which pins both the rest state and the punch. New test `rests the camera at identity and lifts it only for a punch` sweeps the full timeline asserting integer offsets, `zoom >= 1`, nothing inside the dead zone, and that under 15% of frames carry any lift.
- Pop T contract amended before any frame generation, as the scope required: standing height 92 → 104, pivot (64,112) → (64,120), baseline row 111 → 119, envelope widened to x [5,123] / y [7,127]. With no camera magnification left the art must carry the size; 104 is the tallest standing pose the 128 cell holds while leaving headroom for raised arms, and lands ~9% under the 0028 average apparent size. The contract records a `dependsOn` block so the two number sets are never mixed. Prompt pack and reference images regenerated. `tools/assets/check-popt-frames.py` now reads `envelopeBounds` from the contract instead of duplicating it, and was re-verified in both directions against the amended numbers: exit 3 with 35 failures over the 24 shipped v1 frames (24 orphan-rate, 6 frame-count, 5 baseline), exit 0 with 0 failures on a six-frame synthetic control built to the contract.
- `npm run check` passed ESLint, TypeScript, 267/267 Vitest across 25 files, and the production build. `npm run assets:check` passed, 78 assets / 21 preloads. `npx playwright test --project=chromium` passed 51 with 1 skipped in 16.7 minutes, exit 0 — unchanged from the 0028 and 0029 baselines.
- Real-browser evidence at 1440×900 against the production build with the clock-driven method: eleven scene samples captured with no page errors — ident tap, duffel, exclaim, runway, cart, ballpark, bull, sky, pursuit, grab, emblem. Every scene reads crisper; the ident tap now fits the whole TMB2 wordmark in frame, where the held 1.06 plus punch used to crop its edges. The emblem finale is byte-identical because the card is a screen-space command and was never inside the camera transform.
- Open: the owner visual gate on the re-staged composition, which should be taken together with the 0028 punch review since both concern the same frames. Then plan 0029 resumes at the Wave 0 anchor against the amended contract. No push before owner approval.

## 2026-08-16 Pop T sprite re-authoring opened — draw scale corrected, frames owed

- The owner judged the Pop T sprite the thing dragging the intro down and chose to re-author the asset only, leaving the GameDevStuff pipeline untouched, with frames generated by the owner through ChatGPT Image. Diagnosis measured against the shipped build and recorded in `plans/0029-popt-native-resolution.md`: (1) Pop T was drawn from 256 px sheets with a 2 px art grid at `scale` 1.08–1.18, so one art pixel covered 2.24 stage pixels on a 320×224 stage where everything else draws 1:1 — a horizontal run-length census of `duffel-pull-01` measured 44.8% odd-width runs at 1.12 against 0.0% at 1.0; (2) he is 37×46 art pixels at ~41% of stage height while the key mascot beside him is 84×75 at a smaller on-stage size, a ~5× detail gap; (3) 13.1% of his opaque pixels are orphans against 8.5% for the key, the signature of quantising a generated image.
- Root cause is the sprite contract, not the drawing. The v1 canonical cell 128×128 and pivot (64,112) are the Pixel Sprite Animation Pipeline's documented defaults and were never derived from the intro stage; its validation passed palette, pivot, baseline, and landmark drift while never compositing the sprite on the stage at its real size.
- Fixed in code: `poptActor` now takes scale 1 at all 22 call sites, with the invariant documented on the parameter. New test `keeps Pop T on the stage pixel grid for the whole intro` sweeps all 1327 frames at 25 Hz plus seven reduced-motion samples asserting a whole-number scale ≥ 1. Test evolution recorded: the existing `stages Pop T as the readable comedy lead` assertion `popt.scale >= 1.05` was the assertion that licensed the bug, and was replaced with `popt.scale * clip.frameHeight >= INTRO_STAGE_HEIGHT`, which pins the same intent as an on-stage measurement and does not admit fractional scales.
- Authored for the owner's generation pass: `asset-reports/popt-sprite-contract.json` (v2 contract, every number derived from the stage; 92 px standing height, pivot and palette unchanged, 40 → 55 frames), `asset-reports/popt-frame-prompt-pack.md` (anchor plus 55 pose briefs in three waves), and the reference images under `art-source/intro/tmb2/popt-v2/references/`.
- New gate `tools/assets/check-popt-frames.py` checks canvas size, palette conformance, pose envelope, baseline, silhouette connectivity, and orphan-pixel rate. Proven in both directions: it exits 3 against the 24 shipped v1 frames with 30 failures, and exits 0 against a six-frame synthetic control built to the contract. It is deliberately not wired into `npm run assets:check` yet because it would fail the currently shipped frames.
- `npm run check` passed ESLint, TypeScript, 266/266 Vitest across 25 files, and the production build. The new guard was proven falsifiable by restoring `scale = 1.12` (1 failed / 27 passed) and then restoring the fix (28/28). `npx playwright test --project=chromium` passed 51 with 1 skipped in 16.5 minutes, exit 0, unchanged from the 0028 baseline.
- Real-browser A/B at 1440×900 against the production build with the clock-driven method: Pop T's skin-tone bounding box measures 188×157 screen px before the change and 168×139 after, the 1.13 ratio expected from 1.12 → 1.00. Inspected captures at t=44 and t=47.496 show no layout regression and no page errors; the `pilot-wings` prop, whose offset was tuned to his old height, still reads correctly and was not adjusted. Recorded honestly: an earlier version of this check counted runs of every Pop T palette colour across the whole screenshot and reported ~97% clean for both builds — the backgrounds share those colours, so the check could not fail, and it was discarded in favour of the sprite-level census.
- Open and unresolved, found while validating and deliberately left alone: the plan-0028 punch camera applies a fractional world zoom on 93.5% of the intro (zoom exactly 1 on only 86 of 1327 frames sampled at 25 Hz; reduced motion is identity), which point-samples the entire stage off the pixel grid regardless of sprite scale. It is a larger contributor to the frame reading soft than anything about Pop T, it is not an asset defect, and correcting it changes approved 0028 choreography — so it is recorded as the owner's call. New frames will still be resampled by the camera until it is answered.
- The critical path is now owner generation of the Wave 0 anchor. No push or publication before owner approval.

## 2026-08-15 TMB2 intro SEGA punch pass — owner visual gate open

- The owner judged the 0022 storyboard-fidelity build under par against the Genesis-era SEGA logo-intro reference and approved the plan-0028 direction: a code-only punch pass now, ChatGPT-Image acting frames next, and the plan-0020 ident reopened for a Pop T logo gag. Implemented: a pure-frame punch camera (focal zoom plus deterministic shake offsets applied around the world draw commands), accent flash frames, hitstop that freezes the acting clock at the accent and catches back up continuously, the ident logo gag on the 0.72 s beat grid extrapolated from the measured cues (the 0–6 s ident window is a measured flat pad), and per-accent punches, flashes, and tracking cameras across all eight story scenes. The TMB2 logo bytes are untouched; the key never appears before its 12.696 s duffel burst.
- TDD at each step with recorded RED runs; the ballpark ≤4 px smoothness sweep caught an 8.9 px rejoin jump in the first hitstop design, which was replaced with the continuous catch-up form. Unit suite grew 256 → 265 across 25 files; ESLint, TypeScript, and the production build passed at every commit (`3caf67a`, `48a1f32`, `84b0abd`, `898666a`).
- Real-browser verification at 1440×900 against the production build with the clock-driven method: stills at all sixteen punch/gag moments were captured and inspected; two real defects were found and fixed (the runway camera pushed the crossing cart behind the audio controls; the exclaim red wash drowned the storyboard's red "!"), then re-captured and verified. Stills live under `preview-renders/tmb2-intro-overhaul/stills-sega-punch/`.
- Motion proofs: `intro-proof-sega-punch-1440x900-4fps.webp` (244 frames, PIL-verified non-black at sampled frames) plus two 12 fps punch-window recordings (key-burst/exclaim and emblem stamp). ffmpeg encodes but cannot decode animated webp, so assembly verification used PIL.
- Reduced motion re-verified in a real browser: representative poses with identity camera and no flashes at the ident, exclaim, deflect, and stamp samples. Responsive spot checks passed at 375, 768, and 1440 px. Full Playwright e2e after the punch pass: 51 passed, 1 skipped in 16.9 m (exit 0), including the storyboard fx probes at t=38 and t=50.2. `npm run assets:check` passed (78 assets / 21 preloads) after the acting-frames prompt pack (nine `character-acting` records) was recorded in the ledger with the owner-facing view `asset-reports/tmb2-acting-frames-prompt-pack.md`.
- Open at the owner gate: review of the punch-pass motion proofs and stills, the stamp-vs-eased emblem reveal choice, and owner generation of the priority-1 acting packs plus the still-owed `runway-day-v1` daylight plate. No push or publication before owner approval.

## 2026-08-19 DC-9 owner playtest repairs — the last gauge and the overhead switches

- Owner playtest of the new DC-9 chapter: "better, but the last gauge is not showing up as a clickable option, and the overhead panel needs to be clickable for the switches." Both reproduced and fixed.
- **Overhead switches (the more serious of the two, and latent since the shutdown shipped).** Clicking the APU bus switches — the *first* required step — on the real overhead panel returned "That step comes later." The three shipped hit volumes are 240–460 mm boxes around switches only 70 mm apart, so they overlap heavily and a ray aimed at one switch strikes whichever neighbour is nearer the camera; the battery box sat in front of the APU buses. `separateDc9OverheadHitboxes` now shrinks each collider to a 42 mm volume about the centre the asset gave it. The bound is per-axis, not centre distance: the APU master and battery pivots differ by only 49 mm on their widest axis, which the first attempt at 55 mm missed and the new test caught. Verified in the browser against the real GLB: all three switches now action their own switch, in order, through to the ATP gate.
- **The last gauge.** EPR is the one instrument not on the first-officer panel — it is on the centre pedestal, at the far-left edge of the scan framing — so it clips off the left edge as the window narrows. Measured: at 1024x768 its target sat at x = −25, half off-screen, and at 900 px it was gone. The projected targets are now clamped by their own half-extent so a gauge only partly in frame stays wholly clickable; the gauge currently being asked for additionally falls back to a labelled chip if its projection leaves the view entirely; and the scan panel now leads with the question and the six options, so the last option is never below the fold. Verified at 1024x768: the target moved from x = −25 to x = 8, fully on screen, and answering from the cockpit works.
- Regression coverage added to the existing real-GLB spec rather than paying for another 36 MiB load: the EPR target is asserted fully on screen at both 1024x768 and 1280x720, and the first overhead switch is now actioned by clicking its projected point in the cockpit, with the out-of-order coaching path preserved.
- Off-view fallback proven in the browser: after looking right until the centre pedestal leaves the frame entirely — the owner's exact failure mode — the EPR target switches to `data-projection="fallback"`, renders as a labelled 196x40 chip in the cockpit area, and answers correctly. Before the fix there was nothing to click at all.
- `npm run check` exit 0 (**374 tests**, up from 369); `npm run assets:check` exit 0. Affected Playwright specs re-run against the final build: 4 passed, including the real-GLB staging test carrying both new regression guards.

## 2026-08-19 DC-9 right-seat systems check — the parked cockpit answers the player

- The owner asked for real DC-9 gameplay: push and pull the yoke, work the thrusters, identify gauges. The chapter now opens on **Flight controls — free and correct** (column full aft and forward, wheel both stops, both rudder pedals, thrust levers advanced then closed — eight movements, no failure state, no timer), and completing the sweep is what reveals the route strip clipped to that same yoke. A new **instrument scan** sits between the Home Operations Log and the ceremonial shutdown: six right-seat instruments called in scan order, answerable by clicking the gauge in the cockpit or from a keyboard-reachable list, each correct answer running that instrument's own needle through a power-on self-test. Plan `plans/0032-dc9-right-seat-systems-check.md`.
- **No asset rebuild.** The shipped 36 MiB GLB already exposes every donor draw range as a named node; what it lacks is pivots. Those were measured out of the cleared donor OBJ8 and are rebuilt at runtime as groups above the named nodes, so `public/models/dc9-cockpit.glb` is byte-for-byte unchanged and its owner gate is not reopened. The coordinate mapping was proved first — glTF equals raw X-Plane space — on seven nodes to three decimal places. Values recorded in `art-source/blender/dc9_interaction_map.json` under `flightDeck` and in `asset-reports/dc9-pipeline-proof.md`.
- `npm run check` exit 0: ESLint, TypeScript, **369/369 Vitest across 31 files** (291/27 before), production build. `npm run assets:check` exit 0 including the new DC-9 flight-deck contract, which fails if any of the 23 contract nodes disappears, if an ancestor acquires a rotation/scale/matrix, or if a gauge click target drifts off its own geometry.
- Browser proof, production build against the real GLB at 1440x900: model state `ready`, 18 interaction targets (12 existing + six `dc9.gauge.*`). Control sweep measured as changed pixels against the neutral frame with the HTML panel excluded — column 69,545 px, wheel 35,218 px, pedals 9,815 px, levers 11,506 px — all eight items latched and the route strip appeared. The six gauge targets project onto the real basic-T (airspeed 548,295 · ADI 644,253 · altimeter 742,305 · HSI 645,373 · VSI 817,305 · EPR pair 180,203). With the HTML overlay hidden, the ADI changed 532 px at the top of its excursion and returned to **exactly 0 px** difference from its parked frame.
- Three real defects were found by validation and fixed, not worked around. (1) Every donor key table was being clamped; that is right for a calibrated dial but wrong for a two-key `ANIM_rotate`, which is a linear map — a twenty-degree ADI roll was capped at one degree and a ninety-degree HSI sweep at zero, so the sweeps ran invisibly. Joints now carry an explicit `range` and a test asserts every self-test produces real needle travel. (2) `advanceDc9SelfTests` used the raw frame delta, so one 1.5 s stall swallowed a whole 2.4 s sweep; the step is now clamped so a slow renderer plays the sweep slowly instead of skipping it. (3) `setPointerCapture` ran before the hold started, so a pointer that cannot be captured stopped the control moving; the hold now starts first, capture is best-effort, and drifting off a held button no longer releases it.
- Two of the new e2e specs initially failed against correct code and were corrected rather than the code weakened: one sampled the 80 ms-throttled readout before it had caught up to the levers, and one asserted the final checklist tick — which can never be observed, because latching the last movement ends the stage and unmounts the panel that would show it. The latter now asserts the handoff instead.
- Measurement note for the next person: software rendering runs this cockpit at ~3 fps, which misleads naive browser checks — throttled readouts lag the true control position and screenshots can land entirely outside a short animation. The `data-dc9-self-test` canvas dataset (reporting the live sweep without depending on screenshot timing) and hiding `.dc9-chapter` before capture are what made the numbers above trustworthy.
- Persistence: schema 13 with a forward migration. A pre-13 save that had already passed a stage is not sent back to repeat it — route evidence counts the control check as done, and any shutdown progress counts the scan as done — while a save paused mid-sweep or mid-scan reloads exactly where it was.
- Full Playwright suite: **53 passed, 3 failed, 1 skipped** on the first run — the three failures were the pre-existing DC-9 specs that assumed the old opening (route-record staging, model-failure fallback, and the whole-journey walk-through). All three were updated to the new flow rather than relaxed: the journey test now plays the control sweep and the instrument scan as a player would, and the camera-staging test additionally asserts that the scan keeps the panel framing and projects six gauge targets before the overhead shutdown view. Re-run green, and the whole suite then finished **56 passed, 1 skipped, 0 failed, 18.1 m, exit 0** (57 tests, up from 52 before this work).
- Responsive and reduced motion, measured at 1440x900, 768x1024 and 375x812: no page-level horizontal scroll and zero page errors at any width; the panel becomes a bottom sheet under 900px with the hold buttons stacked one per row and the 3D gauge targets hidden in favour of the list. Under `prefers-reduced-motion: reduce` the controls still travel (full aft in 400 ms) and latch, while the needle self-tests are skipped. One layout fix came out of this pass: the standing "what to do next" instruction was below the fold, and now sits above the controls where it is always visible.
- Open: owner review. Approval gate 1 (DC-9 Final Flight Log opening proof) is reopened because the chapter's opening beat changed. The `GREYBOX` label stays until the owner clears it. No push before owner approval.

## 2026-08-19 Airbus live weather radar and rebuilt storm exterior

Plan: `plans/0033-airbus-live-radar-storm-visuals.md`. Airbus gameplay/presentation only. No Blender source, GLB, asset report, persistence schema, reward, or non-Airbus file changed.

### Live radar

- `deriveAirbusWeatherField` previously took only `{scenario, checkpoint, elapsedSeconds, intensity, seed}` — no aircraft term at all, so **banking the sidestick moved no return and no gap line**. The only player-driven radar change was the scan-range cycle. A new pure `src/game/airbusOwnshipTrack.ts` supplies a heading offset and a closure distance; cells and the gap now rotate by the same offset and close radially.
- Heading needs no new integrator: cross-track is `∫ sin(bank)·0.2 dt` and turn rate is also proportional to `sin(bank)`, so heading is exactly proportional to cross-track travelled since the checkpoint began. Closure does need state, because it depends on thrust, so `trackDistanceNm` joins `StormLineAircraftState`.
- Measured response at Storm Core: turning to a −21° heading swings the gap from −24° to −3° and shifts every cell bearing by the same +21°, with the cell-to-gap geometry unchanged by construction. The WEST answer and the MID range answer are untouched.
- Three defects fixed on the way. (1) `hashSignature` included the gap bearing, so a live gap would have changed the field signature every frame and reset the radar continuously; the signature is now field identity only. (2) A return whose cell rotated out of the ±70° fan could never be repainted and left a permanent ghost at its last bearing; returns outside the fan plus a 6° margin are now dropped. (3) The sweep was advanced with the 12 Hz weather-snapshot clock rather than the live scenario clock, so it stalled on frames where the two throttles disagreed; `shouldResetAirbusWeatherRadar` now takes the live clock explicitly so a lagging snapshot is not read as a retry rewind.

### Storm exterior

- Rebuilt after the owner asked for it to be "really top tier". Cells are convective towers of 15–29 instanced sprites placed on a golden-angle spiral through a tapered cylinder — wide turbulent base, pinched waist, sheared anvil — with a shade ramp from dark rain base to lit anvil, per-instance depth haze, full seeded roll and mirror, and billboarding. Previously 39 flat, never-billboarded cards sharing one material opacity, so near and far cloud were equally solid and a cell at 67° bearing rendered ~40% foreshortened.
- The horizon was 13.9° above eye level in both the sky shader (`direction.y - 0.24`) and the cloud layout (`distance * 0.24`), which parked the entire storm above the windscreen. Both biases are removed; towers now straddle the eye line. The undercast is ray-marched against a virtual deck plane inside the sky shader, which gives a horizon with no extra draw call — an earlier 560-unit undercast disc drew over the entire cockpit.
- Lightning was a `pointLight` only, which `meshBasicMaterial` clouds and a `ShaderMaterial` sky both ignore, gated by `elapsedSeconds % 19 < 0.12` evaluated inside a 12 Hz throttle that usually skipped the window. It is now a pure deterministic multi-stroke envelope sampled every frame (measured: three peaks per strike at 1.00/0.55/0.45, lit 5.9% of the time) driven into the sky uniform, the cloud uniform and the point light together.

### Three silent rendering failures

Each made the scene look wrong with nothing surfaced to the developer, and each was found by measurement, not by looking at screenshots.

1. **Raw `ShaderMaterial` wrote linear colour into an sRGB framebuffer.** It includes neither the tonemapping nor the colour-space chunk while `THREE.Color` converts hex to linear, so `#39464e` displayed as near-black and the whole atmosphere read as a dark void. Fixed with `#include <colorspace_fragment>` in all five fragment shaders.
2. **The cloud instance budget was duplicated and drifted.** The layout emitted up to 300 sprites while the renderer still sized its `InstancedMesh` and instanced attributes for 48, so only the first 48 — the leftmost cells — ever drew, and writes past the `Float32Array` end were silent. One exported constant now feeds both, guarded by a test.
3. **The sky fragment shader never compiled.** `flat` is a reserved interpolation qualifier in GLSL ES 3.0 and was used as a variable name, so the sky sphere rendered nothing and the scene background showed through. Every sky, horizon and undercast change made after that point was dead code. Caught by the existing `expect(consoleErrors).toEqual([])` assertion, not by inspection.

### Deliberate contract changes

- **Cloud budget raised from 48 to 340 sprites**, superseding the figure approved in `plans/0026`. The browser assertion now bounds it both ways (>120 and ≤340) so a silent under-draw fails as loudly as an over-draw. **This wants owner review.**
- **One existing unit assertion was replaced, not relaxed.** `keeps Engine-Out calm but spatially layered` required every cluster above a rising slope, which encoded the 0.24 horizon bias. It now asserts what was actually intended: fair-weather cloud is a shallow layer at and below cruise level, never a tower, and stays under a third of the storm's maximum height.
- `deriveVisibleGapBearing` searched ±12° unpenalised. With a denser sprite field it began choosing a bearing more than 5° from the one the ND prints, breaking the window-agrees-with-instrument contract that the browser suite asserts. The search is now ±4° with a drift penalty, and a unit test sweeps five seeds × five heading offsets × three checkpoints.
- `test.setTimeout` on the one production Storm Line test was raised from 480 s to 900 s. That is a wall-clock budget, not a correctness bound; see the performance note. The real cause of the earlier overrun was a harness race, now fixed: `if (await x.isVisible()) await x.click()` does not retry, so under a slow renderer the flight-controls toggle was skipped and every later hold-control lookup stranded until timeout. Replaced with a retrying `ensureFlightControlsExpanded` helper. No product assertion was weakened.

### Performance

Measured in the Playwright environment, which reports `SwiftShader` — a CPU rasteriser, not a GPU. The whole scene runs there at ~0.93 fps; hiding the entire atmosphere group gives 1.06 fps, so the weather is ~12% of frame time and the cockpit GLB dominates. Sweeping the cloud budget from 20 to 303 sprites moved the frame rate by less than 0.1 fps, so sprite count is not the constraint. Cells beyond ±62° of the nose are not built at all. **No GPU hardware measurement was taken, so no claim is made about real-device frame rate.**

### Results

- `npm run check`: ESLint, TypeScript, **405/405 Vitest across 32 files** (377/31 before), production build — all pass. `npm run assets:check` passes. `git diff --check` clean.
- Browser: `PLAYWRIGHT_PORT=4179 npx playwright test e2e/airbus-storm-line.spec.ts e2e/airbus-engine-out.spec.ts` → **12/12 passed in 9.3 minutes** against the real 38 MiB Airbus GLB, including both production-GLB tests and their zero-console-error assertions, which is what proves every shader compiles.
- New browser coverage in the Storm Line production test: holding Bank left drives `data-airbus-ownship-heading` negative and moves `data-airbus-weather-gap-bearing` in the matching direction, the ND gap and the world gap agree within 2°, the radar keeps painting returns through the turn, and the radar reset count stays ≤2 — the guard against a live gap bearing re-entering the field signature.
- Captures inspected at 1440×900, 768 and 375 px, plus a reduced-motion run: weather present at every width; reduced motion keeps the full cloud field while suppressing rain streaks and lightning.

## 2026-08-19 Airbus cockpit PFD bank-sign correction

- Owner feedback isolated a second sign inversion on the cockpit screen: both `drawPfd` and `drawEngineOutPfd` used `context.rotate(-bank)`, while the corrected Storm Line windshield path used the captain-control sign. Both PFD renderers now use the shared `airbusPfdHorizonRollRadians` conversion; the simulator input and aircraft physics were not changed.
- TDD red: the new PFD-sign test failed because the conversion did not exist. Green focused run: `src/scenes/airbusStormVisuals.test.ts` and `src/scenes/airbusWeatherRadar.test.ts` passed **15/15**.
- Production proof: `PLAYWRIGHT_PORT=4192 npx playwright test e2e/airbus-storm-line.spec.ts -g "production Airbus GLB renders Storm Line" --workers=1` passed **1/1 in 5.9 minutes** against the real Airbus GLB. It verifies Bank left and Bank right on the windshield and cockpit PFD after a neutral persisted reload, plus live radar returns, pause/resume, retry, and no console errors.
- Final repository check: `npm run check` passed lint, typecheck, **377/377 Vitest tests**, and build; `git diff --check` remains clean. No Blender source, GLB, or asset bytes changed.

## 2026-08-19 Airbus Storm Line bank and live-radar visual repair

- Corrected the Storm Line atmosphere adapter so positive aircraft bank (Bank right) produces positive horizon roll and negative bank (Bank left) produces negative roll. The PFD/game input contract remains unchanged; no GLB or Blender source was edited.
- Moved the ND radar fan from the lower clipped band into the readable upper portion of the captain display, while preserving the shared weather-field signature, sweep timing, bearing projection, range filtering, precipitation colors, gap line, and reduced-motion behavior. The runtime now exposes the selected-range visible-return count for browser evidence.
- TDD red: the new bank-direction test failed with the old inverted sign; the new radar display-band test failed before the geometry contract existed. Green focused tests: `npm test -- --run src/scenes/airbusStormVisuals.test.ts` (3/3) and `npm test -- --run src/scenes/airbusWeatherRadar.test.ts` (11/11).
- Browser proof: `PLAYWRIGHT_PORT=4187 npx playwright test e2e/airbus-storm-line.spec.ts -g "production Airbus GLB renders Storm Line" --workers=1` passed **1/1 in 5.8 minutes** against the rebuilt production GLB. It verified both signed bank directions, a nonzero selected-range radar return count, pause/resume, checkpoint retry, and no console errors. The corrected 1440×900 capture was inspected at `/tmp/airbus-storm-core-weather-radar-1440.png` and now shows the radar fan in-frame.
- An initial browser attempt reused a stale 4173 preview and a later attempt exposed only a test-harness control-toggle assumption; both were repaired without weakening product assertions. `playwright.config.ts` now accepts `PLAYWRIGHT_PORT` for deterministic local preview proof.

## 2026-08-19 Airbus active-simulator restart control

- Added a visible `Restart` button to the active Storm Line and Engine-Out top bars. It reuses the existing confirmed full-game reset, while `Retry this checkpoint/stage` remains local recovery and Hub `Replay` remains scenario-only replay.
- Added browser regressions for both active scenarios. The tests verify the button is visible and that accepting its confirmation returns to the opening **Start Game** screen.
- TDD red run: both new tests failed because the active HUDs had no `Restart` button. Green run: both passed. The focused non-production Airbus suites passed **10/10** with the new coverage, including pause/retry, keyboard/gamepad, and responsive 375/768 checks.
- `npm run check` passed ESLint, TypeScript, **374/374 Vitest tests**, and the production build. `git diff --check` passed. No Blender source, GLB, asset report, persistence schema, reward, or non-Airbus implementation changed.

## 2026-07-31 Airbus PR browser-smoke and asset-contract repair

- GitHub Actions run `30662072268` first cleared checkout and quality after CI was made independent of exhausted Git LFS bandwidth, then exposed six real Playwright failures. Four production-browser failures traced to the committed `airbus-captain.glb` missing the display, control-pivot, and Storm Flight camera nodes already required by the branch runtime. Two smoke failures traced to obsolete expectations that five-card qualification still completed Airbus by itself.
- Rebuilt the authoritative Airbus source with Blender 5.1.2 through `npm run asset:airbus`; no GLB was hand-edited. The deployable model is 39,884,100 bytes at SHA-256 `0a6c8aeb1e1fdbfc85db01becb812ca0c3b7810208d03fba65f26c4fa4306251`. It exports 164 selected objects and 163 `game_id` nodes, including all three live display surfaces, both nested sidestick pivots, the paired-thrust pivot, and the raised Storm Flight camera. `npm run asset:airbus:promote-gate` and runtime-gate validation passed.
- Updated the browser cache key to `storm-flight-0a6c8aeb`, made the model-failure route include query strings, and repaired the journey fixture so qualification opens the Simulator Hub while only completed Storm Line, Engine-Out, and all four schema-12 workload tasks open `POP T CAPTAIN MODE COMPLETE`.
- Exact failed-case reruns passed: reordered journey and card recovery 2/2; production A320 load/placement 1/1 in 1.5 minutes; Engine-Out live displays/control response 1/1 in 2.5 minutes; ND/ECAM real-mesh interaction and drag rejection 1/1 in 2.6 minutes; Storm Line production displays/controls/responsive views 1/1 in 4.5 minutes; and model-load failure/retry 1/1.
- `npm run check` passed ESLint, TypeScript, 24 Vitest files / 238 tests, and the production build. `npm run assets:check`, `npm run pipeline:evals` (6/6), and `git diff --check` passed. Existing imported-source scale/metadata notices and informational unused-UV/empty-node glTF notices remain recorded; the validators reported no Airbus glTF errors or warnings.
- No Tesla/Model Y, Flight Mode, reward, locker, DC-9, or Mars implementation file changed in this repair. Owner play/visual approval remains a separate gate from CI correctness.

## 2026-07-30 Airbus interactive captain workload — owner visual gate open

- Added four required-but-forgiving in-flight captain tasks after the mandatory five-card qualification: fictional ND range `MID`, western weather-gap confirmation, upper-ECAM training-event acknowledgement, and right-side SAFE RETURN selection. Every task works through the Blender-authored cockpit display and an equivalent native HTML button. Wrong choices increase only task-local coaching; unfinished tasks hold the next stable simulator boundary without failing the flight or erasing progress.
- Schema 12 stores task completion, task-local attempts, scan range, and the last weather/Safe Return selection. Focused migration coverage proves schema 11 upgrades, corrupt schema 12 data cannot bypass progression, completed tasks survive retry/reload, and explicit replay resets only the selected scenario.
- The captain ND now renders fictional `RANGE 20`, `RANGE 40`, and `RANGE 80` views with range-filtered returns, cyan active outlines, amber wrong selections, and green confirmations. The upper ECAM renders `ACK REQUIRED` and `TRAINING EVENT ACKNOWLEDGED`. All screens retain `SIM — NON OPERATIONAL`.
- A dedicated display raycaster targets only the existing captain ND and upper ECAM surfaces while the relevant task is active. A pointer gesture must move less than six pixels to dispatch, so camera drags do not accidentally answer a task. The real-GLB workload test proved a 12-pixel ND drag did nothing, then completed the ND and ECAM tasks through actual mesh clicks. Final west-sector and right-corridor mesh hits were also exercised in the connected production Brave session; the canvas reported exact `selectWeatherSector/west` and `selectSafeReturn/right` actions and schema 12 stored both confirmations.
- `npm run check` passed full lint, TypeScript, 238/238 Vitest tests, and the production build. `npm run assets:check` passed with the existing glTF informational notices. The focused workload suite passed 4/4 Chromium cases in 3.9 minutes; the Engine-Out suite passed 5/5 in 3.1 minutes after its diversion fixture was updated to make the newly required right-corridor decision.
- The Storm Line suite passed all four native cases. Its production-GLB case was externally terminated with exit 143 three times, including an isolated debug run, before returning an assertion result. A later Playwright sector-proof rerun was terminated by the same external browser cleanup, so the final two physical-sector checks were completed against the already-open Brave production session instead. The terminated cases are not recorded as passes. The overlapping production boundary is covered by the earlier green real-GLB workload case plus the exact live Brave ND-sector actions.
- Inspected production captures are tracked under `preview-renders/airbus-workload/`: Storm Entry `RANGE 40`, Storm Core west-gap confirmation, Engine Recognition acknowledgement, Engine Diversion right SAFE RETURN, and native 375/768/1440 layouts. The first 768 capture exposed a topbar/task/instrument overlap; the tablet topbar was compacted and the task/instrument row moved below it. The final geometry test proves no horizontal overflow or overlap among the topbar, task, instrument mirror, and control deck at all three widths.
- No Blender source, deployable GLB, Tesla/Model Y, Flight Mode, reward, locker, DC-9, or Mars implementation was changed for this workload milestone. Owner play/visual approval remains open.

- Tesla/Model Y gameplay and assets were not changed by this milestone. Vercel preview `dpl_8ueJ8NdvyWcJTx2FBom8vcpPMggi` is `READY` at `https://cockpit-escape-room-iztt8224x-ottoagent007-gmailcoms-projects.vercel.app`; authenticated checks returned HTTP 200 for the 581-byte app shell and 39,884,060-byte Airbus GLB. The preview retains team authentication because the disconnected Vercel app could not issue a temporary public share URL.

## 2026-07-29 Airbus Storm Line simulator — owner visual gate open

- Evolved Airbus A320 Pop T Captain Mode into the 2:45 **Storm Line**
  fictional simulator. Players manually control pitch, bank, and paired thrust,
  choose the safer western corridor, recover through checkpoint-local retries,
  and earn Calm Control, Weather Judgment, and Energy Management traits.
  Keyboard, standard gamepad, native HTML hold controls, pause, opt-in
  soundscape, reduced motion, reload, no-WebGL fallback, and the retained
  skippable five-card familiarization are covered. Existing completion and
  reward handoff behavior is preserved.
- Persistence is schema v9. Focused unit coverage proves fixed-step
  determinism, storm progression, corridor choice, control/energy failures,
  checkpoint recovery, traits, v8 migration, corrupt-v9 normalization, and
  preservation of already-completed Airbus/reward progress.
- Rebuilt the authoritative Blender 5.1.2 source and deployable Airbus GLB with
  three semantic PFD/ND/ECAM display surfaces, nested captain sidestick
  roll/pitch pivots, and one paired-thrust pivot. The accepted GLB is
  39,883,148 bytes at SHA-256
  `9e747fcdf36cbf6fbac475997423d3805bd6681a2be316d14523daface29b82c`;
  it contains 163 selected objects, 162 `game_id` nodes, 13 materials, and 10
  textures. No destructive optimization was used.
- The first actual-browser visual gate correctly rejected an export whose new
  display/control nodes inherited stale world matrices and appeared at the
  origin. Updating Blender's view layer before reparenting repaired the source
  cause. A later 375 px capture exposed viewer tools covering Decrease thrust,
  and the 1280×720 smoke path exposed a status-dock/drop-zone pointer overlap;
  both layout defects were repaired and their focused browser paths passed.
- Inspected actual-browser captures from the production GLB are tracked at
  `preview-renders/storm-line/airbus-storm-line-{1440,768,375}.png`. The final
  images show live cockpit-mounted PFD/ND/ECAM graphics, an unobstructed control
  deck, and preserved captain-seat composition.
- `BLENDER_BIN=/home/user1/.local/bin/blender BLENDER_EXPECTED_VERSION=5.1 npm
  run asset:airbus` passed source preparation, validation, preview rendering,
  export, and glTF inspection. `npm run asset:airbus:promote-gate`,
  `npm run assets:check`, and `npm run pipeline:evals` passed. `npm run check`
  passed ESLint, TypeScript, 138/138 Vitest tests, and the production build.
- Bounded Chromium runs account for all 40 selected cases: Airbus Storm Line
  3/3, locker 6/6, reward 6/6, viewer controls 3/3, and smoke 22/22 with its
  capture-only owner-evidence case intentionally skipped. A monolithic attempt
  was externally terminated after seven green cases without an assertion
  failure; the slower real-asset cases and every remaining case passed in
  bounded runs. The one genuine smoke failure was reproduced, repaired, and
  passed on an exact fresh-build rerun.
- The branch is `agent/airbus-gameplay-evolution`, created from
  `origin/main` commit `7252c2c`. No Tesla/Model Y implementation or asset file
  is part of this milestone.
- Vercel preview deployment `dpl_Cqcac6J4JoyBbEtEKdQgYoN34aQM` reached
  `READY` at
  `https://cockpit-escape-room-mg2122811-ottoagent007-gmailcoms-projects.vercel.app`.
  Authenticated requests returned HTTP 200 for the app and Airbus GLB; the
  deployed model is 39,883,148 bytes and its SHA-256 exactly matches local.
  The connected share-link helper returned 403 for this protected deployment,
  so owner access remains subject to Vercel authentication. Owner visual/play
  approval remains open.


## 2026-07-30 Airbus Simulator Hub and Engine-Out Handling

- The mandatory five-card Airbus qualification now opens a two-card Simulator Hub. Storm Line is ready first; completing it returns to the Hub and unlocks Engine-Out Handling without completing Airbus. Engine-Out completion records its debrief traits and completes Airbus while the existing reward remains locked until the player explicitly continues.
- Engine-Out is a deliberate, fictional, non-operational cruise-training exercise with deterministic Recognition, Stabilization, and Diversion stages. Pitch, bank, paired thrust, and directional balance share one normalized keyboard/gamepad/native-control contract. Five cumulative unsafe seconds retry only the active stage, and replay starts from the opening checkpoint while preserving best traits.
- Schema 11 migration preserves old completed/reward saves, keeps both scenarios replayable, and safely normalizes corrupt Engine-Out progress without erasing qualification or completed Storm progress. A browser-discovered regression now proves an in-progress Engine-Out reload restores the focused captain camera.
- The production Airbus cockpit renders scenario-aware PFD, ND, and ECAM screens inside their physical bezels, live sidestick/thrust response, restrained heading/bank motion, and a SAFE RETURN corridor that appears outside the windshield only during Diversion. All operational-looking copy remains explicitly simulator/training-only.
- `npm run check` passed ESLint, TypeScript, 195/195 Vitest tests across 20 files, and the production Vite build. `npm run assets:check` passed the current deployable assets, and `git diff --check` passed.
- `npx playwright test e2e/airbus-storm-line.spec.ts --project=chromium` passed 5/5 in 2.3 minutes. `npx playwright test e2e/airbus-engine-out.spec.ts --project=chromium` passed its four then-current cases in 2.5 minutes, including the real 38 MiB Airbus GLB; the subsequently added clock-controlled Diversion completion case passed 1/1 in 17.5 seconds.
- Browser coverage proves qualification gating, Hub unlocks, keyboard directional response, gamepad normalization, native controls, pause/resume, focused failure/retry, durable reload, reduced motion, full Diversion completion, and no early reward unlock. The 375 px geometry gate verifies the instructor panel, telemetry, viewer tools, and control deck do not overlap and every hold control stays inside the viewport.
- Inspected 1440×900 owner-gate evidence is tracked at `preview-renders/airbus-scenarios/airbus-simulator-hub-1440.png`, `airbus-engine-out-briefing-1440.png`, and `airbus-engine-out-recognition-1440.png`. Inspected 768×900 and 375×812 captures remain local validation evidence. The milestone is automated-check complete and awaits owner visual approval.
- Tesla/Model Y gameplay and assets were not changed by this milestone. No Vercel preview was published.

## 2026-07-27 Legacy Hangar visibility, source replacement, and Replay — owner approved

- Replaced the featureless procedural hangar walls with the owner-selected
  Sketchfab `Hangar` source by nermin under CC BY 4.0. The exact 8,276,403-byte
  archive is preserved at SHA-256
  `8ec631f27e40f6f1f3ac3448c96374c315a4874f2c8e4bdbe307f284fdf6e1fe`;
  license, creator, source URL, geometry, materials, textures, four inspection
  views, and normalization evidence are recorded in
  `asset-reports/model-y-hangar-source-intake.json`.
- The source is a closed Quonset exterior. The first 17 m interior attempt
  intersected the diagonal camera, so the intact shell is scaled to 24 m wide
  and 34.3 m long around the car, apron, lights, and desktop/narrow camera
  family. Seven source materials are deterministically remapped into one 2048
  atlas. The runtime keeps all 9,640 hangar triangles while the complete reward
  remains within budget at 215,212 triangles, six materials, and 20 draw calls.
- The Blender master is 22,082,575 bytes at SHA-256
  `6aee4a6694f025779aa11b61ba2e9b6816d844d2ea7a3756c45dd96a45455e1a`.
  The deployable GLB is 22,873,044 bytes at SHA-256
  `53b51f9a4cb600e0487eeb3268795ea59a8f93d3699a6401a10e950d5c94d7a7`.
  Blender source validation passed with the five expected stowed-pivot scale
  warnings; glTF validation and reimport passed.
- Flight Mode wing and stabilizer panels now use a red-dominant metallic
  finish, while fan housings, rotors, hinges, and concealed mechanisms remain
  dark. Desktop rendering uses a procedural showroom environment plus a
  rebalanced key/fill setup and narrower text scrim; no HDR or production
  dependency was added.
- Replay now resets and restarts the clamped Blender `AnimationAction` before
  the new clock seeks from zero. The regression requires stowed pose after
  Replay and deployed pose at `11.500` after the second completion.
  Reduced-motion presentation remains immediately deployed and no longer
  offers an inert Replay control.
- The focused contract test passed 6/6. The first real-browser run exposed a
  production-preview readiness timeout for the new 22.9 MB GLB; instrumented
  Chromium proved HTTP 200, exact 22,873,044-byte delivery, no page error, and
  ready state at about four seconds. Real-model readiness assertions now allow
  15 seconds without weakening pose or interaction checks.
- The evidence run also exposed a pointer-actionability race on the second Skip
  while the real-time 11.5-second control was being removed. The final proof no
  longer skips the Replay: it observes stowed pose and then waits for the second
  run to reach its natural `11.500` deployed completion. The six-case reward
  file passed in 1.2 minutes.
- Broad validation passed: `npm run check` (lint, typecheck, 125/125 unit tests,
  production build), `npm run assets:check`, 6/6 pipeline evaluations, and
  `git diff --check`. The complete browser matrix passed all 36 executable
  cases, with its one capture-only case intentionally skipped. Because the
  command harness sends SIGTERM to long foreground jobs, identical serial
  Playwright settings were split into bounded groups; the isolated 42 MB locker
  and DC-9 model cases passed in 2.0 and 2.1 minutes.
- Fresh actual-browser evidence is tracked at
  `preview-renders/model-y-reward/{1440-static-reveal,1440-flight-mode-final,768-flight-mode-final,375-flight-mode-final}.png`.
  The vehicle, `POP T` plate, selected hangar interior, and red Flight Mode
  surfaces are readable. The owner approved the composition after both white
  decorative floor guide meshes were removed; the asset contract now rejects
  either guide node if it returns.

## 2026-07-26 TMB2 Productions approved-logo ident — owner visual gate open

- Owner follow-up: reduced only the generated `PRODUCTIONS` caption to 50% in
  both axes. Its alpha bounds changed from 131x15 at
  `[95,164,226,179]` to 66x8 at `[127,168,193,176]`; its gold/shadow
  treatment, center, fade timing, approved TMB2 artwork, and all other intro
  behavior remain unchanged. The new 642-byte caption SHA-256 is
  `d50b44997a07f0dc1f7d1aacdae49d4193b240bfcae3f7c9eff9d5428564e2fc`.
- The alpha-bounds regression failed against the prior committed caption, then
  passed after the one-pixel cell/tracking rebuild. The final probe decodes the
  RGBA PNG with Node built-ins, so clean GitHub quality runners do not require
  an undeclared Pillow installation. `npm run assets:check` passed the
  unchanged 74-asset/17-preload contract. Fresh-build Chromium capture passed,
  as did the three focused request/retry/reduced-motion checks. All four
  responsive captures were regenerated and inspected with the half-size
  caption present, centered, readable, and clear of controls.
- PR #54's pre-follow-up `browser-smoke` run exposed a pre-existing Model Y
  reward test race that also failed on the unchanged `main` merge run. The test
  tried a Playwright pointer click while the real-time Skip control was being
  removed, then required Replay to be observed only during its first
  1.2-second stage. The repair uses the already-focused keyboard path for Skip
  and Replay, requires the replay clock to return below five seconds, and
  accepts any active replay stage while still requiring the Skip control. The
  focused CI-style case passed three consecutive runs with retries disabled;
  the complete CI-style browser suite passed 36 executable cases in 6.6
  minutes with the capture-only case intentionally skipped.
- Replaced the procedural `T`, `M`, `B`, and `2` Canvas glyphs with the exact
  owner-approved `TMB2logo.png` authority and added centered restrained-gold
  `PRODUCTIONS` beneath it. The existing 53.04-second clock, blue assembly,
  gold-white highlight, Start inputs, sound controls, spoiler rules, and
  650-millisecond DC-9 handoff remain unchanged.
- The 811,581-byte 1659x948 source and runtime copy are byte-identical at
  SHA-256
  `673d13b96bc19b35b508630d1d662d16672ac4bb6ad665a7f6b1b7cee992ce17`.
  Deterministic blue, base, highlight, and Productions layer hashes are recorded
  in `asset-reports/tmb2-intro-assets.json`; the package now contains 74 assets
  and 17 preloads.
- Focused TDD covered source drift, missing layers, runtime registry/decode
  order, image-backed command thresholds, exact-source fallback, and the
  complete reduced-motion pose. TypeScript and focused unit checks pass.
- Focused Chromium checks prove all five logo requests, non-background pixels
  inside both logo and Productions bounds, exact failure/retry reporting,
  reduced motion, and responsive bounds. Five fresh-browser capture repeats
  passed after serializing the nine-image opening decode gate; instrumentation
  had shown Chromium intermittently resolving all five logo images while
  leaving the four existing large story sheets pending under concurrent
  `decode()` calls.
- Actual-browser proof was inspected at
  `preview-renders/tmb2-productions-ident/ident-{1440x900,768x900,375x812}.png`
  and
  `preview-renders/tmb2-productions-ident/ident-reduced-motion-375x812.png`.
  The exact logo is recognizable and uncropped, Productions is centered and
  subordinate, controls do not overlap, and the reduced-motion pose is complete.
- Full local validation passed: two consecutive `npm run asset:tmb2-ident`
  rebuilds produced identical hashes; `npm run assets:check` passed the
  74-asset/17-preload contract with only documented existing GLB notices;
  `npm run pipeline:evals` passed 6/6; and `npm run check` passed ESLint,
  TypeScript, 121/121 Vitest tests, and the production build.
- A monolithic single-worker Chromium run reached 29/29 executed cases green
  before the command session was externally terminated with exit 143 after
  roughly four minutes. The five unreached smoke cases then passed 5/5 in 2.2
  minutes, and the remaining viewer-control file passed 3/3. Across those
  bounded runs all 36 executable cases passed; the 37th evidence-refresh case
  is intentionally skipped unless `CAPTURE_TMB2_IDENT=1`, and its flagged
  five-repeat run passed 5/5.
- Vercel preview deployment `dpl_3YadJHKb7X3eodXtmAHnbVS8Q3u2` reached
  `READY` at
  `https://cockpit-escape-room-74mtq68zd-ottoagent007-gmailcoms-projects.vercel.app`.
  Authenticated requests returned HTTP 200 for the app and all five ident
  files. Every deployed ident file is byte-identical to the committed asset;
  the deployed JS and CSS hashes also match the local production build.
- The connected Vercel share-link flow returned 403 for this protected
  deployment, so a second browser capture directly from the preview was not
  available. The owner-review images are actual local Chromium captures, and
  deployed byte equality proves the preview serves the same renderer and
  artwork. Owner visual approval remains open on the preview.

## 2026-07-26 Locker hat and Airbus target-placement polish — owner visual gate accepted

- Created `agent/locker-airbus-placement-polish` from clean `origin/main` commit `08b0843`; no unrelated TMB2 branch changes were carried over.
- Raised the Blender-authored captain's hat root from Z `2.92` to `2.94` and moved only its close-focus target from Y `1.00` to `1.02`. The visible mesh and exported collider remain under `LOCKER_PROP_CAPTAINS_HAT`.
- Moved the Airbus Radio target family to `(-0.045000, -0.464842, 0.011798)` and, after owner-directed desktop review, moved Thrust to the accepted `(0.025000, -0.505764, 0.004800)`. Pivot, cue, hitbox, stable names, and `game_id` values remain aligned; all other Airbus targets and gameplay contracts are unchanged.
- TDD red proved the old locker GLB/report/camera values and old Airbus GLB/status/projection values failed the new exact contracts before source edits.
- Rebuilt through the supported Blender 5.1.2 commands. Locker GLB: 44,288,740 bytes, SHA-256 `0ab0062470ec4eb1230d288761f95581e38e277ad11e97998ebcd5c94e492f56`. Final owner-approved Airbus GLB: 39,878,692 bytes, SHA-256 `4c44468fe3d492e3839407f97c8d7b7286a295f12df1ee376425ee32df55621f`.
- `npm run assets:check` passed. The focused production Airbus test passed projected-position assertions and real canvas clicks; the focused real-GLB locker test passed the hat focus, hold, persistence, and Airbus handoff path.
- Opt-in actual-browser evidence capture passed at 1440x900, 768x900, and 375x812 for both scenes. Inspected frames are tracked under `preview-renders/placement-polish/`; the final Airbus 1440 frame carries the accepted rightward Thrust composition. At 768/375 the native card controls remain readable without page overflow, while the documented narrow-camera crop keeps Thrust outside the visible cockpit frame.
- Local no-cache HTTP checks returned exact GLB byte counts and hashes. After rebasing onto `origin/main` `900b471`, `npm run pipeline:evals` passed 6/6; `npm run check` passed lint, TypeScript, 122/122 Vitest tests, and production build; full `npm run test:e2e -- --workers=1` passed 36 executable cases with one intentional capture-only skip in 6.4 minutes; Python compilation and runtime-gate validation passed.
- Full-diff review found and repaired the stale manual locker cache key. A new hash-bound `assets:check` assertion failed against `locker-seams-cf212389`, then passed with `locker-shelf-0ab00624`; `npm run check` and the real-locker case passed again after the repair.
- Final rebased owner-approved Vercel deployment `dpl_DMobaCFK1haNNAaunEPUifm2b5dG` reached `READY` at `https://cockpit-escape-room-kdno3fzlf-ottoagent007-gmailcoms-projects.vercel.app`. Authenticated checks returned 200 for the loader; deployed Airbus and locker GLBs match the final local SHA-256 values, and the deployed loader contains `locker-shelf-0ab00624`.
- The owner accepted the 1440 composition on 2026-07-26. Radio and Thrust now export `verified_browser_1440_captain` plus `preview-renders/placement-polish/airbus-radio-thrust-1440.png`; the promoted runtime-contract gate validates.

## 2026-07-26 Model Y hangar and Flight Mode reward — owner visual gate open

- Replaced the reward-phase DC-9/red-box greybox with a dedicated, spoiler-protected hangar that lazy-loads only after DC-9, locker, and Airbus completion. The real red owner-supplied car carries a readable `POP T` plate; visible Mars controls and the proxy sphere are removed, while legacy Mars saves recover safely to the reward.
- Deterministically imported `/mnt/2TBHDD/Downloads/red electric car 3d model.glb` at source SHA-256 `d88769d9c66bdeca46bf239c9baa2a295afc82ffb24005733d9374b9c7782bee`. The source gate records 480,305 triangles, one material, and three wired 4096 maps.
- Generated `art-source/blender/tesla_reward.blend` at 14,785,786 bytes, SHA-256 `3f51c4ce8b44bf673e3f2b55e3ebc9795cee56e83f9f2599263db8477f12e805`, and `public/models/model-y-reward.glb` at 15,359,004 bytes, SHA-256 `4f4ebc095f5a4ea5ba4ab0480a7d99596171abf5663d0ac45a483934e02c5250`.
- The runtime asset contains 180,000 vehicle triangles and 205,644 total triangles, eight materials, 25 draw calls, three packed 2048 maps, stable vehicle/door/plate/flight-kit/camera nodes, and one exact 11.5-second `TESLA_FLIGHT_MODE_REVEAL` action. Blender source validation records five expected stowed-pivot scale warnings; deployable glTF validation has no errors or warnings.
- The browser plays only Blender-authored transforms and supports captions, native keyboard focus, Skip, Replay, exact final-frame seeking, reduced motion, reload, retry, and an accessible non-WebGL presentation. A failed GLB cannot erase journey progress or hide the final tribute.
- Desktop uses the live authored camera. At 768 and 375 pixels, deterministic 768x900 static/final renders from the same Blender master preserve a recognizable vehicle and wing pose without horizontal overflow; the protected GLB and timeline remain loaded and authoritative.
- `BLENDER_BIN=/home/user1/.local/bin/blender BLENDER_EXPECTED_VERSION=5.1 npm run asset:tesla` passed deterministic build, source/master validation, export, tangent repair, glTF validation/reimport, budget checks, and preview rendering.
- `npm run assets:check` passed all deployable assets and both Model Y portrait images. `npm run pipeline:evals` passed 6/6.
- `npm run check` passed ESLint, TypeScript, 118/118 Vitest tests, and the production build.
- `CAPTURE_REWARD_EVIDENCE=1 npm run test:e2e -- --workers=1` passed 36/36 Chromium tests in 6.7 minutes, including spoiler protection, actual stowed/deployed transform checks, reduced motion, failure/retry/fallback, legacy-save recovery, complete reordered journey, and both existing production cockpits. The focused reward keyboard-focus follow-up passed 1/1.
- Actual browser evidence is tracked under `preview-renders/model-y-reward/`: 1440 static/final, 768 final, 375 final, and accessible final captures at all three widths. These are implementation proof, not owner approval. The owner must still approve the vehicle likeness, hangar composition, articulated Flight Mode design, and final tribute presentation on the Vercel preview.
- Vercel preview deployment `dpl_FQX8oiDxf8exjmvcnqWRuFjiXRdk` reached `READY` at `https://cockpit-escape-room-g8dj4nuho-ottoagent007-gmailcoms-projects.vercel.app`. Authenticated deployment checks returned HTTP 200 for the app and `/models/model-y-reward.glb`; the deployed GLB is 15,359,004 bytes and its SHA-256 exactly matches the validated local artifact.

## 2026-07-20 authoritative TMB2 cinematic restoration — owner visual gate open

- Supersedes the generic layered-image result below without rewriting its historical evidence. The current implementation follows the owner-supplied 53.04-second contract: blue pixel-built TMB2 ident, duffel struggle, living-key escape, runway near miss, ballpark slide, finance/bull collision, sky/glide/catch, victory joke, key tug, and pixel-loop reset. There are no visible scene titles or cockpit spoilers.
- Playback is media-clock driven at native 320 x 224 with integer nearest-neighbor scaling. Recovered PNG sprite frames—not independently looping WebP previews—drive Pop T and the cartoon key with authored frame durations and stable pivots. **PRESS START** latches at exactly 6.000 seconds; pointer, Enter, Space, and controller Start trigger a 300-millisecond audio fade and 650-millisecond key-lock/DC-9 handoff exactly once.
- Focused unit evidence passed 32/32 tests across timeline, animation, runtime, assets, geometry, and renderer. Focused Chromium evidence passed 11/11 tests across exact scenes/loop, art retry, input containment, sound retry, all four Start inputs, reduced motion, integer scales, and 53.040-second audio. ESLint, TypeScript, and `git diff --check` passed at the Task 4 checkpoint.
- The corrected asset manifest contains 69 recovered/audited files and 12 package preload entries. The Canvas registers 15 rendered PNG images total, including three pre-existing Pop T sheets outside the recovered package, and gates startup on only four opening images. The historic 104-audited/52-preload contract is recorded as unrecovered; no synthetic files or false counts were added.
- Browser proof: `preview-renders/tmb2-cinematic-restoration/intro-proof-1440x900-4fps.webp` is a real 1440 x 900 screenshot-based animated capture sampled at 4 fps across the uninterrupted intro (248 samples, 244 encoded frames, zero capture failures). `handoff-contact-1440x900.png` proves the rotating key/flash transition into the actual preloaded DC-9. The native GPU WebM attempt was rejected because it recorded a dark Canvas surface and is not retained as approval evidence.
- Fresh final gates passed: `npm run check` completed ESLint, TypeScript, 99/99 Vitest tests, and the production build; `npm run assets:check` passed the 69-asset/12-preload contract; and `npm run test:e2e -- --workers=1` passed 30/30 Chromium cases in 6.4 minutes. The first broad run found one stale complete-journey expectation for the removed **Skip Intro** control and model-request contention in that `skip3d=1` harness; after routing the irrelevant GLB request away and using the authoritative six-second **PRESS START** handoff, the focused journey passed 1/1 and the fresh full rerun passed 30/30. Owner motion/look approval remains required before pushing the replacement visual revision to draft PR #51.

## 2026-07-20 TMB2 intro recovery and layered Pop T chase visual gate

- Preserved the complete recoverable TMB2 source set under `art-source/intro/tmb2`: all 20 downloaded PNGs (18 unique files plus two byte-identical duplicates), both storyboards, the original 70,814-byte Pop T ZIP, and all 43 extracted archive files. The authoritative blonde-haired Pop T storyboard is 1,672x941, 2,109,024 bytes, SHA-256 `0f9b2fed22597380c926028d39bf1c33470b32c42a7a59bbba335f1642f8b7d2`.
- Built a hash-bound runtime package with 69 assets and 17 exact preloads. It contains five environments, 17 normalized cartoon-key poses, and six recovered Pop T clips. `public/images/intro/tmb2/tmb2-intro-assets.json` is SHA-256 `3f63ce16a46956091585f5df4c5556781d59c4d401d25df0b83909e9b4439d2c`; the package contact sheet is SHA-256 `0bc45be8caf496abc900f17a42ab2a2d9cded99c75c0b0c845ff0bbb61a050b1`.
- GameDevStuff was used only as pinned build tooling at commit `22722eabc8f09a706013305a0911a9d322ca9f4f`; its test suite passed 357 tests with one platform skip under the required private umask. Pixel Snapper release `pixel-snapper-v1.0.0-commit.5743009` was verified at SHA-256 `bd03110406efc2efc0b094c0442a2265cb44f935a3f418fc30fdc20e77eb3f96`. CockpitEscapeRoom owns every byte needed at runtime and does not read GameDevStuff, Downloads, or `.cache` to serve the intro.
- ImageGen supplied only the missing character-free duffel terminal, ballpark, fictional finance city, and cloud chase plates. Their exact prompts, dimensions, source/runtime hashes, and visual reviews are recorded in `asset-reports/tmb2-intro-assets.json`; no protected reward, aircraft emergency, readable branding, character, or key was introduced into those backgrounds.
- Replaced the six-beat placeholder with the authoritative eight-beat 53-second sequence: TMB2, oversized duffel, safely parked runway chase, ballpark detour, bull-market launch, cloud chase, catch, and mission-ready title. The existing Start Game entry, audio clock, mute, volume, retry, Skip Intro, Escape, silent fallback, one-shot DC-9 handoff, progress rules, and reward spoiler protection remain intact. Each visual beat has a screen-reader story summary and all required actions remain native HTML controls.
- `npm run check` passed: ESLint, TypeScript, 73/73 Vitest tests, and the Vite production build. `npm run assets:check` passed the 69-asset/17-preload TMB2 contract; existing nonfatal GLB notices were unchanged. `npm run test:e2e -- --workers=1` passed all 26 Chromium tests in 5.1 minutes, including asset decode boundaries, failed-plate fallback, natural/repeated completion, audio rejection/retry, keyboard Escape, volume/mute, 375/768/1440 bounds, reduced motion, the complete reordered journey, and both production cockpits. `git diff --check` passed.
- Durable actual-browser evidence is under `preview-renders/tmb2-intro-recovery/`: `01-boot-1440.png` through `08-title-1440.png`, `09-clouds-reduced-motion-768.png`, and `10-ballpark-narrow-375.png`. All ten captures were visually inspected; no horizontal overflow, console error, page exception, failed request, or HTTP error was recorded.
- A separate keyboard-only browser pass reloaded before starting, activated Start Game with Enter, traversed Mute intro, Intro volume, and Skip Intro in order, exercised them with Space, ArrowLeft, and Enter, and reached the DC-9 handoff.
- Remote commit `a69dba8e83edfa17c406e26d3e76c61ffe961111` matched the pushed branch and exact Git object identities for the source vault, runtime package, reports, license record, and plan. A detached clean checkout of that remote commit passed `npm ci`, `npm run assets:check`, the 11 focused intro/asset tests, and `npm run build` with a clean status and no shipped dependency on Downloads or `.cache`.
- Draft PR [#51](https://github.com/otto-agent007/CockpitEscapeRoom/pull/51) carries the complete milestone and visual proof. Owner visual approval and the Vercel preview gate remain open. The existing 53.040-second owner-supplied audio remains a private-use placeholder and is not licensed for standalone redistribution.
- Before final handoff, current `main` added the independent Airbus radio/thrust alignment milestone and an earlier three-sheet TMB2 Canvas animatic. The conflict resolution retains the newer Airbus source/GLB/tests, makes this recovered 69-asset sequence the intro authority, removes only the superseded Canvas/runtime code, and preserves its three sprite sheets under `public/images/intro/popt`. On the resolved combined tree, `npm run check` passed 73/73 tests and the build, `npm run assets:check` passed, and the full 26-case Chromium suite passed again in 6.3 minutes including the new Airbus target assertions.

## 2026-07-20 TMB2 draft-PR Chromium validation

- Draft PR #49 published the reviewed 19-file intro tree at GitHub commit `b5b89a3f297920c030f13476699346510d13591d`, based on `main` commit `40c4f34f83d1fb6f7952e84f542afdeb3ecedf94`.
- GitHub Actions CI run 131 (`29709058449`) completed successfully. The `quality` job passed `npm ci`, `npm run check`, and `npm run assets:check`.
- The `browser-smoke` job successfully installed Playwright Chromium and passed `npm run test:e2e`. The same full suite selected 27 Chromium cases locally; CI executed it to a successful conclusion, covering the retained intro asset gate/retry, cue/loop reset, pointer/keyboard/gamepad input, reduced-motion and integer-geometry checks, audio retry, spoiler guard, and existing DC-9 handoff alongside the repository's cockpit flows.
- This closes the environment-blocked browser-execution gate. No representative cue screenshots were captured by the workflow, and a truly unattended 53.04-second playback plus owner visual approval were not performed; those visual/experiential gates remain open.

## 2026-07-19 TMB2 retry-race and publishing-hygiene re-review

- Replaced the eager retry switch with the tested `runIntroAudioRetry` lifecycle consumed by `GameIntro`. Runtime stays on the monotonic fallback clock while `audio.play()` is pending. A guarded success resamples current fallback time, seeks media to that time, then switches the authoritative runtime to media and clears the failure UI in the same promise turn.
- Every retry receives a generation token. A newer retry, accepted completion, fallback/error re-entry, or disposal/unmount invalidates older pending promises. Rejection resamples current fallback time without switching clock authority; a repeated media-error fallback entry also preserves that time instead of rebasing from stale media.
- TDD RED: the expanded deferred lifecycle suite failed 5/10 before `runIntroAudioRetry` existed. A follow-up repeated-fallback assertion then failed 1/10 at stale time 11 instead of authoritative time 14.5. GREEN: focused runtime tests passed 10/10 after both repairs, followed by clean TypeScript and ESLint.
- Publishing hygiene: `.superpowers/sdd/final-fixes-report.md` and `.superpowers/sdd/task-5-report.md` are removed from the Git index. `git ls-files .superpowers/sdd` returns no tracked path. The ignored local report remains available only as an untracked controller artifact; durable evidence is confined to this report and `plans/0016-tmb2-cinematic-intro.md`.
- Fresh `time -p npm run check` — pass, exit 0 in 9.76 seconds. ESLint and TypeScript passed; Vitest passed 101/101 tests across 7 files in 251 ms; Vite transformed 57 modules and built production in 475 ms.
- Fresh `time -p npm run assets:check` — pass, exit 0 in 3.12 seconds with the same existing non-fatal unused-UV/empty-node information and locker generated-tangent warnings. No GLB or asset source changed. `git diff --check` passed before durable evidence updates.
- Focused Playwright attempt — environment-blocked, exit 1 in 8.23 seconds. Build/preview succeeded and 10 Chromium tests were selected, but all stopped before their bodies because `/root/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell` remains absent. No browser behavior or visual result is claimed.

## 2026-07-19 TMB2 final broad-review repairs — browser launch still blocked

- Repaired all four Important review findings plus renderer time normalization without changing briefing copy, the DC-9 `onComplete` seam, mute/volume/retry/Skip controls, the development `?legacyIntro=1` switch, protected-reward content, or downstream chapters.
- Asset preload now has explicit loading/ready/error state. The unchanged **Start Game** control is disabled during required PNG decode; decode failure preserves the asset id/path, exposes **Retry cinematic assets** in production, and permits only the retained legacy intro in development. Normal Canvas playback cannot receive an empty asset map.
- Added one pure runtime consumed by `GameIntro`. It covers the monotonic six-second gate across natural/fallback loops, retry media resynchronization, same-sample gamepad acceptance, simultaneous exactly-once completion, and disposal/no post-disposal acceptance. React availability state is render-only; the stable request guard reads the current runtime ref.
- Added pure integer placement for 1440 x 900 (`scale=4`, `left=80`, `top=2`, `1280 x 896`), 768 x 900 (`scale=2`, `left=64`, `top=226`, `640 x 448`), and 375 x 812 (`scale=1`, `left=27`, `top=294`, `320 x 224`). `IntroCanvas` uses absolute top-left placement and a top-left transform origin.
- Renderer derivation normalizes time once before scene lookup and progress. Executable cases cover 53.04 seconds, three complete durations, NaN, and post-loop scene-relative time.
- RED evidence: asset suite failed 2/5 on raw rejection/missing gate; runtime and geometry suites failed on missing modules; renderer suite failed 5/18 on unnormalized progress; final disposal guard failed 1/6 on a missing active-runtime predicate. GREEN focused evidence: asset 5/5, runtime 6/6, geometry 3/3, renderer/config 21/21.
- Fresh final `time -p npm run check` — pass, exit 0 in 10.24 seconds. ESLint and TypeScript passed; Vitest passed 97/97 tests across 7 files in 249 ms; Vite transformed 57 modules and built production in 473 ms.
- `time -p npm run assets:check` — pass, exit 0 in 3.09 seconds with the existing non-fatal unused-UV/empty-node information and locker generated-tangent warnings. No GLB or asset source changed. `git diff --check` passed.
- `time -p npm run test:e2e -- e2e/smoke.spec.ts -g "game intro|opening stays spoiler-safe" --workers=1` — environment-blocked, exit 1 in 8.25 seconds. Build/preview succeeded and 10 Chromium tests were selected, but all stopped before their test bodies because `/root/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell` is absent.
- The retained Playwright cases now assert delayed/rejected decode and production retry, exact integer geometry/top-left origin at 375/768/1440, same-sample gamepad Start, loop behavior, sound controls, keyboard/pointer paths, duration, spoiler safety, and the existing DC-9 handoff. None executed in a browser locally, so no browser pass, screenshot, responsive visual result, uninterrupted loop, or owner approval is claimed.

## 2026-07-19 TMB2 runtime validation checkpoint — browser provisioning blocked

- Validation started from a clean worktree at `69ed2e1` (`fix: latch intro start and protect controls`) on `agent/tmb2-intro-runtime`; this pass changed only the ExecPlan and test evidence.
- `time -p npm run check` — pass, exit 0 in 10.05 seconds. ESLint and TypeScript passed; Vitest passed 80/80 tests across 5 files in 239 ms; Vite transformed 55 modules and completed the production build in 450 ms.
- `time -p npm run assets:check` — pass, exit 0 in 3.79 seconds for the three deployable GLBs. Existing validator notices remain informational/non-fatal: unused UV/empty-node rows and locker runtime-generated tangent-space warnings. Exact runtime artifacts:
  - `public/models/airbus-captain.glb`: 39,878,776 bytes; SHA-256 `e340dcf1caefb998f208a5fd228455384d289916efd4b4f15fbafc50c79497ef`.
  - `public/models/dc9-cockpit.glb`: 36,050,764 bytes; SHA-256 `e092a1d8907db5ed8fb9dc1032cac3874e0295287ae33ecb7e50f5d6ebf6d9ac`.
  - `public/models/locker-room.glb`: 44,288,740 bytes; SHA-256 `cf212389e0d04aa34a528cbc2af07e59b4acc9d4e98e386f725c78da43279c5c`.
- `ffprobe -v error -show_entries format=duration,bit_rate -of default=noprint_wrappers=1 public/audio/intro-audio-53s.mp3` — duration 53.040000 seconds and bit rate 192,155 bit/s. The deployable file is 1,273,994 bytes; SHA-256 `be635257cce2ebb3e7e327cada37e09b4a3b4c292e5e385f280955a1d2843507`.
- Browser inventory found no Chromium, Chrome, Brave, Edge, Firefox, `agent-browser`, Playwright cache, repository-bundled browser, or compatible system/workspace executable. `playwright.config.ts` supports `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, but there was no executable to supply.
- `time -p npm run test:e2e -- --workers=1` — environment-blocked, exit 1 in 15.32 seconds. The application built and served, and Playwright selected 27 Chromium cases, but all 27 stopped before their test bodies because `/root/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell` does not exist. This is not a product assertion failure and no browser behavior is claimed.
- `time -p env PLAYWRIGHT_BROWSERS_PATH=/tmp/tmb2-playwright-browsers PLAYWRIGHT_DOWNLOAD_CONNECTION_TIMEOUT=15000 npx playwright install chromium` — provisioning blocked, exit 1 in 28.11 seconds. Five download attempts each reported 100% of 0 MiB, then `End of central directory record signature not found`; the destination contains metadata only and no executable.
- `git diff --check` — pass after the final evidence edits.
- No genuine browser screenshots were produced. `preview-renders/tmb2-intro-animatic/` remains absent and was not staged. The 12 requested 320 x 224 captures at 0, 3, 6, 12, 16, 22, 28, 35, 42, 48, 51, and 53 seconds; integer-pixel/scene-ID/prompt/letterbox/spoiler inspection; and functional containment checks at 1440 x 900, 768 x 900, and 375 x 812 remain open.
- The natural 53.04-second unattended loop; pointer, Enter, Space, Escape, and controller Start after six seconds; exactly one DC-9 transition per path; no early `START` persistence; and the existing DC-9 completion contract were not exercised in an actual browser in this environment. The runtime milestone and owner visual gate therefore remain open.
- The existing GitHub Actions `browser-smoke` job is the next external validation surface: it runs `npx playwright install --with-deps chromium` and then `npm run test:e2e`. CI configuration was inspected but not changed.

## 2026-07-19 TMB2 cinematic intro untouched baseline

- Pre-edit inspection found a clean task worktree on branch `agent/tmb2-intro-runtime` at starting HEAD `0afc6b5` (`chore: ignore local worktrees`); no unrelated user changes were present or overwritten. Recent context: `40c4f34` merged the Airbus radio/thrust alignment PR, preceded by `ba2a6f1` and `387395a` alignment/proof commits.
- The initial literal `npm install` attempt failed because npm tried to create/use the unwritable sandbox default cache at `/root/.npm`; this was a provisioning issue, not a dependency or product failure. The environment-safe resolution, `npm ci --cache /tmp/cockpit-npm-cache --prefer-offline`, then succeeded with 398 packages.
- `npm run check` passed: lint, TypeScript, 66/66 Vitest tests across 3 files, and a Vite production build (52 modules transformed; 446 ms).
- Focused browser command `npm run test:e2e -- e2e/smoke.spec.ts -g "game intro|opening stays spoiler-safe" --workers=1` selected 6 Chromium tests but could not launch any test because `/root/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux64/chrome-headless-shell` is absent. Result: 6 failed at launch in 7.1 seconds; no product behavior was evaluated and no screenshots were produced.
- Browser recovery attempts were blocked by environment provisioning: `npx playwright install chromium` cannot create `/root/.cache/ms-playwright`; retrying with `PLAYWRIGHT_BROWSERS_PATH=/tmp/cockpit-playwright-browsers` reached `https://cdn.playwright.dev` but repeatedly received an invalid/truncated zero-byte archive (`End of central directory record signature not found`).
- Existing warnings retained for follow-up: npm reports unknown `http-proxy` config and npm 11.18.0 availability; the Playwright web server reports `NO_COLOR` is ignored while `FORCE_COLOR` is set. These warnings did not fail `npm run check`.

## 2026-07-13 DC-9-32 Pop T Captain production pass

- Promoted the owner-cleared Roger2009 DC-9-32 to exact geometry/texture authority and replaced the active switch-first DC-9-50 Captain contract with route-first BTR/STL/TYS verification, then APU buses off, APU master off, and battery off. Fuel boost pumps are an explicit already-off parked-state precondition.
- Extended OBJ8 conversion/import coverage for nested animation channels, keys, pivots, datarefs, manipulators, draw ownership, selected-range extraction, pivot endpoints, and static-range exclusion. Python cockpit-pipeline discovery passed 16/16.
- Rebuilt `public/models/dc9-cockpit.glb`: 30,336,864 bytes (28.93 MiB), SHA-256 `1ecde9d5ebeab587269355f0b75b7585c4b74f74edd5e5a36c4c77f4660dce7c`; 654 selected objects, 620 meshes, 220,259 uploaded vertices, 236,826 triangles, 8 materials, 5 textures, 6 cameras, and 11 stable `game_id` nodes.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:dc9` passed. Blender scene validation reported zero errors/warnings; glTF validation reported zero errors/warnings, with informational unused collider UVs only. No destructive optimization was applied.
- Added schema-v6 persistence and migration. All 47 reducer/storage tests passed, covering route-first gating, both failure/reset scopes, progressive hints, battery completion, corrupt saves, completed reward/Mars preservation, and in-progress v5 Captain restart.
- Replaced the sidebar and floating proxy switches with the full-screen Captain shell, real collider picking, projected native controls, yoke-route/overhead stage cameras, reduced-motion snapping, and compact model-failure fallback. The latest owner placement correction supersedes the broad clipboard attempt: donor yoke ranges 012/013 were measured, the route strip was narrowed to 0.10 by 0.30 and moved in front of the center pad at y=-2.775, and the captain eye was lowered from z=0.90 to z=0.82. Rightward look was expanded to about 41 degrees while left remains about 17 degrees. A camera-drag regression found during Playwright proof was fixed with a movement threshold so orbiting cannot select a route.
- Focused Chromium proof passed 2/2 in 1.9 minutes: real GLB bytes and strict registry, real BTR mesh click, rightward camera move/reset, route keyboard flow, overhead secure projection, battery-off reward, absent sidebar, and aborted-GLB accessible fallback.
- Full `npm run test:e2e -- --workers=1` passed all 14 Chromium cases in 6.6 minutes after the merged locker checkpoint. This includes the 3.8-minute real-locker GLB flow, Airbus production GLB, the 1.7-minute real DC-9 route/secure/reward flow, DC-9 model fallback, accessibility, persistence, camera, and reduced-motion coverage.
- `npm run check` passed: lint, TypeScript, 47/47 Vitest tests, and Vite production build. `npm run assets:check` passed; DC-9 has no validation warnings. `npm run pipeline:evals` passed 6/6.
- Repaired browser evidence was inspected at 1440, 768, and 375 px with no horizontal document overflow. The narrow route strip is attached to the pilot-facing yoke pad with all six choices and submit visible; the dragged-right proof shows the center pedestal, first-officer panel/yoke, and right window while projected controls remain attached. The secure screenshot projects the three native controls onto visible overhead geometry. A fresh reload recorded no application console errors; Three.js emits only its upstream `Clock` deprecation warning.
- Evidence: `preview-renders/cockpit-pipeline/dc9-captain-browser/{captain-game-view-1440,captain-game-view-768,captain-game-view-375,route-card-1440,right-look-1440,overhead-procedure-1440,battery-off-reward-1440}.png` and `preview-renders/dc9-captain-approval.png`.
- `npm run references:check` regenerated the DC-9 reference scene and overview, but its aggregate result remains red because three unrelated locker photos under `art-source/references/local-private/` are unmanifested.
- Vercel preview `dpl_6y1qkjBCL9HLVpadmHqs81Jq2NGz` is Ready at `https://cockpit-escape-room-9amnfa4zy-ottoagent007-gmailcoms-projects.vercel.app`. Authenticated `vercel curl` returned 30,336,864 bytes and SHA-256 `1ecde9d5ebeab587269355f0b75b7585c4b74f74edd5e5a36c4c77f4660dce7c`, exactly matching local.
- The owner approved this DC-9 greybox checkpoint for PR publication on 2026-07-13 and explicitly noted that substantial work remains. The label stays until a later production-ready approval.

## 2026-07-13 DC-9-50-family captain cockpit visual gate

- Owner review rejected the first donor-backed proof because its hand-placed gauges did not match the references and the yokes were initialized at the donor animation's full-left key. The repair now imports `DC9-32_cockpit.obj`, preserves its native instrument positions, and applies an explicit parked neutral pose for yoke roll/pitch/heading.
- `tools/blender/build_dc9_production.py` now builds the five-object Roger2009 cockpit stack deterministically, skips hidden OBJ8 draw ranges, masks only edge-connected white atlas padding, packs the corrected native atlas, and retains the `DC9_ROOT` hierarchy plus saved captain/approval cameras.
- Current master: 23,143,913 bytes, SHA-256 `6e23c3f01f65e34e93f53cd989ff7723b198384c17547c3a23d92aa66a0c332e`. Current GLB: 26,742,512 bytes, SHA-256 `fc13dacfdc9eed4625244b6b7abc1001e496d2e0b2b2d758927713b94af0552d`.
- GLB inspection: 618 nodes, 602 meshes/primitives, 219,827 uploaded vertices, 236,610 triangles, five materials, five textures, five cameras, and no animations. Scene validation passed with zero errors/warnings.
- Browser integration loads `CAM_DC9_CAPTAIN_GAME`, applies 64-degree desktop/76-degree narrow-layout framing, restores the exact saved pose with `R`, and corrects OBJ8 material depth behavior so the upright yoke, gauges, pedestal, and overhead remain visible together. Native HTML Captain controls remain available.
- A no-cache browser fetch received HTTP 200 and the exact 26,742,512-byte GLB. The canvas reported `ready`, the required camera node, and the saved 64-degree desktop state. Browser proofs at 1440, 768, and 375 px were visually inspected and promoted to `preview-renders/cockpit-pipeline/dc9-captain-browser/`; no page errors were recorded.
- Vercel preview `dpl_J8tb6mkq8p3jj84YgmU9EDQzmNDq` reached Ready at `https://cockpit-escape-room-5l72uhuph-ottoagent007-gmailcoms-projects.vercel.app`. Authenticated `vercel curl` returned HTTP 200, `model/gltf-binary`, 26,742,512 bytes, and SHA-256 `fc13dacfdc9eed4625244b6b7abc1001e496d2e0b2b2d758927713b94af0552d`, exactly matching the promoted local GLB.
- Passed: `npm run asset:dc9`; `npm run assets:check`; cockpit-pipeline unit discovery (15/15); `npm run check` (42/42 Vitest tests plus production build); focused real-GLB DC-9 Playwright (1/1, including look/reset and accessible controls); and `git diff --check`.
- `npm run assets:check` reports no GLB errors. Four imported donor PNGs retain feature/color-space warnings and two empty locator nodes are informational. Destructive texture/hierarchy optimization remains deferred until visual approval.
- `npm run references:check` regenerated the DC-9 reference scene and overview but remains red only because three unrelated locker photos under `art-source/references/local-private/` are not manifested.
- Owner visual approval is still open. The `GREYBOX — DC-9 CAPTAIN FLOW` badge remains until that decision, and Captain Mode gameplay/Model Y work remains deferred.

## 2026-07-12 Wings question emphasis and Captain's Hat celebration

- Rolex, baseball, Charging Bull, and Wings questions now render as semantic bold legends. Removed `e.g. 1000 hours` from the Wings input and replaced the repeated-wrong exact-answer reveal with a non-answer range clue; prior progress and accepted answer variants are unchanged.
- Correct Wings completion now fades to black and presents the real Captain's Hat with the Crew Qualification celebration language, 24-piece confetti, and one `Enter Pop T Captain Mode` action. Reduced motion shows the static card without animation/confetti; reload resumes the unclaimed celebration.
- Blender 5.1.2 rendered the exact `LOCKER_PROP_CAPTAINS_HAT` subtree from the unchanged runtime GLB into `public/images/captains-hat-celebration.png`: 1024×1024 RGBA, 563,765 bytes, SHA-256 `e426b329b273fcd593ed7bace8848a2573f8ed8bfb198b3063df63beb05d4f8c`, two meshes, and two materials. A repeat render produced identical decoded RGBA pixels.
- The locker GLB remains 44,288,740 bytes with SHA-256 `cf212389e0d04aa34a528cbc2af07e59b4acc9d4e98e386f725c78da43279c5c`; the master remains 50,237,876 bytes with SHA-256 `648a63df7a95de0cda11cf2c2ba2dcb988b621ab6ab04388f3ae460d0fc63f42`.
- Actual-browser proof: `/tmp/captain-hat-celebration-final-{1440,768,375}.png`. The final card has no horizontal overflow, the CTA remains focused, and there were no console/page errors. A no-cache real-GLB run received the exact model and PNG byte lengths before the responsive captures.
- Passed: Python compile, `npm run assets:check`, `npm run pipeline:evals` (6/6), `npm run check` (42/42 unit tests plus production build), focused locker Playwright, and full `npm run test:e2e` (12/12 in 4.2 minutes). Vercel publication and final owner visual approval remain open.

## 2026-07-12 Baseball seam, continuous camera, and Wings question pass

- Baked the owner-selected baseball XYZ rotation `(-45°, 0°, 90°)` through Blender. The supplied 4K Tripo geometry/materials, `(0.64, -0.48, 1.34)` placement, `0.30` scale, stable root, and exported collider remain unchanged; both curved vertical seam bands now face the player like `/mnt/2TBHDD/Downloads/realistic-vector-baseball.jpg`.
- Watch, Baseball, Bull, and Wings focus cues all report FOV `30.00` and camera-to-target distance `3.490`. The browser moves upward through the sequence without changing zoom; cards continue to open only after the relevant cue settles, and reduced motion snaps to the same final poses.
- Baseball now presents “Before the captain wore wings, he wore a glove.” Charging Bull uses a separate semantic bold question block. Wings changed from automatic inspection to a required native free-text question accepting `1000`, `1,000`, `1000 hour(s)`, and comma variants, with wrong/repeated-wrong hints and no progress loss.
- Schema remains version 5. Missing `lockerAttempts.wings` values normalize to zero for older saves, while already completed Wings/hat saves remain complete. The inspection-completion action and 3D bypass were removed.
- Wings exports `locker.memory.wings` / `question`. Current master: 50,237,876 bytes, SHA-256 `648a63df7a95de0cda11cf2c2ba2dcb988b621ab6ab04388f3ae460d0fc63f42`. Current GLB: 44,288,740 bytes, SHA-256 `cf212389e0d04aa34a528cbc2af07e59b4acc9d4e98e386f725c78da43279c5c`.
- Actual-browser evidence: `.cache/assets/locker/browser/locker-seam-flow-{watch,baseball-card,baseball-clean,bull-question,wings-question}-1440.png` and `locker-seam-flow-wings-{question,card}-{768,375}.png`. A no-cache response matched disk with `model/gltf-binary`; no console/page errors or horizontal overflow occurred. The 1440 Wings card clears the lower-right actions, and tests enforce non-overlap.
- Validation passed: `python3 -m py_compile tools/blender/import_locker_room_props.py`; `npm run asset:locker`; `npm run assets:check`; `npm run pipeline:evals` (6/6); `npm run check` (42/42 unit tests plus production build); focused accessible and real-GLB Playwright; full `npm run test:e2e` (12/12); and `git diff --check`.
- The real-GLB test now has a 240-second ceiling because the expanded four-memory path takes approximately 2.9 minutes on this 44 MB scene. Assertions were expanded, not relaxed. Visual acceptance remains exclusively with the owner.

## 2026-07-12 Locker centering and darker-lighting pass

- Moved the Blender-owned watch, Wings, and captain's hat roots from x=`0.42` to x=`0.56`; their colliders move with the stable roots. Baseball, Charging Bull, and both shelves were intentionally left unchanged.
- Updated affected Blender approval cameras plus the runtime watch/Wings focus targets. Reduced only locker-scene and approval-render lighting by approximately 12–15 percent; prop PBR materials and texture maps were not modified.
- Rebuilt via `npm run asset:locker`. Master: 50,238,219 bytes, SHA-256 `c284dce0a75f380270ffbd3bed38c009bdd7adb97794a269f6309daf5ef071c4`. GLB: 44,288,680 bytes, SHA-256 `96cf42d665fd41c3ecf4e384318251e42c1e99577eac5c1e7ebf93861c46a4d5`.
- Actual-browser proof: `.cache/assets/locker/browser/locker-centering-watch-1440.png` and `.cache/assets/locker/browser/locker-centering-overview-{1440,768,375}.png`. The real watch/Wings/hat nodes loaded, focus cues settled, a no-cache HTTP response matched the on-disk GLB bytes/hash, and no console/page errors or horizontal overflow were recorded.
- Validation passed: `python3 -m py_compile tools/blender/import_locker_room_props.py`; `npm run assets:check`; `npm run pipeline:evals` (6/6); `npm run check` (35/35 unit tests and production build); focused locker Playwright (5/5); full `npm run test:e2e` (12/12); and `git diff --check`.
- This is defect-screened comparison evidence, not agent visual approval. Final centering and darkness remain at the locker-room owner approval gate.

## 2026-07-11 Locker black-backdrop, jet-lag question, Wings, and Charging Bull pass

- Preserved the downloaded Wings and Charging Bull GLBs unchanged under `.cache/cockpit-pipeline/sources/locker-room/*/original/`; their SHA-256 values exactly match `/mnt/2TBHDD/Downloads`:
  - Wings: `71b308c7a2f25a6014a29613bf3cd33bf4a3883969fb4bec7e9067cf8be80af0`.
  - Charging Bull: `2858838f5d753571c5c8702fb061bf4005dd6e32460ed9a745c422a7e46fb7c8`.
- Neutral Blender 5.1.2 source inspection found one mesh, one material, and three native 1024 maps per prop. The Wings were reduced from 492,226 triangles to 48,000 and turned -90 degrees to face the player. The Bull was reduced from 498,476 to 59,999 triangles, kept at a -45-degree presentation angle, and placed on a dedicated matte-metal shelf.
- Added stable Blender-owned contracts and colliders: `LOCKER_PROP_WINGS` / `LOCKER_HITBOX_WINGS` / `locker.memory.wings`, and `LOCKER_PROP_CHARGING_BULL` / `LOCKER_HITBOX_CHARGING_BULL` / `locker.memory.chargingBull`.
- Regenerated `art-source/blender/locker_room_master.blend` at 30,705,426 bytes, SHA-256 `7c0b71e55f066d7c1b824e898614dddaad05c363d7d902a88114f933f545c0fb`.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:locker` - pass. Five known imported-environment transform warnings remain; glTF validation reported no errors and the expected generated-tangent warnings for normal-mapped imports.
- Generated `public/models/locker-room.glb` at 27,253,440 bytes, SHA-256 `3829754b92f9e06bf406fb7f2afce21336a3975ca422feb496e5cf88985cd69c`; the export report records 46 selected objects, four `game_id` parents, eight materials, and eighteen textures.
- A fresh request to `/models/locker-room.glb?v=tripo-locker-props-20260711` returned the same 27,253,440 bytes and SHA-256 as the file on disk.
- Runtime keeps the Wings, Bull, and hat as noninteractive textureless silhouettes until reducer state makes them available. The watch remains the only authored first interaction, and browser tests prove all four exported node names plus locked/revealed material states.
- Changed the locker canvas and fallback scene to black, removed `LOCKER REVEAL SCENE`, removed the bottom Pilot watch card, and added the compact native `Inspect watch` control beside the exact instruction `Begin with the pilot watch.`
- Replaced the watch prompt with the owner-provided Rolex GMT-Master/Pan Am question and immediate choices Brain fog, Motion sickness, Sleep deprivation, and Jet lag. Only Jet lag succeeds; the first and repeated wrong choices provide the time-zone and body-clock clues without erasing progress.
- Focused reducer/storage tests initially exposed an uppercase-normalization bug in visible choice labels. Lowercasing now happens before punctuation removal, and `jet lag`, `Jet Lag`, and `JET-LAG` are all covered.
- `npm run test -- src/game/state.test.ts src/game/storage.test.ts` - pass, 32/32.
- `npm run typecheck` - pass.
- `npm run test:e2e -- e2e/locker-room.spec.ts --workers=1` - pass, 5/5 in 1.2 minutes, including the real 27.25 MB GLB, watch collider, exact choices, progressive failure, keyboard focus, reload, reduced motion, retry, and accessible fallback.
- `npm run check` - pass; lint, typecheck, 32 Vitest tests, and production build completed.
- `npm run assets:check` - pass for all deployable GLBs; locker warnings are the documented generated-tangent rows plus informational unused UVs on the four colliders and shelf.
- `npm run pipeline:evals` - pass, 6/6. `python3 -m py_compile tools/blender/render_source_candidate.py tools/blender/import_locker_room_props.py` and `git diff --check` - pass.
- `npm run test:e2e -- --workers=1` - pass, 12/12 Chromium tests in 1.7 minutes, including both real Airbus and locker GLBs.
- Actual browser evidence inspected at 1440, 768, and 375 px with a computed `rgb(0, 0, 0)` shell, four watch choices, no locker memory tray, no obsolete badge, no horizontal overflow, and no console errors:
  - `.cache/assets/locker/browser/locker-black-props-1440.png`
  - `.cache/assets/locker/browser/locker-watch-jet-lag-question-1440.png`
  - `.cache/assets/locker/browser/locker-black-props-768.png`
  - `.cache/assets/locker/browser/locker-black-props-375.png`
- Remaining limitations: all four imported props remain owner-review candidates; baseball intake, the post-watch Wings/Bull sequence, exact Charging Bull personal story, Vercel preview, and owner visual approval remain open.

## 2026-07-11 Locker watch and captain's-hat Tripo intake

- Preserved the two Downloads sources unchanged under `.cache/cockpit-pipeline/sources/locker-room/*/original/`; SHA-256 values match the downloaded files exactly.
- Added deterministic neutral candidate rendering and owner-master prop intake through `tools/blender/render_source_candidate.py` and `tools/blender/import_locker_room_props.py`.
- Watch cleanup: 488,677 source triangles to 71,999 web triangles; three 4096 maps staged at 1024; stable `LOCKER_PROP_WATCH` / `LOCKER_HITBOX_WATCH` contract with `locker.memory.watch`.
- Hat cleanup: 488,608 source triangles to 69,999 web triangles; three 4096 maps staged at 1024; stable `LOCKER_PROP_CAPTAINS_HAT` / `LOCKER_HITBOX_CAPTAINS_HAT` contract with `locker.promotion.hat`.
- Replaced the temporary runtime hat geometry and runtime watch/hat hitboxes. The browser now raycasts the exported colliders, keeps the real hat visible with texture/normal maps removed in the locked state, and restores its authored material only after `lockerHatRevealed`.
- `BLENDER_BIN=/home/user1/.local/bin/blender BLENDER_EXPECTED_VERSION=5.1 npm run asset:locker` - pass. Blender source validation retained five known imported-environment transform warnings; glTF validation reported no errors.
- Generated `public/models/locker-room.glb` at 21,852,396 bytes with SHA-256 `eaa919f60faeb3bc4cdae5dbac969b961ac783d75d91c23cb7c462945feb4e59`; export report records 39 selected objects and two `game_id` nodes.
- `npm run typecheck` and `npm run lint` - pass after wiring GLB-node checks, visible-mesh pointer events, and locked/revealed hat material state.
- `npx playwright test e2e/locker-room.spec.ts` - all five cases passed across the focused run plus repaired real-GLB rerun. The first pass exposed only an insufficient post-reload wait for the larger GLB; the assertion timeout was raised without weakening the node/material/click checks.
- `npm run assets:check` - pass for all deployable GLBs. Locker output has no errors; expected generated-tangent warnings remain for normal-mapped imports, with two informational unused-UV rows on the simple colliders.
- `npm run check` - pass; lint, typecheck, 33 Vitest tests, and the production build completed.
- `npm run test:e2e` - pass, 12/12 Chromium tests in 57.5 seconds, including both real Airbus/locker GLBs.
- `python3 -m py_compile tools/blender/render_source_candidate.py tools/blender/import_locker_room_props.py`, `npm run pipeline:evals` (6/6), and `git diff --check` - pass.
- Actual browser evidence inspected at 1440, 768, and 375 px with no console errors:
  - `.cache/assets/locker/browser/locker-wide-real-props-1440.png`
  - `.cache/assets/locker/browser/locker-watch-real-prop-1440.png`
  - `.cache/assets/locker/browser/locker-watch-real-prop-768.png`
  - `.cache/assets/locker/browser/locker-watch-real-prop-375.png`
  - `.cache/assets/locker/browser/locker-hat-revealed-1440.png`
- Checkpoint limitations, superseded by the current section above: the watch and hat were owner-review candidates; baseball, airline wings, and Charging Bull visuals were not yet imported; Vercel and owner approval remained open.

## 2026-07-11 Epic Airbus-to-locker transition and watch-first gate

- Replaced the immediate locker cut with a staged cinematic: 900 ms fade to black, pause, centered Captain's-journey sentence, asset-ready reveal, wide locker hold, and a 4.5-second cubic-eased move toward the lower watch area.
- Added `lockerIntroCompleted` in schema v5. Fresh Airbus handoffs play the cinematic; v3/v4 and completed/resumed locker saves keep their progress and skip it. Replay does not alter progression.
- Added visible Skip cinematic and Replay intro controls, Escape skip, modal focus trapping, watch focus restoration, reduced-motion short fades/immediate camera placement, and an accessible no-WebGL equivalent.
- Reducer and both presentation paths now expose only the watch for a new locker sequence. Baseball, wings, Charging Bull, hat claiming, and Captain Mode continuation remain locked until Tripo intake and later sequence authoring.
- At this checkpoint, added one warm practical light and the runtime placeholder `LOCKER_PROP_CAPTAINS_HAT_SILHOUETTE`; the later intake section above records its replacement by the real exported hat.
- Preserved the unchanged environment GLB at 12,850,484 bytes and SHA-256 `c5e79ba07c9947bd859d05e1cd47ca004b6b84915ff32b2648149ed5512f17bd`.
- `npm run check` - pass; lint, typecheck, 33 Vitest tests, and production build.
- `npm run test:e2e` - pass; 12 Chromium tests in 1.1 minutes. Coverage includes the real Airbus/locker GLBs, exact intro copy, skip/replay, watch-only gating, wrong/repeated-wrong hints, schema persistence, directed camera state, projected 3D watch hitbox, reduced motion, keyboard focus, retry, and accessible fallback.
- `npm run assets:check` - pass; no GLB errors. Existing generated-tangent warnings for the imported locker maps remain unchanged.
- `npm run pipeline:evals` - pass, 6/6; `git diff --check` - pass.
- Actual browser captures inspected with no console errors:
  - `/tmp/locker-epic-title-1440.png`
  - `/tmp/locker-wide-reveal-1440.png`
  - `/tmp/locker-watch-focus-1440.png`
  - `/tmp/locker-watch-focus-768.png`
  - `/tmp/locker-title-reduced-375.png`
  - `/tmp/locker-watch-focus-375.png`
- Browser repair notes: the first hat silhouette was visibly oversized and floating, so it was scaled down and placed deeper on the upper shelf before evidence was recorded. Full parallel e2e initially exceeded the default 30-second timeout while both large GLBs loaded; the real locker test now uses the same 75-second budget as the Airbus test without reducing assertions.
- Checkpoint limitation, superseded in part by the intake section above: watch/hat Tripo meshes had not yet been imported; the later keepsake order and Vercel/owner gate remain open.

## 2026-07-10 Locker room Sketchfab environment import

- Normalized owner-downloaded source archives under `.cache/cockpit-pipeline/sources/locker-room/**`.
- Imported Game Locker and Locker room bench into `art-source/blender/locker_room_master.blend` through `tools/blender/create_locker_room_proxy.py`.
- Preserved the original downloaded zips untouched and staged extracted/optimized glTF copies under cache.
- Texture staging: six 2048x2048 textures in the Blender source; the bench maps were downscaled from 4096x4096 and the Game Locker normal map was re-encoded for Blender compatibility.
- Runtime contract preserved through five React Three Fiber transparent hitboxes: `locker.memory.watch`, `locker.memory.baseball`, `locker.memory.wings`, `locker.memory.charging_bull`, and `locker.promotion.hat`.
- Owner-adjusted Blender export - pass; produced `public/models/locker-room.glb` at 12,850,484 bytes with 30 source-hierarchy objects, 2 materials, six 2048 textures, and SHA-256 `c5e79ba07c9947bd859d05e1cd47ca004b6b84915ff32b2648149ed5512f17bd`. glTF validation reported no errors and expected generated-tangent warnings.
- Removed the old visible proxy locker shell, shelves, cubby door, side lockers, and placeholder prop meshes from the source-present build. The downloaded Game Locker and bench are the visible scene assets; gameplay is preserved with invisible 3D hitboxes and HTML controls until the Tripo props arrive.
- Fixed the downloaded bench orientation, kept its wood planks facing upward, preserved the Game Locker's imported texture maps, and added balanced neutral runtime lighting so the weathered blue-gray material remains readable.
- `npm run assets:check` - pass; no GLB validation errors. Locker warnings are generated tangent-space rows from imported normal-mapped materials; existing informational unused-UV/empty-node output remains.
- `npm run check` - pass; lint, typecheck, 32 Vitest tests, and production build.
- `npx playwright test e2e/locker-room.spec.ts` - pass; 4 Chromium tests, including real GLB request and 3D canvas memory picking after the imported environment mesh.
- `npm run test:e2e` - pass; 11 Chromium tests.
- Visual evidence:
  - `.cache/assets/locker/previews/cam_locker_approval_hero.png`
  - `.cache/assets/locker/previews/cam_locker_approval_detail.png`
  - `/home/user1/Pictures/Screenshots/Screenshot from 2026-07-10 21-55-29.png` (owner target)
  - `/tmp/locker-reference-lit-browser-1440b.png` (actual browser proof)
- Remaining limitations: personal memory props are represented by invisible hitboxes until the owner-supplied Tripo assets arrive; owner visual approval and Vercel preview are still required for the locker room gate.

## 2026-07-10 Airbus loading and desktop viewer controls

- **Production approval:** The owner approved the current Airbus A320 First-Officer experience for production on 2026-07-10. The `A320 PLAYABLE PROOF` badge is removed; older approval-candidate limitations later in this report are retained as dated history and are superseded by this decision.
- Fairness/readability follow-up: centered and tightened the Airbus feedback dock, increased primary dock/question text to 16.8 px, moved Help and Fullscreen to the lower-right corner, removed the visible reset button, removed the Airbus Hint button, and added concise function descriptions to all five cards. The `R` keyboard reset remains available.
- Dock density follow-up: lowered the normal feedback dock to a 14 px bottom inset and placed Restart beside the status message, removing the mostly empty second row. The Airline Transport Pilot state still expands upward to fit its full question and answer form.
- Replaced answer-revealing target names with neutral accessibility-only drop-zone identifiers and faint, unlabeled silhouettes for the visible placement targets. Wrong placements give one generic retry message without naming the correct control.
- Silhouette follow-up: the placement layer now uses distinct low-detail outlines for the sidestick grip, paired thrust levers, gear handle, radio faceplate, and altitude display. No numbered target chip is rendered visually; focus/drag-over strengthens the glow without revealing text.
- Airline Transport Pilot input accepts `1500`, `1,500`, `1500 hour`, and `1500 hours`; the question explicitly requests hours and the celebration action now reads `Continue`.
- Workstation Brave screenshots at 1440 confirm readable card descriptions, a centered dock, neutral wrong feedback, and no visible target answer labels. DOM measurements confirm exact centering at 1280/1440/1920.
- `npm run check` passed with 21 Vitest tests after the fairness pass.
- Follow-up polish: added clean runtime art for briefing/loading/fallback, placed Help and Fullscreen in the lower-right corner, retained exact keyboard camera reset, added native Enter submission, and added a confetti qualification dialog with explicit locker continuation.
- Removed `AirbusLoadingFallback` greybox geometry. The shell loader now has a 600 ms minimum, waits for two framed render cycles, and resets on initial entry, retry, and full-game Restart.
- Workstation Brave rendered the real GLB and proved camera reset from a moved 76 degree view back to the approved transform and 68 degree FOV exactly.
- Browser evidence confirms the loader reappears after Restart, the compact dock remains centered while Help and Fullscreen occupy the lower-right corner, the opening uses the game-ready cockpit, and the celebration is visually correct at 1440 px.
- Focused browser tests passed for normal Enter qualification-to-locker flow, failed-load retry/fallback, Help focus/layout, and reduced-motion celebration reload.
- `npm run check` passed with 17 Vitest tests; assets, glTF, three A320 gates, pipeline evals (6/6), and `git diff --check` passed.
- Regression repair: removed the speculative pre-render WebGL context probe and permanent canvas-fallback latch after the owner reported the cockpit no longer worked correctly. The actual loaded and framed A320 scene is again the sole ready-state authority.
- Added one A320 loader using `public/images/a320-fo-view.png`, real GLB byte/progress reporting, and a first-rendered-frame readiness gate.
- Added recoverable `Retry 3D` and static-image accessible fallback paths for GLB/network failures.
- Added phase-aware viewer help, full-shell fullscreen, reset, typing-target shortcut suppression, seated A320 zoom clamped to 50-76 degrees, and continuous target projection.
- `npm run check` passed: lint, typecheck, 16 Vitest tests, and production build.
- Focused Playwright failure/retry/fallback and help/focus coverage passed: 2 tests.
- `npm run assets:check`, glTF validation, all three A320 gate validations, `npm run pipeline:evals` (6/6), and `git diff --check` passed; existing informational UV/empty-node rows remain.
- Loader evidence: `/tmp/a320-loading-1440-playwright.png` at 1440x900.
- Limitation: local full-GLB Playwright workers ended before reporting results for zoom/full-render capture. Agent-browser cannot render WebGL here. Those checks are not claimed as passing.
- Owner gate closed on 2026-07-10 after desktop browser review. The approved production baseline retains the documented imported-source limitations outside the five gameplay targets.
- Promotion validation: `npm run check`, `npm run assets:check`, glTF validation, all three A320 gates, and pipeline evals (6/6) passed. The real-GLB smoke passed in the first run; the three state-flow smoke tests passed together after updating stale non-leaking card assertions. The focused viewer-help layout/focus test passed after aligning it with the approved lower-right controls.
- CI browser-smoke repair: two long-running 38 MiB real-GLB interaction tests exhausted the GitHub runner and stalled Chromium input/locator operations while all six lightweight flows passed. CI now uses one Playwright worker and one bounded production smoke covering GLB delivery, first-frame readiness, the approved 68 degree camera, projected targets, and console health. Placement, persistence, and progression remain covered in the lightweight browser flows; seated zoom/reset retains workstation-browser evidence.

Update this file with actual evidence after every milestone. Do not replace failures with optimistic prose.

| Check | Expected | Actual | Status | Follow-up |
|---|---|---|---|---|
| `npm run lint` | No lint errors | Passed standalone and inside `npm run check` after A320 five-card feedback simplification | Pass | Rerun after every code change |
| `npm run typecheck` | No Typecheck errors | Passed standalone and inside `npm run check` after A320 five-card feedback simplification | Pass | Rerun after every code change |
| `npm run test` | Reducer and persistence tests pass | 16 Vitest tests passed after removing the Airbus clock card while retaining the ATP gate | Pass | Add focused tests per puzzle |
| `npm run build` | Vite production build succeeds | Passed inside `npm run check` after A320 five-card feedback simplification | Pass | Track runtime bundle and asset budgets |
| `npm run test:e2e` | Captain/locker/airbus loop, A320 GLB proof, immediate feedback, no clock card, ATP gate, and reload path pass in Chromium | Passed 4 Chromium tests after adding GLB-backed First-Officer target pivots and native keyboard placement proof | Pass | Keep browser tests current with each milestone |
| `npm run assets:check` | No invalid production GLBs | Passed for `public/models/airbus-first-officer.glb` and `public/models/dc9-cockpit.glb`; validator output has informational unused UV/empty-node rows only | Pass with info | Must validate every committed GLB |
| `npx gltf-transform validate public/models/airbus-first-officer.glb` | A320 cockpit GLB has no glTF validation errors | Passed with no errors or warnings; five informational unused `TEXCOORD_0` rows remain for target meshes | Pass with info | Rerun after every A320 GLB update |
| `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` | Browser integration gate artifact is structurally valid | Passed after updating the gate for production-candidate screenshots at 375, 768, 1440, and 1920 px | Pass | Rerun after browser evidence changes |
| `npm run references:validate` | Reference manifest is structurally valid | Passed for 24 references; wrote `.cache/references/manifest-validation.json` | Pass | Rerun after reference-manifest edits |
| `npm run references:download` | Download only entries with explicit direct image URLs and record hashes | Passed; downloaded 4 Commons images and skipped the link-only Simulation Daily source | Pass | Use `--force` only after reviewing changed local files |
| `npm run references:contact-sheet` | Generate labeled DC-9-51 contact sheet | Passed; wrote `art-source/references/dc9-51/contact-sheets/dc9-51-contact-sheet.svg` | Pass | Inspect after new visual sources |
| `npm run references:brief` | Generate modeling brief from manifest | Passed; wrote `art-source/references/dc9-51/notes/modeling-brief.md` | Pass | Regenerate after manifest edits |
| `npm run references:check` | Offline aggregate check validates manifest, artifacts, Blender scene, and preview render | Passed after recursive manifest validation; rendered `.cache/references/dc9_reference_overview.png` with Blender 5.1.2 | Pass with warnings | Rerun before reference-pack PR |
| `BLENDER_BIN=/home/user1/.local/bin/blender blender --background --python tools/blender/setup_dc9_reference_scene.py` | Create/update reference scene without touching `dc9_master.blend` | Passed with Blender 5.1.2; saved `art-source/blender/dc9_reference_scene.blend`; warning only: `Material.use_nodes` deprecation for Blender 6.0 | Pass | Track Blender API deprecation before Blender 6 |
| `npm ci` | Install locked dependencies from a portable registry | Passed after normalizing 447 lockfile `resolved` URLs from the internal package gateway to `https://registry.npmjs.org/`; 396 packages installed, 0 vulnerabilities | Pass | Keep lockfile URLs portable |
| `npm run check` | Lint, typecheck, tests, and build pass | Passed after A320 pivot-backed target pass; lint, typecheck, 16 tests, and production build completed | Pass | Rerun after code changes |
| `python3 -m unittest discover tools/blender/cockpit_pipeline/tests` | Pipeline schemas, stage contracts, gate examples, and workflow eval runner validate | Passed after agent gate validation upgrade; 7 tests | Pass | Rerun after pipeline contract changes |
| `npm run pipeline:evals` | Deterministic guardrail evals catch known agent workflow failures | Passed; 6/6 eval fixtures covered Tripo proxy promotion, missing Agent 0 authority, optimization contract breaks, aircraft mixing, and spoiler-leak protection | Pass | Add fixtures for new agent failure modes |
| `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate ...` | Structured gate examples validate for reference authority, runtime contract, material optimization, and browser integration | Passed for all four checked-in example artifacts | Pass | Real milestone gates must validate their own artifact paths |
| `npm run references:validate` | Reference manifest covers checked-in images and verifies recorded hashes | Passed for 24 references | Pass | Rerun after reference-manifest edits |
| 768 / 1440 px visual check | No clipping or blocked controls on the active desktop/tablet target | Captured A320 five-card feedback ATP screenshots at 768 and 1440 px plus wrong-placement 1440 px with no console or page errors; mobile mode explicitly deferred by owner request | Pass | Mobile cockpit UI polish is a later pass |
| DC-9 realism review | Captain view reads as model-correct DC-9 | In-progress against greybox placeholders | In progress | Requires Blender milestone and owner approval |
| Airbus realism review | Correct model-specific cockpit | A320 Cockpit 2 browser proof now applies a runtime FO/right-seat camera lock and controlled app lighting because the exported game camera was centered and imported GLB lights overexposed the scene; owner visual approval still pending | In progress | Owner review before removing proof label or calling final production art |

## 2026-07-09 Airbus pivot-backed First-Officer target evidence

- Final approval-candidate captures were inspected at the approval-blocking 1440 and 768 px widths. The initial and target-visible pairs show the real shaded GLB and all five compact target pins aligned to their intended cockpit controls.
- Supporting checks captured a 375 px sanity view and 768 px reduced-motion view. The 375 px result is informative only, per owner scope.
- Browser evidence:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-approval-candidate-initial-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-approval-candidate-targets-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-approval-candidate-initial-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-approval-candidate-targets-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-approval-candidate-sanity-375.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-approval-candidate-reduced-motion-768.png`
- The installed `agent-browser` CLI verified the live Vite app with software-WebGL flags. No application errors were observed; the console retains the known Three `Clock` deprecation warning.

- Added five deterministic A320 First-Officer target pivots and invisible hitboxes:
  - `AIRBUS_A320_TARGET_SIDESTICK_PIVOT` / `AIRBUS_A320_TARGET_SIDESTICK_HITBOX`
  - `AIRBUS_A320_TARGET_THRUST_PIVOT` / `AIRBUS_A320_TARGET_THRUST_HITBOX`
  - `AIRBUS_A320_TARGET_GEAR_PIVOT` / `AIRBUS_A320_TARGET_GEAR_HITBOX`
  - `AIRBUS_A320_TARGET_RADIO_PIVOT` / `AIRBUS_A320_TARGET_RADIO_HITBOX`
  - `AIRBUS_A320_TARGET_ALTITUDE_PIVOT` / `AIRBUS_A320_TARGET_ALTITUDE_HITBOX`
- Assembly validation - pass; status `pass`, 5 label targets, 5 pivot-verified label targets, 5 total pivot-verified targets.
- Runtime target coordinate correction - pass; the assembly report records both Blender-space locations and intended runtime locations after Blender-to-glTF axis conversion.
- `python3 -m py_compile tools/blender/cockpit_pipeline/a320_assembly_blender_build.py tools/blender/cockpit_pipeline/a320_assembly_job.py tools/blender/cockpit_pipeline/a320_shading_blender_apply.py tools/blender/cockpit_pipeline/a320_shading_job.py` - pass.
- `python3 -m tools.blender.cockpit_pipeline.preflight` - pass; Blender 5.1.2, Node v26.3.0.
- `BLENDER_BIN=/home/user1/.local/bin/blender python3 -m tools.blender.cockpit_pipeline.pipeline_cli run-a320-assembly-job` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-assembly/manifests/assembly-complete.json` - pass.
- `BLENDER_BIN=/home/user1/.local/bin/blender python3 -m tools.blender.cockpit_pipeline.pipeline_cli run-a320-shading-job` - pass.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:airbus` - pass; regenerated `public/models/airbus-first-officer.glb`.
- Runtime GLB SHA-256: `d40d50006091230a2a04372cf57ee4ee7f0bfa3bce4bc01ebda05259ca9e482b`; size `39,875,220` bytes.
- `.cache/assets/airbus/asset-report.json` - pass; validation passed with 121 warnings and 127 candidate notes from preserved imported-source limitations; export contract has 149 `game_id` nodes and 150 selected objects.
- Shading validation - pass; runtime node names and `game_id` metadata preserved, missing runtime nodes `[]`, material count `12`.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate runtime-contract art-source/cockpit-pipeline/gates/a320-cockpit-2-runtime-contract.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate material-optimization art-source/cockpit-pipeline/gates/a320-cockpit-2-material-optimization.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors or warnings, with five informational `UNUSED_OBJECT` rows for target mesh `TEXCOORD_0`.
- `npm run assets:check` - pass; A320 and DC-9 GLBs have no errors or warnings, with informational unused UV/empty-node rows.
- `npm run pipeline:evals` - pass; 6/6 eval fixtures.
- `npm run typecheck` - pass.
- `npm run lint` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests. The A320 proof verifies GLB-backed projected target mode, then completes card placement through the native keyboard equivalent.
- `npm run check` - pass; lint, typecheck, 16 Vitest tests, and production build completed.
- `git diff --check` - pass.
- Remaining limitation: owner visual approval is still required before removing `A320 PLAYABLE PROOF`; imported source mesh controls outside the five player-facing label targets remain deferred.

## 2026-07-09 Airbus desktop visual correction after owner feedback

Superseded experiment: the contained reference-image backing described below was rejected and removed. The final approval candidate renders the regenerated shaded GLB directly and uses asset-backed projected pins.

- Owner feedback identified the A320 desktop view as visually failed: the sidestick was cut off and the five target boxes were not aligned to the visible controls.
- Repaired the player-facing desktop composition to use the contained `public/images/a320-fo-view.png` backing at 96vw so the full sidestick and center pedestal remain visible at 1440x900.
- Kept `public/models/airbus-first-officer.glb` loaded for runtime contract and target collider proof, but hid non-collider GLB meshes in this temporary visual repair because the direct GLB-only render remained too dark for owner-facing target placement.
- Playwright desktop screenshot captured and inspected: `/tmp/a320-desktop-fixed.png`.
- Final measured target boxes at 1440x900:
  - sidestick `x=1267 y=536 w=86 h=153`
  - thrust `x=252 y=622 w=202 h=117`
  - gear `x=594 y=419 w=65 h=126`
  - radio `x=525 y=680 w=187 h=90`
  - altitude `x=295 y=173 w=302 h=50`
- `npm run typecheck` - pass during repair loop.
- Remaining limitation: this is a desktop visual correction, not final direct GLB-only visual approval.

## 2026-07-09 Airbus production-ready approval candidate evidence

- `python3 -m py_compile tools/blender/cockpit_pipeline/a320_shading_blender_apply.py tools/blender/cockpit_pipeline/a320_shading_job.py` - pass.
- `python3 -m tools.blender.cockpit_pipeline.preflight` - pass earlier in this run; Blender 5.1.2, Node v26.3.0, Git LFS available, dirty worktree expected for this implementation.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli run-a320-shading-job` - pass after making missing Sketchfab viewer/parity files optional and making the contact sheet skip absent optional parity renders.
- Shading validation - pass; runtime node names, `game_id` metadata, UV layers, and approved assembly immutability preserved; dimension drift `0.0`.
- Loose-fragment cleanup - pass; quarantined `AIRBUS_A320_STATIC_119_OBJECT_93_001`, `AIRBUS_A320_STATIC_120_OBJECT_94`, `AIRBUS_A320_STATIC_121_OBJECT_95`, and `AIRBUS_A320_STATIC_122_OBJECT_96_001` in `art-source/cockpit-pipeline/builds/shaded/a320-cockpit-2-shading/loose-part-review-report.json`.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:airbus` - pass; regenerated `public/models/airbus-first-officer.glb` through the normal asset exporter.
- Runtime/staged GLB SHA-256: `c94ada9dbfe7bdfb29d3a75071120a1823c6963a0de2b6d3f815900974d9ac8b`; size `39,849,104` bytes.
- `strings public/models/airbus-first-officer.glb` quarantine check - pass; no quarantined `OBJECT_93` through `OBJECT_96` runtime names found in the deployable GLB.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-shading/manifests/shading-complete.json` - pass; hashes verified.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate runtime-contract art-source/cockpit-pipeline/gates/a320-cockpit-2-runtime-contract.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate material-optimization art-source/cockpit-pipeline/gates/a320-cockpit-2-material-optimization.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors, warnings, infos, or hints.
- `npm run assets:check` - pass; A320 GLB has no errors, warnings, infos, or hints, and existing DC-9 informational rows remain.
- `npm run pipeline:evals` - pass; 6/6 eval fixtures.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests.
- `npm run check` - pass; lint, typecheck, 16 Vitest tests, and production build completed.
- Playwright browser screenshots captured from `http://127.0.0.1:5173/` after real A320 GLB load; each capture had 5 targets, zero `CLOCK` cards, visible canvas, and no console or page errors:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-shading/browser-375-airbus-fo.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-shading/browser-768-airbus-fo.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-shading/browser-1440-airbus-fo.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-shading/browser-1920-airbus-fo.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-shading/browser-768-airbus-fo-reduced-motion.png`
- Remaining limitation: owner visual approval is still required before removing `A320 PLAYABLE PROOF` or calling this final production Airbus cockpit art; direct imported-control pivots remain deferred.

## 2026-07-04 Review repair evidence

- `git ls-files public/models/airbus-first-officer.glb public/images/a320-cockpit-integration-proof.png` - pass; both runtime assets are now tracked in the patch.
- `npm run assets:check` - pass; A320 GLB reported no errors, warnings, infos, or hints; existing DC-9 validator info rows remain.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests passed, including the A320 GLB 200-response integration proof.
- `npm run check` - pass; lint, typecheck, 9 Vitest tests, and production build completed.

## 2026-07-04 Broader worktree stabilization evidence

- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-assembly/manifests/assembly-complete.json` - pass after refreshing report hashes.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-shading/manifests/shading-complete.json` - pass after refreshing the shaded `.blend`, report, and assembly input hashes.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `python3 -m unittest discover tools/blender/cockpit_pipeline/tests` - pass; 8 tests.
- `npm run pipeline:evals` - pass; 6/6 guardrail eval fixtures.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors, warnings, infos, or hints.

## 2026-07-04 PR conflict-resolution evidence

- `npm run check` - pass after merging `origin/main` into the A320 browser integration proof branch.
- `npm run assets:check` - pass after conflict resolution; A320 GLB reported no errors, warnings, infos, or hints, and existing DC-9 validator info rows remain.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-assembly/manifests/assembly-complete.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-shading/manifests/shading-complete.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests passed, including the A320 GLB 200-response proof.

## 2026-07-04 Opening page refinement evidence

- `npm run check` - pass after replacing the generic whole-game briefing with a spoiler-safe A320 First-Officer opening screen.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests passed after updating the opening heading expectation.
- Playwright screenshots captured and reviewed at 1440, 768, and 375 px:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-375.png`

## 2026-07-04 Player-facing title rename evidence

- `npm run check` - pass after changing the player-facing game title to `The Captain's Key`.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests passed after updating the opening heading expectation.
- Playwright screenshots refreshed and reviewed at 1440, 768, and 375 px with the new title:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-375.png`

## 2026-07-04 First-officer opening image evidence

- Promoted owner-provided screenshot `/home/user1/Pictures/Screenshots/F0-view.png` to `public/images/a320-fo-view.png` for the opening hero image.
- `npm run check` - pass after switching the opening hero image and tuning the crop toward the FO/right-seat station.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests passed.
- Playwright screenshots refreshed and reviewed at 1440, 768, and 375 px:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/opening-375.png`

## 2026-07-06 Airbus direct-GLB playable proof evidence

- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:airbus` - pass; exported the owner-cleaned shaded A320 source to `public/models/airbus-first-officer.glb`.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate runtime-contract art-source/cockpit-pipeline/gates/a320-cockpit-2-runtime-contract.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate material-optimization art-source/cockpit-pipeline/gates/a320-cockpit-2-material-optimization.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `python3 -m unittest tools.blender.cockpit_pipeline.tests.test_pipeline_contracts` - pass; browser integration schema example still validates after renaming the gate field to `spoilerProtectionChecked`.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors, warnings, infos, or hints.
- `npm run lint` - pass.
- `npm run typecheck` - pass.
- `npm run test` - pass; 2 test files and 9 tests.
- `npm run build` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests including the A320 playable proof GLB check.
- `npm run assets:check` - pass; A320 has no errors, warnings, infos, or hints, with existing DC-9 validator info rows still present.
- Playwright screenshots refreshed and reviewed at 1440, 768, and 375 px with the real GLB visible from the exported First-Officer seat camera:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-playable-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-playable-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-playable-375.png`

## 2026-07-06 Airbus First-Officer playable repair evidence

- Generated a UI concept reference with the built-in image tool:
  - `/home/user1/.codex/generated_images/019f3663-2316-73a1-a793-3ac8fa73f84e/ig_030598814eb65800016a4b5f4875c0819995d4974d9af1afb6.png`
- Reproduced the pre-fix broken Airbus phase locally:
  - `.cache/screenshots/pre-fix-airbus-1440.png`
- `npm run test -- src/game/state.test.ts` - pass; 7 reducer tests including card move/retry behavior.
- `npm run lint` - pass.
- `npm run typecheck` - pass.
- `npm run test` - pass; 2 test files and 10 tests.
- `npm run build` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium smoke tests cover the A320 GLB response, no Airbus comboboxes, card/target placement, full game progression, and reload persistence.
- `npm run assets:check` - pass; A320 has no errors, warnings, infos, or hints, with existing DC-9 validator info rows still present.
- `npm run check` - pass; lint, typecheck, 10 Vitest tests, and production build completed.

## 2026-07-06 Airbus wide runtime camera evidence

- Changed the Airbus gameplay camera to preserve `CAM_AIRBUS_FIRST_OFFICER_GAME_VIEW` position/quaternion while using a 68 degree runtime FOV.
- Retuned mobile target spacing for the wider cockpit view.
- Playwright direct-GLB screenshot pass captured and reviewed canvas opacity 1 with no console errors at 1440, 768, and 375 px:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-375.png`

## 2026-07-06 Airbus top tray simplification evidence

- Removed the visible `Place each cockpit label` heading while preserving a screen-reader-only section heading.
- Moved the Airbus card tray closer to the top of the viewport and reduced card height.
- Removed `Ready` and `Decoy` from unplaced cards; card faces now show only the label until placed.
- Playwright screenshot pass captured 1440, 768, and 375 px with canvas opacity 1, no console errors, no visible heading, and `CLOCK` card text reduced to `CLOCK`:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-375.png`
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium tests.
- `npm run lint` - pass.
- `npm run test -- src/game/state.test.ts` - pass; 7 reducer tests.

## 2026-07-06 Airbus direct cockpit hotspot evidence

- Replaced visible cockpit placeholder slots with transparent HTML drop hotspots aligned to the A320 cockpit parts.
- Dragging a card over a part now applies an outline highlight to that part; dropping the card directly on the part assigns it.
- The accessible click/keyboard path is preserved through the same named target buttons.
- Retuned hotspot geometry so the sidestick outline sits on the sidestick itself, thrust/radio are aligned to their rendered cockpit areas, altitude sits on the glare-shield/FCU strip, and narrow portrait view uses a wider runtime FOV so the sidestick is visible before highlighting.
- Updated gameplay after owner feedback: valid and decoy cockpit objects both accept cards, no cockpit object is visually highlighted until a card is dragged over it, and correctness is judged only after all six cards are placed.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests, including hidden pre-drag hotspots, hotspot drag-enter highlight, decoy placement, full Verify-to-locker transition, and reload persistence.
- `npm run lint` - pass.
- `npm run test -- src/game/state.test.ts` - pass; 8 reducer tests including decoy placement without early grading.
- `npm run check` - pass; lint, typecheck, 11 Vitest tests, and production build completed.
- `git diff --check` - pass.
- Playwright screenshot pass captured desktop/tablet widths 1440 and 768 px with canvas opacity 1, no console errors, no pre-drag cockpit highlights, no visible `Drop card` cockpit placeholders, and no visible `Place each cockpit label` heading:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-768.png`
- Sidestick hotspot highlight screenshot captured after GLB load:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-hotspot-highlight-1440.png`
- Decoy hotspot highlight screenshot captured after GLB load:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-decoy-highlight-1440.png`
- Playwright browser QA used because the Browser plugin runtime was not available in this session. Manual script checks passed for pointer drag placement, keyboard-only placement, wrong-card retry, reduced-motion mode, and `?skip3d=1` completion with no console errors.
- Playwright screenshots captured and reviewed at 1440, 768, and 375 px:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-repair-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-repair-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-repair-375.png`
- Superseded limitation: the static source-review cockpit backing has been removed from the Airbus gameplay phase by the direct-GLB camera repair below. Owner visual approval, individual pivots, and live display treatments remain future work.

## 2026-07-06 Airbus direct-GLB camera repair evidence

- `/home/user1/.local/bin/blender --version` - Blender 5.1.2.
- Blender source camera probe rendered `.cache/screenshots/a320-direct-camera-before.png`; reimported GLB camera probe rendered `.cache/screenshots/a320-imported-glb-camera.png`.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:airbus` - pass; exported `public/models/airbus-first-officer.glb`.
- `public/models/airbus-first-officer.glb` - 35,098,268 bytes; SHA-256 `033438f0674423356a64e1b2d9f9430072e65790670ab5cdbbcd62c61b9eedff`.
- `.cache/assets/airbus/validation.json` - pass; 147 existing proof-stage warnings remain for unapplied/unverified candidate meshes, with no `CAM_AIRBUS_*` camera metadata warnings.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors, warnings, infos, or hints.
- `npm run test -- src/game/state.test.ts` - pass; 7 reducer tests.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 3 Chromium tests cover the A320 GLB response, no Airbus comboboxes, card/target placement, real Verify-to-locker transition, and reload persistence.
- `npm run assets:check` - pass; A320 has no errors, warnings, infos, or hints, with existing DC-9 validator info rows still present.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate runtime-contract art-source/cockpit-pipeline/gates/a320-cockpit-2-runtime-contract.json` - pass.
- Manual Playwright QA passed for wrong-card retry, keyboard-only placement, hint, reduced-motion mode, and real Verify-to-locker completion with no console errors.
- Direct-GLB Playwright screenshots captured and reviewed with canvas opacity 1 and no console errors:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-direct-glb-375.png`
- `npm run check` - pass; lint, typecheck, 10 Vitest tests, and production build completed.

## 2026-07-07 Airbus ready gate and ATP deferral evidence

- Hid the Airbus card tray, cockpit hotspots, dock controls, and ATP question until the A320 GLB camera-ready callback fires; the early load state now shows only cockpit loading text.
- Deferred the ATP flight-hours question until all six cards are placed and the five real cockpit controls are correct.
- Removed the `1500` placeholder and added stale-save cleanup so Airbus saves reload with a blank ATP answer.
- Removed the temporary browser-only display reflection after owner review; the FO-side display now comes only from the GLB render.
- `npm run test -- src/game/state.test.ts src/game/storage.test.ts` - pass; 13 focused reducer/storage tests.
- `npm run lint` - pass.
- `npm run typecheck` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests cover hidden initial ATP, blank ATP reveal, wrong full-board ATP hiding, real Verify-to-locker transition, and reload persistence.
- `npm run check` - pass; lint, typecheck, 13 Vitest tests, and production build completed.
- `git diff --check` - pass.
- Playwright ready-gated screenshot pass captured desktop/tablet widths 1440 and 768 px with early state card count 0, ATP count 0, settled canvas opacity 1, no console errors, no ATP question before board completion, and the A320 cockpit visible behind the cards:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-ready-gated-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-ready-gated-768.png`

## 2026-07-07 Vercel cockpit preview loading evidence

- Diagnosed protected preview `dpl_HQmr9mCGDGRbyAgRrTiGTzdCx619`; Vercel build was Ready and produced the expected Vite app shell and JS chunk.
- `npx vercel curl /models/airbus-first-officer.glb --deployment https://cockpit-escape-room-oo8parvv2-ottoagent007-gmailcoms-projects.vercel.app -- --head` showed the deployed Airbus runtime GLB was only 133 bytes, matching the Git LFS pointer instead of the 35,098,268-byte cockpit model.
- `git cat-file -s HEAD:public/models/airbus-first-officer.glb` returned 133 and `git show HEAD:public/models/airbus-first-officer.glb` showed the `version https://git-lfs.github.com/spec/v1` pointer for SHA-256 `033438f0674423356a64e1b2d9f9430072e65790670ab5cdbbcd62c61b9eedff`.
- Updated `.gitattributes` so deployable `public/models/*.glb` files are normal Git blobs while source/staged `.glb` files remain under LFS.
- Staged tree check confirmed `public/models/airbus-first-officer.glb` is now a 35,098,268-byte plain Git blob whose first bytes are `glTF`.
- `git diff --check` - pass.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors, warnings, infos, or hints.
- `npm run assets:check` - pass; A320 has no errors, warnings, infos, or hints, with existing DC-9 validator info rows still present.
- `npm run build` - pass.
- Pushed commit `c1c5981` and Vercel built preview `dpl_2DuN1koZ8WxSPHzVvbqefTYxYa65` from commit `c1c5981`.
- `npx vercel curl /models/airbus-first-officer.glb --deployment https://cockpit-escape-room-2ig7xn4kg-ottoagent007-gmailcoms-projects.vercel.app -- --head` - pass; deployed GLB now returns `content-type: model/gltf-binary` and `content-length: 35098268`.

## 2026-07-08 Airbus production-readiness browser lighting proof

- Added `plans/0004-a320-cockpit-production-readiness.md` for the A320 browser-proof checkpoint.
- Tuned `src/scenes/PrototypeScene.tsx` so the A320 runtime uses a named `AirbusRuntimeLighting` rig with ambient, hemisphere, directional, and point fills.
- Kept the exported `CAM_AIRBUS_FIRST_OFFICER_GAME_VIEW` camera path and retained constrained FO OrbitControls with no pan, no Airbus zoom, a fixed look distance, and explicit polar/azimuth limits.
- Switched Canvas shadows to `percentage`, removing the repeated deprecated `PCFSoftShadowMap` warning from new captures; the remaining browser warning is the pre-existing Three `Clock` deprecation.
- No generated GLBs were edited or regenerated for this checkpoint.
- Baseline browser screenshots captured at 1440, 768, and 375 px:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-before-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-before-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-before-375.png`
- Post-change browser screenshots captured at 1440, 768, and 375 px with no app console errors and no pre-drag hotspot outlines:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-lighting-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-lighting-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-lighting-375.png`
- Browser plugin tools were not available in this session, so Playwright was used for browser evidence.
- A direct mouse-drag orbit screenshot attempt was discarded because the Playwright page closed during the action; orbit behavior is covered by code review of `LimitedOrbitControls` constraints and the GLB/canvas smoke path.
- `npm run lint` - pass.
- `npm run typecheck` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests cover the A320 GLB load, hidden initial ATP, hotspot drag-enter highlight, decoy placement, Verify-to-locker transition, and reload persistence.
- `npm run check` - pass; lint, typecheck, 13 Vitest tests, and production build completed.
- `npm run assets:check` - pass; A320 GLB has no errors, warnings, infos, or hints, with existing DC-9 informational rows still present.
- `git diff --check` - pass.
- Remaining limitation: owner visual approval is still required before removing `A320 PLAYABLE PROOF` or treating this as final production Airbus cockpit art.

## 2026-07-08 Airbus FO-view likeness correction

- Owner clarified that the production cockpit should keep the wide gameplay composition from `airbus-production-lighting-1440.png`; `public/images/a320-fo-view.png` is the visual likeness reference for material/render treatment, not a tighter camera-framing target.
- Rechecked the live Sketchfab model page for `A320 Cockpit 2`; the public page still identifies the same downloadable CC Attribution source model, but the detailed render stack remains better captured in the repo's extracted parity files.
- Reused the earlier A320 Sketchfab parity evidence: Studio-style lighting, three directional lights, matcap/reflection contribution, SSAO, SSR/TAA reference behavior, sharpen, vignette, and grain were recorded in `asset-reports/cockpit-pipeline/a320-cockpit-2-shading/sketchfab-viewer-settings.json` and related shading reports.
- Added an Airbus-only dependency-free post-process path in `src/scenes/PrototypeScene.tsx` with Three example passes: `EffectComposer`, `RenderPass`, `SSAOPass`, `ShaderPass`, and `OutputPass`.
- The custom final shader applies subtle sharpen, subdued vignette, and tiny static grain. It is intentionally static so reduced-motion behavior is not affected.
- Restored the wide runtime camera constants to `68` degrees for desktop/tablet and `92` degrees for narrow portrait.
- Tested a runtime material/environment parity direction and backed it out because it over-brightened the panel and drifted farther from the dark blue-gray FO-view reference. The remaining visual delta should be handled in a Blender/source material pass, not by broad runtime material mutation.
- No `.blend` source, generated GLB, runtime node names, pivots, hierarchy, or `game_id` metadata changed in this checkpoint.
- Wide post-process screenshots captured at 1440, 768, and 375 px with no app console errors and no pre-drag hotspot outlines:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-wide-sketchfab-post-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-wide-sketchfab-post-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-wide-sketchfab-post-375.png`
- Final current-state material-parity screenshots recaptured at 1440, 768, and 375 px with no app console errors:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-material-parity-1440.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-material-parity-768.png`
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-material-parity-375.png`
- 1920x1080 comparison capture against the `FO-view.png` reference size:
  - `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-sketchfab-post-1920.png`
- Browser plugin tools were not available in this session, so Playwright was used for browser evidence.
- Console notes: captures still show the pre-existing Three `Clock` deprecation warning and occasional WebGL `ReadPixels` performance warnings from screenshots; no app errors were observed.
- `npm run lint` - pass.
- `npm run typecheck` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests.
- `npm run check` - pass; lint, typecheck, 13 Vitest tests, and production build completed.
- `npm run assets:check` - pass; A320 GLB has no errors, warnings, infos, or hints, with existing DC-9 informational rows still present.

## 2026-07-08 A320 production-ready approval candidate

- Owner rejected this A320 Cockpit 2 shading pass on 2026-07-08. The tracked `a320-cockpit-2-shading` build, job, stage input, asset report, and preview-render artifacts were removed from the working tree so they are not mistaken for approval evidence.
- Added `plans/0005-a320-cockpit-production-ready-candidate.md` for the owner-reviewable A320 production-candidate milestone.
- Updated `tools/blender/cockpit_pipeline/a320_shading_job.py` and `tools/blender/cockpit_pipeline/a320_shading_blender_apply.py` so the A320 shading pass consumes `asset-reports/cockpit-pipeline/a320-cockpit-2-shading/sketchfab-material-parity-summary.json` as a formal input.
- The regenerated source material pass preserves source texture links and UVs, maps cached Sketchfab material-channel values into portable Principled BSDF roughness/metallic/base/emissive settings, and records matcap/reflection contribution as material metadata.
- Updated `tools/blender/validate_scene.py` so imported visual candidates without runtime `interaction` metadata are reported as `candidateNotes`; real warnings now focus on imported scale and no-UV source limitations.
- First `npm run test:e2e -- e2e/smoke.spec.ts` attempt failed because the regenerated GLB lacked `CAM_AIRBUS_FIRST_OFFICER_GAME_VIEW`, leaving the Airbus card tray gated behind cockpit loading. The Blender shading script now recreates and validates that runtime camera before export.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli run-a320-shading-job` - pass after runtime-camera repair.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:airbus` - pass; exported `public/models/airbus-first-officer.glb`.
- `public/models/airbus-first-officer.glb` - 39,871,920 bytes; SHA-256 `97deb0f7f2dc9fba3e9b046b621c6afe35a2dda4d6752f6a48eb8b073206fcc2`.
- `.cache/assets/airbus/asset-report.json` - pass; Blender 5.1.2, 144 selected export objects, 140 `game_id` nodes, 129 imported-source warnings, 131 visual-candidate notes, and approval cameras `AIRBUS_A320_CAM_COMPLETE_INTERIOR_APPROVAL` plus `AIRBUS_A320_CAM_FIRST_OFFICER_APPROVAL`.
- `art-source/cockpit-pipeline/builds/shaded/a320-cockpit-2-shading/validation-report.json` - pass; runtime node names, `game_id` metadata, UV layers, source texture links, approved assembly immutability, and reimport validation all passed.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/a320-cockpit-2-assembly/manifests/assembly-complete.json` - pass after refreshing the runtime-contract artifact hash.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate runtime-contract art-source/cockpit-pipeline/gates/a320-cockpit-2-runtime-contract.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate material-optimization art-source/cockpit-pipeline/gates/a320-cockpit-2-material-optimization.json` - pass.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate browser-integration art-source/cockpit-pipeline/gates/a320-cockpit-2-browser-integration-proof.json` - pass.
- `npx gltf-transform validate public/models/airbus-first-officer.glb` - pass; no errors, warnings, infos, or hints.
- `npm run assets:check` - pass; A320 GLB had no errors, warnings, infos, or hints, and existing DC-9 informational rows remain.
- `npm run lint` - pass.
- `npm run typecheck` - pass.
- `npm run test` - pass; 13 Vitest tests.
- `npm run pipeline:evals` - pass; 6/6 eval fixtures.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass after runtime-camera repair; 4 Chromium tests.
- `npm run check` - pass; lint, typecheck, 13 Vitest tests, and production build completed.
- Superseded Blender/source approval renders and Playwright production-candidate screenshots were removed after owner rejection.
- Remaining limitation: this is an owner-reviewable approval candidate, not final visual approval. Keep `A320 PLAYABLE PROOF` until owner approval is recorded.
- Remaining limitation: imported source meshes still have documented unapplied-scale/no-UV warnings and visual-candidate metadata notes; direct 3D control pivots are not promoted in this pass because browser hotspots remain the supported accessible interaction path.

## 2026-07-08 A320 five-card feedback simplification

- Added `plans/0006-a320-five-card-feedback-simplification.md` for the Airbus gameplay/UI simplification.
- Removed the active `CLOCK` card from Airbus First-Officer onboarding.
- Restored the ATP answer input and Verify button after owner correction; they appear only after all five labels are correct.
- The active Airbus flow now uses five visible label cards: `SIDESTICK`, `THRUST`, `GEAR`, `RADIO`, and `ALTITUDE`.
- Visible placement boxes now show immediate feedback: green for correct labels and red for wrong labels. Wrong labels remain recoverable by selecting or dragging another card.
- Completing all five labels now reveals the ATP question; entering `1500` advances to the locker and records `firstOfficer` completion.
- Kept legacy clock and decoy state fields for saved-game compatibility. A stale Airbus ATP answer is cleared on load so the question is answered fresh.
- Moved the Airbus status/instructions dock to the lower-right and reduced its desktop/tablet footprint.
- Owner clarified during implementation to forget mobile mode. Mobile cockpit UI polish is deferred and is not a pass/fail criterion for this checkpoint.
- `npm run test -- src/game/state.test.ts src/game/storage.test.ts` - pass; 16 focused reducer/storage tests.
- `npm run typecheck` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests cover no `CLOCK` card, ATP hidden until labels are correct, immediate red/green placement feedback, recovery, ATP submission, locker transition, GLB load, and reload persistence.
- `npm run lint` - pass.
- `npm run test` - pass; 16 Vitest tests.
- `npm run check` - pass; lint, typecheck, 16 Vitest tests, and production build completed.
- Superseded five-card screenshots were removed from the working tree at owner request. Use `preview-renders/cockpit-pipeline/a320-cockpit-2-browser-integration/airbus-production-wide-sketchfab-post-1440.png` as the visual pickup baseline until a replacement proof is captured.

## 2026-07-08 A320 rejected-artifact cleanup and dock repair

- Deleted the rejected `a320-cockpit-2-shading` tracked artifact families from the working tree: shaded build outputs, shading job manifest/approval, shading input recipes, shading asset reports, and shading preview renders.
- Removed untracked bad browser evidence captures from the latest pass while keeping `airbus-production-wide-sketchfab-post-1440.png` as the owner-selected pickup baseline.
- Tightened the Airbus instructions dock so it stays as a compact lower-right panel instead of spanning the bottom of the viewport.
- Verified the active Airbus UI renders exactly five cards and no `CLOCK` card.
- `npm run test -- src/game/state.test.ts src/game/storage.test.ts` - pass; 16 focused reducer/storage tests.
- `npm run typecheck` - pass.
- `npm run lint` - pass.
- `git diff --check` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests.
- Local-only Playwright proof: `.cache/screenshots/a320-right-dock-no-clock-1440.png`; viewport 1440 x 900, dock box `x=1081.6 y=716.3 width=336 height=161.3`, no console errors, cards `SIDESTICK`, `THRUST`, `GEAR`, `RADIO`, `ALTITUDE`, and `CLOCK` count 0.

## 2026-07-08 A320 FO-seat camera and color repair

- Confirmed the owner-reported dev server failure in `.cache/screenshots/current-a320-dev-before-fix-1440.png`: centered between-seat camera, nearly black/white cockpit, five cards, no `CLOCK` card, and compact lower-right dock.
- Root cause for the wrong viewpoint: exported `CAM_AIRBUS_FIRST_OFFICER_GAME_VIEW` is centered at `x=0`. `src/scenes/PrototypeScene.tsx` now applies a runtime FO/right-seat offset and inward yaw before locking the Airbus look controls.
- Root cause for the washed render: the GLB imports high-intensity `Sun` directional lights, which were stacked with app lighting. Runtime now disables imported GLB lights and uses controlled Airbus scene lights.
- Browser proof after repair: `.cache/screenshots/a320-fo-seat-color-final-1440.png`; FO/right-seat biased view, colored A320 panels/controls, five cards, no `CLOCK` card, projected target layer, and compact lower-right dock.
- Responsive evidence: `.cache/screenshots/a320-fo-seat-color-final-768.png` and `.cache/screenshots/a320-fo-seat-color-final-375.png`; both showed five cards, no `CLOCK` card, projected target layer, and no page console errors.
- Blender cleanup boundary: no live Blender add-on listener was available on `127.0.0.1:9876`; only the `blender-mcp` wrapper process was running. Background inspection of `art-source/cockpit-pipeline/stages/assembly/output/a320-cockpit-2-assembly/a320-cockpit-2-assembly.blend` found one scene, one collection, zero cameras, and no suspicious temp/default objects to delete.
- `npm run typecheck` - pass.
- `npm run lint` - pass.
- `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests.

## 2026-07-08 A320 saved FO camera recovery

- Looked back through memory, git history, and PRs after the owner flagged that the Blender view should not require reconstructing the camera.
- Memory and PR #31 confirmed the intended workflow: open `art-source/cockpit-pipeline/builds/shaded/a320-cockpit-2-shading/a320-cockpit-2-shaded.blend` and use its saved `CAM_AIRBUS_FIRST_OFFICER_GAME_VIEW`.
- Recovered the old shaded `.blend` LFS object from commit `d23ad95` into `.cache/blender-history/a320-cockpit-2-shaded-d23ad95.blend`.
- Background Blender inspection of that recovered file found active `CAM_AIRBUS_FIRST_OFFICER_GAME_VIEW`: location `(0.167669, -0.695658, 0.140411)`, Euler rotation `(1.367064, 0, 0.282213)`, lens `50`, and camera angle `0.691111`.
- Blender MCP live scene was switched to that recovered file and exact saved camera with material preview and overlays off.
- Updated `tools/blender/cockpit_pipeline/a320_shading_blender_apply.py` so future shaded exports write the recovered saved FO camera transform instead of the centerline camera.
- Updated `src/scenes/PrototypeScene.tsx` so the temporary FO offset/yaw repair only applies when the loaded legacy GLB camera is still centered. Future regenerated GLBs with the saved FO camera will not be double-offset.
- `python3 -m py_compile tools/blender/cockpit_pipeline/a320_shading_blender_apply.py` - pass.
- `npm run typecheck` - pass.
- `npm run lint` - pass.
- Live browser verification on the PR working tree: Vite at `http://127.0.0.1:4187/`, Playwright 1440 x 900 capture `.cache/screenshots/current-a320-fo-mode-live-1440.png`; FO/right-seat biased colored cockpit view, projected target layer, five cards, no `CLOCK` card, and no page console errors. The screenshot remains local cache, not committed preview evidence.
- PR validation batch before commit:
  - `git diff --check` - pass.
  - `python3 -m py_compile tools/blender/cockpit_pipeline/a320_shading_blender_apply.py tools/blender/cockpit_pipeline/a320_shading_job.py tools/blender/validate_scene.py` - pass.
  - `npm run test -- src/game/state.test.ts src/game/storage.test.ts` - pass; 16 focused reducer/storage tests.
  - `npm run assets:check` - pass; A320 reports no glTF errors/warnings/infos/hints, and DC-9 retains existing informational unused texcoord/empty-node rows.
  - `npm run pipeline:evals` - pass; 6/6 eval fixtures.
  - `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate ...` - pass for runtime contract, material optimization, and browser integration artifacts.
  - `npm run test:e2e -- e2e/smoke.spec.ts` - pass; 4 Chromium tests.
  - `npm run check` - pass; lint, typecheck, 16 Vitest tests, and production build completed.

## 2026-07-10 - Locker room reveal proxy milestone

Historical checkpoint; the 2026-07-11 transition and Tripo-intake sections above supersede its current-state limitations.

### Delivered

- Replaced the procedural locker sphere with a validated `LOCKER_ROOT` GLB, four stable memory contracts, and a gated captain's-hat contract.
- Preserved the personalized 1,000-hour and Anthony Munoz questions with natural answer variants, safe repeated-wrong clues, and no progress loss.
- Added Wings and Charging Bull inspection memories, an any-order four-memory gate, an upper-cubby reveal, and an explicit promotion continuation into Captain Mode.
- Added schema-v4 persistence and a v3 migration that preserves First-Officer and completed later-phase progress.
- Added keyboard/native HTML equivalents, live feedback, reduced-motion behavior, responsive locker UI, real 3D prop picking, and GLB retry/accessibility fallback.

### Asset evidence

- Blender 5.1.2; `npm run asset:locker` passed with 0 scene errors and 0 scene warnings.
- `public/models/locker-room.glb`: 430,148 bytes, 51 selected objects, 5 `game_id` nodes, 8 materials, 0 textures, no destructive optimization.
- Blender approval renders: `.cache/assets/locker/previews/cam_locker_approval_hero.png` and `cam_locker_approval_detail.png`.
- Browser proof: `/tmp/locker-real-fixed3-1440.png`; generated proxy geometry remains visibly labeled as the locker reveal scene.

### Validation

- `npm run check` - pass: lint, typecheck, 32 Vitest tests, production build.
- `npm run assets:check` - pass; informational unused UV/empty-node rows only.
- `npm run pipeline:evals` - pass, 6/6.
- `npm run test:e2e -- e2e/locker-room.spec.ts` - pass, 4/4 after loader-fallback coverage was added.
- Full `npm run test:e2e` - pass, 11/11 including final locker failure/retry/fallback coverage.
- `git diff --check` - pass.

### Remaining delta

- Import and clean the owner-supplied Tripo watch, baseball, wings, Charging Bull, and captain's hat while preserving the tested contract parents and identifiers.
- Replace the explicit Charging Bull story placeholder with Pop T's exact investing advice.
- Capture a Vercel preview and owner approval before removing the proxy label or advancing the visual gate. Refreshed local evidence is `/tmp/locker-proxy-1440.png`, `/tmp/locker-proxy-768.png`, and `/tmp/locker-proxy-375.png`.

## 2026-07-11 Locker Bull-to-Wings reveal

- Blender 5.1.2 rebuilt `art-source/blender/locker_room_master.blend` and `public/models/locker-room.glb` through `npm run asset:locker`.
- The Charging Bull now occupies the middle position on `LOCKER_ENV_MEMORY_SHELF`; the Wings occupy the upper position. Stable node names, colliders, and `game_id` values are unchanged.
- Correct Watch completion automatically logs/reveals the Bull and settles `bull-focus`; `Continue to airline wings` logs/reveals the Wings and settles `wings-focus`.
- Removed the passive next-memory and hidden-hat sentences. The Watch dialog title is `Rolex GMT-Master`; Bull and Wings use owner-supplied copy.
- GLB: 27,253,492 bytes; SHA-256 `03d13d9e596ad77b7ca540f19a4826316d7467bdd7fe4d978bf48e71abcbf757`. Cache-busted browser bytes matched disk exactly.
- Pass: 33/33 focused state/storage tests, 5/5 focused locker Chromium tests, `npm run check`, 12/12 full Chromium tests, `npm run assets:check`, 6/6 pipeline evals, and `git diff --check`.
- Visual proof inspected at 1440, 768, and 375 widths: `.cache/assets/locker/browser/locker-bull-focus-1440.png` and `locker-wings-focus-{1440,768,375}.png`.
- Browser console had no application errors. Observed warnings were the existing Three.js Clock deprecation and screenshot-time WebGL `ReadPixels` stalls.
- Remaining gate: Vercel preview and owner visual approval.
- Baseball candidate intake: preserved from `/mnt/2TBHDD/Downloads/baseball+3d+model.glb` at SHA-256 `75dda2bf01c8c8863820ec25750ef2f1b15940ccfeb1b1c56d8d0b548d5ab19e`. The Tripo source has one 1,971,968-triangle mesh and three 1024 textures; it is not runtime-ready.

## 2026-07-11 Baseball memory import and playable reveal

- Imported the preserved baseball source through Blender 5.1.2 with stable nodes `LOCKER_PROP_BASEBALL`, `LOCKER_PROP_BASEBALL_MESH`, and `LOCKER_HITBOX_BASEBALL`; the source SHA-256 is `75dda2bf01c8c8863820ec25750ef2f1b15940ccfeb1b1c56d8d0b548d5ab19e`.
- Updated the ordered locker loop to watch → baseball question → Charging Bull → Wings → captain's hat while preserving schema version 5, local saves, wrong-answer retries, accented/unaccented Anthony Muñoz answers, keyboard/native controls, reduced motion, and fallback mode.
- `npm run asset:locker` - pass; `npm run assets:check` - pass; `npm run pipeline:evals` - pass (6/6); `npm run check` - pass; `npm run test:e2e -- e2e/locker-room.spec.ts` - pass (5/5); `git diff --check` - pass.
- Runtime GLB: 31,326,884 bytes; SHA-256 `ea8c3795e3ad0bc90556a056672a539f6431044ccbe66bd70636f50512184338`. Browser response bytes matched disk, canvas exposed `LOCKER_PROP_BASEBALL`, and Playwright reported no application console errors.
- Blender approval render: `.cache/assets/locker/previews/cam_locker_approval_baseball.png`. Actual-browser captures inspected at 1440, 768, and 375 widths: `/tmp/baseball-locker-1440.png`, `/tmp/baseball-locker-768.png`, `/tmp/baseball-locker-375.png`. The revealed screenshot shows the baseball on the lower shelf left of the watch with the accessible question open.
- The importer target is 48,000 triangles, but Blender's decimator produced 113,634 for this candidate; it remains an owner-review optimization delta. The candidate has a visibly speckled surface in the approval render and browser capture.
- `agent-browser` was attempted but Chrome could not launch due the host sandbox restriction (`No usable sandbox`); repository Playwright was used as fallback. No commit or deployment was made. Remaining gate: owner visual approval.

## 2026-07-11 Locker layout revision

- Moved the baseball to `(0.05, -0.48, 1.34)` on a dedicated shelf above the watch, Charging Bull to `(0.42, 0.48, 2.03)` on the higher shelf, and Wings to `(0.42, -0.06, 2.55)`.
- Regenerated the master and GLB through Blender/`npm run asset:locker`. Final GLB: 29,539,664 bytes; SHA-256 `7afc3778aca9e1518d7285379a8f70a334969b4a51e76c816f95b065a40efb4e`.
- Inspected updated Blender renders and actual-browser captures at 1440/768/375. Browser bytes matched disk, `LOCKER_PROP_BASEBALL` remained present and revealed, and no console errors were reported.
- The current baseball remains a temporary owner-review candidate; a future baseball download can replace its source while preserving the stable contract.

## 2026-07-11 Baseball source replacement

- Preserved the previous baseball source and staged the new download at `.cache/cockpit-pipeline/sources/locker/baseball/original/baseball+3d+model-20260711.glb`.
- New source hash: `1fb4a5ae2ced1e9500b4730127da3febdc03787af886a314756e8a61e8de06cd`; source size 16,385,168 bytes; runtime baseball reduced to 20,492 triangles with 1024px staged textures.
- Regenerated runtime GLB: 25,025,584 bytes; SHA-256 `23a8b567e1f511842a71a1d2b8d5a92e2d2a9b0e572021801de26a7f16d12911`.
- Browser evidence: runtime bytes matched disk, `LOCKER_PROP_BASEBALL` was present and revealed, and no application console errors were reported. The new baseball is visibly seated on the requested shelf.
## 2026-07-11 Locker baseball/Bull visual and question repair

- Moved the baseball and shelf to the right locker bay at `(0.64, -0.48, 1.34)` / `(0.64, -0.48, 1.17)`, tightened the opening watch macro camera, and reduced the desktop status card to 20rem.
- Anthony Muñoz is now a four-choice question with Orlando Pace, Johnathan Ogden, and Art Shell. Charging Bull now follows baseball as a required multiple-choice gate: Warren Buffett, Benjamin Franklin, Albert Einstein (correct), and John D. Rockefeller.
- New baseball material treatment keeps only the base-color texture, enables smooth shading, and removes the candidate normal/roughness/metallic links. Remaining grain is intrinsic to the base-color image and is recorded as owner-review art limitation.
- Blender master and deployable GLB were regenerated without manual GLB edits. Final GLB: 23,834,824 bytes, SHA-256 `3678d8c797d9fe7cf65a8b91bcac0023a653c085df66009b574a9e7825f539e4`.
- `npm run assets:check` passed; `npm run pipeline:evals` passed 6/6; `npm run check` passed; `npx playwright test e2e/locker-room.spec.ts` passed 5/5; `git diff --check` passed.
- Actual-browser Playwright evidence at 1440, 768, and 375 px: `/tmp/baseball-locker-1440.png`, `/tmp/baseball-locker-768.png`, `/tmp/baseball-locker-375.png`. Runtime bytes matched disk, real baseball node was present/revealed, and no console errors were reported.

## 2026-07-11 Locker prop grain repair

- Research identified high-frequency normal/roughness/base-color maps as the primary grain source; glTF materials for baseball, Bull, and Wings now use controlled solid matte materials in Blender and the runtime defensively disables their maps.
- The baseball scan also had perforated micro-geometry, so Blender replaces only its runtime candidate mesh with a smooth centered sphere under the same stable node and collider contract. The original source GLB remains untouched.
- Browser evidence after the repair: `/tmp/baseball-locker-1440.png`, `/tmp/baseball-locker-768.png`, `/tmp/baseball-locker-375.png`; all three props render cleanly, runtime bytes match disk, and no console errors were reported.
- Final deployable GLB: 20,723,224 bytes, SHA-256 `108d988705a7924a042959a7c5bae3ea31a0bc5e63830d935aadc55c6451bd23`; source baseball remains preserved separately from the 2,208-triangle smooth review proxy.

## 2026-07-11 Corrective locker prop visual pass

- Rejected the owner-disapproved generic white baseball and flat materials. Rebuilt the baseball with clean leather plus two red curved seams, voxel-cleaned the Bull into a bronze silhouette, and retained Wings detail with a stylized gold atlas.
- Actual-browser evidence at 1440/768/375 shows no white UV blocks, no scan speckle on Bull, readable red baseball seams, crisp gold Wings, matching GLB response bytes, and no console errors.
- Final GLB: 26,594,784 bytes, SHA-256 `893ae4dcd628ab43af1d3f9a9b50f5fcfefc1d3669ef7dfefee7510683089010`.
- Updated and validated `.agents/skills/blender-visual-repair/SKILL.md` with scan-noise classification, identity-preservation, UV-atlas browser-gate, unlit/emissive warnings, recognizable-feature reconstruction, and shared-decimator scope guardrails. Updated and validated `.agents/skills/blender-browser-visual-gate/SKILL.md` so accepted GLB changes also require a new manual runtime cache version.
- Validation: `npm run assets:check` passed; `npm run pipeline:evals` passed 6/6; `npm run check` passed with 35 unit tests; focused locker Playwright passed 5/5; full `npm run test:e2e` passed 12/12; skill validation and `git diff --check` passed. `agent-browser` remains unavailable on this host because Chrome reports no usable sandbox; repository Playwright was used.
- No-cache browser verification matched 26,594,784 runtime bytes to disk, found the real `LOCKER_PROP_BASEBALL` node in its revealed state, and reported no application console errors. The export contains 52 selected objects, five `game_id` nodes, ten materials, and thirteen textures.
- Full-diff review caught and repaired a shared decimator regression before handoff: Wings now exports at 48,000 triangles, while the watch and hat retain their source-constrained post-decimation detail instead of the rejected over-reduced result. The baseball approval camera now centers the moved right-side shelf.

## 2026-07-12 Locker complete-4K Tripo source rebuild

- Added `TripoAssetLessons.md` and linked it from the README, asset pipeline, Blender pipeline, and source-intake skill. The durable rule is complete 4K material-wired PBR at source intake; runtime texture resolution remains a per-prop browser decision.
- Preserved and hash-verified the new owner downloads: baseball `e77bd1ef4f85705edb2f6ff5bfc5d91d17f5243c9cd77d9c147b204b58617725`, Bull `a5ca94020d9a0de950666d7e8ab8da1eff861a42f48bfb06e29a6f83dcd3d1f1`, and Wings `27d2a4731419d1f7a44873b7aeb69869d6d33f23dc82f32657268db9fa85b36b`. Each source has 4096 BaseColor, Normal, and metallic-roughness maps.
- Removed the rejected procedural baseball, voxel-remeshed Bull, stylized Wings atlas, and runtime map-stripping path. The three props now use the newly downloaded geometry and authored PBR, decimated to about 72k triangles and staged at 2048 for owner comparison. Watch/hat retain 1024 runtime staging; this is not treated as a universal budget.
- `npm run asset:locker` passed source preparation, immutable hash/PBR-role/4K gates, Blender validation, six approval renders, GLB export, and glTF validation. Five existing environment transform warnings and generated tangent-space warnings remain informational.
- Final Blender master: 50,238,312 bytes, SHA-256 `4356961f63439241d1c9ea0bde8f244361203a67db68629580886f7311a2cdaf`. Final GLB: 44,288,684 bytes, SHA-256 `3b5d365274bb6e65b939e6bee4467e6be7d5a4111f5aace92dcc240b99518753`; a no-cache HTTP fetch matched both GLB bytes and hash.
- Repeated-build review found and fixed stale importer datablocks that caused `.001` name drift and inflated the master to 74.7 MiB. Prop-scoped orphan cleanup restored stable names and a 50.2 MiB master; two consecutive full `asset:locker` runs produced the identical deployable GLB hash.
- `npm run assets:check` passed the new independent five-prop/material-role/4K source gate and all deployable GLB validators. `npm run pipeline:evals` passed 6/6. `npm run check` passed lint, types, 35/35 unit tests, and production build.
- The first full Playwright run passed 11/12 but exposed real parallel GPU/decoder contention between the 44 MiB locker and 38 MiB Airbus GLBs. The unchanged failing real-locker test passed alone with one worker. Playwright is now fixed at one worker locally and in CI; the complete `npm run test:e2e` rerun passed 12/12 in 2.2 minutes without weakening assertions.
- Reduced the desktop status box from 20rem to 18rem after geometry evidence found a remaining 16px tray overlap. Playwright now asserts no status/tray intersection at 1440 and no horizontal overflow at 1440, 768, or 375; the final 12/12 run passed those assertions.
- Actual-browser evidence: `.cache/assets/locker/browser/locker-4k-{baseball,bull,wings}-focus-{with-card,clean}-1440.png` and `.cache/assets/locker/browser/locker-4k-overview-{1440,768,375}.png`. All three focus cues settled, real exported nodes were present/revealed, and no console errors were recorded.
- `blender-source-intake`, `blender-visual-repair`, and `blender-browser-visual-gate` skill validation passed. No commit or deployment was made. Visual acceptance remains exclusively with the owner.

## 2026-07-12 DC-9 OBJ8 source intake and authority gate

- Confirmed the source as `roger2009`'s X-Plane.org Douglas DC-9-30 unfinished v0.19 package. Direct creator permission for CockpitEscapeRoom use and derivative production was owner-confirmed on 2026-07-12, so the source may advance through the normal Blender, asset, browser, and owner visual-review gates. The production Blender master and runtime GLB were not changed during this intake pass.
- Added deterministic OBJ8 parsing/import for the selected `DC9vc2`, `DC9panel`, `DC9vc1`, and `Glass` objects: vertex/index tables, 142 ordered draw ranges, nested/keyed transforms, first-key parked defaults, axis conversion, source render state reporting, UVs, and texture staging.
- Source evaluation totals: 162,990 triangles, including 253 degenerate triangles omitted from render meshes; zero unsupported directives; 44 simulator datarefs defaulted and reported.
- Blender 5.1.2 produced a 3,984,250-byte intake `.blend` and 20,564,560-byte intake GLB. GLB SHA-256: `00eed7115fa045eb391cae7976d31ecf25b15d6e74ea50ad60b094c2bbbef114`.
- glTF validation found zero errors and four warnings for legacy PNG color-space/features. Python converter tests passed 6/6; complete cockpit-pipeline unit discovery passed 14/14; the new reference-authority gate validated.
- `npm run pipeline:evals` passed 6/6; `npm run assets:check` passed for the unchanged deployable assets; `npm run check` passed lint, TypeScript, 42 Vitest tests, and production build; `git diff --check` passed.
- Visual inspection of three bounded captain-camera/light passes found strong shell, windshield, overhead, hardware, wear, and period materials, but the main gauges depend on X-Plane's separate instrument system and are absent from a self-contained conversion. Current intake evidence: `.cache/cockpit-pipeline/sources/DC-9-30-xplane-unfinished/extracted/optimized/previews/captain-eye.png`.
- `npm run references:check` accepts the new DC-9 manifest entry but remains red on three unrelated, pre-existing unmanifested locker photos under `art-source/references/local-private/`.
- Authority gate reopened: production captain-view assembly/browser integration may proceed. The remaining source delta is DC-9-50-family instrument reconstruction plus deterministic production assembly and browser proof.

## 2026-07-12 DC-9 captain-seat preview repair

- Owner review correctly rejected `.cache/cockpit-pipeline/sources/DC-9-30-xplane-unfinished/extracted/optimized/previews/three-quarter.png` because it used the generic exterior source-inspection camera rather than the required captain-seat view.
- Added a deterministic `dc9-captain` profile to `tools/blender/render_source_candidate.py`. It retains front/side/top as source-geometry inspection views while locking `three-quarter.png` to the left-seat eye point, a restrained 46 mm lens, and a sightline across the captain panel toward the center stack.
- Blender 5.1.2 regenerated and visually inspected the corrected 1,313,183-byte render twice. Both runs preserved the fixed camera and visible framing; their PNG byte hashes differed, so EEVEE preview hashes are not treated as stable evidence.
- The source GLB remained byte-identical at SHA-256 `00eed7115fa045eb391cae7976d31ecf25b15d6e74ea50ad60b094c2bbbef114`; this repair changed camera evidence only, not donor geometry or the playable runtime GLB.

## 2026-07-14 - DC-9 Final Flight Log reordered journey

- Implemented and verified the approved slot swap: the original opening is unchanged except for its **Start Game** label and DC-9 destination; the revised DC-9 Final Flight Log then leads to the unchanged Captain's Locker; its existing **Enter Pop T Captain Mode** action leads to unchanged Airbus A320 gameplay in the Captain-mode slot; the existing Airbus qualification celebration then continues to the Model Y reward. Momma Cheryl's five-page Home Operations Log is read-only recognition with no input, score, timer, or failure state.
- `npm test -- src/game/state.test.ts src/game/storage.test.ts` passed 57/57 reducer and persistence tests.
- `npm run check` passed: ESLint, TypeScript, 62/62 Vitest tests, and the Vite production build.
- `npm run assets:check` passed without rebuilding the DC-9. Existing validator information/warnings remain limited to imported-asset unused UV/empty-node and generated-tangent reports.
- `npx playwright test e2e/smoke.spec.ts -g "DC-9|complete reordered journey|Airbus" --workers=1` passed 7/7 in 2.3 minutes.
- `npm run test:e2e -- --workers=1` passed 15/15 Chromium cases in 4.3 minutes. Coverage includes the real Airbus and DC-9 GLBs, strict DC-9 registry/cameras, model/load failures, keyboard focus, safe retry, reduced motion, reload persistence, Captain's Key handoff, unchanged locker progression, the existing Airbus qualification celebration before reward, and Mars/reward save preservation.
- Actual-browser verification passed after launching Chromium with the host-required `--no-sandbox` argument: meaningful content rendered, no Vite error overlay or page errors appeared, and the only dev-server console warning was the existing upstream `THREE.Clock` deprecation.
- Inspected 1440 × 900 evidence:
  - `preview-renders/dc9-final-flight-log/02-cockpit-route-record-1440.png`
  - `preview-renders/dc9-final-flight-log/03-home-operations-log-1440.png`
  - `preview-renders/dc9-final-flight-log/04-overhead-shutdown-1440.png`
  - `preview-renders/dc9-final-flight-log/05-captains-key-reveal-1440.png`
- A single 375 × 812 functional check found zero horizontal overflow; the stacked Legacy Route Record remained within `x=12..363` and exposed all six route controls, submit, close, viewer-help, fullscreen, and restart controls. This is functional narrow-layout evidence, not a mobile visual-approval milestone.
- `public/models/dc9-cockpit.glb` remained 30,420,832 bytes with SHA-256 `60bfc2e6c137ad47bfb269dfdd4a71c1dda6eb95a0367d7f54a508c7d69fb7cd`, exactly matching the hash recorded before implementation. `art-source/blender/dc9_master.blend` and `dc9_reference_scene.blend` also retained their pre-implementation hashes. `npm run asset:dc9` was not run.
- No external preview was published during this verification pass, so preview-byte parity is not applicable. Real local HTTP model delivery and runtime registry readiness are covered by the passing production-GLB browser test.
- Owner-correction review restored the original opening presentation, byte-for-byte original locker UI/copy, and byte-for-byte original Airbus UI/copy. Only the `Start Game` label/destination and internal inter-chapter handoffs differ outside the DC-9 implementation. The two screenshots that documented the mistaken opening and locker changes were removed.

## 2026-07-15 - DC-9 FO / Airbus Pop T Captain seat-role migration

- Schema v8 is canonical with phases `briefing | dc9 | locker | airbus | reward | mars`, puzzle IDs `dc9 | locker | airbus`, nested `dc9.secureAttempts`, and no obsolete compatibility fields in new saves. The v3-v7 chain and explicit v7-to-v8 migration preserve DC-9, locker, Airbus, reward, and Mars progress.
- Blender 5.1.2 rebuilt both assets. DC-9: 30,338,056 bytes, SHA-256 `501e1bb65a7e025125edd26cba31aa7775cdf4c39e3a1c1e2efaf42ddc62635d`, zero scene warnings. Airbus final evidence-promoted export: 39,878,544 bytes, SHA-256 `8ede97bc91e1ad6ca88f7abbced7c7d7e43483fc99ea1f266687f982bde89899`, with 124 preserved imported-source warnings.
- `npm run assets:check` passed canonical DC-9 FO cameras, Airbus captain cameras, five target families, retired deployable-path rejection, glTF validation, and the exported 68-degree Airbus vertical FOV.
- `npm run pipeline:evals` passed 6/6. The current runtime-contract gate validates.
- `npm run check` passed ESLint, TypeScript, 61/61 Vitest tests, and the Vite production build.
- `npm run test:e2e` passed 15/15 Chromium cases in 3.7 minutes: real DC-9/Airbus/locker GLBs, correct/wrong/recovery paths, keyboard, fallback, reload, reduced motion, complete journey, reward protection, and console health.
- Durable 1440x900 browser evidence inspected: `preview-renders/seat-role-swap/dc9-first-officer-game-1440.png`, `preview-renders/seat-role-swap/airbus-captain-targets-initial-1440.png`, and `preview-renders/seat-role-swap/airbus-captain-targets-dragged-1440.png`. The DC-9 dataset reported `CAM_DC9_FIRST_OFFICER_ROUTE_APPROVAL`; both Airbus captures reported five projected target controls, the dragged quaternion changed while the five targets remained projected, and no application errors were recorded.
- Post-review repairs passed `src/game/storage.test.ts` with 23/23 tests: completed v7 and canonical v8 DC-9 saves now preserve nonzero route and secure attempt history. The accessible Airbus fallback sidestick anchor is on the captain side, and the historical assembly job no longer overwrites the current deployable runtime gate.
- Post-review `npm run check` passed lint, TypeScript, 63/63 Vitest tests, and the production build. `npm run assets:check` passed the final GLBs. `npx playwright test e2e/viewer-controls.spec.ts -g "loading failure offers retry" --workers=1` passed 1/1 and asserts the fallback sidestick target uses the captain-side 19.5% anchor.
- Vercel preview `https://cockpit-escape-room-fpgu0ip7r-ottoagent007-gmailcoms-projects.vercel.app` reached `READY`. `vercel curl` retrieved the deployed Airbus GLB at 39,878,544 bytes with SHA-256 `8ede97bc91e1ad6ca88f7abbced7c7d7e43483fc99ea1f266687f982bde89899`, exactly matching `public/models/airbus-captain.glb`.
- Current stills: `public/images/dc9-game-ready-first-officer.png` SHA-256 `3ab21e6985c90e05d6ff1dc9097e60896fe101e4e78e1095adaaac76e6ff65ef`; `public/images/a320-game-ready-captain.png` SHA-256 `2d3cfae76008f6cf713bd37d0af0622cbf34beed66b0b30ae6955a73214f6479`.
- Owner visual approval remains reopened for the DC-9 FO view, Airbus captain view, and complete reordered journey. Vercel preview evidence is pending.

## 2026-07-15 - Owner-feedback completion pass

- The ATP gate now appears at the end of the DC-9 chapter before the Captain's Key; its native answer field remains readable and submit-capable. Opening copy is spoiler-safe, and Start Game preloads the cockpit behind a fade-through-black transition.
- The DC-9 first-officer camera was lowered to the requested headrest-level viewpoint. The Airbus radio target is slightly left on the square display and the thrust target is right on the thrust levers.
- The Legacy Route Record card, rows, and hitboxes were rebuilt on the actual first-officer yoke parent `OBJ8_DC9VC2_RANGE_014`, centered at `(0.4973, -2.775, 0.27)`. Asset validation asserts that parent and the exported translation.
- Browser verification at 1440x900 reported `data-dc9-model-state=ready`, camera `CAM_DC9_FIRST_OFFICER_ROUTE_APPROVAL`, a mesh-projected route trigger, no obsolete prompt, and a compact 573.4px-high dialog. Hover/focus produces the requested gold outline.
- Focused Playwright coverage passed the new route-record interaction case and the production DC-9 GLB case after updating the moved ATP expectation.
- Final evidence: `preview-renders/seat-role-swap/opening-spoiler-safe-1440.png`, `preview-renders/seat-role-swap/dc9-atp-final-gate-1440.png`, `preview-renders/seat-role-swap/dc9-fo-lowered-headrest-atp-entry-candidate-1440.png`, `preview-renders/seat-role-swap/airbus-radio-left-thrust-right-final-candidate-1440.png`, `preview-renders/seat-role-swap/dc9-route-record-centered-1440.png`, `preview-renders/seat-role-swap/dc9-route-record-hover-1440.png`, and `preview-renders/seat-role-swap/dc9-route-record-compact-dialog-1440.png`.
- Owner approval was received for PR publication.
- Fresh release verification passed: `npm run pipeline:evals` 6/6; `npm run assets:check`; `npm run check` with lint, TypeScript, 62/62 Vitest tests, and production build; `npm run test:e2e -- --workers=1` with 18/18 Chromium cases in 7.1 minutes; and `git diff --check`.
- Final DC-9 GLB: 30,339,164 bytes, SHA-256 `a5a4cca94a616b1cca78cf1ca6eeb9a0325239fe036a558963834a511f05e377`. Final Airbus GLB: 39,878,736 bytes, SHA-256 `367d7862b079cf1f01562f5f258c6e3bc473b01918219b5b8ba31867d43c31c4`.

## 2026-07-15 - DC-9 golden-key finale polish

- Preserved the owner-supplied Tripo source at `.cache/cockpit-pipeline/sources/dc9/golden-key/original/golden key 3d model.glb`, 16,758,976 bytes, SHA-256 `b243ec3571ef597048ad8ef08ae63eac8da6f9790f7552570921d08aff0a898d`. The deterministic intake reduced 498,186 triangles to 72,000, retained one material, resized the complete 4K BaseColor/normal/metallic-roughness set to 1K, and added node/collider/`dc9.key.open` contracts.
- Rebuilt `art-source/blender/dc9_master.blend` with Blender 5.1.2: 32,820,519 bytes, SHA-256 `47c49acfdd090878bd60770f459b96c82b3cab8b996253ba2874116b0cc3f94c`. Final `public/models/dc9-cockpit.glb`: 36,050,728 bytes (34.38 MiB), SHA-256 `ddc7fa6a75f075666e983b17c89008728b419069030ed23c654919cd262802e3`; 659 selected objects, 12 `game_id` nodes, 267,701 uploaded vertices, and 926,514 rendered triangles.
- The key is staged at `(0.95, -2.55, 0.338)` on the first-officer green ledge. The key-stage-only 0.28-radian initial left glance keeps it outside the 1440x900 right frustum at projected x=1675.8 with passive `>>>` guidance. A manual rightward drag reveals the real key at x=1090.4, keeps the projected native target attached, and removes the cue. Keyboard/offscreen and model-failure fallbacks remain native controls.
- The final key celebration uses the deployed-GLB render `public/images/captains-key-celebration.png`, 622,864 bytes, SHA-256 `81ac311deabdbf7fab4da976c2dc0e3febdd60ae605a514f9459eb4d32d44983`. It includes the exact approved copy, 24-piece gold/teal confetti, no Momma Cheryl/engraving text, focused keyboard continuation, Escape dismissal with focus restoration, and a reduced-motion no-confetti path.
- Taking the key now leaves the DC-9 mounted and persisted through the 900ms fade. The phase remains `dc9` during `fade-to-black`, commits to `locker` only on `black-pause`, and then continues the existing title/reveal or latched Skip path without a scene flash.
- The physical yoke route card is exactly `(0.10, 0.012, 0.15)` at `(0.4973, -2.775, 0.27)` and is centered neatly on `OBJ8_DC9VC2_RANGE_014`; its rows, submit plate, colliders, and projected trigger fit the shortened board.
- Home Operations retains its title and five read-only pages in a compact deep-green cockpit record. Measured panel heights: 416px at 1440x900, 416px at 768x900, and 439px at 375x812 after removing the narrow-layout bottom anchor and unused lower region.
- Durable actual-browser screenshots inspected under `preview-renders/dc9-golden-key-finale/`: `key-discovery-1440.png`, `key-revealed-after-scan-1440.png`, `key-celebration-1440.png`, `fade-to-locker-1440.png`, `route-card-centered-yoke-1440.png`, and Home Operations Log captures at 1440, 768, and 375 pixels. The final fade proof reported one modal, no key dialog, `phase=dc9`, and transition stage `arming`; the browser tests confirm the subsequent full-black phase commit.
- Final validation passed: `npm run asset:dc9`; `npm run check` with lint, TypeScript, 62/62 Vitest tests, and production build; `npm run assets:check`, including direct deployed-GLB assertions for the key's tangents, 72,000 triangles, one material, and three embedded 1024px PBR maps; `npm run pipeline:evals` 6/6; isolated real-locker and real-DC-9 production cases; full `npm run test:e2e -- --workers=1` 19/19 in 8.0 minutes; and `git diff --check`.
- No Vercel preview was published in this implementation pass. The local actual-browser evidence is ready for the owner visual gate; external preview publication remains a separate authorized action.

## 2026-07-16 - DC-9 owner-feedback polish

- Fixed the saved-DC-9 reload flash by withholding the Legacy Route Record opener while the cockpit is `idle/loading`. The opener follows the real route-card mesh after load, remains keyboard-reachable when ready but offscreen, and becomes a visible fallback only after an actual load error or explicit accessible fallback.
- The gold hover/focus rectangle now uses the projected `dc9.route.card` world bounds with 4px breathing room on every edge. The real-GLB Playwright assertion measured the DOM rectangle as projected width/height plus 8px and passed.
- The route question now renders dark ink (`rgb(40, 33, 23)`), the literal-itinerary disclaimer is removed, the title is `Home Operations Log`, and page two reads: `The home crew — Momma Cheryl kept three kids fed, prepared, and on schedule while travel carried Pop T away and home again.`
- At 375x812, Home Operations grows with its content and the chapter layer scrolls; the document reports `max-height: none`, `overflow-y: visible`, and no internal scroll delta. The shutdown view uses yaw `0.15`, and the Captain's Key popup image is rotated `6deg` in both normal and reduced-motion paths.
- TDD red evidence failed at the old copy, visible loading fallback, capped narrow panel, light question ink, and zero-degree key. Focused green validation: 39/39 state tests; 5/5 targeted Playwright cases; isolated real-GLB DC-9 production flow 1/1 in 4.0 minutes.
- Final validation: `npm run check` passed lint, TypeScript, 62/62 Vitest tests, and production build; `npm run assets:check` passed; `npm run pipeline:evals` passed 6/6; `npx playwright test e2e/smoke.spec.ts --workers=1` passed 11/11 in 5.9 minutes, including the production DC-9 case after Airbus-first contention in 4.5 minutes.
- The pre-publication mixed-workspace `npm run test:e2e -- --workers=1` attempt passed 17/20: two locker-camera/finale assertions were awaiting PR #44, and the production DC-9 test exceeded the former 240-second full-suite ceiling at its final scan-cue assertion. After PR #44 merged, the scoped golden-key/DC-9 branch was rebuilt from updated `main`; the 300-second DC-9 ceiling retained every behavior assertion, and the complete suite passed 20/20 in 8.2 minutes.
- Inspected browser evidence: `preview-renders/dc9-golden-key-finale/owner-polish-route-outline-1440.png`, `owner-polish-route-record-768.png`, `owner-polish-home-log-375.png`, `owner-polish-shutdown-overhead-1440.png`, and `owner-polish-captains-key-1440.png`. The route outline follows the card, the narrow log has no internal scrollbar, the overhead is more visible, and the key has the requested subtle clockwise turn. The optional Browser plugin was unavailable; repository Playwright provided the actual-browser fallback.
- No Blender source or deployable GLB was rebuilt or hand-edited for this polish pass. No external preview was published.
- CI follow-up: PR #46 initially failed `quality` because `assets:check` required the ignored local file `.cache/assets/dc9/celebration/captains-key-celebration.json`. The build now writes a normalized committed report at `asset-reports/dc9-captains-key-celebration.json`, and validation checks that report plus the deployed 1024px PNG. With the local cache report deliberately removed, `npm run assets:check` passed; `npm run check` also passed with 62/62 Vitest tests.

## 2026-07-16 - Locker camera finale polish

- The locker opening now ends at the owner-reference right-side watch composition. The dedicated `watch-focus` pose is position `(1.17, -0.38, 3.18)`, target `(0.42, -0.75, -0.21)`, FOV 30, and leaves the Baseball, Charging Bull, and Wings poses unchanged.
- Correct Wings completion now drives the real camera to `hat-focus`, hides locker controls while moving, starts an exact 2,000ms timer only after the camera reports `settled`, and mounts the existing celebration afterward. Persisted reload and the accessible no-3D fallback open the popup directly rather than replaying the cinematic.
- Normal motion retains the existing 24-piece confetti celebration. Reduced motion snaps the real camera, observes the same post-settle hold, and retains the existing no-animated-confetti behavior. A headed Brave run measured `holding -> ready` at 2,008.7ms.
- Wings retry copy is now practical: `Think in flight hours: it’s a round-number milestone between 500 and 1,500.` followed by `It’s a four-digit milestone below the 1,500-hour ATP requirement.` Completed memories remain preserved on every miss.
- The 375px visual gate exposed 31px of internal celebration-card overflow. A focused red/green Playwright assertion now covers that boundary, and the captain-hat image is capped at the card content width without changing the popup or confetti design.
- TDD evidence: the focused reducer test first failed 1/39 on the old Part 121 copy and then passed 39/39. The real-canvas case first failed on the missing camera diagnostics/`hat-focus` cue, then passed with the final pose and finale state machine. The responsive test first failed with 31px card overflow and then passed after the image constraint.
- Final validation passed: `npm run check` (ESLint, TypeScript, 62/62 Vitest tests, production build); `npm run assets:check` (exit 0 with existing imported-asset validator notices); `npm run test:e2e -- e2e/locker-room.spec.ts --workers=1` (6/6 in 3.8 minutes); and `git diff --check`.
- Actual-browser evidence at 1440x900, 768x900, and 375x812 is under `preview-renders/locker-camera-finale/`: `locker-watch-owner-framing-{1440,768,375}.png`, `locker-hat-hold-{1440,768,375}.png`, and `locker-hat-celebration-{1440,768,375}.png`. The final normal-motion capture reported `hat-focus`, `settled`, `ready`, and 24 confetti pieces. No page exceptions or failed HTTP responses were recorded; Brave emitted one generic resource-console warning without a failed response, and Vite retained the existing upstream `THREE.Clock` deprecation warning.
- No Blender source, deployable GLB, celebration component, persistence schema, dependency, DC-9, Airbus, Model Y, or Mars asset was changed for this pass. No Vercel preview was published; external preview publication and the owner visual gate remain separate follow-up actions.

## 2026-07-16 - Genesis-style placeholder game intro

- The unchanged briefing remains the gesture surface. **Start Game** now begins a 53-second, six-beat console-era montage before the existing DC-9 fade/load handoff. The immutable cue order is family crew production -> DC-9 Final Flight Log -> Captain's Key -> Captain's Hat -> Airbus captain transition -> CockpitEscapeRoom title. The intro does not dispatch `START` or persist progress until natural completion, **Skip Intro**, or Escape invokes the guarded one-shot handoff.
- `src/components/GameIntro.tsx` uses native HTML audio plus a media-time `requestAnimationFrame` clock, a monotonic silent fallback, retry resynchronization, mute, volume, skip, live status, decorative-image semantics, and reduced-motion presentation. `src/game/introConfig.ts` keeps cue timing/copy/image choices outside component logic. No reducer, schema, cockpit GLB, production dependency, external font, analytics, upload, or network-hosted media changed.
- Owner source `/mnt/2TBHDD/Downloads/IntroAudio.mp3` remained 5,015,659 bytes with SHA-256 `0c1864eb97762841b64c57229c07e70eb620724a02a53ddb69a7465a9eac704f`. The deployable `public/audio/intro-audio-53s.mp3` is 1,273,994 bytes, SHA-256 `be635257cce2ebb3e7e327cada37e09b4a3b4c292e5e385f280955a1d2843507`, MPEG Layer III at 192 kbps / 48 kHz stereo, and 53.040 seconds. GStreamer 1.24.2 accurate bounded seeking produced the cleanly finalized file after measured evidence showed that this host did not honor `identity eos-after`.
- TDD/browser evidence: the opening test first failed because the intro region did not exist; the complete-journey full-suite case later failed because its older path skipped directly from Start Game to DC-9. Implementing the component and adding the explicit **Skip Intro** journey action repaired both boundaries. The timeline unit test first failed on the missing module and then passed.
- Focused verification passed: `npm run test -- src/game/introConfig.test.ts src/game/state.test.ts` (43/43); `npm run test:e2e -- e2e/smoke.spec.ts -g "game intro|opening stays spoiler-safe"` (6/6); deployable-media test (1/1); and repaired complete-journey test (1/1).
- Final repository verification passed: `npm run check` with ESLint, TypeScript, 66/66 Vitest tests, and production build; `npm run assets:check`; `git diff --check`; and the fresh complete `npm run test:e2e -- --workers=1` run with 25/25 Chromium cases in 5.0 minutes.
- The optional Browser plugin was unavailable. The installed `agent-browser` CLI initially required its documented `--no-sandbox` host flag, then verified meaningful content, no Vite overlay, native controls, the full intro-to-DC-9 interaction, and no page errors at `http://127.0.0.1:5173/`. Headless agent-browser rejected real audio output, correctly exercising the visible silent fallback; a visual-only successful `play()` promise was injected to freeze exact cue frames for screenshots. Real MP3 decoding, duration, playback call, rejection/retry, media-event synchronization, and completion were independently covered by repository Playwright.
- Durable inspected evidence under `preview-renders/genesis-game-intro/`: `boot-1440.png`, `dc9-1440.png`, `key-1440.png`, `hat-768.png`, `hat-reduced-motion-768.png`, `airbus-375.png`, and `title-1440.png`. The fidelity ledger checked exact cue copy, blue/gold/red 16-bit palette, settled screenshot crops, scanline/pixel treatment, native control fit at 375/768/1440, and protected-reward spoiler absence. No clipping, overlap, horizontal overflow, or unreadable final cue remained. The only console warning was the pre-existing Three.js `Clock` deprecation.
- React review found one focused named component, colocated state, complete effect/animation-frame cleanup, stable one-shot completion, native semantic controls, decorative alt handling, and no unsafe DOM insertion or unnecessary memoization/dependency. Full-diff review found no duplicate transition dispatch, early `START`, spoiler reference, or unrelated staged file.
- The stills and cue copy remain explicitly replaceable placeholder intro art. No Vercel preview was published; owner visual/music approval remains the external gate before this placeholder is treated as final intro direction.

## 2026-07-16 Airbus target alignment follow-up

- Moved the Airbus radio target left from Blender `(-0.030000, -0.474842, 0.011798)` to `(-0.040000, -0.474842, 0.011798)` and the thrust target right from `(0.003000, -0.505764, 0.004800)` to `(0.015000, -0.505764, 0.004800)`. Paired hitboxes and cue meshes inherit each pivot.
- Added exact glTF translation checks for both pivots and a real-browser regression that asserts the 1440x900 projected ranges and dispatches canvas clicks through the actual mesh raycaster. The old asset failed red; the rebuilt asset passed green.
- `BLENDER_BIN=/home/user1/.local/bin/blender npm run asset:airbus` prepared and validated the source with Blender 5.1.2 and 124 existing imported-source warnings. Its metadata-only rerun stalled during approval rendering with EGL errors; the final metadata-bearing GLB was then exported using `tools/blender/export_glb.py` and passed `npx gltf-transform validate` and `npm run assets:check`.
- Final Airbus GLB: 39,878,776 bytes, SHA-256 `e340dcf1caefb998f208a5fd228455384d289916efd4b4f15fbafc50c79497ef`.
- Focused browser validation: `npx playwright test e2e/smoke.spec.ts --grep "Airbus production cockpit loads" --workers=1` passed 1/1 after the final GLB export. The production test uses a bounded 180-second timeout because SwiftShader teardown can outlast the functional assertions.
- Browser screenshots inspected: `/tmp/airbus-radio-thrust-aligned-1440.png`, `/tmp/airbus-radio-thrust-aligned-768.png`, `/tmp/airbus-radio-thrust-aligned-375.png`. Tracked owner proof: `preview-renders/airbus-target-alignment/airbus-radio-thrust-aligned-1440.png` (690,306 bytes). At 1440 the radio is farther left on its panel and thrust is centered between the levers; 768 remains usable. The 375 capture retains the existing narrow projected-camera limitation with thrust offscreen and is not a mobile approval milestone.

## 2026-08-28 — DC-9 Memphis neutral assembly (unapproved)

- RED: `python3 -m unittest tools.blender.cockpit_pipeline.tests.test_kmem_legacy_layout` failed with `ModuleNotFoundError` because `kmem_legacy_layout` had not yet been created. GREEN: the same command passed 2/2 after the exact five anchor and three Concourse-transform contract was added.
- Blender 5.1.2 ran `tools/blender/assemble_dc9_memphis_legacy.py` with `--background --factory-startup --disable-autoexec`; it verified Task 6 approval, source manifest, candidate GLB, and metadata hashes before importing only the approved candidate. It wrote the unapproved staged neutral blend/GLB, resolved layout, reimport report, 1440/768/375 PNGs, runtime contract, and computed-hash manifest.
- `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-gate runtime-contract art-source/cockpit-pipeline/gates/dc9-memphis-legacy-runtime-contract.json` and `python3 -m tools.blender.cockpit_pipeline.pipeline_cli validate-manifest art-source/cockpit-pipeline/jobs/dc9-memphis-legacy-assembly/manifests/assembly-complete.json` both passed.
- `npx gltf-transform validate art-source/cockpit-pipeline/stages/assembly/output/dc9-memphis-legacy-assembly/dc9-memphis-legacy-neutral.glb` had no errors or warnings; 11 unused-UV rows were informational source-mesh notices. `git diff --check` passed.
- The PNG previews at `art-source/cockpit-pipeline/stages/assembly/output/dc9-memphis-legacy-assembly/previews/neutral-{1440,768,375}.png` were inspected only for readable nonblank output. Assembly Review Gate remains pending owner judgment of terminal framing/readability and the intentionally compressed, non-geographic 1995 memory composition. No browser integration or production/public-model promotion occurred.

## 2026-08-28 — DC-9 Memphis Assembly Review Gate approved

- Owner approved the revised 36 mm neutral framing for materials work. The approval record pins the current manifest, neutral blend/GLB, runtime contract, layout/report, and revised 1440/768/375 PNG hashes; it does not approve textures/final fidelity, browser/runtime integration, or public-model promotion.
- Fresh final handoff checks passed: `python3 -m unittest tools.blender.cockpit_pipeline.tests.test_kmem_legacy_layout` (2/2); runtime-contract and computed-hash manifest validation; `assembly_complete -> assembly-approved` transition validation; GLB validation with no errors/warnings (informational unused UV rows only); exact Blender reimport of all five anchors; source/assembly approval hash consistency; and `git diff --check`.
- Final reimport retained `KMEM_LEGACY_ROOT`, the five exact anchor coordinates, 15 meshes, 376 triangles, and 3 materials. Removed only the reproducible generated `dc9-memphis-legacy-neutral.blend1` backup; the approved neutral `.blend` remains.

## 2026-08-28 — DC-9 Memphis materials approval and production asset

- RED-first contract: `node --test tools/assets/dc9-memphis-model-contract.test.mjs` initially failed with `ERR_MODULE_NOT_FOUND`; after implementing the production validator it passed. The contract requires the ten stable nodes, exact five anchor `game_id` values, finite transforms, no cockpit-interaction metadata or excluded library names, and budgets of 5,000 triangles, six materials, 2048x1024 selected textures, and 8 MiB.
- Owner selected the original restrained grade after rejecting the brighter/warmer repair as too brown. Exact comparison hashes reproduced at 1440/768/375; the selected GLB reproduced SHA-256 `73b80e6f388b15c853b1ec39b6af6a31b36da040d447f7a6cc916ea7924d346b`.
- Fresh Blender 5.1.2 semantic validation passed for promoted master SHA-256 `4e8cc6cc6a7a3dcef71f1f4579efda4c2a17f49e2dee7ee62db9c818ed487d3d`: names/hierarchy/transforms, 36 mm camera, exact pre-warm lighting values, material/node assignments, packed texture identities/dimensions, 25 objects, 15 meshes, 376 triangles, 5 materials, anchors/game IDs/extras, immutable Task 7 inputs, and GLB reimport.
- `BLENDER_BIN=/home/user1/.local/bin/blender BLENDER_EXPECTED_VERSION=5.1 npm run asset:dc9-memphis` passed and promoted the exact approved 1,873,520-byte GLB to `public/models/dc9-memphis-legacy-departure.glb`; no re-export or destructive optimization changed approved bytes.
- `npm run assets:check` passed all public model and intro checks. glTF validation had no errors; the selected normal PNG retains one known ancillary image-feature warning, with informational unused tangent/UV notices on simple untextured project surfaces.
- `npm run pipeline:evals` passed 6/6. Browser/runtime integration was deliberately left for Task 9.

## 2026-08-28 — DC-9 Memphis Task 8 review fixes

- RED: the new formal shading-approval contract test failed with `ERR_MODULE_NOT_FOUND`; the real asset command previously had no pre-Blender enforcement of `shading-approval.json`. GREEN requires exact approval path, `approved: true`, `shading-approved`, exact job IDs, current manifest/gate paths and hashes, both approved artifact records, and current promoted bytes.
- RED: the expanded model-contract test failed when prohibited names and interactive metadata were placed on meshes, materials, images, textures, or scenes. GREEN scans those collections plus nodes while preserving the approved production GLB pass.
- The formal approval check runs before Blender semantic validation and before copying the deployable public model. No approved blend, GLB, texture, comparison-render, manifest, gate, or approval bytes changed.
- GREEN: `node --test tools/assets/dc9-memphis-shading-approval-contract.test.mjs tools/assets/dc9-memphis-model-contract.test.mjs` passed after adding the pure approval contract and all-top-level-glTF-array scan. The real `npm run asset:dc9-memphis` then passed formal approval, Blender 5.1.2 semantic/reimport validation, GLB validation/inspection, and exact public copying.
- Nearby regression checks passed: `npm run assets:check`; `npm run pipeline:evals` 6/6; ESLint; TypeScript; and the Vite production build. The approved master remains SHA-256 `4e8cc6cc6a7a3dcef71f1f4579efda4c2a17f49e2dee7ee62db9c818ed487d3d`; the approved/public GLB remains `73b80e6f388b15c853b1ec39b6af6a31b36da040d447f7a6cc916ea7924d346b`.

## 2026-08-28 — DC-9 Memphis terminal composition, canopy, and windshield browser proof

- **Assembly re-run (west frontage + ground repair + canopy).** RED-first layout tests grew to 14 (retired east transforms and retired ground set pinned as failing regressions), with the pure validator now measuring ramp-start windshield coverage from the measured first-officer rig (74.8% at 1440, 83.2% at 768, 97.3% at 375), a 15.2 m worst pavement shoulder, and ≥50.9 m route-corridor clearance. Agent 2 renders six windshield-pose previews beside the 36 mm reviews. A GLB read-back caught the glTF importer's QUATERNION rotation mode silently discarding `rotation_euler` writes (the previously shipped piers were never rotated); the script now forces XYZ and fail-closed verifies `matrix_world` and reimported transforms.
- **Shading and promotion.** Owner reviewed the canopy-bearing previews in session; approval-002 records pin current hashes. Agent 3 preserved the owner-ruled restrained grade, adding only `KMEM_CANOPY_MATERIAL` and the ramp material on `KMEM_TERMINAL_APRON` (27 objects / 17 meshes / 676 triangles / 6 materials). `npm run asset:dc9-memphis`, the three Memphis contract test files, `npm run assets:check`, and `npm run pipeline:evals` (6/6) passed. Deployable GLB SHA-256 `4732f1dcfff0f999ed77cb008b225b7d980be210553397f267554cd0c71045be`; loader version `4732f1dc`.
- **Far-plane defect, reproduced then repaired.** Every DC-9 camera is authored with `zfar = 100 m`, clipping the entire environment beyond 100 m — recorded in Discoveries before repair, with the refreshed headed captures as evidence. RED: a new `waitForMemphisEnvironment` assertion demanded a published `data-dc9-camera-frustum` far plane ≥ 1500 m and failed. GREEN: `memphisDeparture` alone widens the frustum to near 0.05 / far 2500 via `applyDc9GameplayCameraTransform`; all other stages keep authored planes, and the smoke camera-state contract is untouched.
- **Browser proof.** `e2e/dc9-memphis-departure.spec.ts`: 7/7 headless (evidence test opt-in). Frame budget headed on the GTX 1050 Ti with the widened frustum: median 16.7 ms, p95 16.7 ms (≤35 required), scene objects stable [28, 28, 28], no WebGL errors. Thirteen deterministic evidence PNGs captured headed at 375/768/1440 across ramp start, taxi turn, hold short, runway lineup, initial climb, reduced motion, and the skip3d panel — Concourse B and the canopy row read through the windshield at every width.
- **Stale journey coverage repaired.** The two smoke tests never re-verified after the Memphis insertion (the checkpoint run was killed before they reported): the staging test now proves the real Memphis request/camera/frustum after route submission before staging Home Operations from a completed departure, and the complete reordered journey plays the departure's native happy path end to end under `?skip3d=1` (120 s budget). Both pass in isolation (3.1 m and 36.3 s); ESLint, TypeScript, 561 Vitest tests, and the production build pass.

## 2026-08-28 — DC-9 Memphis ground clearance repairs the climb dash glitch

- Owner reported a beige plane over the flooring/thrust quadrant in the initial-climb captures: a runway centerline dash pitched up through the cabin because the aircraft reference sat at pavement level and the cockpit floor lay below the ground plane.
- RED: updated `dc9MemphisVisuals.test.ts` demanded an exported `DC9_MEMPHIS_GROUND_CLEARANCE_METERS` folded into the fixed-cockpit invariant plus a new plane-distance test at rest, full nose-up, and full bank (8 failed). GREEN: the world pose lifts the aircraft reference 2.5 m above the pavement; all 564 Vitest tests, ESLint, and TypeScript pass. `kmem_legacy_layout.SEAT_CAMERA` rose to eye z 3.20 (14 layout tests pass; windshield coverage unchanged at 74.8/83.2/97.3%).
- Headed re-capture of all thirteen evidence PNGs: climb views clean at 375/768/1440 and reduced motion; the ramp-start frontage still reads at every width. `e2e/dc9-memphis-departure.spec.ts` 7/7 headless; frame budget headed unchanged at median/p95 16.7 ms with scene objects stable [28, 28, 28] and no WebGL errors.

## 2026-08-29 — DC-9 Memphis retry, easier tuning, background scenery, and connected roofline

- **Always-on retry (owner request).** The departure panel's safe-retry control is now visible through every active beat as "Retry from checkpoint" (previously gated behind hint level 3 or a load failure); behavior is unchanged — it restores only the latest checkpoint and never erases earned beats. All four e2e references updated.
- **Gentler rules (owner request), RED-first.** Corridor warning 0.32→0.4, restore threshold 0.55→0.6 with the grace window 0.75 s→1.1 s, climb bands 0.3/0.28→0.45/0.4 with a decoupled 1.5 s instability window, early-rotation mistake split (0.48 strong pull) from the rotation requirement (0.25 gentle pull), and a wider hold-short approach. New Vitest proves gentle-roll tolerance and gentle-pull rotation; 565 unit tests pass. Two e2e drives were re-tuned to genuinely leave the softer corridor (longer wrong-steer holds, from a settled stop in the accessible test); the full Memphis spec then passed twice back-to-back (14/14 with --repeat-each=2).
- **Background scenery + connected roof (owner request).** `KMEM_FIELD` closes the void horizon under everything; west/north/east tree lines frame the frontage, runway end, and east apron (validated ≥100 m from the guided route by a new layout check); `KMEM_TERMINAL_CLERESTORY` — a dark recessed band reusing the runway matte — connects the martini-glass canopy to the terminal roof. Assembly/shading re-ran under approval-003 records at 32 objects / 22 meshes / 736 triangles / 8 materials (contract budget raised from six with rationale); all gates, manifests, GLB validation, 10 contract tests, `assets:check`, and pipeline evals pass. Deployable GLB SHA-256 `e730c591…`; loader version bumped.
- **Browser proof.** Memphis spec 7/7 (twice); frame budget headed unchanged at median/p95 16.7 ms with scene objects stable [33, 33, 33]; repaired smoke staging test passes headless (3.5 m) and the journey — now playing the departure with the new tuning — passes headed; the thirteen evidence PNGs were re-captured headed showing the retry button, field, tree lines, and seated canopy at every width. Known environment artifact: headed Chromium requests `/favicon.ico` (404, no icon link in `index.html`) which trips the staging test's zero-console-error assertion only in headed mode; the suite's supported headless run is unaffected — a one-line favicon link is a suggested follow-up.

## 2026-08-29 — DC-9 Memphis brake removal, readable takeoff, and two completion root causes

- **Owner direction.** Remove the never-used hold-brake control, make the takeoff better, and make completion go straight into the next part of the gameplay.
- **Root cause 1 (dev-only frozen panel, reproduced then repaired).** Under `npm run dev` React StrictMode's double-mount permanently disposed the HTML publication scheduler held in a `useRef`, freezing the whole departure panel (beat labels, guidance, 'Ready to line up', pitch buttons) while the 3D world kept moving — unplayable in dev, invisible to e2e because the suite tests the production preview build. Reproduced with a headed Playwright probe against the dev server (canvas beat reached `rotation` while the header still read 'Line up' and no 'Pull column aft' button existed). Fixed by lazy scheduler creation with the ref nulled on unmount; the same probe now shows the header tracking beats within ~100 ms.
- **Root cause 2 (completion dead-end, reproduced then repaired).** The taxi unsafe-crossing handed out the canonical hold-short frame while the durable checkpoint stayed `taxiTurn`; the strictly-adjacent reducer then silently rejected every later checkpoint and `COMPLETE_DC9_MEMPHIS_DEPARTURE` no-oped — a frozen 'complete' frame with no controls and no retry. Any player who crossed the hold without the brake hit it, which matches the owner never using the brake. Fixed: the crossing rewinds to the taxi checkpoint like every other mistake; locked by a Vitest regression (frame equals canonical `taxiTurn` and durable progress stays aligned) and a headed probe that makes the mistake, retries, and completes to Home Operations (attempts recorded, `checkpoint: 'complete'`).
- **Brakeless physics.** Fictional energy now chases the lever position (spool 0.32/s, coast 0.55/s, taxi capped 0.45, path rate 0.24) so closed levers always coast to a calm stop; near the hold a closed-lever approach pins at the painted boundary, a short stop idles gently to it (creep 0.16), and lever closing counts as stopping intent so an in-progress close never reads as a violation. Levers close at 1.8/s vs 0.9/s advance. `Hold brake` button, global Space binding, `normalizeDc9BrakeDemand`, `brakeHeld` runtime API, and `data-dc9-space-owner` plumbing all deleted; Space is never claimed by the DC-9 (`isDc9ControlKey` simplified, asserted by unit test).
- **Readable takeoff.** Staged roll guidance ('Rolling. Let the energy build…' → 'Speed is alive… rotation is coming' → 'Rotate — ease the column aft and hold it'), rotation as a held 0.5 s gentle pull with visible nose lift (`altitudeProgress` carries 0.15 through liftoff), an abandoned roll or unpulled rotation quietly returns to the lineup marker (no recorded mistake), climb shows an HTML 'Climbing out over Memphis' progress meter, and completion sets the status message 'Memphis legacy departure complete. The Home Operations Log is open.' Measured headed on the dev server: lineup→roll 0.9 s, roll→rotation cue 1.87 s, held rotation 0.59 s, climb ~1.8 s; full native flight ramp start→Home Operations 13.5 s. Beat ids, checkpoint ids, world anchors, cameras, and the GLB are untouched — no asset or layout change.
- **Unit tests.** The three departure test files were rewritten for the brakeless model (51 tests incl. new coverage: closed-lever settle, boundary coast, slow-coast-is-not-a-mistake, unsafe-crossing rewind regression, spool-to-roll, held-rotation, quiet runway reset, staged-guidance copy pinning the 'Home Operations Log is ready' completion promise); determinism/cadence invariance retained. Full Vitest: 568 tests / 44 files pass.
- **e2e.** `dc9-memphis-departure.spec.ts` rewritten for close-and-coast choreography and the held rotation (beat-label-driven waits replace the old 950 ms/250 ms taps); the brake pointer/Space test became 'the departure exposes no brake control and Space stays with the native hold buttons' (its first headed run exposed that a still-focused hold button keeps Space — the test now blurs before the body-focus assertion). Headed on hardware GL (GTX 1050 Ti): 11 passed, 1 env-gated evidence skip, including all three real-environment completion proofs and the skip3d every-native-beat run (Home Operations within its 8 s bound). `smoke.spec.ts` journey plays the brakeless departure end to end; full smoke headed: 33 passed, 3 triaged — control-check sweep and Airbus GLB failures were display contention from concurrent headed probes during that run (both pass in clean isolated headed reruns; journey re-passed alongside), and the DC-9 staging failure is the documented headed-only favicon-404 artifact. The Airbus test also passes headless (supported baseline); no Airbus file changed in this diff.
- **Browser paths exercised on the new build (headed dev-server probes + e2e).** Success (native buttons and keyboard-only), unsafe crossing → hint → retry → completion, hint ladder ×3, reduced-motion keyboard flight to Home Operations, mid-motion reload restoring the durable hold-short checkpoint with zeroed levers, blur/visibility pause, 375/768/1440 with no horizontal overflow (screenshots captured; no brake button at any width).
- **Docs/plan.** Plan 0040: dated Decision-log entry, two dated Discoveries (both root causes), Scope/file-structure/Validation updates; design spec amended 2026-08-29 (brake passages struck, fail-safe hold-short invariant retained). GAME_DESIGN/VISUAL_REALISM passages remain owed by Task 11, now to be written against this build.
- **Adversarial diff review — two further defects found and fixed.** (a) *Rotation lift discarded one frame after liftoff.* Every checkpoint commit snaps the live frame to `canonicalDc9DepartureFrame(checkpoint)`, so the new `altitudeProgress: 0.15` handed over at liftoff was immediately reverted to 0 — measured headed by sampling the climb meter across the hand-off (meter read `0` for the whole climb). Fixed by seeding canonical `initialClimb` with `ROTATION_LIFT_PROGRESS`, which also stops a mid-climb restore putting the aircraft back on its wheels; re-measured headed the meter now enters the climb at `15`. Pinned by a new Vitest case asserting the rotation hand-off frame equals the canonical climb frame on altitude and path progress (27 tests in that file). (b) *`skipOnSoftwareRenderer` was a check that could never fire.* It read `getContext('webgl2')` from the app's canvas, whose context three.js already owns, so it always returned `"unavailable"` and never matched the software pattern — the three real-environment completion tests and the frame-budget test therefore ran (and failed on drive-timing desync) in the supported headless suite rather than skipping. Fixed to probe a canvas of its own, `"unavailable"` now counts as ungated, and the frame-budget test (a hardware-rate budget by construction) got the same gate. Verified both directions: headless the four skip with the renderer-named reason (7 passed / 5 skipped), headed they execute and pass (11 passed / 1 env-gated skip) with `DC9_MEMPHIS_FRAME_METRICS median 16.7 ms / p95 16.7 ms, objects [33, 33, 33]`, renderer `ANGLE (NVIDIA GTX 1050 Ti, OpenGL 4.5.0)`.
- **Full suites.** `npm run check` (ESLint + tsc + Vitest + build) passes; Vitest 569 tests / 44 files. Full headless `npx playwright test`: 78 passed with the four hardware-rate tests now correctly skipped rather than failing. Full headed smoke: 33 passed, 3 triaged as environmental (two display-contention flakes that pass in clean isolated headed reruns, one documented headed-only favicon-404 artifact).

## 2026-08-29 — DC-9 Memphis ground motion: the taxi lurch the owner reported

- **Owner report.** "The ground on the first part of controlling the DC-9 is glitching, it's not smooth like when the plane is centered and doing to take off."
- **Reproduced and measured, two compounding causes.** Sampling the published world pose headed at a steady cadence with the levers latched: world speed climbed to ~95–120 m/s through `rampRelease`, then **collapsed to 1.4 m/s** at the `taxi` boundary and slowly rebuilt. A pure replica of the sampler showed the second half: at constant energy the speed *steps* 1014 → 407 m per unit progress (0.40×) at the 0.12 knot, and varies 2.4× *within* the ramp segment. The takeoff felt smooth because it contains no checkpoint commit and lies entirely inside one spline segment — exactly the contrast the owner described.
  1. *Checkpoint commits destroyed the aircraft's energy.* The effect keyed on `progress.checkpoint` re-seeded the live frame from `canonicalDc9DepartureFrame(...)` — a deliberately **stopped** pose — on every checkpoint, not just on entry/reload. Fixed by tracking when the running simulation produced the checkpoint itself and skipping the re-seed then; entry, reload, restore, and externally changed saves still seed exactly as before. Energy now also carries through rotation into the climb (climb-out handoff measured 1.79 s → 0.79 s).
  2. *The route was parameterized by knot fraction, not distance.* The legs are very unevenly long (105 m ramp, 136 m taxi, 35 m hold-to-lineup, 468 m runway) while their progress spans are 0.12/0.30/0.10/0.48, so metres-per-progress differed 2.8× between legs and stepped at every boundary. `dc9MemphisVisuals.ts` now measures the curve's arc length (96 samples per segment, cached per anchor map) and maps progress to distance with a monotone Fritsch–Carlson cubic through the anchor distances: the knots stay pinned exactly to their anchors while speed stays continuous across them. The geometry is untouched — same anchors, same Catmull-Rom curve, same point set — so all layout/coverage validation conclusions still hold.
- **Third defect found while probing: a single "Ready to line up" press could be silently swallowed.** The confirmation was consumed after one simulation frame and was rejected outright unless the *live* frame already read settled, while the button is drawn from a frame published up to 80 ms earlier. The e2e suite had been clicking it up to three times in a loop to get past this. The intent now latches until the aircraft actually settles and is withdrawn the moment the player commands thrust again; the rules still decide, so the fail-safe hold-short invariant is unchanged (the e2e assertion that a press during motion is rejected still passes).
- **Evidence.** New Vitest guard `travels at a continuous speed across every checkpoint knot` samples 200 points and caps the worst adjacent-sample speed step at 8%: the new sampler measures **6.5%**, the old parameterization measures **110%** — the check demonstrably discriminates. Anchors still land exactly at their knots. Vitest 570/570; `npm run check` passes. Headed re-measurement shows continuous speed through the ramp→taxi boundary (~59→80 m/s, no collapse). Departure e2e 11 passed headed (twice, before and after the lineup-latch fix), 7 passed / 5 correctly skipped headless; smoke journey and control-check sweep pass headed. Full-flight, mistake→retry→completion (now with a **single** lineup click), and keyboard-only probes all pass; windshield captures through the turn are clean.

## 2026-08-29 — DC-9 Memphis: the ground fight fixed by depth bias, and the airport outside from the chapter's first frame

- **Owner direction.** "The ground is still too glitchy during the taxi part, so we should just get rid of it. Also have the dc9 scene open up with the airport already outside, no need to transition into it." Presented with the measurement below, the owner chose to keep the pavement and fix the tie (depth bias) rather than delete the ground, and chose daylight through the whole chapter.
- **Measured cause, before changing anything.** The 2026-08-29 motion repairs did not fix the complaint because the artifact was never motion. Parsing the shipped GLB, `KMEM_RAMP`, `KMEM_TAXI_SURFACE` and `KMEM_RUNWAY_SURFACE` produce world top faces with float32 bits `0x00000000` — bit-identical — and overlap over 39.5 × 215 m (ramp/taxi) and 51 × 40 m (taxi/runway). Sampling the route, those patches are traversed at progress 0.1115→0.2660 and 0.5105→0.5530, i.e. the taxi legs; the runway leg overlaps nothing. A screen-area census through the authored windshield: 18–76 % of visible ground pixels through ramp release/taxi/hold short/lineup, **0.0 % at every takeoff, rotation and climb sample** — the whole reported asymmetry. Secondary: `KMEM_FIELD` is 8 cm under every pavement top and the frustum resolves `1.192e-6·z²` m, so 8 cm stops resolving past 259 m. Ruled out by arithmetic: shadow acne (no Memphis mesh sets `castShadow`/`receiveShadow`), the vibration term (gated to takeoff/rotation only — it would make the takeoff the bad phase), texture aliasing (all ground materials are untextured constant-colour BSDFs), double-sidedness, float32 transform error (worst at the climb, best at early taxi — the opposite of the report).
- **Fix.** `stageMemphisClone` assigns a depth-slope-scaled polygon offset per ground slab (field 0 < ramp/apron −1 < taxiway −2 < runway −3 < centreline −4), so surface ownership is decided by a fixed rule at every distance rather than by float luck. Materials are cloned per (source material, level), which keeps the bias off `KMEM_TERMINAL_CLERESTORY` — a building band that shares `KMEM_RUNWAY_MATERIAL` with the runway. Runtime-only: the GLB, the layout module, the pinned approval hashes and both owner asset gates are untouched. A vertical stagger was rejected (resolving two surfaces at 400 m needs 19 cm, a visible step); deleting the pavement was rejected once measured (it would re-create the 2026-08-28 route-over-void defect and break the `KMEM_RAMP`/`KMEM_TAXI_SURFACE`/`KMEM_RUNWAY_SURFACE` runtime node contract).
- **A/B browser proof, headed on the GTX 1050 Ti at 1440×900.** Five frames captured through a moving taxi with the bias on and off (same seed, same checkpoint, same route). The pavement is untextured flat colour, so a moving camera changes *nothing* inside a surface — any interior pixel that changes between two taxi frames has changed which surface owns it. Flat-ground flipped pixels over four consecutive frame pairs: **99,350 without the bias → 22,953 with it**; worst single pair 45,871 → 11,324; affected columns 635 → 188; median flip magnitude 21/255, matching the ramp-vs-taxi luminance step. The flip mask without the bias is textbook Moiré banding across the ground band; with the bias the only surviving region is the real taxiway edge sweeping past. The stills show it directly: the striped banding on the right-hand pavement of the taxi-turn frame is gone.
- **Airport outside from the chapter's first frame.** Five coupled changes, because the mount gate was only one of them: (1) `Dc9MemphisEnvironment` mounts for the whole `dc9` phase; (2) the wide frustum (near 0.05 / far 2500) now applies at every DC-9 stage — every DC-9 camera is authored with a 100 m far plane, so the mount alone would still have clipped the 700 m-deep environment away; (3) a `parked` prop holds the environment at the canonical ramp-start pose for every stage but the departure, without which the *completed* live frame (path 1, altitude 1) would leave the airport 110 m below and 700 m behind for Home Operations, the instrument scan, the shutdown and the key reveal; (4) the GLB is preloaded with the cockpit from the briefing screen and the DC-9 loading page holds while it is in flight, so the chapter cannot open on empty windows and have the airport fade up afterwards — a pop-in is itself the transition that was asked to be removed; (5) the dark `#070b0d` background and parked rig are gone, Memphis daylight lights the chapter, and `Dc9RuntimeLighting` is reduced to an interior fill (ambient 0.14→0.10→0.06, panel glow 0.34→0.10) that keeps the ceremonial shutdown's per-control dimming arc as a fade inside a daylit cockpit.
- **Tests updated to the new contract, not weakened.** The four `not.toHaveAttribute('data-dc9-memphis-model-state')` teardown assertions became `expectParkedMemphisEnvironment`, which is strictly stronger: it requires the environment to be staged *and* to be holding the parked pose, asserting the inverse world translation magnitude is < 10 m (the completed pose measures ≈ 719 m, so it fails by two orders of magnitude). The request-count test flipped from "zero requests before the route record" to "exactly one at chapter open and still exactly one after entering the departure", which now also proves no teardown-and-refetch across the stage change. `smoke.spec.ts` gained assertions at the route-record stage that the environment is ready, holding `rampRelease`, and carrying a far plane ≥ 1500 — the owner's requirement, checked in CI.
- **Results.** ESLint, TypeScript and 571 Vitest tests pass (new: ground slabs carry a strictly ordered bias, buildings sharing a ground material do not, and one clone per source-material/level). Memphis departure e2e headed: **11 passed**, 1 env-gated evidence skip, including all three real-environment completion proofs; frame budget with the environment mounted for the whole chapter and daylight running: **median 16.7 ms, p95 16.7 ms** (≤35 required), scene objects stable [33, 33, 33], no WebGL errors. DC-9 smoke test passes headless on SwiftShader (4.6 m) with the new opening assertions. The thirteen departure evidence PNGs were re-captured headed. `preview-renders/dc9-memphis-legacy-departure/chapter-daylight/` carries the daylit non-departure beats at all three widths; it was re-captured again after the 2026-08-30 swap, so its numbered filenames follow the current order.
- **Owner review still owed.** The daylight look across the eight DC-9 stages is a visual change behind approval gates (1) and (4) and has not been owner-reviewed. Note for that review: the control check (the chapter's opening stage) and the route/document stages use authored cameras that point down at the yoke and pedestal, so the airport reads through the upper window band rather than filling the view; re-aiming those opening cameras would be a separate decision.

## 2026-08-30 — DC-9 chapter: the Legacy Route Record and the Instrument Scan swap places

- **Owner direction.** "Let's switch the legacy route record with the instrument scan." Confirmed before implementing that this is a true swap — the completed instrument scan is what releases the Memphis departure, and the Legacy Route Record becomes the log written after the flight. New order: **control check → instrument scan → Memphis departure → Home Operations → Legacy Route Record → ceremonial shutdown → ATP → Captain's Key**.
- **Raised, not buried.** `plans/0032-dc9-right-seat-systems-check.md:126-129` records the *current* order as an explicit 2026-08-18 owner choice, whose rationale was that finishing the control-check sweep revealed the route strip on the same yoke. The swap reverses that decision and loses that adjacency; it is recorded as a superseding decision in plan 0040 rather than as a silent edit. CLAUDE.md's "Journey order — do not reorder or rename" was checked and is chapter-level only (opening → DC-9 → locker → Airbus → Tesla → Flight Mode → Mars); it names no DC-9 internal beat, and `plans/0032` set the precedent by inserting two DC-9 stages under the same rule.
- **The state machine.** Four transitions moved in `src/game/state.ts`: control-check completion → `instrumentScan`; scan completion → `memphisDeparture`; Home Operations completion → `intro`; correct route submission → `shutdown`. The route record occupies two stages — `intro` is the beat where the card sits unopened on the pedestal — and they travel together, because landing straight on `routeRecord` would open the dialog and skip the 3D card click entirely.
- **Copy that encoded the order was rewritten, not left to lie.** The control check no longer promises "a narrow paper strip clipped to the column"; the scan no longer says the aircraft "is ready to be put to bed" one beat before it flies; a new `routeIntro` line introduces the record after the flight; and the route submission now leads into the shutdown instruction. `hintFor` was scoped to the record's own stages — an unstamped record is now the normal state throughout the departure and Home Operations, so the old fallback would have answered a mid-takeoff hint request with route-puzzle advice.
- **Persistence was the load-bearing half.** The stage is re-derived from evidence on every load and never trusted from the save, so a naive swap fails *silently* — it teleports players rather than erroring, and no save-path test would have caught it. `GAME_SCHEMA_VERSION` is now 15; the bump is not bookkeeping but the only discriminator available, since a swap changes no stage names and an old-order and new-order save are otherwise byte-identical. `normalizeDc9Progress` is now a ladder of gaps — the first beat of the new order the player has not finished — with later evidence filling the earlier gates so no save is ever sent backwards. Completed routes imply the scan in both orders, which is what carries a schema-14 save across the swap; a save mid-flight lands mid-flight, a save mid-scan with everything else done lands at the shutdown. Route stamps are no longer zeroed by stage, because a migrated save can legitimately stand before a record it has already partly written.
- **A collision between two old guarantees, resolved deliberately.** A v12 save that had reached the shutdown used to be *offered* the newly inserted scan. Under the new order, offering it means marching a nearly finished chapter back to its opening beat. Such a save is now credited with the scan, exactly as it is already credited with the departure it predates — "never erase completed progress" beats "always offer new content". The changed expectation is written into `storage.test.ts` with that reasoning attached.
- **Tests re-sequenced to the new contract, not weakened.** 42 unit tests failed on the swap and every one was re-expressed rather than relaxed: `state.test.ts` gained `enterDc9InstrumentScan` / `enterDc9MemphisDeparture` / `completeDc9RouteRecord` helpers and now walks control check → scan → departure → Home Operations → record → shutdown; `storage.test.ts` migration tables carry explicit old-stage → new-stage mappings with the reasoning in comments. e2e: the smoke journey plays the new order end to end, the production-cockpit staging test now proves the gauge targets and the EPR reachability bound at the chapter's *opening* and the route-card projection *after* Home Operations, and the departure spec drives into the flight by answering the scan.
- **Results.** ESLint, TypeScript and **572 Vitest tests** pass. Memphis departure e2e headed on the GTX 1050 Ti: **11 passed**, 1 env-gated skip, including all three real-environment completion proofs; frame budget median 16.7 ms / p95 16.8 ms against the 35 ms limit, scene objects stable [33, 33, 33]. Smoke headless: the re-sequenced journey, accessible flow, control-check sweep, instrument scan, route record and the 6.4-minute production-cockpit staging test all pass.
- **Owner review still owed.** The swap changes the chapter's shape and sits behind approval gates (1) and (4), alongside the daylight change from 2026-08-29 that is also unreviewed. Worth the owner's eye at that gate: the `intro` beat renders no panel of its own, so after the Home Operations Log closes the player sees a bare cockpit with only the status line and the projected route card — that was acceptable when it opened the chapter and may want a prompt now that it closes it.

## 2026-08-30 — PR #68 browser-smoke timeout repair

- GitHub Actions run `33329476189` / browser-smoke job `99305347823` selected 85 Chromium cases: 77 passed, 7 skipped, and only `real Memphis environment is fetched once for the whole chapter and stays in the right seat` failed. All three attempts resolved the requested native scan button as visible, enabled and stable, then exhausted the 90-second test timeout while performing the fourth-to-sixth click.
- Root cause: the new whole-chapter environment test repeated all six instrument answers while rendering the 926k-triangle cockpit and real Memphis environment under SwiftShader. The unchanged focused test passed locally with retries disabled but took 1.1 minutes, which left too little variance inside its 90-second CI budget; prior measured evidence puts the same software renderer near 800 ms per frame versus 16.7 ms on the workstation GPU. No runtime failure or missing selector was reproduced.
- Test-only repair: the real-GLB fixture now starts with five durable scan answers and performs the real final EPR click across `instrumentScan → memphisDeparture`. Its owning contract remains intact: one Memphis request, no model-state teardown/remount, parked pose before the click, live environment/right-seat camera after it, no Model Y request or copy, and clean console. The independent lightweight smoke test still plays all six answers, including wrong-answer coaching and retained progress, so player-flow coverage was not removed.
- Focused GREEN: the real-GLB case passed in 28.2 seconds with retries disabled, then passed in 30.0 seconds beside the independent full six-answer smoke case (2/2 in 40.0 seconds). Independent review proved the remount and refetch mutations failed but found `parked={true}` still survived because the live departure begins at the parked pose; one bounded native thrust hold now requires a material world-pose change. That strengthened case passed in 34.6 seconds and killed the parked-only mutation. Final full Memphis headless spec: 7 passed, 5 documented hardware-rate skips, 0 failed in 2.0 minutes; the lifecycle case took 34.8 seconds inside that run.
- Repository verification: `npm run check` passed ESLint, TypeScript, 572/572 Vitest tests, and the Vite production build; `npm run assets:check` passed with only the existing informational glTF rows. Browser plugin was unavailable, so repository Playwright was used as required by the frontend-testing workflow.

## 2026-09-05 — DC-9 Memphis: the guided route and the hold are finally painted

- Owner report: "There is not curved path rendered or marked hold spot." Reproduced from the shipped asset before any change: the `dc9-memphis-legacy-departure.glb` JSON chunk holds 32 nodes and only nine painted nodes, all runway centreline dashes (`KMEM_CENTERLINE_01..09` at X −120, Y 280–664); nothing marks the ramp lead-out, the taxi curve or the hold-short boundary, while the panel copy reads "Follow the curved path toward the marked hold" and the design spec promised a highlighted lead-out path and a marked safe zone. The committed `1440-taxi-turn.png` and `1440-hold-short.png` showed bare pavement.
- Repair (runtime only, `plans/0042-dc9-memphis-route-markings.md`): `src/scenes/dc9MemphisRouteMarkings.ts` derives a 1.2 m faded-yellow guidance line from ramp release to the lineup knot and a hold-short marking (two solid bars, two dashed bars across 30 m, two 1.6 m posts beyond the ends) from the five GLB anchors through the same `sampleDc9MemphisPath` that moves the world, so the paint is the line `lateralError` is scored against. `stageMemphisClone` attaches the meshes under `KMEM_LEGACY_ROOT` at the shipped centreline's depth-bias level and disposes them with the clone. The GLB, Blender master, layout module and approval records are byte-identical to `origin/main` (`git diff --stat origin/main -- public/models art-source tools/blender` is empty).
- Two facts that shaped the geometry: the hold→lineup Catmull-Rom segment dips to −8.15 m because its trailing control point is the 110 m climb anchor (masked at runtime by `altitudeProgress`, fatal for paint, so ground paint pins z = 0.03), and through the centre panes at 1440 the pavement is visible only from ~40 m ahead (horizon y ≈ 132, glareshield y ≈ 195), so the hold marking reads on the approach and the posts carry the far read.
- Vitest: `dc9MemphisRouteMarkings.test.ts` written RED first (module missing), then 5/5; `Dc9MemphisEnvironment.test.ts` two new RED cases, then 7/7; scene suite 105/105; whole suite 579/579 (was 572). ESLint and `tsc -b` clean.
- Browser measurement, headed Chromium on `DISPLAY=:0`, this build served from port 4321 and an `origin/main` worktree build from port 4322, faded-yellow pixel census inside per-width windshield windows (1440: x 560–1440 / y 100–360; 768: x 0–768 / y 100–255; 375: x 0–375 / y 60–230): this build reads 608 / 339 / 271 hits at ramp start, a 189 / 151 / 136-pixel widest row at the taxi turn (the bars lying across the route ahead), 1727 / 721 / 425 hits with 472 / 352 / 245-pixel widest rows on the approach ~45 m short of the hold, 2175 hits stopped at the hold at 1440 (the bar beside the cockpit in the right window) and 0 hits lined up (the guidance ends at the lineup point; the beige runway dashes do not read as taxi yellow). The `origin/main` build reads 0 in every window at every view.
- New Playwright checks in `e2e/dc9-memphis-departure.spec.ts`, decoding the browser's own screenshot with no image library: `paints the guided route and the hold-short marking where the panel copy points` (all three widths at rest, thresholds at roughly half the measured values, plus the stopped-at-hold and lined-up bounds at 1440) and `the hold-short marking grows in the windshield on the approach` (hardware-rate only; keyboard drive). Against this build: 2 passed in 20.0 s. Against the `origin/main` build: both failed with `Received: 0`. The evidence capture now also records `{375,768,1440}-hold-short-approach.png`.
- Full runs after the change, headed on `DISPLAY=:0` against the preview build on port 4321: `e2e/dc9-memphis-departure.spec.ts` 14 passed, 0 skipped, 3.0 min (every hardware-rate case ran); `DC9_MEMPHIS_FRAME_METRICS` median 16.7 ms / p95 16.7 ms, scene objects [37, 37, 37] (was 33; the marking group plus three meshes). `e2e/smoke.spec.ts --grep "Memphis|DC-9|journey|departure"`: 14 passed, 1.0 min. `npm run assets:check` clean. Committed evidence re-captured: ten frames under `preview-renders/dc9-memphis-legacy-departure/` changed, `{375,768,1440}-hold-short-approach.png` added, and `375-hold-short.png`, `768-runway-lineup.png`, `375-skip3d-panel.png` byte-identical because no paint is in those views.
- Found while measuring, no code change: the thrust lever is a position that stays where the hold button leaves it. A first scripted drive misread that as a stuck native button; a controlled comparison read "54% forward" 1.2 s after a 600 ms hold for both a dispatched pointer pair and a real mouse press (0.9 units/s × 0.6 s), so releases work. Scripted drives must close the levers explicitly and hold the close ≥ 560 ms; a 400 ms close leaves 28% and the aircraft rolls through the hold into an `unsafeHold` rewind.
- CI failure (PR #71, `browser-smoke` job) and fix: the new `paints the guided route and the hold-short marking where the panel copy points` test timed out on CI (`1440px ramp start should show the lead-out line`, 20 s poll exceeded). Reproduced headless locally: default headless Chromium uses SwiftShader (`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)…), SwiftShader driver)`), same as CI's GPU-less runner. A targeted diagnostic proved the paint itself renders correctly under SwiftShader (0 hits at t=11.9s, 611 hits by t=21.8s, matching the ~608 measured on GPU, held steady to t=146.9s) — the failure is that a single `page.screenshot()` round-trip alone takes 10-20+ seconds under software rendering, and this test drives 14 full reload+census cycles. Fixed by gating the test behind `skipOnSoftwareRenderer(page)`, the same helper four sibling real-GLB tests in this file already use for hardware-rate-only assertions; thresholds are unchanged. Verified: skips cleanly under local headless in <1s; passes headed on the GTX 1050 Ti in 17.5-19.6s across two re-runs; full Memphis spec 13/13 (1 pre-existing evidence-capture skip) with unchanged frame budget; `npm run check` green.
# Captain reaction prototype and recovery — 2026-10-06

Main approved jab/heavy/normal guard remains unchanged. The isolated5362 reaction
prototype passes `npm run check` (921tests, lint, types, build). Regional boxes
then pass41 focused tests and8 native hit/heavy-block cases across both sides and
reduced-motion modes, all three beats, correct87/97HP, idle return, five backdrop
layers and zero console/page errors. Validator:46clips/152frames/118drawings,
0errors/24unreviewed warnings. Art/box owner review remains pending; not main proof.

Checkpoint1162files verifies all hashes after fresh extraction and successfully
reopens extracted reviewed guard in gym and Captain in arcade. Local same-disk
scope; newer source corrections are outside this historical archive.

Recovery follow-up: native window-error capture exposed a baseline ResizeObserver delivery warning missed by pageerror/console listeners. Reproduced on both5360/5362 at1440→768→375→1440; defer existing resize layout write to RAF, unchanged scale math. Browser RED→GREEN passes both ports/all widths/integer scale/no overflow/no window errors. Only main harness source changed; all other src/table/tuning bytes match prior checkpoint. Root ESLint initially failed1971parse errors after nested recovery configs; scoped artifact ignore and explicit tsconfigRootDir fix preserves live/unrelated coverage, independently reviewed with no findings. Main fullcheck912tests79files/lint/types/build, review932tests82files/lint/types/build plus config-final lint PASS. Prior121339Z archive remains immutable with limitation recorded; saving refreshed recovery.

Latest recovery: `preview-renders/mars-arcade/captain-full-set-2026-10-05/checkpoint-20261006T122354Z`. All1,375file hashes reverified after fresh main/review browser reopen; archive92,926,398bytes, SHA256 `aa8ad73876b2f3e69922024d03c04b35459bc7b7eea7bcfc599b99da184651a4`. Direct window-error/pageerror/console capture clean, complete sprites/FX, preserved owner Booster draft. Temporary5364/5365 stopped; live5360/5362 retained. Source fixes and snapshot lint isolation reviewed, no findings. Goal active; pending owner art/boxes plus3art gaps remain. Local same-disk scope, dependencies/public linked.

Independent source progress: idle-inhale repair02 clears boot pinhole; both2newcells pass original standing gates and4-slot120tick audit. Exact anchor reused twice, torso51/feet119fixed, inhale105height(+1) disclosed. Twelve native gym cases pass375/768/1440, mirrors/reduced, actualdrawsource parity/loop/no errors. Owner idle art+30ticksquestion pending, tmuxidle-art-review.png/newownedgymt16 playing. Sightrepair02 repeats handgap75-76/28; third/final repair03 replaces hand but introduces height110/10components/8holes/57.4%partialalpha, rejected/diagnostic. Stop sight generation retries at3, retain better prior candidate. Prepared unbound reverse-order0,3,2,1 backwalk-v2 from revisedstride,8holds/32tickauditpass; forward/backartdecisionspending. Reviewtable54/179/132,0errors33warnings; main entire src byte-identical to verified122354Z checkpoint. Current sources/prototype table newer than that archive; art-delta recovery next.

Art-delta recovery verified: checkpoint-art-delta-20261006T125500Z,53files/3941504bytes, SHA256 `c829b0d4c4fe983c11cf6ec81846e918ac26b4412432d665e2ef7499da809092`, tied to full base122354Z. Clean base+delta extraction/hash overlay and native fresh gym12cases/arcade132sprites4FX/Captain reopen PASS with direct window-error capture. Temporary5365 stopped. Goal active; owner idle/walk/reaction/jump/KO decisions and hand-repair method remain; no runtime source changes this turn.

Flyby owner review prepared: source4cell hashes unchanged; fresh native clean captures at active30 bothdirections,132sprites/4FXready,window/page/console0errors. Tmux flyby-aircraft-art-review.png compares all4frames and two stage captures with oriented BoeingDC9-32 PDF15 reference. Chunkier fuselage/tail disclosed; effect appearance/placement/motion question pending. Owned newarcadet17 pausedP1flybyactive30 (26/8/22,30damage,70meter); body remainsanchorplaceholder because character special diagnostic/unbound. Also prepared unreviewed idle-v3 box draft with exact reviewed neutral collision/head/torso/legs on all4poses, noattack/noguard; imagepixelsunchanged.44focusedtests4files and validator54/179/132,0errors33warnings pass. Main allsrc bytes and prior50 review clips preserved. No new approvals or code changes; saving cumulative art-delta update.

Owner kept aircraft FX. Main adoption scope onlynewmodule/test and harness import/load/draw/status; before snapshots preserved, REDmodulemissing→GREEN21focusedtests4files. Full actual918tests80files/lint/types/build PASS;8native5360cases incl375/768,normal/reduced,bothdirections,missing0+2fallback andwindowerrors PASS. Existing26/8/22/damage30/meter70,4PNGhashes, mainanimation/tuningJSON/ownerBooster draft unchanged. Fresh reviewer6tests/hash/integration review no findings. Normalization report/appearance receipt mark aircraft accepted; character special7poses stillunapproved/unbound. Current idle box draft and allother art gates pending. Saving new full checkpoint; earlier art deltas historical beforeFXadoption.


Aircraft adoption follow-up (2026-10-06): two native keyboard cases on main
pass for both sides: jump, existing grounded-only special rejection, landing,
grounded flyby, and reload with all98sprites/4FX and zero errors. Combined with
8FX/layout/fallback cases, this is10new native control/effect cases. The earlier
driver failures are retained: the canvas is not focusable, jump reads held keys,
and attacks require grounding; no combat rule was changed to fit the driver.

Recovery tsconfig writes under owned evidence/cache caused Vite full reloads and
reset paused demonstrations. Root-relative server.watch.ignored now excludes only
preview-renders/.cache under each config root; native proof records navigation1
before/after, unchanged paused Captain, and zero errors. The fresh reviewer tested
38 actual matcher paths, verified live source/assets stay watched and identical
main/review configs, and found no findings. Latest main full check passes lint,
types,918tests80files/build; review lint passes. Evidence: reactions-jump-review/
flyby-main-adoption/{air-keyboard-proof.json,watch-isolation-proof.json,
watch-isolation-check.log}. A refreshed full checkpoint includes these changes;
134411Z remains the verified historical checkpoint before watcher isolation.


Latest full recovery verified: checkpoint-20261006T142930Z,1,478files,
97,698,726archive bytes, SHA256
`31e94b3f3c2fc0e356e8bd3d39e5afe4c2d945713b344ce79edbbde63d932bba`.
Fresh approved/review gym and arcade reopen pass; approved block reviewed=true,
review KO reviewed=false, preserved Booster jab-art-baeea189,98/132sprites and
4/4flyby effects, zero window/page/console errors. All file hashes and archive
rechecked after browser proof. Temporary5364/5365 stopped; main5360/review5362
retained. Same-disk recovery with existing public/dependency links; goal active.
Owned new main arcade tab shows accepted FX paused at P1active30,98/98sprites,
4/4effects, no errors. Captain character special still uses its standing anchor.


Movement review proof (2026-10-06): existing shared clip overrides support the
unbound revised back-step and idle candidates without application changes.
6new review-only tests plus nearby selectors pass27tests3files; review lint and
types pass. Tests prove both-side forward/back engine-state parity with ordinary
travel, every pose, matching rules/drawing frames, reduced idle freeze with fixed
standing boxes, walking hitstop freeze and guard fallback after override removal.
12native cases cover375/768/1440, both sides and reduced modes:32ticks each walk
paint all4sources,120ticks idle paint all4slots (staticneutral under reduced),
no overflow or window/page/console errors; reload removes temporary overrides.
Main source and review runtime/table bytes match verified142930Z checkpoint.
Owned new review gym plays walk-back-v2-candidate (timeline9→20,reviewedfalse),
draft boxes hidden. Tmux%1 shows back-step-art-review.png with idle/four poses
and actual retreat capture. Owner question for back-step art+four8tick holds
pending; neither boxes nor any new character art approved. Evidence lives under
reactions-jump-review/movement-preview; saved supplement ties to full142930Z.
Task3 remains incomplete pending art/balance/boxes and main adoption.


Walking box draft (2026-10-06): changed only review Captain revised-forward
candidate/canonical preview and unbound back-v2 candidate. Head/torso use reviewed
standing idle regions; legs fit alpha>=192 rows78..118 with1px horizontal inset
and exclusivebottom119. Existing body boxes, PNGs, holds8, bindings and allflags
preserved; backguard copies accepted standing box (cosmetic, existing guard-height
rules unchanged), noattack.51other clips exact. Main168source files/all275archived
PNGs unchanged; all132review sources byte-identical.2new actual wall-retreat/palm-
jab block engine cases pass on both sides with99HP, nohit;56focusedtests4files and
full review940tests83files/lint/types/build pass. Validator54/179/132,0errors33prior
warnings;12native movement cases rerunPASS with separate output, noerrors.
Fresh independent scoped review has no findings. Actual owned gym shows3regional
hurt boxes/backguard; tmux%1 cleanposes plus clearlylabelled walking-draft-boxes.png.
Art/timing questions remain pending; box signoff follows art acceptance. No new
character approval/main adoption. Save supplement with exact table/test delta and
fresh isolated review reopen; previous movement proof supplement remains historical.


Owner-reported portrait/input repair (2026-10-06): Captain HUD crop52/14/22/24
cut face/chin; new crop46/14/34/34 fits22x22 centered in the existing22x24 slot,
with nearest pixel sampling and unchanged Booster/Oracle crops. Canonical anchor
PNG untouched; test measures actual opaque head bounds. Fighter-picker focus owns
keys, and the old arena was not focusable. Arena now participates in Tab order,
clicking it focuses game input, and Free play starts unpaused with arena focus.
Native form navigation remains owned by fields; game/collision/tuning data unchanged.

TDD2portrait tests RED helpermissing→GREEN; browser RED arena focus→GREEN. Initial
typecheck failures fixed with optional canvas focus in hoisted command and a native
URL argument to existing PNG reader (declaration string|URL, no TS config changes).
Focused38tests3files; main920tests80files and review942tests83files plus lint/types/
build pass.6main+6review native cases cover375/768/1440×reduced, both fighters'
move/jump/jab/heavy/flyby, actual full-head HUD crop, pointer/Tab/FreePlay focus,
native select/number-field key ownership, nooverflow/window/page/console errors.
2additional unpaused RAF cases (bothports/bothactors) prove full live controls with
zero manual steps. Driver initially sampled K before next simulationtick:288→288,
then same unresent tap starts290. Existing pending retention works; no extra input
queue change. Failures preserved separately. Scoped reviewer found no remaining
correctness issues after type fixes; final evidence update pending. Tmux%1 now
shows portrait-before-after.png. Save full refreshed recovery, then leave main
CaptainP1 FreePlay, arena focused. Remaining character art/timing/box gates pending.


Final portrait/control recovery: checkpoint-20261006T154017Z,1,556files,
99,385,070archive bytes; fresh approved/review gym+arcade reopen and allpost-browser
file/archive hashes PASS, portrait34x34/22x22fit and arena focus included.
Owner Booster draft,98/132sprites and4FX preserved;0errors;temporary5364/5365
stopped. Final independent reviewer verifies920main/942review checks plus all
12layout/focus cases and2unpaused cases;no remaining findings. Earlier full/delta
checkpoints retained. Main playable session is set up as CaptainP1/rookieCPU,
unpaused,arenafocus,chargedmeter;tmuxportrait-before-after.png. Goal active:
remaining character art/timing/box approvals are still pending.


Victory wider-stance option (2026-10-06): assembled complete UNBOUND
captain:victory-v3-candidate from exact anchor preparation10, existing identical
raise8, passing repair02wide salute12. No sourcegeneration/painting ormain edits.
All54old review entries exact; regional boxes are cosmetic/draft,flagsfalse.
Existing normalized pair copied into live fixture after validator caught missing
salute PNG; original failed narrow variants preserved/disabled.2cell gates0fail;
3pose30tick audit PASS, allheight104/feet119/torso51,zero upperbody pop.
Review55/182/133,0errors34warnings;943tests83files/lint/types/build PASS.
New selection test coversbothsides/reduced/staticfinal/airborne settling/frozen
state/nullterminalrules/override removal.8native1440cases pass actualKO/timeout
wins bothsides/reduced, actual terminalbody sourcepainting and reloadfallback,
noerrors;localhealth5/95 setup notsaved. Main168src and sourcePNG hashes unchanged.
Independent reviewer no findings,19focusedtests independentlypassed. Tmux%1
victory-choice-review.png and new gym showed fullclip ending salute tick29.
Owner fullwide art/timing vs narrow exact2pxPythonrepair choice pending; older
repair-method question remains unanswered. Box signoff follows art decision.
Save scoped supplement tied to verified154017Z; goal remainsactive.


Victory option recovery verified: checkpoint-victory-option-20261006T163617Z,
30files/689003bytes,SHA256294feba2242f5f40e6ae79d977fa26e3db5d6e11c72ea6bef35974386d1695e1,
tied to full154017Z. Clean extraction/hash overlay and fresh separate review gym/
arcade reopen PASS, all3poses/10-8-12holds/falseflag,133sprites4FX,no canonical
victory/noerrors. All30files/archive rehashed;temporary5365 stopped. Owner choice
still pending; no new approval/main adoption. Goalactive, lastturn concreteprogress.

### Captain right-hand idle correction, 2026-10-06

Standing sprite gate and sequence audit PASS for the corrected neutral candidate (104px height, baseline119, locked scale). Focused native gym proof PASS4: both facings × reduced motion, actual new PNG paint, unreviewed flag, existing 18-tick hold, original canonical idle preserved; no page errors. Review validator:56clips/183frames/134drawings,0errors/35warnings (pending owner reviews and existing disabled sight warning). Main validator:31/105/98,0errors/10warnings. All55 previous review clips and hashed main table/accepted references unchanged. No application code or balance changed; full suite not repeated for this candidate-only art addition. Source attempts, gate/audit, comparison, gym screenshots and proof saved under `preview-renders/mars-arcade/captain-full-set-2026-10-05/idle-right-hand-review/`. Owner corrected-anchor acceptance and downstream idle/recovery propagation remain open.

### 2026-10-06 main terminal box fix

Adopted the previously isolated terminal phase guard into main `marsArcadeRulesFrame` and harness `drawMoveRegion`. Real KO/timeout-loss/timeout-draw regressions on both actors first failed with a frozen active Captain jab and then passed; terminal state remains frozen, live rules/tuning unchanged. Focused62tests6files PASS; main full check923tests80files/lint/types/build PASS; scoped independent review found no issues and separately ran52tests4files. Native main arcade8cases bothsides × reduced motion × bounds/reach: real Captain finishing hits, hitboxes explicitly confirmed ON, no post-KO attack/reach rectangle paint, restart/resume/reload PASS, no page errors. The native verifier excludes the known36x3 activity indicator; initial instrumentation incorrectly treated that red strip as an attack and tried to advance a paused restart. Those were verifier errors, corrected without changing game behavior. Art/outcome/idle approval and final adoption remain open. Tmux still shows the corrected idle comparison; review gym candidate still available. Evidence: `idle-right-hand-review/terminal-main-check.log`, `terminal-proof.json`, `terminal-independent-review.json` and eight stage screenshots.

### 2026-10-06 full right-hand breathing idle candidate

Extended the owner-requested corrected right-hand neutral into a full120-tick cycle: neutral30/inhale30/exact neutral return30/exhale30,3unique drawings. Both new high-resolution sources retain right-arm shoulder/elbow/forearm/grip continuity. Fixed locked scale/bilinear breath normalization passes; Lanczos exhale retained as failed collar/sleeve gap53,41. All feet119/torso52, heights104/105/104/104; sequence audit passes with1px inhale vertical variation disclosed. Added only unreviewed/unbound `captain:idle-right-hand-cycle-candidate` to review; all56 prior clips exact, no main/tuning changes. Review validator57clips/187frames/136drawings,0errors/36warnings; focused46tests3files PASS. Native12cases375/768/1440 × bothsides × reducedmotion prove actual three-source body painting vs static corrected neutral, no overflow/errors and override cleared on reload. Headed gym tick0->105 and onward confirms playback. Tmux updated to `idle-right-hand-review/cycle-comparison.png`. Full-cycle art/timing review requested, extending prior neutral-only question; box acceptance remains pending. Old idle/breath/returns remain intact until accepted correction can be adopted consistently.

Recovery supplement `checkpoint-idle-hand-terminal-20261006T171423Z` verified:86files/5575219bytes, SHA256 `8cd0250dd22e76978212522052cad361b767a0ea9c370566ed1610281ec02dd6`, layered over full154017Z and victory163617Z. Fresh separate main/review reopen PASS (main98sprites/actualKO nullrules/originalidle/Booster draft; review136sprites/right-hand cycle30x4/falseflag/playback/mirror/noerrors). All archived files and archive digest rechecked afterward. Temporary5364/5365 servers stopped; original5360/5362 retained. Main923 fullcheck and review46 focusedtests are current evidence; older review943 fullcheck remains historical before candidate-only table additions. Owner gates remain open, goal active.

### 2026-10-06 corrected right-hand knockout and box draft

Inspection found the old sit-down/seated KO sources used the far hand for coffee despite prompts asking for the near arm. Preserved originals and generated new near/right-arm coffee versions. Mid-sit3source edits reduce lower boot defects to one alpha gap62,114; seated2edits fix cup ownership and supporting-hand contact (hand118/boots119), retaining one collar gap46,77. Normalized bilinear cells remain FAILED art gates; failed Lanczos alternatives retained. No further pixel painting or gate weakening. Requested explicit four-pixel Python-copy repair authorization for these2pixels and existing flyby sight75-76,28; exact proposal shown in owned tmux.

Added only unbound/unreviewed `captain:knockout-right-hand-candidate` to review: exact old off-balance plus corrected sit/seated,12/12/12holds, three cosmetic head/torso/leg regions per pose, no attack/guard. All57prior review clips exact; main animation/tuning and accepted reference hashes unchanged. Sequence audit PASS (103/93/70height,feet119), which does not establish per-cell art acceptance. Review validator58clips/190frames/138drawings,0errors/37warnings; focused46tests3files PASS; native4cases actualKO bothsides/reduced/static-seated/three-source-paint/reload PASS with unsaved health5 fixture, no errors. New headed gym played draft; tmux `knockout-box-draft/right-hand-boxes-and-repair-review.png` combines boxes with exact four alpha pixels. Source prompts/attempts/generation receipt, prior table, proposed regions, hashes and proof saved under `reactions-jump-review/knockout-box-draft/`. Old knockout remains intact; corrected art/timing/boxes still need owner review after microrepair. Latest verified recovery171423Z precedes this KO addition; the new raw art/draft/evidence are present in live workspace and will be included in the next recovery save.

### 2026-10-06 conditional runtime integration and full flyby box draft

Ported existing review runtime logic into main without binding any unapproved art: optional incoming stun metadata deep-cloned/replaced/cleared, shared Captain hit/heavy-block clock preserving hit stop/zero-stun behavior, optional jump/outcome clips with grounded terminal settling and reduced final pose, safe missing-art fallback. Seven future-clip tests use an isolated mock table, observed RED; corrected blocked-input/hitstop/absence fixtures and test-only JSON import typing before final GREEN. Main full930tests81files/lint/types/build PASS; focused111tests6files PASS. Independent scoped review found no issues and ran114tests7files plus4real projectile/guard-crush/zero-stun assertions (its closed SSR runner had harmless HMR socket EPERM). Main native8guardcases pass old ready/brace/chip/idle-jab behavior;6approved flyby cases pass bothsides/reduced/missingFX/timing26/8/22/damage30/cost70. Main animation/tuning tables and accepted reference hashes unchanged, all five optional Captain clips still absent. Runtime source before/after saved for concrete review.

Source inspection found the first flyby look-up used the old wrong-hand idle arrangement; other six poses already hold coffee in the near/right arm. Generated3preserved right-hand look-up attempts; locked-scale normalization retains one hair/collar alpha gap55,43 (alternate Lanczos failures retained). Added only unbound/unreviewed `special-right-hand-candidate` to review: seven poses, fixed standing head/torso/legs plus raised free-arm regions, no character attack/guard, timing8/8/10+4/4+10/12. All58prior clips exact. Review validator59clips/197frames/139drawings,0errors/38warnings; sequence audit passes but per-cell art remains FAILED (look-up1+sight2 pixels). Headed gym actually advances0->55, boxes visible; tmux showed regional draft then expanded exact5pixel proposal. Python-copy repair authorization requested for KO2+sight2+look-up1; no asset pixel painting performed. Art/timing/box decisions remain open. Current recovery171423Z predates the KO/flyby additions and runtime port; next checkpoint must include them. Evidence and source receipts: `reactions-jump-review/special-box-draft/`.

### 2026-10-06 owner-authorized five-pixel repair complete

Owner explicitly answered “Allow all five pixel repairs.” Python copied adjacent existing outline RGBA into exactly KO boot62,114; KO collar46,77; sight75,28 and76,28; look-up55,43, in four new PNG copies under `normalised-owner-microrepair-20261006`. All other decoded RGBA pixels and all original PNG byte hashes unchanged; reread new PNGs equal expected arrays. No resampling or threshold changes. All4corrected cells full-color gate PASS; corrected KO3 and flyby7 sequence audits PASS. Replaced only4source references/notes in the2new unbound review candidates; all other57clips, holds, boxes and false flags preserved. Review now59clips/197frames/140drawings,0errors/38legacy-review warnings. Full review943tests83files/lint/types/build PASS.

Repaired KO4native cases and repaired flyby character4native cases PASS bothsides/reduced: all3KObeats vs static final; all7flyby body sources actually paint at26/8/22, damage30/cost70; reload clears overrides/rehearsal bindings. Flyby `moveId` assigned only inside disposable page parsed table, never saved to JSON. Fresh headed KO gym and review arcade use repaired bytes; review arcade paused at actual ACTIVE27/56 with repaired airflow body and approved aircraft, HP70/meter30. Initial headed Step loops coalesced because commands were faster than RAF; fixed by awaiting two real RAF callbacks per step, no game behavior changed. Tmux updated to actual repaired KO/flyby box sheet. Full KO art/timing/boxes and flyby character art/boxes approval requested; method approval alone does not certify those. Main animation/tuning and accepted reference hashes unchanged; main conditional runtime930checks remain current.

Current full recovery185536Z verified:1878files/149857387bytes, SHA256 `4ed86e6ff38773e776e958a200a1f5c5f85078396e1c56d61159a7181dc848ab`. Fresh main98sprites/actualheavy metadata/damage/optional-clip absence/Booster draft and fresh review140sprites/repaired KO/flyby holds/flags/playback reopen PASS; all file/archive hashes rechecked afterward. External RESTORE.md explicitly replaces the entire review/src with saved review-overlay/src to keep the main-only mock test out of review; both complete source trees are hash-bound in archive. This full snapshot supersedes earlier delta chains. Source/norm attempts, five-pixel owner authorization/receipt, runtime before/after, tests and evidence included. Local dependency/public links only. Live main practice reopened CaptainP1/BoosterP2human/fullmeter/arena focus; separate review arc remains paused with ephemeral flyby binding. Art/timing/box owner decisions remain open; goal active.

### 2026-10-06 right-hand continuity across hit and victory

Audited the revised four-pose walk, three heavy-block poses, jump and wide victory: cup ownership is already the near/right arm in all their generated poses. Found two old neutral-source reuses in hit recovery and victory preparation. Added only unbound/unreviewed `hit-right-hand-candidate` and `victory-right-hand-candidate` to the separate review table, reusing the existing corrected neutral and its draft collision/hurt regions. No new pixel painting or generation. Preserved nominal hit3/10/9 and victory10/8/12 holds, all59 prior review entries exactly, and both main animation/tuning hashes. Review61clips/203frames/140drawings,0errors40review warnings. Both sequence audits PASS; hit shows2px dip and3px horizontal return, victory retains the wider passing salute. Neither metric certifies appearance.

Focused review22tests2files PASS. Eight native real heavy-hit/win cases PASS bothsides/reduced: actual candidate body sources, three hit poses, three victory beats or reduced final salute, unchanged damage/health and reload clearing temporary overrides. Initial verifier expected victory pose names; actual readout labels frame numbers, so corrected the verifier only and reran successfully. Full check was not repeated for these two data-only copies; prior main930/review943 full checks remain historical baseline. Scoped full-data review verifies only src/collision/hurt change at each reused neutral, all other frames/fields exact, no critical/high findings. Tmux updated to `walk-hand-consistency/right-hand-continuity-review.png`; two fresh headed gyms confirm hit0->17 and victory0->29 playback, reviewedfalse. Evidence, scope hashes, audit measurements, native proofs and retained pre-copy table are in `walk-hand-consistency/`. Art/timing/box owner review and main adoption remain open.

### 2026-10-06 owner feedback: slower aircraft and jab frame5

Owner requested aircraft flyby “about1sec” and removal of hanging-arm jab “frame5.” Effect presentation now spans all56 existing special ticks (26startup+8active+22recovery,56/60=0.933s at1x; hitstop freezes it). Same four PNGs, path/height, normal facings, static reduced-motion frame, interruption/terminal/missing-image guards preserved. Combat damage30/cost70/active8 and all animation/tuning JSON in main unchanged. Effect module/test synchronized to review; RED2failures because startup was invisible, then GREEN6tests. Main npmruncheck PASS lint/types/930tests81files/build. Review28focusedtests3files PASS, validator62clips208frames140drawings/0errors41existing review warnings. Prior layout proofs remain applicable to unchanged PNGs/path/geometry; widths were not rerun for this bounded duration change.

Added only reviewedfalse `jab-right-hand-recovery-candidate` to the review gym: exact approved jab, last recovery src replaced with existing corrected coffee-holding idle; all3/3/3/4/6holds and collision/hurt/attack boxes exact. Original61entries and main approved jab preserved. Five-drawing19tick sequence audit PASS (frame5torso52 versus51,1px horizontal return, feet119/height104). Owner gym tab had unsaved jab loop=loop and refused Save because move clips require once. Captured complete unsaved61clip payload without server write by temporarily selecting once for snapshot and restoring loop; raw captured table records original loop. Original tab left intact; corrected frame5 opened in a separate gym.

Four native cases PASS bothsides/reduced: actual aircraft painted on each0..55special tick across all3phases at expected path/four normal sources or static reduced source1; no aircraft after special/reset. Damage30/cost70 exact. Actual jab final recovery paints corrected neutral, old hanging-arm PNG never paints, reload clears temporary rehearsal bindings. First verifier counted stale paints during Step clicks; corrected fresh paused repaint sampling, then allcases PASS. Scoped independent review no findings; main6/review28tests and exact data-preservation checks independently passed. Latest headed review arcade reopened with ephemeral current whole-set overrides, corrected jab binding and slower aircraft, all140sprites/4FXloaded and arena focus/unpaused verified. Reload still clears draft selection; main jab adoption awaits owner pose review. Evidence: `aircraft-one-second/` (before sources/table, RED/GREEN/fullcheck, candidate, audit, four native proofs, owner draft snapshot, independent review). No source pixels painted, no commit/publication.

### 2026-10-06 corrected jab frame5 accepted

Owner responded “looks better” after the explicit keep/revise frame5 review prompt. Adopted only main Captain jab frame5.src from the already-proven corrected candidate. All holds, poses, phases, collision/hurt/attack regions and existing box signoff are exact; no tuning or other main clip changed. Retained original table/source bytes and the complete owner unsaved gym snapshot. Review corrected copy now inherits unchanged approved-box signoff. Main focused25tests3files and validator0errors PASS; four prior native corrected-source cases apply to the exact adopted drawing/fields. Prior full930check remains the baseline before this single source-field change. All other Captain gates remain pending. Sam's new Non-Profit Pivot is documented as a proposed design only in plans/0056; no Sam rule/art/input changes.

### 2026-10-06 Sam Non-Profit Pivot playable review prototype

Owner approved prototype implementation. Optional `?sam=pivot` preview has6Sam poses,3opponent lookups,66frame capture/reversal/penstrike,60cost,18base/36tagged,guardbypass,exact50%metertransfer,3simulation-second lawsuit. Standard mode retains TextBubble. Sam raw prompts/atlases, resolution/filter attempts, selected cells and provisional boxes preserved. Nine cells and sequence audit PASS; ready clip no silhouette warning.

Final main npmruncheck PASS lint/types/949tests83files/build; review962tests85files/build. Four native normal/reduced mirrored contexts prove all66ticks/6actual Sam sources, exacttheft/critical/status3pulses/pause/reset/reload; Captain18noDOT/Oracle36DOT,375/768/1440 nooverflow, gymactive/query/defaultmode pass. Six native edge cases (retreat/jumpmiss/interruption/guardbypass/lowmeterHeavyfallback/missingstrikePNG) pass. Existing gym/playground regressions pass. Main/review validators0errors; review67clips223frames155drawings45candidate/historical warnings. Fresh scoped reviewer and final presentation/manifest deltas no major findings. Whitespace diffcheck PASS.

Evidence: preview-renders/mars-arcade/sam-nonprofit-pivot-2026-10-06; report asset-reports/mars-arcade-sam-nonprofit-pivot-2026-10-06.md. No fulljourney e2e, hostedpreview,3Dassetsuite or productionadoption claimed. Final generated art/boxes remain owner gate; Captain goal stays separately blocked on prior pending review.

Sam recovery checkpoint20261006T224610Z:889hash-verified files/26159020bytes; fresh main98andreview155sprites plus real Samstrike/gym reopen PASS, errors empty. External receipt binds proof to archive3b89bf24080e20530d2589119955285b35e7be71575f7293a138b76840c628b8.

### Resumed Captain full-set audit

Authoritative13family manifest and current movement art/box package saved under Captain current-goal-audit/. AllselectedPNGfilesexist/hashesrecorded. Fresh native jump and flyby actualreadout assertions PASS with155sprite/4FXloads,30damage/70cost preserved;P2CPU. Goalincomplete:9ownerfamilyreviews, subsequentadoption and finalfull-set validation remain. No Captain table/tuning changes or approvalinferred.

### Owner-authorized regular arcade adoption

Owner: “ok incorporate it so i can play it in the arcade.” Accepted exact shown Sam6pose special and3opponent capture clips/boxes; canonical oracle:special and three distracted clips adopted in main and review with reviewedtrue. Main35clips114frames107drawings,review68clips229frames155drawings, validators0errors. Regular /dev/arcade.html now enablesPivot withoutquery; namedpracticeURL remainscompatible. Baked production TextBubble and tuning JSON unchanged. Recorded exchange selectslegacy; allmanualhandoffs startfreshregularround to avoid reinterpreting an in-flight legacyattack. Owner otherart, Captain data, oldcandidate/rawPNGbytes preserved. Pure tuning projection keeps retained special slot on apply/save/reset while other tuning edits work.

Observed normalURL REDoldTextBubble; tuninghelper RED thenGREEN2; reviewer handoffRED thenfixed. Final main npmruncheck lint/types/951tests84files/buildPASS;review964tests86files/buildPASS. Four normalURL native/motion mirrored/reduced browsercontextsPASS:6actualSam sources,capture,36damage,50meter theft,correctrefund, lawsuit,saveoutgoingpayload interceptionwithoutdiskwrite,legacyrecording/T handoff/freeplay/reload;375/768/1440nooverflow/errors. Reviewer final no remainingimportantfindings. Evidence regular-adoption/. Prior fullmove engine/edge/art proofs cover unchangedapprovedrules/PNGbytes. No productioncabinet/deployment/commit; Captain remaininggoal separate.

Sam regular adoption recovery complete: checkpoint20261007T013736Z,934hashverifiedfiles/27904167bytes,SHA25631aaffc7e9ff525dac4a2da078b798301619f4901f5c137bd08c17067a397e4c. Freshmain107/review155sprites + actualnormalURLspecial/gym PASS. Owner reported no damage; preserved actual KOlog showing9hardCutoffheavyhits11damage and finishinglight4. Fresh existing headedmain demonstrably activates nativeSpecial:100→64HP,100→50victimmeter,Sam100→90meter, Lawsuit180frames; no engine/tuning mutation. Screenshot shown in tmux; roundresumed afterward. HeavyK alone remains normalheavy; useL/nativeSpecial or fullmotion and have60meter/groundedwithin60px. No damage-code change warranted by observed evidence.

### Owner-requested pen-poke follow-through

Added2extra3tick recovery entries (pen-contact-hold and pen-follow-through) reusing exact strikePNG/body/hurt boxes, noattackboxes. Poke now visible9simulationticks+3hitstopticks ≈0.2sec instead of3+3≈0.1sec. Retract11→5,settle10; total42/3/21=66,damage/cost/theft/status unchanged. Only main/review canonicaloracle:special changes; allotherclips and oldreviewcandidate exact. Gympracticequerynowpreferscanonicaladoptedspecial. Fullmaincheck957tests85files and review970tests87files/lint/types/build PASS; validators0errors. Native4mirrored/reduced contexts:actualstrikePNG frames42..50,6recoveryticks, single36damagehit andmetertransfer, reload8holds[12,12,18,3,3,3,5,10]PASS;maingym5360/reviewgym5362correctcanonical/follow-throughwithoutattack PASS. RED4failures beforeholdchange thenGREEN6newtests+14coretests. Freshscopedreview no importantfindings; all9PNGhashes preserved. Evidence pen-follow-through/. No newpainted/generatedassets,combattiming orproductiontuning changes.

Penfollow-through recovery saved:34file overlay checkpoint20261007T021048Z,SHA25689ef9358af2b0743aac4a2b571bd8cf3a66e1f3a59724c0ec36d76068548d72a, basedonfullSam013736Z/31aaffc7e9ff525dac4a2da078b798301619f4901f5c137bd08c17067a397e4c. Freshrestorednormalmain107/review155sprites, actual36damage/50theft,8holdsandcanonicalgymreopen PASS,noerrors. SourcePNGsglobalhashesunchanged; updateshownintmux and existingmainarcadeleftSamP1/Boosterhuman/fullmeter/within60px/unpaused.

### Owner-requested one-second pen pose

Owner says0.2secnotlongenough and asks about1sec. Pen extended60simulationticks (42..101):3active+57nonattackingfollowthrough28/29;1sec at1x,1.05secwith3tickhitstop. Recovery72including5retract/10settle, total117ticks1.95sec; explicitly longerSamrecovery. Damage18/36,cost60,half-meterseizure,lawsuit180ticks,startup42,active3unchanged. AllPNGbytesunchanged. Retainedshortprototype boundto separatelyregistered oracle.nonProfitPivotShort/21recovery,oldart/holds/boxes preserved; regularplay equipslongmoveonly. Coretestsnowuseactualregisteredlivecontent,waitactualrecoverybeforesecondcastandprovefinishedwhiffs. Focused20testsPASS;fullmain957tests85files/review970tests87filespluslint/types/buildPASS;bothvalidators0errors. Fouractualnativebothside/reducedcontextsprove60paintedextendedticks,57nonattackingrecoveryticks,single36damagehit/half-metertransfer/1lawsuitpulsebyend,reloadholds[12,12,18,3,28,29,5,10];normal/reviewgymhold29noattack/canonicalselectionPASS,noerrors. Evidence pen-one-second/. No newrasterart orchangedotherfightertuning.

One-second pen timing final review: no importantfindings; scopedotherrows/boxes/source refs exact, retainedshortcandidate onlyIDchange.31file recoveryoverlay checkpoint20261007T035609Z SHA256f520f4fca13b1910d9169010305efd6ee6ed90267bd52f1b0a19ef06b9d51628, basedon021048Z andfull013736Z. Alloverlayhashes/basearchive verified; freshnormalmain107/review155sprite play/gym+117timing+single36hit/theft/DOT PASS,noerrors. SourcePNG/tuning unchanged. ExistingarcadeleftSamP1/fullmeter/close/unpaused;tmuxshowslongfollowthrough.

### Longer reading pause

Owner requests pause/time toread andslowermove. Added120capturedstationaryticks afteroriginalwindup24;slide18starts144,strike162;162/3/72=237ticks3.95sec. Speech270simulationticks=4.5sec. Canonicalholds[12,132,18,3,28,29,5,10];pen60ticks/1sec remains. Accessiblecapturedstatusaccuratelynamesannouncementuntilslide. Capture/escapewindow24 unchanged, targetimmobilewhilereading. Damage/cost/theft/lawsuit and allPNG/boxes unchanged. Shortprototypeexplicit42startup/21recovery stays66valid;slideprogressderivesactualregisteredstartup−18. PureREDreading2+speech1thenGREEN23focusedtests. Mainfullcheck960tests86files and review973tests88files/lint/types/buildPASS;validators0errors. Fouractualnativebothside/reducedcontextsprove120stationaryreadingticks withcorrectawePNG/visiblequote/targethealth100,60penpaintticks,singlehit/theft/status/reload/gymPASS;announcementexpiresafter270;noerrors. Scopedreviewnoimportantfindings. Evidence reading-pause/. Existinglayout/assetgeometryunchanged;no newimagegeneration orotherfightertuning. Longer capture andtotalpacing are owner-requested;captureinterruptions/status clocks remainrules-driven.

Readingpause recovery:43file overlay checkpoint20261007T044148Z,SHA256b3b5f3b38bd3fcb89bc470a0dd4ffbedee32cb02de03bb07bdb568a74097941a, basedon035609Z→021048Z→full013736Z. Base/overlayhashesandfreshnormalmain107/review155play/gym/holds237/singlehit/theft/statusreopenPASS,noerrors. Tmuxreadingholdshowscorrectquote/halo; existingmainarcadeSamP1/fullmeter/closerange/unpausedready. No newcodechangesaftervalidation.

### Modern arcade HUD

Modern local system-sans HUD and shared arcade/gym controls; monospace diagnostic text retained. Health: existing25% threshold, slower1Hz red pulse, LOW text, steady reduced-motion and KO, no percentage per owner. Cyan segmented special meter with readiness from actual move cost and notch;100meter stays gold. No dependencies or remote fonts. HUD rectangles and accepted sprite/move/tuning bytes unchanged.

Verification: focused health RED(old8tick phase failed) to GREEN(36 focused tests), main npm run check961tests/86files, review974/88 plus lint/types/build. Native real two Sam attacks bring target22HP, both sides and both motion settings; sampled red frame changes only for normal motion, LOW without%, accessible warning clears on restart. Arcade/gym at375/768/1440 both5360/5362 no overflow/errors. Four Sam reading/pen browser cases pass:120stationaryreading ticks,60pen image ticks with57nonattackingrecovery, single36hit/theft; modern speech lines fit. Gym5362 server stopped at last step; restored listener and separate two-gym recheck passed. Original failed log retained. Tmux%1 updated with actual stage screenshot; no owner acceptance inferred.

Fresh scoped review: no Critical/Important findings. Deferred minor: special-cost notch uses continuous width so some costs land one stage pixel into a segment gap; cosmetic. System font checked on current workstation; cross-platform metrics not verified. Browser plugin unavailable, regular Playwright fallback used.

### Booster distraction wardrobe candidate

Owner feedback: Elon pants/shoes revert to old look during Sam special. Confirmed canonical booster:distracted PNG has olive trousers and brown footwear, mismatching sleek current idle. Imagegen produced a new look-up using current idle as wardrobe authority. Uniform whole-source resolution conversion follows existing single-pose workflow; locked14.038461538461538 normalization unchanged, feet alignment/bilinear. 128RGBA, height104, baseline119; full-color gate and sequence audit pass. New booster:distracted-candidate is unreviewed, selectable in gym and reversible arcade override. Canonical old pose untouched. Neutral18, three hurt regions, collision49x103; no attack. Art and boxes await owner sign-off via shown tmux contact sheet/gym.

HUD complete and saved separately: main961/review974 full checks, browser/motion/responsive/Sam timing proofs. Recovery overlay checkpoint20261007T063759Z SHA256342e344139f1f5bf50ce52ac58749fbdcfe5b5da79b31c8e6bff32f51a3a0afe;69hash-verifiedfiles, fresh main/review normal arcade and gym reopen pass.

Wardrobe candidate validation: rules/silhouette0errors,11knownunreviewedwarnings;23focused sprite/Pivot/contract tests pass. Original art and data preserved. No owner acceptance inferred from gate or pane. Final adoption remains pending.

Candidate recovery verified:30files, archive SHA2563e4e0ff6cca2f185f85a70aba14f274300a1e830b5d11d302d916f82fc35ec1f; fresh main108/review156sprite startup, reversible corrected clothing override, same singlehit/theft/timing, gym reopen, no browser errors. Canonical old distraction is unchanged and new candidate remains unreviewed pending owner. Proof: /mnt/2TBHDD/CockpitEscapeRoom/.worktrees/animation-workflow/preview-renders/mars-arcade/booster-pivot-wardrobe-2026-10-06/checkpoint-20261007T064530Z/fresh-reopen-proof.json.

Owner approved corrected look-away art and shown boxes: "yes whats next?" Canonical booster:distracted now uses the exact accepted charcoal/black PNG and three shown hurt regions, reviewedtrue. Neutralhold18/noattack unchanged. Old distraction retained as distracted-legacy-wardrobe, disabled in normal play. Accepted candidate also retained. Only these Booster rows changed; all other main/review rows exact. Actual default playback, candidate checkbox OFF, both sides:120correctedreadingPNGticks,60penhold,36damage/singlehit/theft PASS.23focusedtests and validator0errors/10unreviewedwarnings PASS. No Sam tuning/timing changes.

Approved wardrobe recovery verified: archive booster-wardrobe-adopted.tar.gz, SHA2569c5c23929f1dedfe6c6f04216acb4f0f169aeae67f7ca4d5b5bde4a8ddbe8f22; extracted overlay hashes and parent archive verified, fresh main108/review156sprites normal default-play/gym reopen PASS, no errors. Tmux now shows actual adopted reading pose; approval receipt preserved.

### 2026-10-07 resumed goal: accepted movement and reactions adopted
Previous goal turn was no progress at the required owner-review gate; resumption resets blocked audit. This turn makes authoritative progress: exact previously approved idle/forward/back art/holds/boxes are canonical; old versions retained disabled. Native12cases bothfacings/reduced/375/768/1440 prove all4walk poses,3breathsources/staticneutral/reload; main966 and review979 checks passed. Added accepted movement tests and explicit missing-walk/special fixture coverage, preserving prior review-specific tests under separate names. Free-form provenance stays in receipts because animation parser strips unsupported notes; persistence RED→GREEN15checks.

Owner approved all3 heavy-block/hit/jump art and boxes in current tmux/gym batch. Adopted exact rows and boxes; native8reactioncases and4jumpcases PASS, health/stun/jump/core/tuning unchanged. Earlier accepted jab frame5 synced to review with src-only delta; old PNG and before table preserved. Owner approved7flyby art/bodyboxes; canonical special registered captain.flyby with exact26/8/22/30damage/70cost; actual7PNG poses and56aircraftticks onboth sides/reduced/restart/reload PASS. Remaining owner gates are victory/knockout, shown with approved idle and explicitholds. Both are review-only until accepted. Native8terminalcases show3normalbeats or static finalpose.

Browser plugin unavailable; regular Playwright fallback. During staging, direct dynamic imports can create a second Vite module state after HMR; saved review-only outcome bindings now make actual artwork proof independent of preview-module aliases. Engine already clears terminalhitstop; no speculative flash code change. Restore missing exact approved Booster PNG in live review fixture (200HTML fallback hadhiddenmissingfile); mainPNGbytes/approvedart unchanged.

Remaining work: final two owner art/box decisions, adoption, whole-set negative/native/keyboard/resize/reload proofs, asset gates/fullchecks, one final scoped fresh review, complete requirement audit and verified recovery. No commit/publication.

### 2026-10-07 review progress and gate corrections
Owner approved heavy-block/hit/jump and all7flyby character poses/bodyboxes. Main has10authored Captain clips plus accepted aircraft; victory/knockout still await the final paired review. New stageWide metadata marks Captain flyby as existing stage-wide reach effect, so validator requires hurt regions/timing and refuses local melee strike boxes; numeric tuning/rules unchanged. New validator test RED→GREEN,63focusedtests; forty selected canonical frames pass fullcolor with walk-forward/back torso-mode gates against accepted neutral, all3sequenceaudits pass. Main animation validator0errors/10existingunreviewedwarnings. Do not weaken walking foot-pivot gate: use existing in-place torso mode for intentional alternating planted feet.

Fresh current proofs:24native/keyboard jab/heavy hit/block/whiff cases, bothfacings and bothmotion settings, exact5/1jab9/2heavy; singlehits, no staleattack. Twelve responsive movement/reload cases; twelve jab/heavy keyboard/reset/missing-active/interruption cases;8reaction and4jump native cases;4defaultspecial cases assert every7characterPNG/56aircrafttick,30damage/70cost and correctjabframe5. Gym keyboard/nudgeUndo/onion/opponent/play/invalidSave/fit proof at1440/768 and playground liveedit/reset/candidate/collapse proof pass, no console errors. Readiness timeout identified exact approved Booster PNG absent in live reviewcopy; copiedunchangedbytes, no mainart edits. Terminal preview was stale module-state, not flash bug; saved unreviewed outcome rows in separate review ensure actual3PNGbody drawing. Bothoutcomes8nativecases PASS includingstaticfinal/reload; ownerdecisionpending.

No-progress audit: this resumedgoalturn remains progress, with authoritative adoption and new evidence. Goal active; remaining human gate2families, finalchecks/review/checkpoint/audit follow. No budget/commit/publication authorization inferred.

Final scoped review: one Important anticipatory-brace parity finding. Ruling: keep Captain's approved retreat under incoming startup heavy; exempt him from cosmetic cue used by other fighters. Cost if wrong: cue label changes; sprite/rule parity and existing other-fighter cue preserved. Regression RED→GREENbothsides/motion;38focusedtests pass,8realhit/blockcases assertcorrectwalkingbodyduringincomingstartup thenall3reactionposes/idle. No further reviewer findings/minors. Declined visualacceptance/completion are reserved to owner/requirementaudit; browserextra rerun limitation covered by root's actual proofs.

Current final source checks: lint(active source; immutable preview archives excluded),types,all969main/88files and982review/90files,build PASS. FullstageWide validator test RED→GREEN; tableau0errors10existingunreviewedwarnings. Legacy tests assumed Captain special/jump absent; updated authored-state expectations while explicit mock-based missing-special/walk/outcome cases keep negativecoverage. No tests weakened to silence a live mismatch. Tuning/core/allnonCaptainrows exact, fighters onlystageWide metadata added,249CaptainPNGhashes unchanged. Twelve layouts/movement/reload,24connects,12interrupt/fallbackcontrols,4flyby/8reaction/4jump/8reviewoutcomes, gym/playground/resize proofs saved. Victory/knockout owner review remains pending; full goal NOT complete.

Captain continuation recovery verified: 265 overlay files, archiveSHA2562d5e88a7da03c2e9a08a9ce43a698902dec73014e23e36ccdee4066b491c53e6; parent archive and all extracted file hashes verified. Fresh main/review normal arcade, canonical accepted Captain clips/holds,30damage/70cost flyby, unchanged Sam63HP/50meter theft/237timing and gym idle120 reopen PASS; no browser errors. Checkpoint: /mnt/2TBHDD/CockpitEscapeRoom/.worktrees/animation-workflow/preview-renders/mars-arcade/captain-full-set-2026-10-05/final-proof-20261007/checkpoint-20261007T084106Z. Owner gym form/art draft captured. Current goal turn is progress; final2outcome owner decisions pending, so goal remains ACTIVE and unachieved. Final code reviewer completed, one Important fixed; no deferred minors. After approval, adopt exact stored rows, rerun affected/full-state checks and save final checkpoint.


2026-10-07 final owner approval and adoption: owner replied `approved` to the paired victory/knockout art, boxes and pacing request. Adopted the exact shown sources/holds/regions into MAIN and marked matching REVIEW rows accepted, retaining originals and older candidates. All12canonicalCaptainfamilies now reviewed/equipped in both roots, plus the approved4frame aircraft effect. Native8mainoutcome cases prove actual three-beat body PNGs on both sides, reduced-final, real KO and reload. MAIN969tests88files; REVIEW982tests90files; `npm run lint -- --ignore-pattern 'preview-renders/**'`, typecheck, test and build all PASS in both roots. Immutable preview/recovery snapshots excluded from source lint; no code scope exclusion. All46canonical frame slots pass unchanged fullcolour gate, torso-reference mode for walks; all12sequence audits PASS. Main validator46clips/152frames/132drawings,0errors/10existingwarnings; review77/261/156,0errors/32warnings. Warnings are retained disabled candidates (including older sight feet-off-baseline) and unrelated Booster/Oracle boxes; every equippedCaptainfamily accepted. All249CaptainPNGbytes preserved; nonCaptainrows and combat code exact to verified parent. Final scoped review already covered these exact outcome rows; its one Important retreat/art-rule parity finding fixed RED->GREEN and browser-proved. Evidence: `preview-renders/mars-arcade/captain-full-set-2026-10-05/completion-20261007/`. Final recovery clean reopen follows; no commit/push/deploy/publication or production cabinet milestone claimed.

2026-10-07 completion: all12Captainfamilies and4FXframes owner accepted and equipped. Four further native375px timer/draw cases pass normal/reduced motion, final salute/resting sources and reset. Recovery `/mnt/2TBHDD/CockpitEscapeRoom/.worktrees/animation-workflow/preview-renders/mars-arcade/captain-full-set-2026-10-05/completion-20261007/checkpoint-20261007T164010Z` archive `captain-complete.tar.gz` SHA256 `91441ce610e20d28d3d79e935329fbf3b6a5f9033aa69e1b36993c9cd64cef87`,285overlayfiles, extracted hashes verified and both fresh arcade/gym roots cleanly reopened. Actual Captain30damage/70cost and Sam37damage/50meterseizure preserved. Task7 completed; goal achieved within dev-arcade scope. Final immutable completion record follows with unchanged runtime bytes and fully checked plan.

### 2026-10-09 PR packaging: clean branch off main

Packaged the approved arcade work from `.worktrees/animation-workflow` onto `feat/mars-arcade-captain-pivot`, a fresh branch from `origin/main` (98d969c). The packaged branch carries source, tests, tools, plans, reports, the 64 drawings and effect frames the arcade loads, and 16 of the 19 evidence files the reports cite. Not carried: recovery checkpoints, rejected and superseded candidates, raw generations and bulk proof captures (about 63,000 files). Also left out are the gym-edit `recipe.json`/`gate.txt` provenance files and three large cited JSON dumps (`gym-art-tools/owner-before.json`, `gym-art-tools/browser/saved-copy/recipe.json` and `captain-gym-consistency-2026-10-05/review-table.json`, about 16,600 lines). No code reads any of them. Everything left out stays in the workspace and its hash-verified checkpoint. All packaged files byte-match the workspace.

Checks run on the clean branch:
- `npm run check`: lint, types, 969 tests in 88 files and the build pass.
- `npm run arcade:validate`: 46 clips, 152 frames, 132 drawings, 0 errors, and 10 warnings. All 10 are existing unreviewed candidates.
- `python3 tools/assets/pick-arcade-frames.test.py`: passes.
- Playwright against a fresh dev server: `/dev/arcade.html` and `/dev/gym.html` at 1440, 768 and 375 px. Each page has 0 page errors and 0 horizontal overflow. The status reads 132/132 sprites, 8/8 laser and 4/4 flyby effects ready. None of the 149 asset requests is missing on disk.
- Native keyboard run of Sam's special: Sam is P1, Elon is a human-controlled P2. Pivot spends 60 meter, shows the announcement and distracts P2. It hits for 36 (100 → 64), moves 50 meter from P2 to Sam, and adds Lawsuit Pending damage over time.

Caught during packaging: the first file list missed the four flyby frames. They load through a template path, so the status showed `0/4 flyby effects ... fallback`. Those frames were added and the check was re-run.

### 2026-10-10 Arcade game controllers (plan 0059)

`feat/mars-arcade-gamepad`, from `origin/main` fe96e8d. The dev arcade now reads up to two game controllers, USB or Bluetooth, alongside the existing two-player keyboard controls.

Checks run:
- `npm run check`: lint, types, 984 tests in 89 files (15 new controller tests), and the build pass.
- `node tools/ci/spoiler-guard.mjs dist`, `node tools/ci/privacy-guard.mjs .` and `node tools/ci/asset-budget.mjs dist` all pass. `dist` contains no controller code.
- `node tools/dev/arcadeControllerProof.cjs http://127.0.0.1:5395/dev/arcade.html`: 24/24 checks pass with fake controllers behind `navigator.getGamepads`. They cover:
  - status and seating
  - d-pad and stick movement
  - Captain jab, heavy and flyby
  - the P2 controller taking P2 from the CPU
  - simultaneous movement
  - Start pause and resume, and Back restart
  - swapping sides, and a P1 disconnect
  - keyboard P1 with controller P2
  - Sam's Pivot from the stick motion: meter 100 → 40, the announcement shown, Elon 100 → 61, 50 meter stolen
  - no overflow at 375, 768 and 1440 px, with 0 page or console errors

Not run: a physical controller. None was connected, and this PC has no Bluetooth adapter (`bluetooth.service` skipped: no `/sys/class/bluetooth`).

### 2026-10-29 Optimus and Future Tesla ending PR candidate

A clean `feat/optimus-future-tesla-ending` branch was prepared from `origin/main` at `6f1e5ad` so the ending can be reviewed independently of the unfinished Mars arcade work in the original workspace. The player reaches the protected film through the Airbus completion card's animated `dance_02` Optimus and Heart greeting. The final tribute begins, “Thank you for being someone we can always count on.”

Checks on this clean branch:

- `npm run assets:check`: PASS. The Optimus GLB reports the known generated-tangent-space and `NODE_SKINNED_MESH_NON_ROOT` validator warnings; hierarchy, animation, textures, materials and runtime loading checks pass.
- `VITE_CONFIG_NATIVE_IGNORE_WARNING=true npm run check`: PASS — lint, typecheck, 985 tests in 89 files and production build.
- Chromium `e2e/reward.spec.ts`: 12/12 PASS, including spoiler gating, model/audio/video failure fallbacks, keyboard, reload, reduced motion, autoplay/fullscreen handoff and 375/768/1440 px layouts.
- Chromium filtered `e2e/smoke.spec.ts` and `e2e/airbus-engine-out.spec.ts`: the complete reordered journey and five native Airbus/Engine-Out cases PASS. The broad real-cockpit case passed its 3D/simulator assertions but initially failed its final console audit on a missing `/favicon.ico`. After serving a fresh production build with the favicon file, the heavy case PASS (1/1, 2.4 minutes).

The PR carries the Blender masters, deployable media/model, audio, fallback image, source reports, plans and selected visual evidence. The robot's appearance and full motion quality, Tripo distribution rights, owner review of the current browser ending, hosted preview and complete-game release review remain open. This is a draft review candidate, not final release approval.

The failed real-Airbus console audit was traced with a short Chromium diagnostic to a baseline browser request for missing `/favicon.ico`; no Airbus or ending media request failed. `index.html` now names the already approved TMB2 logo PNG, and `public/favicon.ico` serves identical approved PNG bytes for Chromium’s default request. Playwright had reused a stale preview server during the first recheck. After restarting it, the short console probe PASS and the full heavy Airbus audit PASS with no console errors. Temporary probes were removed.
