# V1CE master completion backlog
Baseline: recovery/simulator-state / dff56c6; audited 2026-12-08. Scope: iOS + Android. Widgets deferred by user. Status reflects evidence, not promises.

Status: OPEN, IN_PROGRESS, IMPLEMENTED_UNVERIFIED, VERIFIED, BLOCKED, DEFERRED, ONGOING, EXISTING, VERIFY, TESTED_AT_CHECKPOINT.

Source-only verification IDs: CT-13, QA-01, QA-02, RL-01

| ID | Status | Task | Depends on | Acceptance / evidence |
|---|---|---|---|---|
| CT-01 | IN_PROGRESS | Create permanent master backlog | — | All task IDs are stored and indexed; readback confirms completeness. |
| CT-02 | OPEN | Maintain architecture decision records | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-03 | OPEN | Maintain approved design requirements | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-04 | OPEN | Maintain feature completion status | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-05 | OPEN | Require agents to read project records before work | — | Root AGENTS.md requires reading backlog and continuity before any edits. |
| CT-06 | OPEN | Record changes, tests and blockers after each task | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-07 | OPEN | Record branch, commit and active environment | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-08 | OPEN | Prevent repeated investigations of resolved issues | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-09 | OPEN | Track rejected approaches and previous mistakes | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-10 | OPEN | Require independent verification before completion claims | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-11 | OPEN | Dispatch specialist agents proportionately | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-12 | OPEN | Require approval before architecture or visual direction changes | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CT-13 | VERIFIED | Validate startup and handoff evidence and gate CI and development OTA | — | Local source checks passed and both workflow definitions reviewed. Hosted CI and OTA dispatch were not run. |
| DS-01 | OPEN | Establish canonical design specification | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-02 | ONGOING | Preserve existing logos and original artwork | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-03 | OPEN | Document approved typography hierarchy | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-04 | OPEN | Centralize typography sizes and line heights | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-05 | OPEN | Standardize spacing tokens | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-06 | OPEN | Establish layout grids using Muller-Brockmann principles for spacing only | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-07 | OPEN | Standardize margins and gutters | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-08 | OPEN | Consolidate buttons and inputs | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-09 | OPEN | Standardize cards, headers and avatars | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-10 | OPEN | Verify light and dark themes | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-11 | OPEN | Audit contrast, scaling and accessibility | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-12 | OPEN | Preserve approved screen references | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-13 | OPEN | Implement visual regression checks | DS-12 | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-14 | OPEN | Ensure font registry and loaded fonts agree | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| DS-15 | OPEN | Standardize loading, empty and error states | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-01 | EXISTING | Retain React Native, Expo and TypeScript | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-02 | OPEN | Document architecture and dependencies | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-03 | OPEN | Stabilize Expo SDK 54 before upgrades | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-04 | OPEN | Isolate design-test, staging and production | — | Explicit build-mode contract; design fixtures cannot affect staging/production; approved staging available. |
| AR-05 | OPEN | Remove hardcoded production authentication bypass | AR-04 | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-06 | OPEN | Keep preview without production requests | AR-04 | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-07 | OPEN | Centralize shared business logic | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-08 | OPEN | Standardize routes and parameters | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-09 | OPEN | Improve diagnostics | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-10 | OPEN | Audit native dependency compatibility | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-11 | OPEN | Standardize data models and validation | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-12 | OPEN | Establish runtime compatibility | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AR-13 | OPEN | Prevent silent native module failures | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-01 | OPEN | Recover approved master coin specification | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-02 | ONGOING | Preserve original geometry and materials | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-03 | OPEN | Verify dimensional wordmark relief | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-04 | OPEN | Centralize personalization specification | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-05 | OPEN | Verify front/back rendering | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-06 | OPEN | Unify font mapping across platforms | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-07 | IMPLEMENTED_UNVERIFIED | Fix randomizer text contrast fallback | — | Forced exhaustion for 40 picker faces met 4.5:1. Qualifying candidate still wins and randomization stays unsaved. Typecheck and 19 Node tests passed. iOS and Android runtime pending. |
| CO-08 | OPEN | Verify randomizer border contrast | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-09 | VERIFY | Preserve photos/artwork during randomization | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-10 | OPEN | Verify free/premium restrictions | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-11 | OPEN | Verify rotation, flip and gestures | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-12 | OPEN | Establish Android rendering parity | CO-01,CO-04,QA-09 | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| CO-13 | OPEN | Verify save and restore | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-01 | IMPLEMENTED_UNVERIFIED | Isolate preview friends from backend reads | AR-06 | Mocked preview mount and code/email invites made zero backend calls. Mocked live mount made both reads. Typecheck and 19 Node tests passed. iOS and Android runtime pending. |
| FL-02 | OPEN | Verify invitation walkthrough | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-03 | OPEN | Verify accept and reject | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-04 | OPEN | Verify removal and blocking | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-05 | OPEN | Verify friend profile navigation | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-06 | OPEN | Verify avatars | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-07 | OPEN | Verify friend coins and milestones | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-08 | OPEN | Verify birthdays and celebration cards | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-09 | OPEN | Verify chat send/receive | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-10 | OPEN | Verify realtime cleanup | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-11 | OPEN | Verify chat photos/moderation | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-12 | OPEN | Verify milestone memories and sharing | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-13 | OPEN | Verify gratitude calendar | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-14 | OPEN | Verify selected friends persistence | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| FL-15 | OPEN | Verify loading, empty and error states | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-01 | OPEN | Verify sobriety counter/date calculations | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-02 | OPEN | Verify milestone timeline | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-03 | OPEN | Verify time display preferences | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-04 | OPEN | Verify progress preview | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-05 | OPEN | Verify calendar export | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-06 | OPEN | Verify rotating words persistence | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-07 | OPEN | Verify rotating words timing/formatting | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-08 | IMPLEMENTED_UNVERIFIED | Fix stale Magic Egg answer | — | Mocked screen edit clears the previous answer and restores the prompt. Keyboard, egg tap and reset passed. Typecheck and 19 Node tests passed. iOS and Android runtime pending. |
| AP-09 | OPEN | Verify Magic Egg layout and keyboard | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-10 | OPEN | Verify daily challenges | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-11 | OPEN | Verify horoscope and zodiac selection | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-12 | OPEN | Verify onboarding and profile editing | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-13 | OPEN | Verify substance selection | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-14 | OPEN | Verify premium behavior | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-15 | OPEN | Verify sharing and deep links | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| AP-16 | OPEN | Verify localization | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-01 | OPEN | Verify authentication lifecycle | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-02 | TESTED_AT_CHECKPOINT | Preserve sign-out/account switch protections | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-03 | OPEN | Audit RLS policies | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-04 | OPEN | Verify friend-access authorization | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-05 | OPEN | Verify blocked-user restrictions | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-06 | OPEN | Audit storage bucket privacy | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-07 | OPEN | Verify private milestone photos | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-08 | IMPLEMENTED_UNVERIFIED | Verify moderation and upload validation | — | Restored guarded profile and live milestone picker routing. Validation, TypeScript and 31 tests passed. Deployed enforcement, private reads and iOS/Android staging verification remain open. |
| SE-09 | OPEN | Verify account deletion and cleanup | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-10 | OPEN | Audit credentials and environment configuration | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-11 | OPEN | Verify staging migration history | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| SE-12 | ONGOING | Require explicit production migration authorization | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-01 | TESTED_AT_CHECKPOINT | Maintain TypeScript checks | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-02 | TESTED_AT_CHECKPOINT | Preserve 15 regression tests | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-03 | OPEN | Repair coin design verification | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-04 | OPEN | Repair Lounge navigation verification | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-05 | OPEN | Repair birthday verification | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-06 | OPEN | Update photo privacy audit for current migrations | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-07 | OPEN | Add regression tests for repairs | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-08 | OPEN | Establish iOS simulator test matrix | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-09 | BLOCKED | Establish Android emulator test matrix | — | Android emulator boots and essential journeys executed; currently tooling/runtime not verified. |
| QA-10 | OPEN | Test physical iOS devices | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-11 | OPEN | Test physical Android devices | QA-09 | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-12 | OPEN | Verify accessibility/scaling | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-13 | OPEN | Verify performance/startup | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-14 | OPEN | Verify offline/network behavior | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-15 | OPEN | Automate essential journeys | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| QA-16 | OPEN | Independent review of critical changes | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-01 | VERIFIED | Preserve local checkpoint | — | Private recovery push verified at tested source a632aa9. Clean iOS app/widget rebuild and simulator Home check passed. Android parity and main reconciliation remain separate. |
| RL-02 | DEFERRED | Restore GitHub authentication | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-03 | BLOCKED | Reconcile recovery branch with main | RL-02,RL-04 | Authenticated remote access and conflict review; no automatic release. |
| RL-04 | OPEN | Separate development/release publication | — | Local development OTA requires confirmed manual dispatch. Broader release separation remains open. |
| RL-05 | OPEN | Require checks before deployment | QA-01,QA-02,RL-04 | Local development OTA runs npm run check before receiving Expo credentials. Other deployment paths remain open. |
| RL-06 | OPEN | Pin reproducible dependencies | — | Typecheck and development OTA use the existing lockfile and Node 22.23.5. Full clean hosted install remains unverified. |
| RL-07 | OPEN | Verify containing iOS build | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-08 | OPEN | Verify Android build | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-09 | OPEN | Verify native runtime compatibility | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-10 | OPEN | Verify installers and signing | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-11 | OPEN | Establish rollback procedures | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-12 | OPEN | Prepare release checklist | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| RL-13 | OPEN | Verify store requirements | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-01 | DEFERRED | Preserve native 3D snapshots | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-02 | DEFERRED | Verify profile/friend synchronization | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-03 | DEFERRED | Verify three size layouts | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-04 | DEFERRED | Use existing assets only | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-05 | DEFERRED | Verify timeline rotation | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-06 | DEFERRED | Verify App Group | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-07 | DEFERRED | Verify Android bridge/Glance parity | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-08 | DEFERRED | Verify actual devices | — | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
| WG-09 | DEFERRED | Deliver review images inline in chat | WG-03,WG-04 | Requirement-specific tests, independent review where needed, relevant iOS and Android runtime evidence; no completion claim without recorded results. |
