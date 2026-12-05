# Four-room household implementation

## Summary

Added a four-room household play loop while retaining the existing salon tools, dress-up, nails, reactions, gallery, PWA, and deployment. New games start in the living room; room selection, activity state, per-resident meters, and the optional music-box state persist in save version 5. The existing version-4 household-ID migration and character roster remain intact.

## Upstream Artifacts Consumed

- none — no dependency artifacts provided

## Evidence Mapping

- none — no dependency artifacts provided

## Deliverables

- `src/game/home.ts` — validated room/activity model with bounded resident meters and room-specific actions.
- `src/components/HouseholdHome.tsx` — room navigation, snack choices, activity controls, and accessible meters.
- `src/components/SalonRoom.tsx` and `src/components/Studio.tsx` — four illustrated backdrops and shared styling interaction across rooms.
- `src/App.tsx`, `src/game/storage.ts` — household-only picker, active-member fallback, room/activity state lifecycle, and version-5 persistence/migration.
- `src/game/audio.ts` — optional synthesized music-box melody using the existing global sound setting.
- `src/styles.css` — responsive room/activity controls; removed a body minimum width that caused horizontal overflow at 320px.
- `src/game/home.test.ts`, `src/game/storage.test.ts`, `src/components/render.test.tsx` — model, migration, persistence, and rendered UI coverage.
- `README.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT_STATUS.md`, `index.html` — updated feature, architecture, status, and page descriptions.

## Test Results

- Command: `npm run typecheck`
  - Passed: 1 check; failed: 0.
- Command: `npm test`
  - Passed: 338 tests across 23 files; failed: 0.
- Command: `npm run build`
  - Passed: production build; failed: 0.
- Browser flow: verified new-game living-room start, toys/music/dancing, kitchen snack prep and feeding, bathroom bath, bedroom nap, reload persistence, inviting residents, removing the active resident, and the household-only picker.
- Responsive check: 320px viewport, four room buttons present, horizontal overflow: false.
- Audio check: music box played with Sound enabled; no browser page errors observed.
- `git diff --check`: passed.

## Remaining Scope

- The rooms are button-based, not free-roam movement.
- Kitchen play is snack selection and serving, not an ingredient/cooking mini-game.
- Resident meters do not decay over time.
- Music is synthesized and silent while global Sound is off.
- Physical tablet/iPad/Android playtesting remains outstanding.

No commit was created. The rearchitecture context directory (`.github/modernize/rearchitecture`) was absent before this task; this artifact is the newly created task record.
