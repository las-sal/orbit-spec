## Context

`reduce-orbit-phase2` set out to fit every generated skill body into the 5,000 estimated tokens Claude Code keeps of an
invoked skill after a compaction (G1). Its three cut stages did that. `npm run size:report` at `dacc46ed` reads the
fourteen bodies from 1,142 (new-change) to 4,996 (explore) estimated tokens, none over. The stage's charter: "The size
report against G1 for every body, the ceilings at their final sizes, and the goals graded; then `automate-dev-flow`
returns to architecture to be rescoped (R-rop2-3)."

What holds the result today:

- `test/core/templates/skill-body-budget.test.ts` renders every skill as `orbit init` writes its `SKILL.md`
  (`generateSkillContent`, frontmatter included), the same text `scripts/skill-size-report.mjs` measures. It fails when a
  body exceeds its character ceiling or the 500-line limit.
- Each ceiling is its body's final size plus 5%. The four bodies where that would pass 20,000 (explore, archive, review,
  address-reviews) and onboard are capped at 20,000. `cut-explore-onboard` set every ceiling at its last edit.
- `skill_body_convention.md` says to fix a breach by moving procedure, never by raising a ceiling.

What does not hold it: no baseline requirement states G1, and the test accepts any ceiling value. After the program, a
ceiling raised to 21,000 in an ordinary change would pass the suite and every review that does not read the program doc.
The size report never fails by design (its header says so).

The ceiling history settles the G2 grade. A comparison of every ceiling at `e2eabb02` (phase 1's merge) with `HEAD` and
across each commit that edited the test shows no ceiling rising. All fourteen surviving bodies' character ceilings are
lower at `HEAD` (explore's from 49,997 to 20,000, architect's from 15,601 to 15,525), and two ceilings were deleted:
bulk-archive's character ceiling left with its workflow (R-rop2-11), and explore's line ceiling (664) went when explore
came under 500 lines (`cut-explore-onboard`).

## Goals / Non-Goals

**Goals:**

- G1 becomes a baseline requirement that outlives the program, with the suite failing on a ceiling over the cap.
- The test's cap and the size report's arithmetic cannot drift apart unnoticed.
- The two stale ceiling comments are corrected ("Fix what we see now").
- The program's goals are graded with evidence at archive, and `CLAUDE.md` names what comes next.

**Non-Goals:**

- Any body text edit. The cut ledger, the parity hashes and the replay set are untouched.
- Making the size report fail. CI already fails through the suite, and a second failing surface would be a duplicate.
- The macOS CI leg's two known failures (the zsh completion parse and `pr/commit.test.ts`' ignore-rule case). They
  predate this program's last stage and are outside its charter. The status log names them as open.
- Rescoping `automate-dev-flow`. That is an architect session Sal opens after this archive (R-rop2-3).

## Decisions

**D1 — The rule lives in `orbit-skill-generation`.** That capability owns how the generator emits the installed skill
surface, and its frontmatter requirement already holds a size limit on generated text (the 1,024-character
description). `orbit-conventions` owns the disciplines and dispositions a body carries, not its size. A new capability
would hold one requirement and add a 36th baseline for a check the generator's capability can carry. Chosen over both.

**D2 — The cap is measured as the size report measures it.** The cap is 20,000 characters of the generated `SKILL.md`,
frontmatter included, that is 5,000 tokens at four characters each, rounded up as the report rounds. The test already
renders that text. Measuring only the `instructions` literal would let a body whose frontmatter pushes it over pass. The
requirement names the report's arithmetic, so the two read one number.

**D3 — The cross-check reads the report's constants from its source.** The script runs `main()` at top level, so
importing it would print a report into the test run. The test reads `scripts/skill-size-report.mjs` as text and parses
`KEPT_AFTER_COMPACTION` and `CHARS_PER_TOKEN` with an anchored pattern. It fails naming the file and each constant
the pattern does not find, and names each constant whose figure differs from the test's own (5,000 tokens, 4 characters a
token, whose product is the cap). Each constant is compared, not their product: a report at 4,000 tokens and five
characters a token multiplies to the cap and would still print the wrong estimate. A function over the text carries the
check, so its mutations (a source with 4,000 tokens, one at 4,000 tokens and 5 characters) are direct calls. Chosen over moving the constants to a shared module. That would edit the report's
structure for one comparison, and the report must keep running from `dist/` with no build step of its own.

**D4 — A ceiling is never raised to fit a body.** The requirement keeps the convention's rule, not a looser one: a
breach is fixed by moving procedure, and no ceiling is raised to fit a body, below the cap or past it. The cap check
makes the ceiling's upper bound mechanical. A ceiling raised below the cap would still be caught only in review, as
today, since a test cannot tell a raise from a re-recording, and the requirement says which of its rows review holds.
Lowering a ceiling when its body shrinks, the program's stages' own work, is not carried past the program (Sal,
2026-11-28, at this proposal's walk): a ceiling left above its body's size is slack the cap still bounds.

**D5 — The grading is written at archive, in the doc.** The charter puts G0 to G3's grades "in the status log". The
archive, following the At archive list below, writes the stage's Shipped as and a status-log entry grading each goal
with its evidence:

| goal | evidence |
|---|---|
| G0 | the three removal rulings (R-rop2-11 to R-rop2-13), each named in its stage's Shipped as; the full suite passing; every baseline change through a named delta; one named gap, `orbit-onboard`'s `Enumerates orbit-distinctive layers` scenario still naming "D-arc Stage D2" beside program architecture, which onboard's body omits under `orbit-conventions`' `Tightened bodies carry no provenance` (`cut-explore-onboard`'s Shipped as): the scenario is met in substance and its text stays (Sal, 2026-11-28, at this proposal's walk) |
| G1 | `npm run size:report` at this archive, every body listed |
| G2 | the ceiling history above, saved as `ceiling-history.md`; the budget test and the size report running in CI throughout |
| G3 | no cut list entry was marked yes, so none was replayed (R-rop2-10); the edits each cut stage's Shipped as names reconciled with the inventory's list, and every edit that landed outside it (explore's sixth move to a reference, added at apply, and the cut `cut-explore-onboard` took at propose among them) named with its replay judgement under R-rop2-10, read from that stage's trail; the replay baseline is available to run |

`CLAUDE.md` is updated in the same tail at every site that names phase 2 live: the `## Programs: one live` heading
(which becomes `## Programs: none live`), phase 2's paragraph (complete, `close` shipped), `automate-dev-flow`'s
paragraph (no longer paused: it goes back to architecture to be rescoped before any stage is proposed, R-rop2-3), the
Source of truth entry calling phase 2 "the live program", and the When in doubt sentence naming the live program.

## Risks / Trade-offs

- [A source-text parse breaks on a harmless refactor of the report] → The anchored pattern fails loudly, naming the
  file, rather than passing on no match. A refactor then edits one regex.
- [A new body is added near the cap] → It gets a ceiling at its size plus 5%, capped at 20,000. The existing
  "every generated body has a ceiling" check already demands one.
- [The 5,000-token figure changes in Claude Code] → The figure is a constant in two files that the cross-check keeps
  equal. A change is one edit to the report, one to the test and a MODIFIED delta of this requirement.

## At archive

The archive session reads this list; none of it is a task, since an at-archive task would hold the apply gate.

- The evidence: `ceiling-history.md` in this change (task 1.1's comparison) and `npm run size:report` run at the
  archive, every body listed.
- The stage's Shipped as and a status-log entry in `orbit/architecture/reduce-orbit-phase2.md` grade G0 to G3, each
  goal with the evidence D5's table names.
- `CLAUDE.md` is edited at every site D5 names.
- The archive tail carries both documents: one `--include` each for `orbit/architecture/reduce-orbit-phase2.md` and
  `CLAUDE.md`.

## Touchpoints

- `test/core/templates/skill-body-budget.test.ts` — the cap check, the cross-check, their mutations, the scenario tags,
  the corrected comments.
- `scripts/skill-size-report.mjs` — header comment naming the requirement.
- `skill_body_convention.md` — the budget bullet names the requirement.
- `orbit/architecture/reduce-orbit-phase2.md` — at archive: Shipped as and the status log's grading.
- `CLAUDE.md` — at archive: every site naming phase 2 live (D5).
