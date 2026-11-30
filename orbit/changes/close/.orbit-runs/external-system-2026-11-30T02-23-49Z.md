# External Review: close (iteration 1)

**Reviewer**: GPT-6  
**Date**: 2026-11-29

## CRITICAL

None.

## WARNING

### A commented-out constant can mask a change to the report’s live threshold

**File**: test/core/templates/skill-body-budget.test.ts:113  
**Description**: The anchored regex accepts declaration-shaped lines inside block comments. I replaced the live `KEPT_AFTER_COMPACTION` declaration with a block comment containing the original declaration and a live `const KEPT_AFTER_COMPACTION = 4_000;` below it. The regex still read 5,000 while JavaScript evaluated the live value as 4,000. The new check should identify the active declaration and reject source forms it cannot read. Add a mutation that leaves a declaration-shaped comment in place while changing the live value.

### The archive handoff declares the program complete before ratification

**File**: orbit/changes/close/design.md:85  
**Description**: D5 tells the archive session to write `## Programs: none live` and describe phase 2 as complete. With the `close` stage’s `Complete: [ ]` slot still open, the architecture engine renders the archived stage as quiescent and awaiting user ratification. Following D5 would make `CLAUDE.md` disagree with `orbit architecture status`. Record the shipped stage and grades at archive, describe ratification as pending, and tie the completion wording to the architect session that records the user’s ratification.

## SUGGESTION

### The archive edit list misses a second paused-program reference

**File**: CLAUDE.md:119  
**Description**: The Source of truth list independently calls `automate-dev-flow` “the paused program.” D5 names the source-of-truth entry for phase 2 and the main paragraph for `automate-dev-flow`, leaving this entry out of its enumerated edits. Add it to the handoff so both descriptions reflect the same program state.

### The ceiling history stops before the change’s own budget-test edit

**File**: orbit/changes/close/ceiling-history.md:5  
**Description**: The report labels `7ff9398a` as `HEAD` and lists four commits that edited the test. The reviewed history also contains `caa95393`, which edits the test while preserving its ceiling values. The no-rise conclusion holds for that edit. Name the actual endpoint and include the zero-change revision so the archive evidence matches the stated method.

## Blocks

None.

## Direction

**Disposition**: hold

The rendered skills fit the budget, and the change leaves their generation paths intact. The permanent check still needs to distinguish live declarations from comments, and the archive handoff should keep the project’s written status aligned with the engine’s ratification state.

## Notes

All tasks are marked complete. The installed `orbit status --change close --scenarios --json` reported a behaviour declaration for every added scenario, with no uncovered, orphaned, or malformed declarations. Strict validation passed for the change and all archived specs using the installed CLI. I found no unresolved review markers. The requested perspective and critical-path lens files are absent. I traced the shared skill generation used by init and update, the CI budget and report steps, and the archive tail’s inclusion of at-archive edits. The change touches no runtime source, generated templates, or CLI, MCP, or HTTP interfaces. The onboard provenance discrepancy documented in D5 predates this change.

The checkout lacks `node_modules` and `dist`, so the normal build and full Vitest suite could not run. A read-only Node harness executed the focused budget assertions against working-tree source and ran the size-report script with its generator import redirected to that source. All focused assertions passed and all fourteen rendered bodies fit the budget. Explore was closest at 19,984 characters, or 4,996 estimated tokens.

The workspace is read-only. I could not write, commit, or push the findings file. The full Markdown above is ready to save manually.