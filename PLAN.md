# Overnight Repair Plan

Status: completed

## Phase 1. Opening Selection And Render Path
- [completed] Re-verify dropdown -> controller -> loadSystem -> updateUI with live browser assertions
- [completed] Fix any remaining selection/state/render race or stale DOM path
- [completed] Confirm `#ui-title`, `#ui-system-source`, `#nav-lines`, `#ui-moves`, and `#ui-desc` populate for legacy and generated openings

## Phase 2. Opening-Mode Board Interaction
- [completed] Re-verify piece interaction and line progression in live browser
- [completed] Fix any remaining interaction/state sync issues without destabilizing other modes

## Phase 3. Claude Opening Pipeline Hardening
- [completed] Audit generator, validation, compile, and source-log flow
- [completed] Tighten retry, validation, and compile diagnostics if needed

## Phase 4. Opening Library Expansion
- [completed] Identify 3 absent white openings and 3 absent black openings
- [completed] Generate them through the Claude API pipeline
- [completed] Validate, compile, integrate, and prove they render in the live DOM

## Phase 5. Secondary Quality Pass
- [completed] Address high-leverage state/render defects discovered during Phases 1-4
- [completed] Assess sparring/coaching only if core opening workflows are stable

## Notes
- Browser automation is the source of truth for verification.
- Keep `database.js` fallback intact unless a change is trivially safe.
- Sparring enters active state, but coaching UI remains incomplete and neither mode has been fully repaired in this pass.
- Stop condition reached: the core opening experience and generated-opening integration are working and browser-verified.
