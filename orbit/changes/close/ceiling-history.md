# Ceiling history — `close` (reduce-orbit-phase2, G2)

Generated 2026-11-30T02:36:33Z by `orbit/changes/close/ceiling-history.mjs` (kept beside this file, so the
comparison can be re-run): every ceiling in `CHARACTER_CEILING` and `LINE_CEILING` at `e2eabb02` (phase 1's merge) compared
with each commit that edited `test/core/templates/skill-body-budget.test.ts` since (5 commits) and with the endpoint, the working tree (HEAD 4d1aef20, the test edited since).
Each map is parsed from its literal's `'<dir>': <n>` entries. A **rise** is a ceiling higher than at the step before it.

## Per step

| step | date | lowered | raised | added | removed |
|---|---|---|---|---|---|
| `9c0fed17` | 2026-11-24 | orbit-apply-change 16596→15591, orbit-ff-change 12205→11200, orbit-propose 34528→33523, orbit-review 40326→20961, orbit-address-reviews 45866→20918 | — | — | — |
| `53c39b77` | 2026-11-24 | orbit-review 20961→20000, orbit-address-reviews 20918→20000 | — | — | — |
| `e48afb0e` | 2026-11-25 | orbit-apply-change 15591→14876, orbit-sync-specs 6597→6573, orbit-archive-change 29573→20000, orbit-onboard 23567→23562, orbit-propose 33523→19386 | — | — | orbit-bulk-archive-change 25585 |
| `5efa3775` | 2026-11-27 | orbit-explore 49997→20000, orbit-new-change 4874→4797, orbit-continue-change 8248→8172, orbit-apply-change 14876→14818, orbit-ff-change 11200→11123, orbit-sync-specs 6573→6497, orbit-verify-change 12803→12726, orbit-onboard 23562→20000, orbit-propose 19386→19309, orbit-audit-drift 19840→19764, orbit-architect 15601→15525 | — | — | orbit-explore (lines) 664 |
| `caa95393` | 2026-11-29 | — | — | — | — |
| working tree | — | — | — | — | — |

## `e2eabb02` against the endpoint

| ceiling | at e2eabb02 | at the endpoint | change |
|---|---|---|---|
| orbit-explore | 49997 | 20000 | lower by 29997 |
| orbit-new-change | 4874 | 4797 | lower by 77 |
| orbit-continue-change | 8248 | 8172 | lower by 76 |
| orbit-apply-change | 16596 | 14818 | lower by 1778 |
| orbit-ff-change | 12205 | 11123 | lower by 1082 |
| orbit-sync-specs | 6597 | 6497 | lower by 100 |
| orbit-archive-change | 29573 | 20000 | lower by 9573 |
| orbit-bulk-archive-change | 25585 | — | deleted |
| orbit-verify-change | 12803 | 12726 | lower by 77 |
| orbit-onboard | 23567 | 20000 | lower by 3567 |
| orbit-propose | 34528 | 19309 | lower by 15219 |
| orbit-review | 40326 | 20000 | lower by 20326 |
| orbit-address-reviews | 45866 | 20000 | lower by 25866 |
| orbit-audit-drift | 19840 | 19764 | lower by 76 |
| orbit-architect | 15601 | 15525 | lower by 76 |
| orbit-explore (lines) | 664 | — | deleted |

## Result

- Rises across the 6 steps: 0.
- Ceilings higher at the endpoint than at e2eabb02: 0.
