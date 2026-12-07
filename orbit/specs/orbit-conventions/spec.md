# orbit-conventions Specification

## Purpose
The project-wide conventions every orbit workflow shares: the `@review:` marker family, the lens files, the explore staging directory and its decision and mechanism grammars, `.orbit-runs/` persistence with the run-summary and external-findings formats, the review scorecard and severity ladder, the execution disciplines and the no-chaining and outward-actions contracts, convention files, and the fork's distribution and generated-file rules.
## Requirements
### Requirement: `@review:` marker convention

The system SHALL recognize `@review: <content>` as the inline review marker convention across all file types.

#### Scenario: Markdown — bare

- **WHEN** a markdown file contains `@review: <text>` in prose
- **THEN** the marker is recognized as an inline review request and is discoverable by `/orbit:address-reviews`

#### Scenario: Source code — inside file-type comments

- **WHEN** a source code file (TypeScript, JavaScript, Swift, Go, Rust, C, etc.) contains `// @review: <text>` (or `/* @review: <text> */`)
- **THEN** the marker is recognized; the marker text is the `@review:` portion onward

#### Scenario: Hash-comment files

- **WHEN** a Python, Ruby, shell, YAML, TOML, or similar hash-comment file contains `# @review: <text>`
- **THEN** the marker is recognized

#### Scenario: Single grep pattern

- **WHEN** a tool scans for markers
- **THEN** the grep pattern `@review:` finds markers across all supported file types without per-type wrappers

### Requirement: `@review(escalated):` and `@todo:` companion conventions

The system SHALL recognize two companion markers used by `/orbit:address-reviews` for unresolvable items: `@review(escalated): <content>` (deliberately persisted unresolved review) and `@todo: <content>` (permanent TODO).

#### Scenario: Escalated marker recognized

- **WHEN** a file contains `@review(escalated): <text>`
- **THEN** tools treat it as deliberately persisted; address-reviews does not re-prompt it unless the user explicitly opts in

#### Scenario: TODO marker recognized

- **WHEN** a file contains `@todo: <text>`
- **THEN** tools treat it as a permanent TODO, not as a review item

### Requirement: `orbit/lenses/` directory structure

The system SHALL define `orbit/lenses/` as the project-level judgment layer.

#### Scenario: Required files

- **WHEN** the lenses layer is in use
- **THEN** it contains `orbit/lenses/perspectives.md` and `orbit/lenses/critical-paths.md`

#### Scenario: Other lens files permitted

- **WHEN** future orbit lens types emerge (e.g., `error-paths.md`, `performance-budgets.md`)
- **THEN** they can be added to `orbit/lenses/` following the same content shape

### Requirement: `orbit/lenses/perspectives.md` entry shape

The system SHALL use a consistent entry shape for named perspectives.

#### Scenario: Per-entry structure

- **WHEN** a perspective entry is written
- **THEN** it uses the form: `## <Perspective Name>` heading, `**Surfaces**: <surface IDs>`, description prose, `**Typical call patterns**:` list

### Requirement: `orbit/lenses/critical-paths.md` entry shape

The system SHALL use a consistent entry shape for named critical paths.

#### Scenario: Per-entry structure

- **WHEN** a critical path entry is written
- **THEN** it uses the form: `## <Flow Name>` heading, description prose, `**Touchpoints**:` numbered list, `**Expected behavior**:` list (SLOs / contracts / invariants)

### Requirement: Lenses files grown via explore capture

The system SHALL grow `orbit/lenses/` files via `/orbit:explore` capture triggers, not via direct user authoring required.

#### Scenario: Empty lenses on fresh project

- **WHEN** a project is newly set up with orbit
- **THEN** `orbit/lenses/` may be empty; orbit commands degrade gracefully

#### Scenario: Captured during explore

- **WHEN** the user describes a caller or critical flow during exploration and accepts the capture offer
- **THEN** the new entry is appended to the appropriate file in `orbit/lenses/`

### Requirement: Surfaces NOT redeclared in lenses

The system SHALL derive surfaces from `orbit/specs/<capability>/spec.md` rather than redeclaring them in lenses.

#### Scenario: Surface reference

- **WHEN** a perspective entry references a surface ID
- **THEN** the ID corresponds to a capability under `orbit/specs/<capability>/`; the surface's behavior is defined by that capability's spec, not duplicated in lenses

### Requirement: `orbit/explore/<name>/` staging directory

The system SHALL define `orbit/explore/<name>/` as the staging area for `/orbit:explore` work prior to promotion via `/orbit:propose` — and as the HOME of an exploration that concluded in nothing (per the concluded outcome requirement), which stays in place with its trail so the readouts have a surface to render the conclusion on.

#### Scenario: Created by explore in named/crystallized modes

- **WHEN** `/orbit:explore` creates a named exploration
- **THEN** the directory `orbit/explore/<name>/` is created with an `explore.md` file and the minimal `.openspec.yaml` metadata file (D-arc Stage D2; contents per `orbit-explore-modifications`)

#### Scenario: Sibling files supported

- **WHEN** additional captures occur during exploration
- **THEN** sibling files (e.g., `sketches/*.md`, draft conventions) may be written under `orbit/explore/<name>/`

#### Scenario: Promoted via propose

- **WHEN** `/orbit:propose <name>` consumes a staging directory
- **THEN** the `orbit/explore/<name>/` directory's contents are moved to `orbit/changes/<name>/` — EXCEPT the staged `.openspec.yaml` (D-arc Stage D2), which is MERGED into the change's freshly-written metadata via the helpers and then discarded, never bulk-moved (per `orbit-propose-modifications`' merge requirement)

#### Scenario: A concluded exploration is not moved

- **WHEN** an exploration concludes
- **THEN** `orbit/explore/<name>/` remains in place with its header token flipped and its metadata untouched; nothing relocates it to an archive directory or a dot-directory

### Requirement: `explore.md` five-section format

The system SHALL use a fixed SIX-section format for `explore.md`, in this order: Premise, **Mechanism**, Decisions, Open questions, Considered & out, References. (The requirement's TITLE is retained for delta identity and as the name other capabilities point to; the format it specifies is six sections.) The status header carries one of two fixed tokens on the file's first non-blank line — `> **Status**: exploring. …` or `> **Status**: concluded <YYYY-MM-DD>.` (per the concluded outcome requirement) — matched by ONE production:

```
^> \*\*Status\*\*: (exploring\.( .*)?|concluded \d{4}-\d{2}-\d{2}\.)$      the file's first non-blank line
```

Any other first line is NEITHER token: the file resolves as not-concluded and the header is added on next touch (per `orbit-explore-modifications`' re-entry requirement), never MALFORMED — a status line is a pointer, not an entry. Decisions entries carry the ID opener and the `Kind:` / `Disposition:` slots (per the entry identity requirement); the Mechanism section carries one entry per live rule (per the Mechanism entry grammar). Open-question entries SHALL carry a `Standing recommendation:` slot — `Standing recommendation: <the current leaning>` or `Standing recommendation: none yet` — so a pending leaning discussed in conversation has a named, file-resident home (D-arc Stage D5, leak-hardening layer 1: AIs fill template slots far more reliably than they obey prose rules; the slot's RECORDED LEANING is what the emit surface's attestation counts — a `none yet` value attests an honestly empty slot, not a leaning, per `orbit-emit-composition`'s membership criterion).

#### Scenario: Section order

- **WHEN** an `explore.md` file is created
- **THEN** the sections appear in this order: Premise, Mechanism, Decisions, Open questions, Considered & out, References

#### Scenario: Status header

- **WHEN** an `explore.md` file is created
- **THEN** it includes the `> **Status**: exploring.` header (prose may follow the period); the only other legal status token is `concluded <YYYY-MM-DD>.` — the final period is part of the token, and nothing follows it

#### Scenario: Open questions carry the standing-recommendation slot

- **WHEN** an open question is captured in `explore.md`
- **THEN** its entry includes a `Standing recommendation:` line — the current leaning, or the literal `none yet`; an entry lacking the slot is a format violation the explore body corrects on next touch

#### Scenario: A pre-existing five-section file is read, not rejected

- **WHEN** an `explore.md` written before this format has no Mechanism section
- **THEN** it is read as authoritative and the section is added on next touch; the absent section is a format note, never a blocker

### Requirement: `.orbit-runs/` per-change persistence

The system SHALL use one of the following `.orbit-runs/` persistence locations, scoped by the type of work being persisted:

- **`orbit/changes/<change-name>/.orbit-runs/`** — per-change iteration history for active changes. Used by editorial commands (review, address-reviews, audit-drift inline), workflow commands operating on a named change (propose, new, continue, ff, apply, verify), and review-external T0. The primary persistence location. The `archive` emit is the deliberate EXCEPTION: it is written AFTER the directory move, directly to the archived change's trail (per `orbit-emit-composition`'s pre-computable archive rule — see the archived-trail scenario below).
- **`orbit/explore/<name>/.orbit-runs/`** — per-exploration iteration history for named-mode `/orbit:explore` sessions BEFORE the exploration is promoted to a formal change via `/orbit:propose`. Moves into `orbit/changes/<name>/.orbit-runs/` when `/orbit:propose <name>` consumes the staging directory (per the orbit-propose consume-mode convention).
- **`orbit/.orbit-runs/`** — project-scope iteration history for commands that have no change scope (currently: `/orbit:audit-drift` invoked with no `<change-name>` argument, i.e., project-wide standalone). Created if it doesn't exist.
- **`orbit/architecture/.orbit-runs/`** — architecture-scoped iteration history (D-arc Stage D2): `/orbit:architect` emits and `/orbit:review --as architecture` emits, one directory shared by all architecture docs (each emit names its doc). Created if it doesn't exist; NOT moved by change archiving (architecture docs persist across changes).

In all four locations, files are committed (the directory SHOULD NOT be in `.gitignore`) and follow the same naming pattern (`<command>-<ISO-timestamp>.json` for internal-run JSONs; `external-<as>-<ISO-timestamp>.md` for external-review files).

#### Scenario: Active-change emit goes to changes/<name>/.orbit-runs/

- **WHEN** orbit writes a run summary for a named, active change (e.g., `/orbit:review foo`, `/orbit:apply foo`)
- **THEN** the file lands at `orbit/changes/foo/.orbit-runs/<command>-<TS>.json`

#### Scenario: Archive emit lands on the archived trail

- **WHEN** `/orbit:archive foo` completes the move to `orbit/changes/archive/<YYYY-MM-DD>-foo/`
- **THEN** the `archive-<TS>.json` emit is written to `orbit/changes/archive/<YYYY-MM-DD>-foo/.orbit-runs/` (per `orbit-emit-composition`'s archive rule), joining the trail that moved with the change

#### Scenario: Named-mode exploration emit goes to explore/<name>/.orbit-runs/

- **WHEN** `/orbit:explore foo` (named mode) writes its run-summary JSON at a conversation boundary
- **THEN** the file lands at `orbit/explore/foo/.orbit-runs/explore-<TS>.json` (NOT `orbit/changes/foo/.orbit-runs/`, since `foo` is still in the staging area pre-`/orbit:propose`)

#### Scenario: Architecture-scoped emit goes to orbit/architecture/.orbit-runs/

- **WHEN** `/orbit:architect <doc>` or `/orbit:review --as architecture <doc>` writes its run-summary JSON
- **THEN** the file lands at `orbit/architecture/.orbit-runs/<command or review-architecture>-<TS>.json` with `change: null` and a `doc` field naming the architecture doc

#### Scenario: Project-wide standalone emit goes to orbit/.orbit-runs/

- **WHEN** `/orbit:audit-drift` runs with no change argument and writes its run-summary JSON
- **THEN** the file lands at `orbit/.orbit-runs/audit-drift-<TS>.json` (create the directory if it doesn't exist); the JSON's `change` field is `null`

#### Scenario: Exploration .orbit-runs/ travels with promotion to changes/

- **WHEN** `/orbit:propose foo` (consume mode) moves the staging directory `orbit/explore/foo/` into `orbit/changes/foo/`
- **THEN** the contents of `orbit/explore/foo/.orbit-runs/` (including any prior `explore-<TS>.json` emits) are preserved and now live at `orbit/changes/foo/.orbit-runs/`; subsequent emits go to the new location

#### Scenario: Committed, not gitignored (all four locations)

- **WHEN** orbit writes a run summary or external-review file to any of the four `.orbit-runs/` locations
- **THEN** the file is intended to be committed (none of the four directories should be in `.gitignore`); each represents real iteration history

#### Scenario: Internal run summary file name pattern

- **WHEN** a review, audit, address-reviews, archive, or workflow command writes a summary
- **THEN** the file is named `<command>-<ISO-timestamp>.json` (e.g., `review-proposal-2026-05-21T00-18-14Z.json`, `apply-2026-05-21T13-34-12Z.json`)

#### Scenario: External review file name pattern

- **WHEN** the external-review packaging branch (`/orbit:review --reviewer external`) produces a prompt file (or external AI produces a findings file following the prompt)
- **THEN** the file is named `external-prompt-<as>-<ISO-timestamp>.md` for prompts and `external-<as>-<ISO-timestamp>.md` for findings (e.g., `external-prompt-proposal-2026-05-21T01-32-52Z.md`, `external-proposal-2026-05-21T01-39-56Z.md`)

#### Scenario: Travels with archive

- **WHEN** the change is archived via `/orbit:archive`
- **THEN** the `.orbit-runs/` directory at `orbit/changes/<name>/.orbit-runs/` moves to `orbit/changes/archive/<YYYY-MM-DD>-<name>/.orbit-runs/` as part of the change content (the project-wide `orbit/.orbit-runs/` location is NOT moved — it's project-scope and persists across changes)

### Requirement: Internal-run JSON summary format

The system SHALL use a consistent JSON shape for run-summary emissions across **all orbit commands that mutate artifacts** — workflow, editorial, and lifecycle alike. Every run-summary JSON SHALL include a universal spine; commands extend the spine with per-kind and per-command extensions. Emits are COMPOSED via the engine emit surface (`orbit emit <command>` per `orbit-emit-composition`, D-arc Stage D5) — the spine's computable fields are engine-owned; the emitting AI supplies only narrative payload fields.

The universal spine (7 required fields):

```
command          string       identifies which command emitted (matches filename prefix)
timestamp        string       ISO-8601 UTC; JSON field uses standard colon format `YYYY-MM-DDTHH:MM:SSZ`
                              (e.g., `"2026-05-21T13:34:12Z"`). Filename embeds a colon-replaced `<TS>` token
                              `YYYY-MM-DDTHH-MM-SSZ` (e.g., `propose-2026-05-21T13-34-12Z.json`) because
                              colons aren't filesystem-safe across all platforms.
change           string|null  the change name (or null for project-scope and architecture-scoped commands)
final_assessment string       narrative of what just happened (human-readable)
next_recommended string       verbatim recommendation, suitable for best-effort parse by downstream status readers
kind             enum         "workflow" | "editorial" | "lifecycle"
model            string|null  the emitting AI's model identity (provenance — D-arc Stage D5); null when unknown.
                              The emit surface REQUIRES the key in every payload (explicit null allowed) so
                              provenance is always a conscious act. Pre-capability emits lack the field —
                              readers SHALL tolerate absence (both generations valid on the trail).
```

Per-kind extensions:

- **`kind: "workflow"`** — emitted by `explore`, `propose`, `new`, `continue`, `ff`, `apply`, `verify`, `architect` (D-arc Stage D2; `architect` emits to the architecture trail with `change: null` plus a `doc` extension — shape owned by `orbit-architect`). Per-command extensions are defined in the `orbit-run-summary-emit` capability (e.g., `apply.chunk_complete`, `verify.verdict`, `explore.decisions_captured`). Consent-era `apply` emits additionally carry `consent: "user-invoked" | "prompted" | "setting"` (per `orbit-lifecycle-consent`).
- **`kind: "editorial"`** — emitted by `review`, `address-reviews`, `audit-drift`, `review-external`. Per-command extensions include: `iteration` (when applicable to the command — e.g., review iter-N, address-reviews iter-N), `scorecard` (the 3-dimension × severity counts shape — Completeness/Correctness/Coherence, each with critical/warning/suggestion — on review completion emits; the renderer's required counts source per `orbit-report-rendering`; D-arc Stage D4), and full `findings[]` entries (each carrying its own `title` — no separate title array). The former `findings_summary` AND `finding_titles` fields are RETIRED for review emits (superseded by `scorecard`; live practice had already migrated) — readers SHALL tolerate both generations (a severity count is recoverable by counting `findings[]`, the existing trail-reader fallback; the report RENDERER's strict generation boundary is the named exception, per `orbit-report-rendering`); audit-drift's payload is owned by `orbit-run-summary-emit`'s `Audit-drift standalone recommendations`, and archive-audit emits keep their own `findings_summary` shape unchanged. Command-specific fields beyond these are documented in per-skill schema references (`references/run-summary-schema.md`, shipped alongside the generated skill — payload-field lists MIRRORING the engine's authoritative table per `orbit-emit-composition`, never defining it; the spine is engine-owned and documented HERE, not per skill).
- **`kind: "lifecycle"`** — emitted by `archive` only. Per-command extensions include: `archive_path`, `audit`, `sync_specs` (reports what the archive flow's spec-sync step did, mirroring upstream's archive summary), `unresolved_markers`, `user_decision`, plus other fields defined in the archive skill. Consent-era emits (per `orbit-lifecycle-consent`) additionally carry the flat `consent: "user-invoked" | "prompted" | "setting"` field.

**Canonical examples** (one per kind, illustrating spine + per-kind extensions; each is EXECUTED, per the paragraph after them):

Workflow-kind example — an `apply` emit written at chunk 2 completion of a chunked apply (the `final_assessment` shown is the ENGINE-composed chunk/counts core per `orbit-emit-composition`'s deterministic-facts requirement — the payload may only append an optional `assessment_suffix`, never author the counts; the `next_recommended` shown is the engine's canonical next_command extended by the ENGINE-composed next-chunk suffix from the preamble — every character engine-owned; `diff_base` is the tree the next apply's `files_touched` diffs from; `tripwires` holds each sensor's engine-computed reading, per `orbit-tripwires`' `Every seam emit carries the readings`):

```json
{
  "command": "apply",
  "timestamp": "2026-05-21T13:34:12Z",
  "change": "add-detail-flag",
  "final_assessment": "Completed chunk 2 of 5 (inventory+parsing); 28 of 76 tasks done.",
  "next_recommended": "/orbit:apply add-detail-flag — next chunk: phase+attention+recommendation engine",
  "kind": "workflow",
  "model": "claude-fable-5",
  "consent": "user-invoked",
  "tasks_completed": 28,
  "tasks_remaining": 48,
  "user_validation_remaining": 0,
  "chunk": "2 of 5",
  "chunk_name": "inventory+parsing",
  "chunk_complete": true,
  "tasks_completed_this_session": 16,
  "files_touched": ["src/core/parsers/preamble.ts", "test/core/preamble.test.ts"],
  "diff_base": "fd6f2826ece1c27853a35ca6a7ed37efccb28218",
  "tripwires": [{ "sensor": "touchpoints", "outcome": "quiet", "deviations": [], "reference": "9c1e4d2a7b3f6e8d0a5c2b1f4e7d9a3c6b8e0f2d", "frozen": true, "evidence": { "files": [], "share": 0, "share_fired": false, "malformed": [], "settings": { "on_fire": "record", "exempt": ["orbit/"], "per_file_lines": 40, "share_percent": 20 }, "notes": [] } }]
}
```

Editorial-kind example — a `review` emit written by a `/orbit:review --as proposal --reviewer fresh` iter-1 pass with findings (`next_recommended` is the change-scoped walk per `orbit-emit-composition`'s `Deterministic facts are engine-composed per command`; `pass_genre`, `verified_walks` and `iteration` are engine-computed; `direction` is owed by an independent class; `tripwires` is engine-computed too, and shows the `cannot-read` reading a project with no git gets, since the example is executed in one):

```json
{
  "command": "review",
  "timestamp": "2026-05-21T00:18:14Z",
  "change": "emit-run-summary-jsons-from-workflow-commands",
  "kind": "editorial",
  "model": "claude-fable-5",
  "mode": "proposal",
  "reviewer_class": "fresh",
  "depth": "full",
  "flags": { "parallel": false, "focus": null, "strict": false, "fresh": true, "mark": false, "skip_verify": false },
  "scorecard": {
    "completeness": { "critical": 1, "warning": 0, "suggestion": 0 },
    "correctness": { "critical": 0, "warning": 1, "suggestion": 0 },
    "coherence": { "critical": 0, "warning": 0, "suggestion": 0 }
  },
  "findings": [
    { "pass": "3", "severity": "CRITICAL", "dimension": "completeness", "title": "Emit timing undefined for bare-mode explore", "file": "specs/emit/spec.md", "line": 12, "recommendation": "…", "reproduction": "run /orbit:explore with no name, speak two decisions, stop: no explore-<TS>.json is written and the spec names no rule for it" },
    { "pass": "5", "severity": "WARNING", "dimension": "correctness", "title": "Apply chunk-preamble format unspecified", "file": "specs/apply/spec.md", "line": 40, "recommendation": "…" }
  ],
  "stale_suppressed": [],
  "passes_run": ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
  "passes_skipped": [],
  "direction": { "disposition": "hold", "reasoning": "The bare-mode emit gap is a user path with no rule; settle it before apply." },
  "final_assessment": "1 critical, 1 warning, 0 suggestion.",
  "pass_genre": "REVIEW",
  "verified_walks": [],
  "iteration": 1,
  "next_recommended": "/orbit:address-reviews emit-run-summary-jsons-from-workflow-commands",
  "tripwires": [{ "sensor": "touchpoints", "outcome": "cannot-read", "deviations": ["touchpoints:cannot-read:no-git"], "reference": null, "frozen": false, "evidence": { "reason": "no-git" } }]
}
```

Lifecycle-kind example — an `archive` emit written after `/orbit:archive bootstrap-orbit-status-cli` (the `judgements` array carries the readiness record per `orbit-emit-composition`, its `formed_against` naming the independent passes it was formed against; `tripwires` holds each sensor's engine-computed reading):

```json
{
  "command": "archive",
  "timestamp": "2026-05-20T16:31:59Z",
  "change": "bootstrap-orbit-status-cli",
  "kind": "lifecycle",
  "model": "claude-fable-5",
  "final_assessment": "Archived bootstrap-orbit-status-cli to orbit/changes/archive/2026-05-20-bootstrap-orbit-status-cli/.",
  "archive_path": "orbit/changes/archive/2026-05-20-bootstrap-orbit-status-cli/",
  "audit": { "ran": true, "failure_reason": null, "findings_summary": { "critical": 0, "warning": 0, "suggestion": 0 }, "summary_path": null },
  "sync_specs": { "ran": true, "skipped_reason": null, "capabilities_updated": ["orbit-status-output"], "added": 3, "modified": 1, "removed": 0, "renamed": 0 },
  "unresolved_markers": [],
  "user_decision": "proceeded_with_no_critical",
  "consent": "user-invoked",
  "warnings": [],
  "decision_records_unread": 0,
  "judgements": [
    { "kind": "readiness", "formed_against": ["2026-05-19T22-10-04Z"], "disposition": "ready", "reasoning": "The system gate passed and the one independent pass's findings are all resolved.", "ratified_by": "user", "accepted": [{ "claim": "no independent pass read the final tree", "why": "the walk's edits were single-line repairs the verification graded landed" }] }
  ],
  "next_recommended": "/orbit:architect <name> — change archived; plan the next piece of work, or run /orbit:audit-drift for a project-wide drift check.",
  "tripwires": [{ "sensor": "touchpoints", "outcome": "quiet", "deviations": [], "reference": "9c1e4d2a7b3f6e8d0a5c2b1f4e7d9a3c6b8e0f2d", "frozen": true, "evidence": { "files": [], "share": 0, "share_fired": false, "malformed": [], "settings": { "on_fire": "record", "exempt": ["orbit/"], "per_file_lines": 40, "share_percent": 20 }, "notes": [] } }]
}
```

**Each canonical example is executed, never trusted.** A test SHALL read every `json` fence after the `**Canonical examples**` line of this requirement AS IT WILL STAND — the MODIFIED block of an active change's delta for this requirement when one exists (more than one such active change fails the test naming both), and the baseline otherwise, so a change that edits the examples is held to them during its own apply — found by the engine's CommonMark fence tracker, and for each: subtract the keys the engine composes and refuses in a payload for the example's `command` (the spine plus that command's engine-owned set, read from the engine's own list, never a test-side copy), submit the remainder through the real write gate (`composeAndWriteEmit`) in a disposable project of the target the command writes to (an active change for `apply` and `review` — for `review`, one named by the example's own `change`; an archived change directory for `archive`), seeded only as the write gate requires (a minimal `tasks.md` for `apply`, with no chunk seeded, because the engine writes the chunk keys on every apply emit; one minimal independent pass at every `formed_against` token), and assert that the gate ACCEPTS the payload and that the written emit's top-level key set EQUALS the example's. For the `review` example — on a fresh trail every value the engine composes for it except `timestamp` is reproducible — each engine-composed key the example carries other than `timestamp` SHALL EQUAL the written emit's value, a difference failing the test naming the key and both values, so the subtraction cannot discard a stale pointer or counts sentence unseen; its written emit is additionally rendered through `orbit status --change <name> --report`. A fence whose `command` the test has no target for fails the test naming the fence's opening line, so an example cannot be added unexecuted. Unlike a payload reference's round trip (`orbit-emit-composition`'s `Payload schema references are proven by execution`), this one SUBTRACTS before submission, because an example here is a written emit, not a payload. **Named limit.** For `apply` and `archive` the check is exactly as strong as the write gate's validators plus a top-level key-set comparison: a stale value under a current key, or a stale nested key, passes for them — including their engine-composed values, which the subtraction discards and the renderer never sees. For `review`, a stale value the payload supplies passes wherever the write gate and the renderer accept it.

#### Scenario: Universal spine present on every emit

- **WHEN** any orbit command (workflow, editorial, or lifecycle) writes a run-summary JSON
- **THEN** the JSON contains the 7 spine fields with valid values: `command`, `timestamp`, `change` (or null), `final_assessment`, `next_recommended`, `kind`, and `model` (nullable; absent only on pre-capability emits, which readers tolerate)

#### Scenario: Workflow command emit shape

- **WHEN** a workflow command (e.g., `/orbit:propose`, `/orbit:apply`, `/orbit:verify`) writes its JSON
- **THEN** `kind` equals `"workflow"`; per-command extensions are present per the `orbit-run-summary-emit` capability (which defines the specific extension fields per workflow command)

#### Scenario: Editorial command emit shape (with findings)

- **WHEN** an editorial command that has produced findings (`/orbit:review`, `/orbit:address-reviews`, `/orbit:audit-drift`) writes its JSON
- **THEN** `kind` equals `"editorial"`; per-command extensions include `iteration` (when the command tracks iterations), the counts shape the command owns (`scorecard` for review emits — D-arc Stage D4; audit-drift's per `orbit-run-summary-emit`'s `Audit-drift standalone recommendations`), plus command-specific fields documented in the emitting skill's `references/run-summary-schema.md`

#### Scenario: Editorial command emit shape (pre-findings T0 case)

- **WHEN** the external-review packaging branch writes its T0 JSON (prompt packaged, external findings not yet returned)
- **THEN** `kind` equals `"editorial"`; per-command extensions include `mode`, `prompt_path`, `target`, `awaiting_findings: true` — and OMIT the counts shape because no findings exist yet

#### Scenario: Lifecycle command emit shape

- **WHEN** `/orbit:archive` writes its JSON
- **THEN** `kind` equals `"lifecycle"`; per-command extensions include `archive_path`, `audit`, `sync_specs`, `unresolved_markers`, `user_decision` per the archive skill's emit. Consent-era archive emits also include `consent`.

#### Scenario: Downstream status readers parse next_recommended uniformly across kinds

- **WHEN** a downstream status reader reads any run-summary JSON (regardless of `kind`) and best-effort parses `next_recommended`
- **THEN** the leading `/orbit:<verb> [args]` token (if present) is extracted into `command` and `args`; on parse failure (e.g., prose recommendation), the full string is preserved in `reason`

#### Scenario: Future consumers route by `kind` field rather than parsing filename prefix

- **WHEN** a downstream consumer (dashboard, CI bot, IDE plugin) reads `.orbit-runs/*.json` files
- **THEN** the consumer MAY route by reading the `kind` field directly rather than pattern-matching filename prefixes (e.g., `review-*`, `address-reviews-*`); filename prefix routing remains valid as a fallback

#### Scenario: Model provenance recorded, absence tolerated

- **WHEN** a post-capability emit is written via the surface and a pre-capability emit sits beside it on the trail
- **THEN** the new emit carries `model` (a string or explicit null); every reader treats the old emit's missing key as valid (no degradation, no warning)

#### Scenario: A stale canonical example fails by execution

- **WHEN** an engine change adds a field every `review` emit carries, and this requirement's editorial example is not updated
- **THEN** the canonical-example test fails: the written emit's top-level key set carries the new field and the example's does not, and the message names both sets

#### Scenario: A stale engine-composed value in the review example fails

- **WHEN** the editorial example's `next_recommended` is edited back to the self pointer `--from-file <this emit's own path>` while every key stays present
- **THEN** the canonical-example test fails naming `next_recommended`, the example's value and the value the engine writes for the example's own change

#### Scenario: An example with no executable target fails

- **WHEN** a fourth `json` fence is added after the `**Canonical examples**` line whose `command` is one the test has no target for
- **THEN** the test fails naming that fence's opening line

#### Scenario: An active change's edit to the examples is checked during its apply

- **WHEN** an active change's delta MODIFIES this requirement and its editorial example omits a key the engine writes
- **THEN** the canonical-example test fails before that change archives, reading the delta's block rather than the baseline's

### Requirement: External-review findings markdown format

The system SHALL use a consistent markdown shape for external-review findings files.

#### Scenario: Required structure

- **WHEN** an external-review findings file is written
- **THEN** it contains: `# External Review: <change> (iteration N)` title, `**Reviewer**:` and `**Date**:` fields, severity sections (`## CRITICAL`, `## WARNING`, `## SUGGESTION`), each containing `### <Title>` entries with `**File**: <path>:<line>` and `**Description**: <text>` fields; optional `## Notes` section. The `**Description**:` label OPENS the body whether its text begins on the same line or on the following lines; the body runs to the `**Reproduction**:` label, the next `###` or the next `##` heading, and a Description with no non-blank body (fenced lines count as body) is MALFORMED in both readers — the renderer rejects the file naming the finding, the trail reader records a rejected return — never a present-but-empty field in one and absent in the other. A CRITICAL entry additionally carries a `**Reproduction**: <text>` body AFTER its `**Description**:` body (ended by the next `###` or `##` heading); a CRITICAL without one is counted as authored and marked `unreproduced` by the renderer, never re-graded. An optional `## Blocks` section (before `## Notes`) lists must-address-before-apply conditions that are not severities (per the Severity ladder requirement) as `- <what>` items; the renderer's parser collects those items for the report's Blocks section (a bulleted `- None.` is the empty-section sentinel, not a block) and the trail counter ignores the section, so it changes no count. A `## Direction` section — AFTER `## Blocks` and BEFORE `## Notes` — is REQUIRED on every return: its first non-blank line is the opener `**Disposition**: forward` or `**Disposition**: hold` (recognised ONLY as that first line; the field-line rule applies inside the body), and the remaining body, to the next `##`, is the reviewer's reasoning — the forward recommendation whose CONTENT contract `orbit-report-rendering`'s `Direction renders as its own section and its absence is marked on independent passes` owns (this format names it and restates nothing). A return without the section is read as direction-ABSENT; a section whose first non-blank line is not the opener, a conforming opener followed by NO body, a heading with no non-blank line under it, or a SECOND `## Direction` section is read as MALFORMED (a direction without reasoning is not one; two sections are two claims on one truth); the heading matches case-insensitively like `## Blocks` and `## Notes`, and the section is read wherever it sits — the Blocks-then-Notes order is the prompt's instruction, not a parse condition. Absent or malformed, the return is STILL a pass: the renderer (`orbit-report-rendering`) marks it `[no direction]` / `[direction malformed]` and never rejects the file for it, the trail counter ignores the section exactly as it ignores `## Blocks` so it changes no count, and `/orbit:address-reviews --from-file` never walks it.

#### Scenario: Parseable by --from-file

- **WHEN** `/orbit:address-reviews --from-file <path>` reads this format
- **THEN** the parser extracts per-finding severity, title, file:line, description, and — when present — the reproduction body; `## Blocks` entries are listed at triage and never walked as findings

#### Scenario: Field lines are recognised only before the Description body opens — in BOTH readers

- **WHEN** a finding's `**Description**:` body — opened by the label, with its text on the same line or the next — (and any `**Reproduction**:` body after it, or a `## Blocks` item) contains a line that looks like a field — `**File**: other/path.md:99`, `**Description**: …` — because a reproduction quotes a path or a reviewer pastes a snippet
- **THEN** that line is CONTENT, with ONE exception: `**Reproduction**:` is the sole field label recognised AFTER a Description body opens — it ENDS the Description body and opens the Reproduction body, which runs to the next `###` or `##` heading. Every other field-shaped line inside a Description, Reproduction or Blocks body is content: the finding's file is the `**File**:` line read BEFORE its Description body opened, and both the renderer's parser (`orbit-report-rendering`) and the trail reader that feeds the gate (`orbit-engine-gates`' shape validation) read it the same way, so the gate's finding key (title, repo-relative file) and the report's file reference never diverge; a test pins the KEY across both readers, not only the per-severity counts

#### Scenario: Reproduction body is the fourth field, never the first

- **WHEN** an external findings file carries `**Reproduction**:` on a finding
- **THEN** it follows the `**Description**:` body; a `**Reproduction**:` line placed before `**Description**:` is not recognised (the parser contract opens the recommendation body at Description, and a file without the label parses exactly as before this requirement)

#### Scenario: Direction section is read by the renderer, ignored by the counters, never walked

- **WHEN** an external-review findings file carries `## Direction` with the opener `**Disposition**: forward` and a reasoning body
- **THEN** the renderer's parser carries `{disposition, reasoning}` as the pass's direction and prints it in the report's `### Direction` section; the trail reader's per-severity counts are unchanged by the section; the walk lists no entry for it; a file WITHOUT the section renders marked `[no direction]` and is otherwise read exactly as before this requirement; a file whose section has a conforming opener and no body, or no non-blank line, or a second `## Direction`, renders marked `[direction malformed]` and still counts as a pass; `## direction` in lower case, or the section after `## Notes`, is read as the canonical form is

### Requirement: 3-dimension scorecard reporting convention

The system SHALL use a consistent 3-dimension scorecard for review and audit reports.

#### Scenario: Standard dimensions

- **WHEN** a review or audit command emits a scorecard
- **THEN** the dimensions are Completeness / Correctness / Coherence (matching upstream `verify-change`)

#### Scenario: Review-report scorecard table is the engine grammar (D-arc Stage D4)

- **WHEN** a proposal- or system-mode review report renders its scorecard table
- **THEN** the table is `orbit-report-rendering`'s pinned Dimension × severity-counts form (the cells ARE the validated findings rollup) — the Status-column convention below does not apply to engine-rendered review reports

#### Scenario: Status column carries metrics (hand-rendered scorecards)

- **WHEN** a verify- or audit-style scorecard is hand-rendered as a table (outside the engine-rendered review report)
- **THEN** the Status column contains brief metrics (e.g., "X/Y tasks, N reqs", "2 baseline regressions, 1 cohesion drift"), not just issue counts

### Requirement: Severity ladder

The system SHALL use a consistent severity ladder across reports, and SHALL define each severity by its CONSEQUENCE — stated ONCE, here. CRITICAL: a user path breaks or data is lost, AND the finding carries its REPRODUCTION. WARNING: an implementation built to the artifact as written could diverge from what it intends. SUGGESTION: everything else. A REPRODUCTION is a case the reader can re-execute — the inputs, the rule or command, the expected result, the observed result; a command in system mode, a CONSTRUCTED CASE in proposal mode, where nothing runs (a named trail, the rule applied by hand, the wrong answer it yields). Every other surface that assigns a severity — a review pass's rule, a prompt's guidance, a parser's section — SHALL NAME this ladder and state the condition and its consequence, never a second definition (the one-statement rule). A lifecycle BLOCK — a condition that stops apply whatever it would cost a user, such as an `orbit validate` failure or an unresolved `@review:` marker — is NOT a severity: it is reported, named as a block, and carried in no scorecard cell — on an internal pass in the review emit's `blocks` array (per `orbit-review` and `orbit-emit-composition`), on an external file under `## Blocks`, rendered in the report's Blocks section above the findings (per `orbit-report-rendering`), and listed before any finding at the walk's triage (per `orbit-address-reviews`). Known limit: no lifecycle seam STOPS on a block today — the apply flow carries no validate or marker precondition, and the only lifecycle reader of markers is the archive flow's Step 1.5 warning; a block is a report with a name, and the stop is the human's until a stage gives apply a precondition. The engine checks the PRESENCE of a reproduction where it writes the record (per `orbit-emit-composition`) and marks its absence where it cannot refuse (per `orbit-report-rendering`); whether a reproduction reproduces is the walk's judgement (per `orbit-address-reviews`), never a reader's re-grade. Known limits: `orbit-audit-drift` assigns its own severities, which system review preserves, and upstream `verify-change` grades by its own rules (an incomplete task is its CRITICAL) — two statement sites this ladder does not yet reach; a system review folding verify-change's findings into its own emit is their AUTHOR and grades them by this ladder (per `orbit-review`'s Pass 0 scenario).

#### Scenario: Three severities

- **WHEN** a finding is reported
- **THEN** it is one of CRITICAL, WARNING, or SUGGESTION; never any other severity name

#### Scenario: False-positive bias

- **WHEN** a command is uncertain whether a finding rises to a given severity
- **THEN** it picks the lower severity (SUGGESTION over WARNING; WARNING over CRITICAL); no surface inverts this bias for any condition — a condition that must stop apply regardless is a BLOCK, not an ambiguous CRITICAL

#### Scenario: CRITICAL is a consequence plus its reproduction

- **WHEN** a finding is graded CRITICAL
- **THEN** it names a user path that breaks or data that is lost AND carries a reproduction the reader can re-execute; a finding that names the consequence and carries no reproduction is REFUSED at the internal write gate until its author supplies the reproduction or grades it WARNING at most, and is counted as authored but marked unreproduced where no gate can refuse it (an external file)

#### Scenario: WARNING is divergence risk

- **WHEN** a finding shows that an implementation built to the artifact as written could diverge from what the artifact intends — a requirement with no task, old vocabulary in a delta, an ambiguity that could split implementations
- **THEN** it is WARNING: it gates (the substantive set is CRITICAL + WARNING per `orbit-engine-gates`) and it buys no further independent pass

#### Scenario: A block leaves the scorecard

- **WHEN** a review pass finds a condition that stops apply regardless of consequence — an `orbit validate` failure, an unresolved `@review:` marker in artifact content
- **THEN** the pass reports it as a BLOCK — an entry in the emit's `blocks` array on an internal pass, an item under `## Blocks` on an external file — rendered above the findings, listed first at triage, and no scorecard cell changes; nothing stops on it mechanically (the known limit above), so the report is what the human reads before apply

The external prompt's severity guidance is ONE paragraph, stated here as a production and carried into `orbit-review-external`'s reference template as a CHECKED MIRROR held byte-equal by a parity test (R-crc-14's mirror corollary — an external reviewer has no access to this spec, so the copy must exist and must say what it is):

```
Grade by `orbit-conventions`' Severity ladder. CRITICAL: a user path breaks or data is lost, AND the finding carries its reproduction — a case the reader can re-execute: the inputs, the rule or command, the expected result, the observed result (a command in system mode; a constructed case in proposal mode). WARNING: an implementation built to the artifact as written could diverge from what it intends. SUGGESTION: everything else. When unsure, grade lower. A condition that must stop apply regardless of consequence — an `orbit validate` failure, an unresolved `@review:` marker — is a BLOCK, not a severity: list it under `## Blocks`.
```

#### Scenario: The ladder paragraph is mirrored, never restated

- **WHEN** the external prompt template carries its `## Severity` paragraph
- **THEN** the paragraph is byte-equal to the fenced production above and a parity test holds it so; any other surface that would define a severity points here instead

#### Scenario: Every other surface points at the ladder

- **WHEN** a review pass rule, a prompt, or a reference states which severity a condition takes
- **THEN** it names this requirement and states the condition and its consequence ("a requirement with no task: WARNING, per the ladder — an implementation built to the artifact would omit it"), and states no definition of its own

### Requirement: Actionable findings

The system SHALL include actionable detail in every finding.

#### Scenario: File:line + recommendation

- **WHEN** a finding is reported
- **THEN** it includes a `file:line` reference (or equivalent location) and a specific actionable recommendation; never vague text like "consider reviewing X"

### Requirement: Final-assessment phrasings

The system SHALL use stock phrasings for the final-assessment line of AUDIT reports and gate-less architecture-mode review reports; proposal- and system-mode REVIEW reports carry no skill-authored final-assessment line — their assessment, gate, and eligibility lines are the engine-rendered tail of the pasted report per `orbit-report-rendering` (D-arc Stage D4).

#### Scenario: Stock phrasings (audit reports)

- **WHEN** an audit-drift scorecard report is emitted
- **THEN** the final-assessment line uses one of:
  - `X critical issue(s) found. Fix before <gate>.`
  - `No critical issues. Y warning(s) to consider. Ready <gate> (with noted improvements).`
  - `All checks passed. Ready <gate>.`
  where `<gate>` varies per audit-drift invocation context

#### Scenario: Review reports end in the engine tail (D-arc Stage D4)

- **WHEN** a proposal- or system-mode review report is produced
- **THEN** it is the pasted `orbit status --change <name> --report` render whose final lines are the engine-computed gate/position/eligibility tail — no stock skill-authored assessment line exists

#### Scenario: Gate-less architecture-mode phrasings (D-arc Stage D2)

- **WHEN** `/orbit:review --as architecture` emits its final-assessment line
- **THEN** the gate-referencing phrasings above do NOT apply (no gate exists over architecture docs); the line uses the gate-less forms specified in `orbit-review`'s `Architecture-mode final assessment has no gate` requirement (`X critical / Y warning(s). Ready when you are: /orbit:address-reviews --from-file <emit>.` with findings; `No findings. The architecture trail records this pass.` when clean)

### Requirement: Pushback discipline

The system SHALL verify findings against current state before reporting (for review/audit) or before fixing (for address-reviews).

#### Scenario: Discipline applies across commands

- **WHEN** a finding's basis may have changed since the finding was generated or proposed
- **THEN** the command checks current state (grep, git log, file read) before acting; if the finding is stale, it is suppressed (review/audit) or skipped (address-reviews) with evidence

### Requirement: Convention files at project root

The system SHALL place convention files (e.g., `naming_convention.md`) at the project root rather than under `orbit/` or in a subdirectory.

#### Scenario: Convention file location

- **WHEN** a convention is captured during explore
- **THEN** the target file is at the project root (e.g., `naming_convention.md`); `CLAUDE.md` (also at root) may reference these files

#### Scenario: Topic-specific naming

- **WHEN** a new convention category is captured
- **THEN** the file name follows the pattern `<topic>_convention.md` (e.g., `naming_convention.md`, `error_handling_convention.md`)

### Requirement: Convention file internal format

The system SHALL use a defined light-structured format for convention files: four named sections in a fixed order, with sections optional when not applicable to the topic.

#### Scenario: Required section order

- **WHEN** a convention file is created
- **THEN** the sections appear in this order when present: `## Purpose`, `## Rules`, `## Examples`, `## Exceptions`

#### Scenario: Purpose section

- **WHEN** a Purpose section is present
- **THEN** it contains 1-2 sentences explaining why the convention exists

#### Scenario: Rules section

- **WHEN** a Rules section is present
- **THEN** it contains numbered or bulleted rule statements, each with a brief rationale; rules use SHALL / MUST for normative force where applicable

#### Scenario: Examples section

- **WHEN** an Examples section is present
- **THEN** it shows correct usage (and may show incorrect usage) so AI and human readers can disambiguate edge cases

#### Scenario: Exceptions section

- **WHEN** an Exceptions section is present
- **THEN** it explicitly enumerates the cases where the convention does not apply

#### Scenario: Optional sections omitted

- **WHEN** a section does not apply to the convention's topic
- **THEN** the section header MAY be omitted; the remaining sections still appear in the canonical order

### Requirement: Convention file consumers

The system SHALL have multiple orbit commands consume convention files, with each consumer's behavior defined.

#### Scenario: `/orbit:review --as proposal` Pass 3 — cross-doc coherence

- **WHEN** Pass 3 (Cross-Doc Coherence) runs
- **THEN** it reads all `*_convention.md` files at project root and checks that the change's proposal, design, and spec deltas align with declared conventions; violations are reported as findings

#### Scenario: `/orbit:review --as proposal` Pass 7 — drift hunt

- **WHEN** Pass 7 (Drift Hunt) runs
- **THEN** it cross-checks the change's artifacts against current conventions, flagging vocabulary or naming that contradicts a declared convention

#### Scenario: `/orbit:review --as system` Pass 2 — cohesion

- **WHEN** Pass 2 (Cohesion) runs
- **THEN** it lightly checks that the change's code follows declared conventions; heavy syntactic enforcement is out of scope (that's a linter's job)

#### Scenario: `/orbit:audit-drift` Category 3 — cross-doc consistency

- **WHEN** Category 3 runs
- **THEN** it checks that conventions do not contradict each other, and that conventions do not contradict `CLAUDE.md` or `project.md`

#### Scenario: `/orbit:explore` reads conventions for context

- **WHEN** explore is running and the conversation touches a topic with an existing convention file
- **THEN** the AI reads the relevant `*_convention.md` to inform its responses; it offers updates if the conversation contradicts the existing convention

#### Scenario: `/orbit:propose` honors conventions during artifact generation

- **WHEN** propose generates artifacts (consume or standalone mode)
- **THEN** the generated content respects declared conventions (e.g., capability names follow `naming_convention.md`)

#### Scenario: `/orbit:address-reviews` ripple flag includes conventions

- **WHEN** a marker's resolution touches a topic that has a convention file
- **THEN** the resolution log's ripple-flag list includes the relevant `*_convention.md` for user awareness

### Requirement: Convention staleness handling

The system SHALL detect and surface stale convention files.

#### Scenario: Convention contradicts current state

- **WHEN** `/orbit:audit-drift` Category 3 finds that a convention contradicts the code's current behavior (e.g., convention says kebab-case but most files are snake_case)
- **THEN** a WARNING is reported with a recommendation to either update the convention to match reality or migrate the code to match the convention

#### Scenario: Convention contradicts another convention

- **WHEN** Category 3 finds two conventions making incompatible claims
- **THEN** a WARNING is reported with both file:line references

#### Scenario: Convention file references removed concepts

- **WHEN** a convention file mentions a term/symbol/concept that has been removed from the codebase per archived change deltas
- **THEN** Category 1 (Vocabulary residue) flags the file:line with a recommendation to update or remove the reference

### Requirement: Convention scope distinct from other knowledge layers

The system SHALL maintain conventions as a distinct knowledge layer from CLAUDE.md, project.md, specs, and lenses.

#### Scenario: Convention vs. CLAUDE.md

- **WHEN** a user describes a durable rule that applies broadly (e.g., "files use kebab-case")
- **THEN** the capture target is `<topic>_convention.md`, not `CLAUDE.md`; CLAUDE.md is reserved for orientation and may reference convention files

#### Scenario: Convention vs. spec

- **WHEN** a user describes a behavioral requirement specific to a capability
- **THEN** the capture target is the capability's spec, not a convention file; conventions apply broadly across the codebase, specs describe capability-specific behavior

#### Scenario: Convention vs. lens

- **WHEN** a user describes a caller or critical flow worth validating from
- **THEN** the capture target is `orbit/lenses/`, not a convention file; lenses describe judgment about *what matters for review*, conventions describe *how the system should be built*

### Requirement: Change completeness discipline

The system SHALL apply substantive modifications to a change-in-flight fully across all affected artifacts before the modification is declared done. Residue cleanup is not optional and is not deferred to subsequent review cycles. This requirement applies regardless of how the modification was triggered — formal orbit command, mid-cycle decision captured during exploration, or direct user request in chat all qualify equally.

#### Scenario: Substantive modification triggers full completeness sweep

- **WHEN** the AI makes a substantive change to a change-in-flight (rename, capability merge, scope change, command consolidation, marker-convention change, file-naming change, or any modification that touches multiple artifacts)
- **THEN** before declaring the modification done, the AI: (a) greps the change directory + `README.md` + sketches + `design.md` + `tasks.md` + `explore.md` for all plausible variants of the old form (capitalized, snake-cased, hyphenated, slash-prefixed-command, capability-name, file-name, JSON-key); (b) classifies each match as current-state or legitimate-historical (in Considered & out, alternatives-considered, prior-decision context); (c) fixes the current-state matches; (d) re-validates with `orbit validate <change>` and re-runs the grep to confirm zero current-state residue

#### Scenario: Mechanical replacement requires manual follow-up

- **WHEN** the AI uses `sed`, find-replace, or other mechanical replacement to apply a rename or pattern change
- **THEN** it MUST follow up with a manual review of each touched file looking for: (a) residue the mechanical pattern didn't reach (places the pattern was too narrow); (b) new bugs introduced by overly-broad replacement (e.g., file-name corruption like `"proposal-mode review.md"` produced by a pattern that should have stopped at word boundaries, or duplicate-entry corruption when two distinct names collapse to the same target); (c) awkward phrasing artifacts (e.g., parenthetical inserts like `"review (system mode) wraps"` that read clumsily and need a second-pass rewording)

#### Scenario: Known residue MUST NOT be left for review

- **WHEN** the AI is about to invoke `/orbit:review` (any reviewer class) or any other review-cycle command after a substantive modification
- **THEN** it MUST first verify completeness per the previous scenarios; known residue (residue the AI is aware of) MUST NOT be deferred to the review cycle to catch — leaving known issues for a reviewer corrupts the review signal (the reviewer wastes effort on things the AI knew about) and violates the cost-up-front guiding principle (small cost now to surface known issues, save the larger cost of having the reviewer rediscover them)

#### Scenario: Modification scope distinguishes substantive from cosmetic

- **WHEN** evaluating whether a modification requires the full completeness sweep
- **THEN** modifications that affect command names, capability names, file paths, marker conventions, file-format conventions, JSON schemas, or any term used across multiple artifacts qualify as **substantive** (full sweep required); modifications that affect a single isolated typo, a single comment in a single file, or a wording polish in a single paragraph are **cosmetic** (no full sweep required)

#### Scenario: Cleanup-before-prompt-push timing for external review

- **WHEN** the AI plans to follow up a substantive modification with an external review (`/orbit:review --reviewer external` — writing a prompt file and pushing it for an external AI to pull)
- **THEN** the completeness sweep MUST complete BEFORE the prompt file is pushed; doing the cleanup concurrent with an in-progress external review means the external AI is analyzing stale state and produces mixed-state findings the authoring AI then has to pushback-suppress at ingest time — friction that is avoidable by ordering cleanup first

#### Scenario: Lesson origin in `explore.md`

- **WHEN** the AI executes this requirement
- **THEN** it MAY reference the specific origin: this discipline was codified after a real-time failure during the bootstrap-orbit-spec dogfood where (a) a major rename (`/orbit:review-proposal` + `/orbit:review-system` → unified `/orbit:review --as <mode>`) was applied via sed; (b) the AI knew residue remained; (c) the AI proposed letting the next review cycle catch it; (d) the user correctly pushed back that this violated the cost-up-front principle; (e) the AI's corrective cleanup landed concurrent with the in-progress external review, producing the mixed-state findings problem the previous scenario describes. The lesson and its origin are captured in `explore.md` Decisions for future readers.

### Requirement: Read-before-reference discipline

The system SHALL read the actual definition of any specific named construct (function signature, type/interface, class definition, object shape, named symbol, file path, import target, API surface, spec requirement name) before generating code, tests, specs, or documentation that references it. Inference from training-data patterns, common conventions, or "this is how this is usually structured" is NOT a substitute for reading the actual definition. This discipline applies whenever the AI authors content that names or invokes specific local constructs.

#### Scenario: Test code references production code

- **WHEN** the AI is writing a test that calls, mocks, asserts on, or otherwise references a specific production-code construct (a function, method, class, object, API endpoint, schema field, etc.)
- **THEN** the AI MUST read the production code first via `Read`, `grep`, or `orbit instructions` — and use the actual signature/shape verbatim; the AI MUST NOT assume the shape based on conventions (e.g., must NOT assume `user.email` when the code may actually use `user.emailAddress` or `user.contact_email`)

#### Scenario: Implementation references existing code

- **WHEN** the AI is writing implementation that calls an existing function, instantiates an existing class, imports from an existing module, or constructs an object of an existing type
- **THEN** the AI MUST read the existing definition first — function signatures must match, type/interface shapes must match, import paths must verify, named exports must exist

#### Scenario: Spec deltas reference baseline capabilities

- **WHEN** a spec delta (`## ADDED`, `## MODIFIED`, `## REMOVED`, `## RENAMED Requirements`) references a baseline requirement by name
- **THEN** the AI MUST read the baseline spec at `orbit/specs/<capability>/spec.md` to confirm the requirement exists with the exact name being referenced; a `RENAMED FROM` symbol that doesn't exist in baseline is a structural error caught at the authoring step, not at review

#### Scenario: Cross-spec references in specs

- **WHEN** a scenario in one spec references a construct, command, or concept defined in another spec
- **THEN** the AI MUST grep for the referenced name (e.g., `grep -rn "<symbol>" orbit/`) before authoring the reference; if the name doesn't resolve, either the reference is wrong or the cross-spec target is missing — both surface at authoring time, not as a downstream finding

#### Scenario: Tool invocations or CLI commands

- **WHEN** the AI is invoking a CLI tool or shell command that takes specific flags / subcommands / arguments
- **THEN** the AI MUST verify the flag exists (via `<tool> --help`, `orbit --help`, manpage, or documentation) before using it; the AI MUST NOT guess flags based on "common patterns" (e.g., must NOT assume `--verbose` exists if the tool documents `-v` or `--debug`)

#### Scenario: Scope of "read" is the specific construct, not the whole module

- **WHEN** the AI applies this discipline
- **THEN** "read" means reading enough of the construct to verify the reference — typically a `grep -n <symbol>` to locate, followed by reading 10–50 lines of context around the definition; it does NOT mean "read the entire file" or "read the entire codebase" — that would be infeasible. The bar is: enough context to know the construct exists and has the shape you're using.

#### Scenario: When verification is genuinely uncertain

- **WHEN** the AI cannot verify a reference (the file doesn't exist, the symbol isn't found, the documentation is ambiguous)
- **THEN** the AI MUST either (a) ask the user via `AskUserQuestion` for clarification, or (b) report the uncertainty in the output (`@review: unable to verify <reference>; <fallback assumption>`), or (c) refuse to generate the reference. The AI MUST NOT invent a plausible-looking reference and proceed silently.

#### Scenario: Conceptual reasoning vs. specific references

- **WHEN** the AI is writing prose, design rationale, or architectural discussion at a conceptual level (e.g., "this looks like an Observer pattern", "the API follows REST conventions")
- **THEN** read-before-reference does NOT require verifying every detail — conceptual reasoning is allowed. The discipline kicks in when a SPECIFIC NAMED CONSTRUCT enters the output (a specific function name, a specific field, a specific import path); at that boundary, verification is required.

#### Scenario: Lesson origin

- **WHEN** the AI executes this requirement
- **THEN** it MAY reference the specific origin: this discipline was codified after a real-world failure during home-env development where the AI wrote a test case that assumed the structure of an object based on common patterns instead of reading the actual code. The test passed locally (because the AI's mock matched its own assumption) but the underlying assumption was wrong. The same failure mode in production code rather than test code would have shipped broken behavior. The discipline distinguishes authoring-time verification (read the source before referencing) from review-time pushback (verify against current state when responding to findings) and modification-time completeness (apply changes fully across all affected artifacts).

### Requirement: orbit does not replace linter/hook tooling

The system SHALL define convention files as an AI-readable rules layer that coexists with — does not replace — automated tooling like linters, formatters, and pre-commit hooks.

#### Scenario: Automated tooling preserved

- **WHEN** a project uses linters (`.eslintrc`, `.prettierrc`, etc.) or pre-commit hooks
- **THEN** orbit's convention files do NOT duplicate or replace those tools; the linter remains the authoritative enforcement mechanism for syntactic rules, while convention files carry rationale and apply to broader rules tooling can't catch

#### Scenario: Light vs heavy enforcement boundary

- **WHEN** an orbit command (e.g., `/orbit:review --as system` Pass 2) "lightly checks" code against conventions
- **THEN** "light" means: grep-pattern matching against expected names; spot-checks against named rules; spot-reading of representative files. "Heavy" means: full AST analysis; exhaustive walk of every line; per-file conformance certification — these are the linter's job, not orbit's. Light checks surface SUGGESTIONS for the user to investigate; the AI does not certify full conformance

### Requirement: Distribution model — self-contained fork

The system SHALL be distributed as a self-contained hard fork of upstream `@fission-ai/openspec` — one CLI (`orbit`) containing both the vendored upstream engine and orbit's editorial/judgment layer. Skill and command files in user projects are generated artifacts (`orbit init` / `orbit update`) produced from templates bundled in the CLI; there is no overlay, no separately-installed upstream CLI, and no file copy-step.

#### Scenario: Fork shape

- **WHEN** orbit ships
- **THEN** the deliverable is the `orbit` CLI; orbit's editorial content lives in the CLI's bundled workflow templates, and the per-project skill/command files are generated from those templates — never hand-copied into place

#### Scenario: Consumers adopt via orbit init

- **WHEN** a user adopts orbit in a project
- **THEN** they install the single `orbit` tool and run `orbit init`, which scaffolds the `orbit/` workspace and generates the tool-specific skills and commands; no upstream `@fission-ai/openspec` install is required or consulted

#### Scenario: Generated files are regenerated, not merged

- **WHEN** `orbit update` runs in a project
- **THEN** skill/command files are rewritten from the CLI's bundled templates; the customization surface is orbit's source (the templates), not hand-edits to generated files

#### Scenario: Upstream is a read-only cherry-pick source

- **WHEN** an upstream improvement is wanted in orbit
- **THEN** it arrives via a deliberate, surgical cherry-pick from the read-only `upstream` remote, landed as an ordinary orbit commit; there is no auto-ingest

### Requirement: Upstream version pinning

The system SHALL declare the specific upstream `@fission-ai/openspec` version its vendored engine is based on (currently 1.3.1 — the repo's root commit, tagged `upstream/v1.3.1`). Version upgrade is a deliberate change-proposal event, not an automatic ingest.

#### Scenario: Pinned baseline declared in CLAUDE.md

- **WHEN** a user or AI reads `CLAUDE.md` at the orbit repo root
- **THEN** the vendored upstream baseline version is clearly stated in the introductory context

#### Scenario: Pinned baseline declared in README

- **WHEN** a user reads the orbit `README.md`
- **THEN** the engine's upstream baseline (e.g., `@fission-ai/openspec@1.3.1`) is named, so consumers know which upstream behavior set the engine carries

#### Scenario: Version upgrade is a deliberate change

- **WHEN** orbit's contributors consider moving the vendored engine to a newer upstream version
- **THEN** the upgrade is proposed as its own change (with explicit upgrade-and-port scope) and lands as reviewed cherry-picks, not silent maintenance; the new baseline replaces the prior one in CLAUDE.md + README + this requirement's documented value

#### Scenario: Upstream improvements do not auto-propagate

- **WHEN** upstream releases `@fission-ai/openspec` v1.3.2, v1.4.0, or later
- **THEN** orbit users do not receive those improvements until a deliberate upgrade or cherry-pick change lands in orbit; this is an accepted trade-off of the self-contained fork model

### Requirement: Generated-file disposition

The system SHALL classify every skill and command file orbit generates into one of four disposition categories by template provenance. Each category dictates how the file's source template is maintained in the fork.

#### Scenario: Orbit-authored — full ownership

- **WHEN** a generated file's template body has no upstream-derived content (currently `orbit-onboard`, whose body replaces upstream's guided-tour content entirely; the net-new editorial workflows — review (whose `--reviewer external` branch absorbed the external packaging at D-arc Stage D5's merge; the standalone review-external template joined at B3 and RETIRED at D5), audit-drift, address-reviews; and `orbit-architect`, fully orbit-authored — joined as the 16th workflow at D-arc Stage D2, the surface standing at 15 post-D5 and at 14 since `cut-propose-archive` retired bulk-archive)
- **THEN** the template is fully owned by orbit; orbit's contributors edit it freely; the file uses the `orbit-*` directory naming convention for consistency with siblings even when the body is 100% orbit-authored

#### Scenario: Orbit-modified — upstream body with `# Orbit additions`

- **WHEN** a generated file's template bundles upstream's body with an appended `# Orbit additions` section (`orbit-explore`, `orbit-propose`, `orbit-archive-change`, `orbit-apply-change`, `orbit-verify-change`, `orbit-continue-change`, `orbit-ff-change`, `orbit-new-change`)
- **THEN** the upstream-authored portion is the vendored-baseline snapshot and SHALL change only through a change whose delta spec names the edit — the step it replaces and the requirement that replaces it — so a future upstream cherry-pick can find every edit as a named act; an edit so named lands IN PLACE, and no additions-section text overrides a step edited under this rule, so the body carries one instruction for that step; orbit's other behavior and constraints land in the additions section. Known limits, both from before this rule and outside its clauses: upstream portions already edited name no delta — `orbit-apply-change` and `orbit-archive-change` carry semantic edits, found by diffing each body's upstream portion against `upstream/v1.3.1` with the rename normalized (2026-10-04) — and additions sections already override upstream steps, such as `orbit-propose`'s consume mode replacing Step 1, its procedure carried by `references/consume-mode.md`, which the additions section tells the agent to read; a cherry-pick finds the first kind by diffing against that tag and the second by reading the additions sections and the references they read

#### Scenario: A named edit replaces an upstream step in place

- **WHEN** a change's delta spec names an edit to an orbit-modified body's upstream portion (`orbit-verify-modifications`' `Verify's Scenario Coverage step reads the scenario map` names the replacement of verify-change's test-tracing instruction)
- **THEN** the step is edited in place in the upstream portion, no additions-section text overrides the same step, and the rest of the upstream portion is unchanged by that edit

#### Scenario: Upstream-verbatim — kept unchanged

- **WHEN** orbit generates an upstream skill it never modified because its interaction is at the invocation layer, not the skill-body layer (currently `orbit-sync-specs`, which upstream's own archive flow invokes as a callable primitive)
- **THEN** the template carries the upstream body unchanged; a `# Orbit additions` section, where present, carries only the execution disciplines' epitome every body carries and notes on how the skill behaves when invoked (`orbit-sync-specs`: consent inherited from the flow that invokes it), and no step of its own; beside the body, the skill ships only the shared decision-record reference (`references/decision-records.md`) that the epitome's decision-writing statement points at

#### Scenario: Not generated — excluded from the install surface

- **WHEN** an upstream skill provides no orbit-mission value (e.g., `feedback`, which sends user feedback to Fission-AI and has no role in orbit's workflow)
- **THEN** orbit does not register its template for generation; a fresh `orbit init` produces no such skill or command in the project

#### Scenario: Per-skill disposition is documented

- **WHEN** orbit's contributors evaluate a new upstream skill arriving via a future engine upgrade or cherry-pick
- **THEN** the disposition decision is recorded in the change proposal that performs the upgrade; the new skill is assigned to one of the four categories with rationale

#### Scenario: Commands are thin launchers delegating to skills

- **WHEN** orbit generates (or declines to generate) a `/orbit:*` command file
- **THEN** the command is a thin launcher that invokes its corresponding skill (the skill is the single source of workflow behavior and carries the disposition above); the command surface mirrors the skill surface 1:1, and a skill that is not generated has no command either

### Requirement: Verb-prefix naming taxonomy preserved

The system SHALL preserve the four-verb-prefix naming taxonomy across all current and future orbit commands.

#### Scenario: Verb categories

- **WHEN** a new orbit command is proposed
- **THEN** its name uses one of the four established verbs based on its operation: `verify-*` (upstream — structural correctness checks), `review-*` (orbit — opinionated editorial passes), `audit-*` (orbit — scan for drift/residue/staleness), `distill-*` (orbit — reduce to essential)

#### Scenario: New verb requires justification

- **WHEN** a proposed command does not fit any of the four established verbs
- **THEN** the proposal MUST justify the new verb explicitly (in `design.md` or equivalent) before the command's spec is accepted; ad-hoc verb proliferation is rejected

### Requirement: Install documentation describes actual install surface

The README's installation, update, and uninstall sections SHALL describe the actual surface `orbit init` (and `orbit update`) produces at the current orbit version. Skill counts, command counts, file lists, CLI invocations, and behavior warnings SHALL match what a fresh sandbox install produces. This requirement exists because README-vs-install-surface drift recurred under orbit's predecessor overlay distribution despite discipline alone; sandbox verification is the structural guard.

#### Scenario: README skill and command counts match install output

- **WHEN** a reader follows the README's documented install steps in a fresh sandbox (`mktemp -d` + a supported Node version) and runs `orbit init` for their tool
- **THEN** the generated skill and command directories for that tool contain exactly the files the README's "What you should see after install" section enumerates, with counts matching exactly; no file is documented that isn't generated, and no generated file is omitted from the documentation

#### Scenario: CLI invocations in README are non-interactively executable

- **WHEN** a reader executes the CLI commands documented in the README's install, update, or uninstall sections in a non-interactive shell (stdin closed)
- **THEN** each command succeeds (or exits with the specific error/warning the README documents); no command produces an unexpected error from missing required flags, no command hangs on a prompt the README didn't warn about, no command's exit behavior contradicts the prose

#### Scenario: README-modifying changes pair with sandbox verification

- **WHEN** a change proposal modifies README install/update/uninstall sections
- **THEN** the change SHALL include an apply-time fresh-sandbox verification task that runs the documented CLI sequence end-to-end and confirms the file-system state matches the documentation; verification failures escalate via `@review(escalated):` rather than ship undocumented behavior

#### Scenario: Engine upgrades and surface changes include README sync

- **WHEN** a change proposal upgrades the vendored upstream engine (per `Upstream version pinning`) OR modifies the generated surface (per `Generated-file disposition` — adding, removing, or recategorizing a workflow template)
- **THEN** the proposal SHALL include a README install-section synchronization task that updates counts, file lists, and CLI invocations to match the new install surface; the synchronization task is required before the upgrade/surface-change is considered apply-complete

#### Scenario: User-facing behavior warnings are accurate, not pessimistic

- **WHEN** the README documents the behavior of a CLI command (e.g., `init --force` overwrite scope, `orbit update` regeneration of skill/command files)
- **THEN** the warning text SHALL accurately describe what the command does at the current version, neither understating nor overstating risk; overly-cautious warnings that don't match actual behavior are themselves drift and SHALL be corrected to match sandbox-verified facts

### Requirement: Review mode decision framework

The system SHALL define orbit's three reviewer classes (in-context, fresh, external — the `--reviewer` axis on the merged `/orbit:review` surface, D-arc Stage D5; "mode" belongs to `--as proposal|system|architecture`) and its two PASS GENRES — REVIEW and VERIFICATION — and SHALL state ONCE, here, how a pass's genre is determined and what a REVIEW-genre brief may carry. Every other surface (the external prompt, the renderer, the other specs) names this requirement and points; the ONE exception is the review body, which carries the pass-genre table below as a CHECKED MIRROR — a parity test holds it byte-equal to the fence (R-crc-14's mirror corollary, as `reduce-orbit-phase1`'s R-rop-14 amends it: the body's copy carries no note saying it is a mirror or naming this owner); nothing else restates it. "Pass genre" is a DIFFERENT AXIS from the RENDER genre — internal versus external, the SOURCE of a pass's record — that `orbit-report-rendering`'s `One grammar for internal and external passes` and `orbit-review`'s `Iteration note when prior runs exist` already name; every use here is qualified "pass genre", and a field that ever stores the word is named `pass_genre`. The framework exists because empirical evidence (notably `bootstrap-orbit-status-cli`'s 3-of-3 finding — in-context system review missed all 3 real implementation bugs that external review caught; and the D-arc's ~25 in-context passes yielding one CRITICAL) demonstrates that reviewer class materially affects what a pass finds. WHICH CLASS RUNS NEXT is not a per-change judgement this requirement makes: it is the schema's cadence (per `orbit-engine-gates`' reviewed-gate model), surfaced as the engine's canonical next command and never hard-blocking.

The three classes:

1. **In-context** (default `/orbit:review`) — the current AI session runs the pass against its accumulated context. It is the REACTING class: it holds the context no independent reviewer has, and uses it to react to, push back on and learn from what independent passes returned (R-crc-11(f)). Anchoring risk: it may confirm work it has visibility into — which is why the cadence orders it after the independent slot.
2. **Fresh** (`/orbit:review --reviewer fresh`; `--fresh` remains as shorthand — D-arc Stage D5) — the SAME MODEL in a CLEAN CONTEXT: a subagent spawned within the same process that did not author the artifacts. Loses session-level anchoring; model-level biases remain. One of the two independent classes, and one half of the `blind-pair`.
3. **External** (`/orbit:review --reviewer external` — D-arc Stage D5's merge; the standalone launcher is retired, record vocabulary frozen per `orbit-review-external`) — a DIFFERENT AI in a SEPARATE SESSION, reached by a packaged prompt — launched by the user's recorded runner, or carried across by hand when none is recorded (`orbit-external-runner`; the launch is `orbit-review-external`'s). Maximum independence; cross-AI round-trip cost. The other independent class and the other half of the pair.

**The pass-genre table.** A pass's genre is COMPUTED from three trail facts — its reviewer class, its mode, and whether a QUALIFYING WALK of its mode precedes it on the trail — never declared by the author. A qualifying walk is an address-reviews record whose source resolves to the pass's mode AND whose token lies AFTER the latest ACCEPTED independent pass of that mode (every such walk, when the mode has no independent pass) and BEFORE the pass; a record whose mode cannot be read is MODE-LESS and qualifies for no mode. "Accepted independent pass" is the trail reader's pass set and class rule: a `review-<mode>-*.json` record is `fresh` by its `reviewer_class` field, or — absent that field — by `flags.fresh: true`; an `external-<mode>-*.md` return the trail reader rejects is not a pass. The table is a fenced production — the review body mirrors it byte-equal:

```
| reviewer class | mode | trail position | pass genre |
|---|---|---|---|
| `fresh` or `external` | proposal or system | any | REVIEW — reads the whole artifact and the thesis |
| `in-context` | proposal or system | a qualifying walk of this mode precedes the pass | VERIFICATION — reads that walk and answers landed / regressed per resolution |
| `in-context` | proposal or system | no qualifying walk of this mode precedes it | REVIEW — a reaction with nothing yet to verify; the cadence's slot arithmetic is unchanged by pass genre |
| `in-context` | proposal or system | only MODE-LESS walks precede it | REVIEW — a walk whose mode cannot be read is not evidence of a qualifying walk of this mode |
| `in-context` or `fresh` | architecture | — | REVIEW — the architecture trail carries no change-mode walk records and the mode has no gate |
| `external` | architecture | — | not a member — refused by `orbit-review`'s mode constraint |
```

The pass genre is a RECORD and a header word, never a gate input: the reviewed gate's coverage and resolution clauses (`orbit-engine-gates`) read the class and the findings and nothing of the genre (R-crc-13). This requirement defines the pass genre; it defines no record field for either genre. The in-context body learns its own pass genre from ONE directory fact — the token-ordered listing of the trail's PASS and WALK records — `review-<mode>-*.json` with each record's `reviewer_class` field (or `flags.fresh` when that field is absent), `external-<mode>-*.md` by filename, and `address-reviews-*.json` with each record's `source_path` — read as a LISTING of metadata, never as findings, suppressed lists or resolutions — which is exactly what the qualifying-walk bound needs (the latest ACCEPTED independent pass's token, from the pass records; each walk's mode and token, from the walk records) — and an unreadable listing is REVIEW (the mode-less row). KNOWN LIMIT of that probe: whether the trail reader ACCEPTS an external return cannot be read from metadata, so the body treats every `external-<mode>-*.md` file as a pass; where that differs from the accepted set (a rejected return after a qualifying walk), the engine's computation over the trail reader is authoritative; that bounded METADATA PROBE is not a trail pointer in the sense of the brief rule below, which forbids findings, suppressed lists and resolution content, never filenames and class or source fields.

**A REVIEW-genre brief carries no findings and no pointer at the trail.** Whatever a REVIEW-genre reviewer is handed — the external prompt file, the fresh subagent's launching brief, the in-context pass's own read list — names the change directory's artifacts (`proposal.md`, `design.md`, `tasks.md`, `specs/`, and `explore.md` and `sketches/` when present), the project-context files (`CLAUDE.md`, `orbit/project.md`, `*_convention.md` at the root, when present), the baseline specs under `orbit/specs/`, the lens files, and — in system mode — the apply commit range (its start commit found by a hash-only read, never from commit subjects), and names NO finding (open or resolved), NO prior pass, and NO path under `.orbit-runs/` as something to READ — the destinations a brief tells the reviewer to WRITE to (the findings file it produces and the commit line that lands it) are not reads and are exempt; a commit-range diff it is told to read EXCLUDES the trail directory. This is the ONE statement of what a brief carries; the bodies that compose briefs name it and state only their own observable consequence. ONE exemption, stated here: the architecture body's hand-computed per-doc iteration note (`orbit-review`'s `Iteration note when prior runs exist`) is read by the body as a COUNT over the architecture trail — the mode has no pair and no gate, so no blindness is at stake, and no render surface computes the note for it. The property is stronger than R-crc-4's "blind to each other" and compatible with it: the ruling permits history and does not require feeding it; without a finding in any brief, the pair is blind on every launch order and no ordering rule is needed. Pushback is unaffected — `orbit-review`'s pushback discipline verifies a finding against CURRENT STATE, which needs no prior list; staleness-by-record is the walk's. This rule's domain is BOUNDED and its limit is stated here, once — Residual kind: an instruction outside `review.ts` — another body's prose, the chat invocation snippet, the launching brief — that hands a review-genre reviewer prior findings, including one that asks for them WITHOUT naming the trail path (a reworded read such as "read the previous review summary", which no grep decides); and prior-pass content reaching the reviewer through what a brief legitimately names rather than through an instruction — commit messages it reads on its own (the prompt's commit line writes counts into them by design), the gate reason `orbit status` prints once one half of a pair has landed, and narrative prose in a project-context file such as `CLAUDE.md`. Residual method: the exit (3) grep over the WHOLE generated surface for the trail path and the three finding-list phrasings, plus reading each pair's committed prompt file at the walk (the prompt is on the trail; the brief is not), plus checking at the walk whether either half's findings cite a prior pass. How each body honours the rule is that body's own requirement (`orbit-review`'s review-genre read rule; `orbit-review-external`'s cycle-context and recommended-session requirements), which point here.

#### Scenario: Independent classes are REVIEW genre

- **WHEN** a pass's `reviewer_class` is `fresh` or `external`, in proposal or system mode, at any trail position
- **THEN** its pass genre is REVIEW: the pass reads the whole artifact and its brief carries no finding and no trail pointer

#### Scenario: In-context after a qualifying walk of its mode is VERIFICATION genre

- **WHEN** a pass's `reviewer_class` is `in-context` in proposal or system mode AND a qualifying walk of that mode — an address-reviews record whose source resolves to the mode, with a token after the latest ACCEPTED independent pass of the mode (any such walk when none exists) and before the pass — precedes it on the trail
- **THEN** its pass genre is VERIFICATION: the pass reads that walk record and answers landed / regressed per resolution; its genre changes nothing about which cadence slot the pass satisfies

#### Scenario: In-context with no qualifying walk of its mode is REVIEW genre

- **WHEN** a pass's `reviewer_class` is `in-context` in proposal or system mode AND no qualifying walk of that mode precedes it (none at all, only walks older than the latest ACCEPTED independent pass of the mode, or only MODE-LESS records whose source does not resolve to a mode)
- **THEN** its pass genre is REVIEW, recorded as what it is; the cadence's slot arithmetic is unchanged by the genre

#### Scenario: Architecture mode is REVIEW genre

- **WHEN** a pass runs under `--as architecture` as `in-context` or `fresh`
- **THEN** its pass genre is REVIEW; `--reviewer external` is refused in that mode by `orbit-review` and is not a member of the table; the body's hand-computed per-doc iteration note is the one count it reads from the architecture trail, per the exemption stated above

#### Scenario: A review-genre brief is checked for what it carries

- **WHEN** any surface composes a brief for a REVIEW-genre reviewer — the external prompt file, the fresh launching brief, the in-context read list
- **THEN** the brief names no finding, no prior pass and no `.orbit-runs/` path to READ (its write destinations are exempt), and any commit-range diff instruction excludes the trail directory; the generated surface is grep-tested for the finding-list phrasings and the read pointer — how the output sections are told apart from reads is `orbit-review`'s grep scenario's — and the one brief with no artifact (the fresh launching brief) is held by the rule alone, per the stated residual

#### Scenario: The review body carries the table as a checked mirror

- **WHEN** the review skill is generated
- **THEN** its body carries the fenced pass-genre table byte-equal to this requirement's fence, with no note saying it is a mirror or naming this owner; a parity test anchored on the fence's header row (`| reviewer class | mode | trail position | pass genre |`) holds the two equal, and no other surface restates the table

#### Scenario: A user doc stating the framework is held to this requirement

- **WHEN** a user doc (README or `docs/`) states reviewer-class or genre guidance that drifts from this requirement's table (e.g., it claims in-context is the right first pass for a small change, or that an external session should carry its prior findings)
- **THEN** `/orbit:audit-drift` Category 3 (cross-doc consistency) SHALL surface the drift on next run; until such a doc exists the framework is spec-only and there is no second statement to drift

#### Scenario: Framework guidance is gate-surfaced, never gate-enforced

- **WHEN** a change's cadence names an independent pass the user has not run AND the user chooses to archive anyway
- **THEN** orbit's archive flow proceeds via the inflection prompt (per `orbit-engine-gates`): the `review-system` gate computes as unpassed and the archive flow fires the address / proceed-anyway / abort prompt; proceeding records the judgement in the archive emit. The gate NEVER refuses the archive — apply-parity enforcement. orbit's role is to surface the engine-computed recommendation and record the decision, not to refuse archive of changes that skip it.

### Requirement: No-chaining contract

The AI SHALL invoke at most the orbit workflow commands the user's message explicitly requests, plus the next command
the change status's `chain` object allows (`orbit-engine-gates`' `The change status says whether the next command may
run unasked`) — one command per explicit user request; without that allowance the AI recommends, never invokes.
Completing a command ENDS the turn at the position readout and the engine's canonical-next line (eligibility-framed,
per `orbit-engine-gates`); the AI SHALL NOT invoke the next orbit command — any `/orbit:*`
workflow, review iterations included — unless the user's message requests it or the `chain` object reports
`may_run: true` for it. When it does, the AI renders the position readout and the eligibility line, then one line naming
the command it runs and the setting key that granted it, and runs that command as the next act of the same turn; the
chained command ends the same way, so a chain continues until the object reports `may_run: false` (a chained archive
ends the chain at its completion readout and reads no object, because the command after it is not a change command), and the AI then
states its `why` in one line whenever `configured` is true — on `open-stop`, naming the object's `stop` record and
putting that stop's question to the user. A command run because the object allowed it records that as one sentence,
`Chained: granted by chain.<key>.`, in the record its session writes: a walk in its run summary's `final_assessment`,
an external review or a blind pair in its launch record's `final_assessment`, an in-context review in its pass's
`commentary` (the review emit owns a pass's `final_assessment`); a chained apply or archive records it as its
`consent: "setting"` value and writes no sentence, because the key and the command are one-to-one
(`orbit-lifecycle-consent`'s `Consent recorded in consent-scoped lifecycle emits`); a chained fresh review records nothing, because its
pass is written by a worker whose brief carries nothing from the session that dispatched it — a named limit. Only the session that invoked a
command reads the object at its end: a worker that session dispatched — a fresh reviewer, a blind pair's fresh half —
persists its pass and returns, and never chains. A command with no change target — an architecture-mode review, a
`--doc` walk, a project-wide walk — reads no object and ends at its readout. A chained external review or blind pair
needs a committed tree. Where the commit step commits (per `The commit step closes each carrying body`), it runs before this read, so the review arrives on a committed tree; anywhere else an uncommitted tree makes it write no run record, the object reports `no-progress`, and the AI
says the tree is uncommitted — a named limit. With no `chain` setting the object never allows a command,
and the contract holds exactly as without the setting. Blanket delegation
("follow the cadence", "take it through review") covers work WITHIN each explicitly requested
command (the passes of one review, the tasks of one apply), never the next command; gate `passed`
means *eligible*, not *commanded* — only the user's own `chain` setting commands. This contract is echoed in every generated workflow body
(the self-contained-disciplines pattern) and is the behavior layer the consent prompts
(`orbit-lifecycle-consent`) backstop at the consent-marked seams. The per-body echo MAY take
the EPITOME form (D-arc Stage D5's body economy): for no-chaining, ~2 structural-leaning lines
leaning on the turn-ending structure (position readout + eligibility line); for the
disciplines block generally, an epitome of one bullet per discipline with procedural detail moved to the
step that uses it (detail-to-situ) — the full normative text keeps ONE home (this capability's
discipline requirements), an epitome echo is COMPLIANT, and body-fidelity checks pin the
epitome form, not the pre-D5 full block. The bodies whose end can name a change's next command — propose, ff,
apply, review and address-reviews — carry the `chain` allowance in their echo and in their closing step, the chain end
step, which is carried in two halves (`reduce-orbit-phase1`'s R-rop-3 and R-rop-6, as `reduce-orbit-phase2`'s
R-rop2-14 amends it): its BASIC CONTENT — when it runs, the `chain` read (with the `--chain-ran`/`--chain-head` flags a
command a chain ran adds to it, since the read comes before the reference is opened), the `configured: false` result,
and one sentence telling a command a chain ran that what its prompts' tags mean, and what it records, is in
`references/chain-end-step.md`, to be read before its first tagged prompt when the session has not read it — composed once in code and carried byte-equal by each of those bodies; and the full
step, composed once in code (`CHAIN_END_STEP`, which carries the meaning of the three prompt tags (`(chain: target)`,
`(chain: routine, default: …)`, `(chain: decision)`) and what a chained command records) and carried byte-equal in each
one's `references/chain-end-step.md`, which the basic content tells the agent to read and follow, from the result it
already has, on any result but `configured: false`, a non-zero exit included. Each of those five bodies therefore points
at where its prompt tags are explained, and `(chain: not a prompt)` names itself. Named limit: a command a chain ran in
the session that chained it meets its tags after that session read `references/chain-end-step.md` at its chain end
step; a chained command in a fresh session, or after a compaction, learns their meaning by following its body's pointer
(R-rop2-14). Archive, which a chain can arrive at, carries `(chain: decision)` tags and no chain end step, so its body
neither explains nor points at them, as before; a chained archive relies on the tag meaning the arriving session read in
the chaining body's reference (`reduce-orbit-phase1`'s R-rop-6 as amended).

#### Scenario: Command completion ends the turn

- **WHEN** an orbit workflow command completes, a next command is eligible, and the change status's `chain` object
  reports `may_run: false`
- **THEN** the AI renders the position readout + the engine's canonical-next line and stops;
  it does not invoke the eligible command

#### Scenario: A granted next command runs in the same turn

- **WHEN** a fresh system review completes with findings and the `chain` object reports
  `next: "/orbit:address-reviews <change>"` and `may_run: true`, granted by `chain.address-reviews`
- **THEN** the AI renders the position readout and the eligibility line, names `/orbit:address-reviews <change>` and the
  key `address-reviews` in one line, and runs the walk; the walk's `final_assessment` carries
  `Chained: granted by chain.address-reviews.`, and at the walk's end it reads the object again

#### Scenario: A chain ends by stating why

- **WHEN** a chained command completes, `configured` is true, and the `chain` object reports `may_run: false` with
  `why: "not-granted"`
- **THEN** the AI renders the position readout and the eligibility line, states that the chain stops because the next
  command is not granted, and ends the turn

#### Scenario: A dispatched worker never chains

- **WHEN** a fresh reviewer — dispatched by `/orbit:review --fresh` or as a blind pair's fresh half — persists its pass,
  and the `chain` object reports `may_run: true` for `/orbit:address-reviews <change>`
- **THEN** the worker returns without reading the object or running the walk; only the invoking session's closing step
  may run it

#### Scenario: Blanket delegation does not cross commands

- **WHEN** the user has said "run the review cadence", no `chain` setting grants the next review, and one review
  command completes with the gate still unpassed
- **THEN** the AI reports position and recommends; the next review invocation is the user's
  (review-cycle COUNT is the user's call)

#### Scenario: Explicit multi-command requests are honored as scoped

- **WHEN** the user's message explicitly names multiple commands ("run a fresh review, then
  address its findings")
- **THEN** exactly those named commands are run — the request defines the scope; nothing beyond
  it is invoked unless the `chain` object allows it

#### Scenario: A chained apply records its grant in its consent value

- **WHEN** a proposal walk ends, the `chain` object reports `may_run: true` for `/orbit:apply <change> — user-invoked`,
  granted by `chain.apply`, and the walk's closing step runs apply
- **THEN** apply's emits carry `consent: "setting"`, and no `Chained:` sentence is added to their assessment

#### Scenario: Epitome echo is a compliant echo

- **WHEN** a generated body carries the ~2-line no-chaining epitome and the disciplines
  epitome (one bullet per discipline) instead of the full blocks
- **THEN** the body satisfies this contract's echo expectation — the full text's single
  normative home is this capability; fidelity and drift checks compare bodies against the
  epitome form, not the pre-D5 full block

#### Scenario: A granted commit reaches a chained external review committed

- **WHEN** `commit: true` and `push: true` are set, an attached change's apply closes on its branch with the work
  uncommitted, and the `chain` object reports `may_run: true` for `/orbit:review --as system --reviewer blind-pair <change>`
- **THEN** the commit step commits and pushes before the chain read, the pair's preflight finds a clean tree, and the
  pair writes its launch record, so the chain does not stop on `no-progress`

#### Scenario: Without a chain setting the basic content handles the result

- **WHEN** one of the five bodies is generated
- **THEN** its chain end step's basic content handles `configured: false` itself, printing nothing more, and names
  `references/chain-end-step.md` only for the other results

#### Scenario: Each chaining body points at the tags' meaning

- **WHEN** the propose, ff, apply, review and address-reviews skills are generated
- **THEN** each body carries the chain end step's basic content byte-equal, including the `--chain-ran`/`--chain-head` clause and
  the sentence pointing at `references/chain-end-step.md` for the tags' meaning, and carries neither the meaning of the three prompt
  tags nor the `Chained: granted by chain.<key>.` sentence; each skill ships `references/chain-end-step.md` holding
  `CHAIN_END_STEP` byte-equal, which carries both

### Requirement: Residual outward-actions rule

Outward-facing repository actions not designed into a lifecycle step SHALL remain the
human's — merging any PR, publishing releases, filing issues on external trackers, and any
comparable off-script outward act are invoked outside orbit workflows; orbit commands
recommend, never perform them. Lifecycle-completion outputs that hand control back at an
outward seam (the archive tail's readout, the arc-done readout) SHALL echo this rule in one
line where an outward act is the natural next step (e.g. "merging is yours: `gh pr merge`
when satisfied"). Projects SHOULD carry a one-line CLAUDE.md note stating the rule for
non-orbit sessions working the same repo. This requirement is the residue of the D1-era
outward-actions concern after `orbit-pr-lifecycle` designed the PR path: what remains
off-script stays off-script.

#### Scenario: Completion output echoes at the merge seam

- **WHEN** the archive tail completes with a READY PR
- **THEN** the completion readout names the merge as the human's act in one line, and no
  orbit surface offers to perform it

#### Scenario: Off-script actions stay out

- **WHEN** any orbit workflow completes
- **THEN** no release, external issue-filing, or merge has been performed by the workflow
  regardless of configuration

### Requirement: Decision entry identity and classification

Each entry in `explore.md`'s Decisions section SHALL be a top-level list item whose opener is the ID slot: `- **<YYYY-MM-DD> — <ID>: <title>**` with `<ID> ::= D-[a-z0-9]+-[0-9]+`, unique within the file. This is the opener every exploration on record already writes, formalized rather than replaced; a Decisions entry without a well-formed ID is a format violation the explore body corrects on next touch. An ID is WELL-FORMED when the FIRST line of the entry's list item matches the opener PREFIX `- **<YYYY-MM-DD> — <ID>:` followed by a space or the line end — the closing `**` of the bold title may fall on a later line, and the title itself may begin on the next line, so ordinary line-wrapping of a long title is never a format defect; an entry whose first line carries no such prefix has no well-formed ID.

**The ENTRY is the key: one claim under obligation per entry.** A Decision is a RULE when it PRESCRIBES or CONSTRAINS how something must be done across a SET of situations — the test is "in which situations does this apply?", applied to the claim's NORMATIVE force, never to its grammar. A quantified EMPIRICAL claim ("heading count has never correlated with readiness under any conditions") has a logical domain and is a FACT: it describes one world and is falsifiable by evidence. A SCOPE choice (in / out / deferred) is one-off. The test applies PER CLAIM as an authoring rule: an entry that carries more than one claim under obligation is SPLIT by the author; there are no claim-level identifiers.

Each entry carries slot LINES with FIXED vocabularies, stated as a production so a parser can be written from it (the counter's `Standing recommendation:` precedent: a slot is matched anywhere within the lines that belong to the entry's list item — a lazy-continuation line or a nested bullet both qualify; the ` — ` in the opener is the literal em-dash separator):

```
- **<YYYY-MM-DD> — <ID>: <title>** <prose…>            the opener; the ID slot; <ID> ::= D-[a-z0-9]+-[0-9]+, unique within the file
  Kind: rule | fact | scope                               ^\s*(?:[-*+]\s+)?Kind:\s*(rule|fact|scope)\s*$
  Disposition: live | superseded <ID or pointer> | assigned <stage-id>     same optional bullet prefix as Kind:
  Re-entry: <what would reopen it>                        concluded entries only; exactly one LIVE entry carries it
```

`Disposition:` and `Re-entry:` are matched with the same optional bullet prefix as `Kind:`; the prefix is what admits the nested-bullet form.

- `Kind: rule | fact | scope` — **absent means `rule`.** The demanding default converts an omission into a rule that owes a Mechanism entry (rendered as open by ID once a reader parses it) rather than an invisible escape; opting out is WRITTEN. A rule the author never entered at all remains outside every reader's sight — the stated residual, per `Mechanism entry grammar and accounted closure` (R-crc-10).
- `Disposition: live | superseded <ID or pointer> | assigned <stage-id>` — absent means `live`. The slot means ONE thing for every entry: `live` says the entry's claim STANDS; `superseded` and `assigned` say it does not, and point to what does. Two consequences follow: a RULE is IN the accounting obligation only while its Kind is rule (or absent) AND its Disposition is live (or absent); a CONCLUDED entry's `Re-entry:` slot is the live one only while its Disposition is live (or absent).

#### Scenario: A rule entry owes a Mechanism entry

- **WHEN** a Decisions entry's `Kind:` is `rule` or absent, and its `Disposition:` is `live` or absent
- **THEN** the Mechanism section carries an entry keyed by the same ID (per the Mechanism entry grammar); its absence is an OPEN domain, named by that ID

#### Scenario: A fact with a logical domain is not a rule

- **WHEN** a Decision states a quantified empirical claim and the author writes `Kind: fact`
- **THEN** it owes no Mechanism entry; the situations-test is applied to normative force, so the claim's logical domain does not make it a rule

#### Scenario: A mixed entry is split

- **WHEN** one Decisions entry carries a finding AND a rule clause that governs situations
- **THEN** the author splits it into two entries with distinct IDs; the rule entry owes a Mechanism entry and the finding carries `Kind: fact`

#### Scenario: Leaving the obligation is a named act

- **WHEN** a rule is replaced or handed to another stage
- **THEN** its entry carries `Disposition: superseded <ID or pointer>` or `Disposition: assigned <stage-id>`; an entry left `live` with a bare prose note ("overtaken", "moot") is still in the obligation

#### Scenario: A wrapped title keeps its ID

- **WHEN** an entry opens `- **2026-09-25 — D-foo-7: a long title that` and the closing `**` falls on the next line
- **THEN** its ID is well-formed (`D-foo-7`); an entry whose first line is `- **Decision:** …` has none

### Requirement: Mechanism entry grammar and accounted closure

`explore.md`'s Mechanism section SHALL carry one entry per live rule in this grammar, stated normatively so a parser can be written from it alone:

```
## Mechanism
### <ID> — <rule title>              an entry; ends at the next heading of level 1–3, or EOF
Domain: <the set, in one line>
| member | covered by |              the enumeration, as a table (R-crc-7: decision tables); at least one member row; cells follow GFM — `\|` is a literal pipe, never a separator
Closure: <TOKEN>[ — <justification>]   <TOKEN> ::= DERIVED | SOURCED | BOUNDED, matched from line start to the first ` — ` or end of line
Residual kind: <what lies outside>            required iff BOUNDED, forbidden otherwise
Residual method: <how a member would be found> required iff BOUNDED, forbidden otherwise
Moves:
- <MOVE>: applied — <what it found>   |   - <MOVE>: not applied — <reason>     (` — ` is the literal em-dash)
                                      nine lines, one per move, each move exactly once
### Case <n> — <title>               evidence, free-form, cited by move lines by name
```

An H3 under Mechanism whose heading begins `D-` is an ENTRY; one beginning `Case` is a CASE; any other H3 is prose and is neither. Fenced content is never structure.

**Closure is ACCOUNTED, not CLOSED.** The obligation is that no domain be open SILENTLY, and two outcomes discharge it:

| outcome | tokens | what it claims |
|---|---|---|
| **CLOSED** | DERIVED (generated by a structure whose parts are known, every part covered) · SOURCED (exhaustive over a set an authority defines — a type, a code branch set, a grep over a named file) | every member is covered, and the justification says why that is provable |
| **OPEN-DECLARED** | BOUNDED | the named members are covered, a residual REMAINS, and its shape is stated |

A BOUNDED residual SHALL name its KIND (what lies outside the named set) and its METHOD (how a member would be found), in the two slots. "There may be others" discharges nothing: it is the sentence the obligation exists to forbid, wearing the obligation's vocabulary. *"I can name no more"* is NOT a form — it is the state every failed enumeration on this program's record was in, and from the inside it is indistinguishable from closure. Classifying a record FALSIFIES an enumeration and never closes one.

**The tier difference is VISIBILITY, never BLOCKING.** An OPEN-DECLARED domain does not block readiness; its residual is SURFACED and TRAVELS rather than dying in the exploration. The two slots are the ORIGIN every downstream reader reads. Where it travels is an AUTHORING rule this format states — into the requirement's own text as a named limit (the OWNER, because only spec text survives archive) and into `design.md`'s Risks as a pointer; a residual carried in design alone is lost at archive — and the MECHANISMS that move it are OWNED elsewhere: `orbit-run-summary-emit`'s `Named-mode explore recommendation by maturity` surfaces it beside its rung, and `orbit-propose-modifications`' `Mechanism section consumption` carries it into spec text at promotion.

**A grammar failure is MALFORMED, naming the line** — a malformed ID; a second Mechanism entry with an ID already used (naming the second heading); an ORPHAN Mechanism entry whose ID matches no Decisions entry (naming the heading — a key with no owner); a `Domain:` table with other than the two `member | covered by` columns, no separator row, or NO member rows — an enumeration of nothing is not an enumeration — (naming the table's first line); a missing or duplicated move line; an unknown `Closure:` token; a residual slot on a non-BOUNDED entry; a BOUNDED entry missing a slot. NOT malformed: a Mechanism entry for a Decisions entry whose `Kind:` is fact or scope or whose `Disposition:` is superseded or assigned — history is permitted and sits outside the obligation. Nothing reads as legacy silently (the architecture parser's near-miss rule).

The engine judges FORM only: whether a live rule has an entry, whether it declares a token, whether the slots the token requires are present. Whether an enumeration is TRUE, whether a residual is honest, and whether a rule was written down at all are a reader's judgement — the deliverable is a RECORD, not a check (R-crc-10).

#### Scenario: An entry declares a closed outcome

- **WHEN** a Mechanism entry carries `Closure: DERIVED` or `Closure: SOURCED` and no residual slots
- **THEN** the rule's domain is ACCOUNTED as CLOSED; a residual slot on such an entry is MALFORMED naming the line

#### Scenario: An entry declares an open domain honestly

- **WHEN** a Mechanism entry carries `Closure: BOUNDED` with both `Residual kind:` and `Residual method:` present and non-empty
- **THEN** the rule's domain is ACCOUNTED as OPEN-DECLARED in its two slots — the origin every downstream reader reads (the maturity rung surfaces it, per `orbit-run-summary-emit`'s `Named-mode explore recommendation by maturity`; propose carries it into spec text, per `orbit-propose-modifications`' `Mechanism section consumption`) — never withheld on, never blocking

#### Scenario: A blank cheque is not accounted

- **WHEN** a Mechanism entry carries `Closure: BOUNDED` and either residual slot is absent or empty
- **THEN** the domain is OPEN, MALFORMED naming the line; "there may be others" in prose does not substitute for the slots

#### Scenario: Entry boundaries and non-entries

- **WHEN** the Mechanism section holds an H3 `### D-x-1 — …`, a `### Case 2 — …`, an H3 `### The reframing`, and a fenced block containing `### D-x-9`
- **THEN** exactly one entry (`D-x-1`) and one case are recognised; the prose H3 and the fenced lookalike are neither; `D-x-1`'s entry ends at the next H1–H3 heading

#### Scenario: Move lines are exhaustive and unique

- **WHEN** an entry's `Moves:` block omits a move or lists one twice
- **THEN** the entry is MALFORMED naming the line; a disposition of `not applied — <reason>` satisfies any move except that the `Domain:` table and `Closure:` token can never be dispositioned away

### Requirement: Concluded exploration outcome

An exploration MAY conclude in nothing, and the record SHALL say so in TWO engine-observable tokens, both written by the explore body on the USER'S declared word — recommend, never infer (the arc's rules of engagement); conclude is NOT a consent-marked seam: no gate, no prompt, no `consent` field on the explore emit, and no new command:

1. ONE Decisions entry — what was decided, WHY nothing is built — carrying `Kind: scope` and a `Re-entry: <what would reopen it>` slot (the owner of the trigger; exactly one LIVE entry — `Disposition:` live or absent — carries the slot).
2. The status header flips to the fixed token `> **Status**: concluded <YYYY-MM-DD>.` (the pointer).

Nothing is written to `.openspec.yaml`: the change-metadata helpers' schema STRIPS unknown keys at every level (measured, 2026-09-25), so a metadata token could not survive the body's own write path. The `architecture:` citation is KEPT unchanged — it is what locates the directory whose header a stage-state reader will read.

Both land BEFORE the final boundary emit, so the emit's engine-computed recommendation is composed from the concluded file. The staging directory STAYS IN PLACE: a conclusion carries a standing re-entry trigger, which is the program layer's Considered & out shape, and the orientation surface renders a workstream's next line from the trail in ITS directory — moving it would leave the conclusion with no surface to render on.

**Owned, since shipped**: the stage-state reader reads the header token from the staging directory the kept citation locates and observes a stage cited only by a concluded exploration as `concluded` (`orbit-architecture-engine`'s `Computed stage state with completion-as-ratification`); the orientation row's next line renders the concluded rung from the trail's terminal emit (`orbit-orientation`'s `Next-recommendation sourcing is time-shifted, never live`); and `/orbit:propose <name>` refuses a concluded exploration, naming its `Re-entry:` slot (`orbit-propose-modifications`' `Consume mode when staging directory exists`). None of the three is a limit of concluding; each is named here so a reader of the conclude flow knows who owns the behaviour the conclusion depends on.

#### Scenario: The user concludes an exploration

- **WHEN** the user declares in a named explore session that nothing will be built
- **THEN** the body sweeps, writes the CONCLUDED entry with its `Re-entry:` slot, flips the header token, and THEN fires the boundary emit; the directory is not moved and no metadata is written

#### Scenario: A conclusion is user-declared, never inferred

- **WHEN** the AI judges that an exploration should stop and the user has not said so
- **THEN** the AI recommends concluding and writes nothing; the record exists only on the user's word

#### Scenario: Reopening is the inverse edit, recorded

- **WHEN** a concluded exploration is reopened on the user's word
- **THEN** the header returns to `exploring`; a dated Decisions entry records why (the trigger fired, or a new reason); the prior CONCLUDED entry gains `Disposition: superseded <the reopening entry's ID>`, so its `Re-entry:` slot is no longer the live one; then a boundary emit

#### Scenario: A reopened exploration concludes again

- **WHEN** an exploration that was concluded and reopened is concluded a second time
- **THEN** a NEW CONCLUDED entry carries the live `Re-entry:` slot; the earlier one stays as superseded history; the header token flips again; exactly one live entry carries the slot at every point in the cycle

### Requirement: Decision-writing discipline

The system SHALL tell the AI when to write each decision record (`orbit-decision-records`) by a fifth execution
discipline, DECISION-WRITING, carried in two halves (`reduce-orbit-phase1`'s R-rop-3 and R-rop-17): its BASIC CONTENT,
the fifth bullet of every generated workflow body's disciplines epitome, carried byte-equal by each; and its RULE, one
bullet whose label line is followed by five labelled sub-bullets (before asking, acting without asking, after a call,
not a stop, where records go), carried byte-equal by the `references/decision-records.md` each of those skills ships
(`Decision-record reference ships beside the statement`). The basic content:

```
- **Decision-writing (call-time)**: run `orbit decisions status --json` at each command's first step and after this session edits `orbit/config.yaml` (or `.yml`). On `write: true`, follow `references/decision-records.md` for the rest of the command. On `write: false`, write no new ledger entry or stop record; still write a resolution answering a stop already in the trail or a replacement fixing a record there (read that reference first).
```

(Shortened at `reduce-orbit-phase2`'s `cut-explore-onboard`, D-inv-2, its branches and link unchanged.) It names the moment, the command, the usual result and the link, so an orbit command's result picks the branch, never
the agent's judgement (R-rop-4): `orbit decisions status` (`orbit-decision-records`' `orbit decisions status says
whether decision records are written`) reports `write: false` at the defaults, and the rule is then read only by a
session that answers or fixes a record already in its trail. On `write: false` the AI writes no NEW ledger entry or stop
record, but a record that answers or fixes one already in the trail is written whatever the result: a resolution
answering a stop already there (one written while a reader was on, or a `tripwire` stop orbit wrote), and a replacement
fixing a record a reading found wanting, since records written before this rule, or while a setting was on, are still
selected and read at the defaults (`orbit-decision-records`' `The reading step's brief is rendered by orbit`). Turning
the last reader off therefore strands no stop, and a reading finding is fixed at the defaults as before. The moments at
which a session's result can differ from the settings it works under:

| member | covered by |
|---|---|
| a command starts — typed, chained, or loaded mid-conversation | its first step runs the call, before any call or question the rule covers, and the result governs that command |
| the session itself edits the project config (`orbit/config.yaml` or `.yml`) | the call is run again after the edit |
| a compaction between commands | covered: the next command's first step runs the call |
| a dispatched worker (a fresh reviewer, a blind pair's fresh half) | its own command, so its own first call |
| a settings edit made outside the session while one command runs, or a compaction during one command | not covered — the named limit below |
| a record already in the trail awaits an answer or a fix | written whatever the result, so no result leaves it stranded |

Named limit — each command's start and the session's own edits are enumerable, but edits made from outside it, and a
result a compaction drops mid-command, are not.

Residual kind: a change to the project config made outside the session while one command runs (by the user's hand, another tool, a branch switch), or a result a compaction drops before the command ends

Residual method: the next command's first call reads the settings afresh; a review of a trail showing records missing under a reader, or written with none, finds one after the fact

The rule — the restructure `tighten-bodies` (`reduce-orbit-phase1`, R-rop-7) gave it, every clause, gloss and area
name of the one-paragraph form kept except its opening clause, "under every setting", which `records-by-setting`
replaced by the condition the basic content reads:

```
- **Decision-writing (call-time)**: when `orbit decisions status` reports `write: true`, keep a record of each call and each stop without changing what the user sees or is asked. What each record carries — its fields, its citations and the plain-language rule, with an example of each — is in `references/decision-records.md`, beside this skill; a refused record names the field to fix.
  - *Before asking*: BEFORE asking the user a question that a stop condition describes — `security-unprecedented` (a security-relevant call with nothing approved to rely on), `user-facing-uncovered` (an end-user-visible call no ratified goal covers), `ruling-amendment` (amending a ratified ruling or goal), `outward-act` (an outward or irreversible act the settings do not grant), `unresolvable-critical` (a CRITICAL review finding no edit inside the change resolves) — write a stop record (`orbit emit stop`), then ask exactly as you would have; with the user's answer, write a resolution naming that stop (`orbit emit resolution`).
  - *Acting without asking*: when `ruling-amendment`, `outward-act` or `unresolvable-critical` describes an act you take without asking — the user directed it (they told you to amend a ruling), or no flow asks — write its stop record before the act, then, when the user directed it, a resolution naming that stop whose answer is their direction, and otherwise leave the stop open.
  - *After a call*: AFTER any call that falls in a ledger area — however you reached it: without asking, after a question no condition describes, or with the user's answer to a stop — `user-sees-or-does`, `defaults`, `when-things-go-wrong`, `user-data`, `things-others-build-on`, `docs`, `who-can-get-in`, `secrets`, `network-exposure`, `trusting-input`, `new-dependencies`, `permissions-and-sandboxing`, `encryption`, `personal-data-and-privacy`, `cost`, `licensing`, `accessibility`, `performance-user-feels` — write a ledger entry (`orbit emit ledger`) citing what it relies on; when `security-unprecedented` or `user-facing-uncovered` describes the call, by its own gloss above, the entry cites nothing and names that stop: the one you asked at, or, where you would not have asked, one you write first — ask nothing and leave that stop open.
  - *Not a stop*: a designed prompt — a consent prompt, an inflection prompt (at a gate, or at a base-fingerprint divergence), a walk's closure prompt — is a seam, not a stop, and writes nothing, unless a stop condition also describes it: then write the stop record first and fire the prompt as designed. A question no condition describes writes nothing, nor does a call in no area.
  - *Where records go*: a record names the work it belongs to (`--change <name>` for a change or a named exploration, or `--doc <doc>` in an architect session); in a session with neither (a project-wide run, an unnamed exploration), or on an archived change (orbit writes no record to its trail), write no record, never attaching it to other work.
```

The two fences are the owners. A generated skill cannot read this spec, so the rule its reference carries names the stop
conditions and ledger areas themselves; the ids are those `orbit-decision-records` defines (its event table's five conditions a
payload may raise, and `The ledger's eighteen areas`), composed in code from the same lists the write gate checks, and
a parity test holds each composed half equal to its fence. The moments the rule names, and what each writes while
`orbit decisions status` reports `write: true`:

| moment | writes |
|---|---|
| the AI is about to ask the user a question a stop condition describes | a stop record, then the question, asked exactly as without the record |
| the user answers that question | a resolution naming the stop |
| an act `ruling-amendment`, `outward-act` or `unresolvable-critical` describes, taken without asking — the user directed it, or no flow asks | a stop record before the act; when the user directed it, a resolution naming the stop whose answer is that direction; otherwise the stop stays OPEN |
| a call in a ledger area that neither `security-unprecedented` (a security-relevant call with nothing approved to rely on) nor `user-facing-uncovered` (an end-user-visible call no ratified goal covers) describes, however it was reached (without asking, after a question no condition describes, or with the user's answer to a stop) | a ledger entry citing what it relies on |
| a call in a ledger area one of those two conditions describes, each by its own gloss, put to the user as a question | a stop record of that condition, then the question, then, after the answer, the resolution and the ledger entry citing nothing and naming the stop |
| a call in a ledger area one of those two conditions describes, made without asking (where today's flow asks nothing) | a stop record of that condition, then the ledger entry citing nothing and naming it; nothing is asked, and the stop stays OPEN — no resolution answers it |
| a designed prompt — a consent prompt, an inflection prompt (at a gate, or at a base-fingerprint divergence), a walk's closure prompt — that no stop condition describes | nothing: a designed seam is not a stop |
| a designed prompt a stop condition also describes (a gate's inflection prompt over a CRITICAL finding no edit inside the change resolves: `unresolvable-critical`) | a stop record, then the prompt as designed; with the user's answer, the resolution naming the stop |
| a question no condition describes | nothing for the question itself; a call it leads to is a call row |
| a call in no ledger area | nothing |
| any moment in a session with no change and no architecture doc (a project-wide audit-drift run, an unnamed exploration, an onboard read), or on an archived change (an address-reviews walk of its trail) | nothing: decision records have no project-wide home (`orbit-decision-records`' `Where decision records are kept`), the emit surface writes none to an archived change's trail (a decision is recorded while the work is live), and a record is never attached to work it does not belong to |
| a `tripwire` stop | nothing from the AI: orbit raises it (stage `tripwires` of `automate-dev-flow`), and a payload naming it is refused |

The table is closed by derivation: a moment is either a question for the user — a stop condition, a seam no condition
describes, a seam one does, or neither — or an act a directly raised condition describes, taken with no question (the
user directed it, or no flow asks), or a call the AI makes, however it was reached (without asking, after a question no condition describes, or with
the user's answer to a stop) — in an area neither ledger condition describes, in an area
one does (asked, or not asked), or in none — and every branch is a row; a moment in a session with no home for a
record — no change and no doc, or an archived change — is its own row whatever its branch. The two ledger conditions
are read each by its own gloss, as R-adf-3 rules them: an end-user-visible call that a requirement supports but no
ratified goal covers is `user-facing-uncovered`, and its entry cites nothing and names that stop. While `orbit decisions status` reports `write:
false` — at the defaults — the AI writes no new record at any of these moments, and they go unrecorded by design (a
resolution answering a stop already in the trail is still written)
(`orbit-decision-records`' `Decision records are written when a setting reads them`). While it reports `write: true`,
the discipline changes nothing the user sees or is asked: a stop record keeps the moment and halts nothing unless a
setting says so, and an OPEN stop — one written where today's flow asks nothing — is expected: it marks a moment a
later setting may halt on. Named limit — a moment in a session
with no change and no doc, or on an archived change, goes unrecorded, and nothing tells the user so. Whether a moment
WAS recorded is a reader's judgement, graded at `automate-dev-flow`'s first-run (G2, G4): orbit checks a record's form
when it is written, never that a record was owed.

#### Scenario: Every workflow body carries the basic content

- **WHEN** each generated workflow skill that carries a disciplines epitome is generated
- **THEN** its epitome carries the basic content byte-equal to its fence, as its fifth bullet after no-chaining, and no
  body carries the rule's fence

#### Scenario: At the defaults the body directs no record

- **WHEN** a generated body is read in a project that sets no `chain`, `signoff` or `tripwires` key
- **THEN** `orbit decisions status --json` reports `write: false`, and the basic content the body carries says that on
  `write: false` no new ledger entry or stop record is written

#### Scenario: A stop already in the trail is answered at the defaults

- **WHEN** a stop record written while `chain.review: true` was set is still open, the session turns chaining off and
  runs `orbit decisions status` again, which reports `write: false`, and the user then answers the stop's question
- **THEN** the AI writes a resolution naming that stop, and the stop is closed

#### Scenario: A reading finding is fixed at the defaults

- **WHEN** at the defaults a system review's reading step finds a ledger entry written before this rule unclear, and the
  walk resolves the finding
- **THEN** the walk writes a replacement of that entry, as `orbit-decision-records`' `A record is fixed by a replacement,
  never edited` says, and writes no new ledger entry

#### Scenario: The shortened basic content keeps its three branches

- **WHEN** the basic content is read
- **THEN** it carries the moment with the config re-run, the `orbit decisions status --json` call, the `write: true`
  branch with its read of `references/decision-records.md`, and the `write: false` branch with the two records it still
  writes (a resolution answering a stop already in the trail, a replacement fixing a record there) and its read of that
  reference

#### Scenario: The basic content names when the command runs

- **WHEN** the basic content is read
- **THEN** it names each command's first step, and an edit of the project config (`orbit/config.yaml` or `.yml`) by
  the session, as the moments `orbit decisions status` runs, and says the result governs the rest of the command

#### Scenario: The statement is composed from the write gate's lists

- **WHEN** the composed rule is read
- **THEN** it names every stop condition a payload may raise and every ledger area, in the lists' order, and does not
  name `tripwire`; a parity test holds it equal to this fence

#### Scenario: A stop record precedes the question it keeps

- **WHEN** while `orbit decisions status` reports `write: true`, the AI is about to ask the user whether to amend a ratified ruling
- **THEN** it writes a stop record of condition `ruling-amendment` first, then asks exactly as it would have, and on
  the user's answer writes a resolution naming that stop

#### Scenario: A call put to the user leaves all three records

- **WHEN** while `orbit decisions status` reports `write: true`, the AI is about to ask the user how to handle a security-relevant call with nothing
  approved to rely on
- **THEN** it writes a stop record of condition `security-unprecedented`, asks exactly as it would have, writes a
  resolution naming that stop with the user's answer, and, once it makes the call, a ledger entry whose `raised_stop`
  names that stop

#### Scenario: A call relying on nothing, made without asking, names an open stop

- **WHEN** while `orbit decisions status` reports `write: true`, the AI picks a default that a spec requirement supports but no ratified
  goal covers, where today's flow asks nothing
- **THEN** it writes a stop record of condition `user-facing-uncovered`, then a ledger entry with `relies_on: []`
  whose `raised_stop` names that stop; it asks the user nothing, and no resolution is written

#### Scenario: A session with no change and no doc writes no record

- **WHEN** during a project-wide `/orbit:audit-drift` run the AI is about to ask the user a question a stop condition
  describes
- **THEN** it writes no decision record and asks exactly as it would have

#### Scenario: An act the user directed writes its stop and its resolution

- **WHEN** while `orbit decisions status` reports `write: true`, the user tells the AI to amend a ratified ruling, and the AI amends it without asking
  anything
- **THEN** it writes a stop record of condition `ruling-amendment` before the amendment, and a resolution naming that
  stop whose answer is the user's direction

#### Scenario: A walk of an archived change writes no record

- **WHEN** during `/orbit:address-reviews` on an archived change the AI makes a call in a ledger area
- **THEN** it writes no decision record: the emit surface writes none to an archived change's trail

#### Scenario: A call after a clarifying question writes its ledger entry

- **WHEN** while `orbit decisions status` reports `write: true`, the AI asks the user a clarifying question no stop condition describes, then makes a
  call in a ledger area that something approved covers
- **THEN** it writes a ledger entry citing what the call relies on, and no stop record

#### Scenario: A seam prompt writes nothing

- **WHEN** the AI asks the user for consent at a consent-marked seam, or fires a gate's inflection prompt, and no stop
  condition describes the prompt
- **THEN** no decision record is written: the prompt is a seam, not a stop

#### Scenario: A seam a stop condition describes writes its stop first

- **WHEN** while `orbit decisions status` reports `write: true`, a gate's inflection prompt is about to fire over a CRITICAL review finding no edit inside
  the change resolves
- **THEN** the AI writes a stop record of condition `unresolvable-critical`, fires the prompt exactly as designed,
  and on the user's answer writes a resolution naming that stop

#### Scenario: The labelled form keeps every clause

- **WHEN** the rule is compared with its one-paragraph form before `tighten-bodies`
- **THEN** every stop condition with its gloss, every ledger area, every command and every clause of the earlier form
  is in it but the opening "under every setting", replaced by "when `orbit decisions status` reports `write: true`";
  only the connecting words, the place of the reference pointer and that one clause differ, and a test holds each
  clause and names the replacement

### Requirement: Decision-record reference ships beside the statement

Every generated workflow skill whose epitome carries the decision-writing basic content SHALL ship the reference
`references/decision-records.md`, one constant shared by every such skill, so that the basic content's pointer names a
file the installed skill holds. The reference opens with one sentence saying it is read when `orbit decisions status`
reports `write: true`, or when a record already in the trail is answered or fixed, that its first section says WHEN to
write a record and the rest WHAT each one holds, and that on `write: false` that section's `write: true` condition does
not cover such an answer or fix, which follows the record's own section and `Fixing a record`; its first
section, `## When to write a record`, carries the decision-writing RULE byte-equal to `Decision-writing discipline`'s
rule fence. It then says, for each of the three records (`orbit-decision-records`):

- the command and the payload form: a JSON file passed with `--payload <file>`, carrying `model` (a model id or
  `null`) and the work it belongs to given as `--change <name>` or `--doc <doc>`;
- its fields, composed in code from `DECISION_PAYLOAD_FIELDS`, each with the form the write gate accepts;
- for a ledger entry, the citation kinds of `relies_on`, composed from the write gate's citation shapes, and the
  `[]`-with-`raised_stop` form;
- the plain-language rule: the fields `orbit-decision-records` binds as plain (`decided`, `alternatives`,
  `why`, `about`, `question`, `answer`, `effect`, composed from that requirement's table) are written for a reader who knows only the program's architecture doc, and any other
  term the record uses is defined in `defines`;
- one example payload per record, a fenced `json` block under that record's heading, which a test submits unchanged
  through the record's `orbit emit` command, in a disposable project seeded with what the example cites (the stop a
  resolution or ledger entry names, the requirement or ruling it relies on), and which the gate accepts.

The reference documents no emit schema block and carries no `json example` block, so it is outside the set
`orbit-emit-composition`'s `Payload schema references are proven by execution` counts and seeds; its examples are
executed by this requirement's own test.

The reference holds both halves of what the body leaves to it: when to write a record (the rule) and what a record
holds; the body's basic content says only when to read it.

#### Scenario: The reference carries the rule whole

- **WHEN** the reference is read
- **THEN** its first section, `## When to write a record`, carries the decision-writing rule byte-equal to
  `Decision-writing discipline`'s rule fence, and its Contents list names that section first

#### Scenario: The reference lets an answer or a fix through at write: false

- **WHEN** the reference's opening sentence is read
- **THEN** it says the reference is also read when a record already in the trail is answered or fixed, and that on
  `write: false` the rule section's `write: true` condition does not cover such an answer or fix, which follows the
  record's own section and `Fixing a record`

#### Scenario: Every skill carrying the basic content ships the reference

- **WHEN** the generated workflow skills are generated
- **THEN** every skill whose epitome carries the decision-writing basic content ships `references/decision-records.md`,
  byte-equal across them, and no other skill ships it

#### Scenario: The reference's fields are the write gate's

- **WHEN** the reference is read
- **THEN** it names, for each record, every field `DECISION_PAYLOAD_FIELDS` lists for that command and no other besides `model`, and
  every citation kind the write gate accepts

#### Scenario: Each example passes the write gate

- **WHEN** each example payload in the reference is submitted through its `orbit emit` command, in a disposable
  project seeded with what it cites
- **THEN** the gate accepts it and writes the record

### Requirement: A chain treats each prompt by its kind

A command the AI runs because the `chain` object allowed it SHALL treat each prompt its body can put to the user by the
prompt's kind: a TARGET prompt (which change, which mode) does not fire, because the next command names both; a
ROUTINE confirmation — a prompt whose body marks a default and whose default sends nothing outside the project — is
answered with that default, and the command's run summary records it as one sentence in its `final_assessment`:
`The chain took the default: <prompt> — <answer>.`; every other prompt is a DECISION, which stops the chain: the AI asks
it exactly as on an arrival the user typed, the chain does not continue after it, and the AI states in one line that the
chain stopped at it. A prompt that would leave unfinished work behind is a decision whatever default it marks, and so
is every anomaly prompt (a gate inflection, a base-fingerprint check, a critical audit). The prompts of the four
commands a chain can arrive at, `orbit-review`, `orbit-address-reviews`, `orbit-apply-change` and
`orbit-archive-change`:

| prompt | kind |
|---|---|
| review: which change — or, in architecture mode, which doc — when none is named | target: does not fire (a chain names a change, never architecture mode) |
| review: which mode, when `--as` is not given and `tasks.md` is missing, mixed or ambiguous | target: does not fire |
| review: which change, in the external handoff, when none is named or the name is ambiguous | target: does not fire |
| review: the external return the user pastes back | not a prompt: the `chain` object refuses the command with `needs-user` before it runs |
| address-reviews: triage scoping the user's reply leaves unsettled (default: walk all) | routine: walks all, recorded |
| address-reviews: a half-landed pair, stop or walk now | decision: stops |
| address-reviews: a decision-lane finding (briefing, ratification, closure prompt) | decision: stops |
| address-reviews: an unresolvable finding's alternatives to filing a task (convert to `@todo`, or escalate) | decision: stops |
| apply: which change, when none is named or it is ambiguous | target: does not fire |
| apply: the consent prompt | not a prompt on an arrival the `chain` object allowed: the arrival is granted, records `setting`, and the prompt does not fire (`orbit-lifecycle-consent`) |
| apply: the gate inflection at a `blocked-by-gate` entry | decision: stops |
| apply: a pause — an unclear task, a design issue the work reveals, an error or a blocker | decision: stops |
| archive: which change, when none is named | target: does not fire |
| archive: the consent prompt | not a prompt on an arrival the `chain` object allowed: the arrival is granted, records `setting`, and the prompt does not fire (`orbit-lifecycle-consent`) |
| archive: unaddressed `@review:` markers (address now, convert to `@todo:`, or proceed) | decision: stops |
| archive: incomplete artifacts | decision: stops |
| archive: incomplete tasks | decision: stops |
| archive: a user-validation task line the closure cannot dispose of (repair `tasks.md`, or abort) | decision: stops |
| archive: the sign-off over the saved brief, under `signoff: change` (sign off, or decline) | decision: stops |
| archive: the sync assessment (default: Sync now when deltas need syncing; Archive now when they are already synced) | routine: takes the marked default, recorded |
| archive: the gate inflection | decision: stops |
| archive: the base-fingerprint check, unverified or diverged | decision: stops |
| archive: critical audit findings | decision: stops |

On any arrival the user typed, every prompt fires exactly as without the `chain` setting. The list is a named limit —
Residual kind: a question a chained body asks in prose that matches neither pattern of Case 1. Residual method: D-sc-13's
test over the generated bodies, apply's and archive's among them, and a fixture chain run through each granted command, any turn that ends awaiting the
user without a listed prompt being the missed member. (Case 1 and D-sc-13 are the stage exploration's, archived with
this change: the two patterns are the `AskUserQuestion` sites and the prose asks of the pause pattern, and D-sc-13's
test is `Each chained prompt states its kind`.)

#### Scenario: A routine scoping prompt takes its default

- **WHEN** `/orbit:address-reviews <change>` runs because the `chain` object allowed it, and triage would ask how much
  to walk
- **THEN** no prompt fires, every finding is walked, and the walk's `final_assessment` carries
  `The chain took the default: triage scoping — walk all.`

#### Scenario: A decision-lane finding stops the chain

- **WHEN** a chained walk reaches a finding in the decision lane
- **THEN** the AI briefs it and waits for the user exactly as on a typed walk, and after the walk ends it runs no next
  command, stating that the chain stopped at a decision

#### Scenario: A typed arrival asks every prompt

- **WHEN** the user types `/orbit:address-reviews <change>` under a `chain` setting that grants `address-reviews`
- **THEN** triage scoping asks as it does today, and no default is taken

#### Scenario: A chained archive takes the sync default

- **WHEN** `/orbit:archive <change>` runs because the `chain` object allowed it and its deltas need syncing
- **THEN** no sync prompt fires, the deltas are synced, and the archive's `final_assessment` carries
  `The chain took the default: sync assessment — Sync now.`

#### Scenario: A pause in a chained apply stops the chain

- **WHEN** apply runs because the `chain` object allowed it and a task turns out unclear
- **THEN** the AI asks as on a typed apply, and after apply ends it runs no next command, stating that the chain
  stopped at a decision

#### Scenario: Unaddressed markers stop a chained archive

- **WHEN** a chained archive's marker scan finds `@review:` markers in the change
- **THEN** the marker prompt is asked exactly as on a typed archive

#### Scenario: The sign-off stops a chained archive

- **WHEN** `/orbit:archive <change>` runs because the `chain` object allowed it, under `signoff: change`, and the hold
  reports the change unsigned
- **THEN** the saved brief is shown and the sign-off is asked exactly as on a typed archive, and after the archive ends
  the AI runs no next command, stating that the chain stopped at a decision

### Requirement: Each chained prompt states its kind

Each prompt that `A chain treats each prompt by its kind` lists SHALL carry, at its site in the generated body or
reference, a tag naming its kind in the form `(chain: target)`, `(chain: routine, default: <option>)` or
`(chain: decision)`; a line that names `AskUserQuestion` or the pause pattern without asking anything (a mention), and
the list's not-a-prompt rows, carry `(chain: not a prompt)`. A test over the generated `orbit-review`,
`orbit-address-reviews`, `orbit-apply-change` and `orbit-archive-change` bodies and their references SHALL fail on an `AskUserQuestion` site, or a prose ask matching
the pause pattern (pause, wait for guidance, ask for clarification), that carries no tag, and on a tagged site whose
prompt the requirement's list does not name. The tag is
read only on an arrival the `chain` object allowed; on every other arrival it changes nothing the AI does (G0, as
R-adf-12 words it). The sites are found by two patterns — a named limit: Residual kind: a question a chained body asks
in prose that neither pattern matches. Residual method: the stage's fixture chain, where a turn ending on the user
without a tagged prompt is the missed member.

#### Scenario: An untagged prompt fails the test

- **WHEN** a template edit adds an `AskUserQuestion` to the address-reviews body with no `(chain: …)` tag
- **THEN** the test fails naming the site

#### Scenario: A tag the list does not name fails the test

- **WHEN** a review reference carries `(chain: routine, default: proceed)` at a prompt the requirement's list does not name
- **THEN** the test fails naming the tag

#### Scenario: The apply and archive bodies are scanned

- **WHEN** a template edit adds an untagged `AskUserQuestion` to the archive body
- **THEN** the test fails naming the site, as it does for the review and address-reviews bodies

### Requirement: The commit step closes each carrying body

Each CARRYING body, a generated workflow body the table below marks yes, SHALL close with the commit step, carried in
two halves (`reduce-orbit-phase1`'s R-rop-3): its BASIC CONTENT — when it runs, the command, the usual result and the
link to its reference file — composed once in code (`COMMIT_STEP_BASIC`) and carried byte-equal by each carrying body;
and the full step, composed once in code (`COMMIT_STEP`) and carried byte-equal in each carrying skill's
`references/commit-step.md`, which the basic content tells the agent to read and follow, from the record it already
has, on any result but `off` (a non-zero exit included). What the step does is the same whichever half states it. The step runs `orbit pr commit <change-name> --json` in the session the command
was invoked in, after the command's run summary is written and BEFORE the position readout, so its lines precede the
readout and the eligibility line that end the turn, and the chain end step (`No-chaining contract`) still follows
them. With no change target (an architecture-mode review, a `--doc` walk, a project-wide walk) the step does nothing
and calls nothing, as the chain end step does. When the invocation's PR layer has already stopped (an earlier `orbit pr`
call exited non-zero, or a step it printed failed: `select` or `publish` at propose or ff, the `tail` at archive), the
step calls nothing and prints nothing, because the consumption table's failure row runs no later PR step, and that
failure's line stays the recovery. It acts on the record by `orbit-pr-lifecycle`'s consumption table
(`PR actions are workflow-body choreography (zero engine git)`). On `off` it prints nothing and runs nothing. On `skip`
it writes one line from the reason. On `proceed` it runs the printed segment, if any: when the segment's inputs name
`<message-file>`, it first writes the commit message (one line naming the command, the change and what the session
did) to a file OUTSIDE the working tree (the OS temp directory), which it keeps until every printed step has run; it
runs the printed steps in order, and names, in one line, each path `observations.untracked` lists. With `degraded: "pr"`
it writes one line saying the push was dropped, whether or not a segment printed. On a non-zero exit it reports the
error verbatim and runs nothing. What it may commit, and to which
branch, is `orbit-pr-lifecycle`'s `` `orbit pr commit` computes the closing commit step ``; what grants it is that
capability's `The commit and push settings`. A worker the session dispatched (a fresh reviewer, a blind pair's fresh
half) persists its pass and returns, and never runs the step. The bodies, SOURCED from the workflow templates under
`src/core/templates/workflows/`:

| body | carries the step |
|---|---|
| propose, ff | yes: after the completion emit and `publish`'s record segment, before the position readout; not after a failed `select` or `publish` step |
| apply | yes: at the session's close, before the position readout, not at each chunk boundary |
| review | yes: in the invoking session, before the position readout; with no change target it does nothing |
| address-reviews | yes: before the position readout; with no change target it does nothing |
| archive | yes: after the PR-attached tail and before the completion readout, not after a failed `tail` step; the tail commits its enumerated scope, and under `commit: true` the step commits the rest in a second commit, so the tail's unrelated-paths guarantee (`orbit-archive-modifications`' `PR-attached archive tail`) holds for the tail's own commit |
| new, continue | no: never attached (`orbit-pr-lifecycle`'s `PR entry points`) |
| architect, audit-drift | no: no change target |
| sync-specs | no: it writes no run record; its writes ride the next carrying body's commit |
| verify | no: a system review's Pass 0 runs it inside the review's own session, where a commit would land mid-review; its run summary rides the next carrying body's commit |
| explore | no: a staging exploration is never attached, and an exploration resumed in a change's directory leaves its writes to the next carrying body's commit |
| onboard | no: it writes nothing |

(`feedback` is not generated, and `pr-choreography` is text propose and ff share, not a body.) At the defaults (neither
setting granted) the step's one act is that read-only call: the record is `off`, and the basic content handles it: the
body prints nothing and runs nothing (G0, as R-adf-12 words it). Named limits: an apply session's work stays uncommitted until the session closes,
however many chunks it completes; and the writes of sync-specs, verify and explore wait for the next
carrying body.

#### Scenario: At the defaults the step prints nothing

- **WHEN** a carrying body closes in a project that sets neither `commit` nor `push`
- **THEN** `orbit pr commit` prints `off`, the body prints nothing about it, and the turn ends as it did before the step
  existed

#### Scenario: The step commits before the chain read

- **WHEN** `commit: true` is set and an attached change's walk closes with its edits uncommitted
- **THEN** the step commits them before the chain end step reads the `chain` object

#### Scenario: A dispatched worker never commits

- **WHEN** a fresh reviewer dispatched by `/orbit:review --fresh` persists its pass under `commit: true`
- **THEN** the worker runs no commit step; the invoking session's step commits the pass

#### Scenario: The archive's second commit carries what the tail left

- **WHEN** an attached change archives under `commit: true` with an unrelated tracked edit in the tree
- **THEN** the tail's commit leaves the edit out, as `orbit-archive-modifications` promises, and the step after it
  commits the edit; without the setting the edit stays uncommitted, as today

#### Scenario: A stopped PR layer runs no commit step

- **WHEN** `commit: true` is set and propose's `publish` `open` step fails, or archive's `tail` step fails
- **THEN** the step calls nothing and prints nothing, so the failure line's recovery (at propose, ending in the record
  segment's `git commit --only`) runs as printed

#### Scenario: A walk with no change target calls nothing

- **WHEN** `/orbit:address-reviews --doc <doc>` closes under `commit: true`
- **THEN** the step does nothing and `orbit pr commit` is not called

#### Scenario: The step's lines precede the readout

- **WHEN** a carrying body closes under `commit: true` and the step names an untracked file it committed
- **THEN** that line prints before the position readout and the eligibility line

#### Scenario: Every carrying body carries the step byte-equal

- **WHEN** the workflow skills are generated
- **THEN** each body the table marks yes carries `COMMIT_STEP_BASIC` byte-equal and its skill ships
  `references/commit-step.md` holding `COMMIT_STEP` byte-equal; no body the table marks no carries either, and no
  other skill ships the file

#### Scenario: At the defaults the basic content handles the record

- **WHEN** a carrying body is generated
- **THEN** its commit step's basic content handles the `off` record itself, printing nothing and running nothing, and names
  `references/commit-step.md` only for the other results

### Requirement: Restated Guardrails lines are removed from orbit-modified bodies

The system SHALL remove from an orbit-modified body's upstream `**Guardrails**` list, explore's excepted
(`orbit-explore-modifications`' `Upstream explore stance preserved` names its lines), each line that a step line of the
same body states with nothing added — no timing, scope or case of its own — and SHALL keep every other line; the
heading goes when no line is left. This requirement is the named edit `Generated-file disposition` asks of a change to
an upstream portion: each removed line is named below with the step that states it, and a test holds the step line
present. The lines it covers, from the bodies generated at `a5ba0f0c`:

| member | covered by |
|---|---|
| apply-change: "Keep going through tasks until done or blocked" | removed — step 6, "Implement tasks (loop until done or blocked)", and "Continue to next task" |
| apply-change: "Always read context files before starting (from the apply instructions output)" | removed — step 4, "Read every file path listed under `contextFiles` from the apply instructions output" |
| apply-change: "If task is ambiguous, pause and ask before implementing (chain: decision)" | kept — adds "before implementing" |
| apply-change: "If implementation reveals issues, pause and suggest artifact updates (chain: decision)" | removed — step 6's pause list, "Implementation reveals a design issue → suggest updating artifacts", under its `(chain: decision)` tag |
| apply-change: "Keep code changes minimal and scoped to each task" | kept — adds "scoped to each task" |
| apply-change: "Update task checkbox immediately after completing each task" | removed — step 6, "Mark task complete in the tasks file" before "Continue to next task" |
| apply-change: "Pause on errors, blockers, or unclear requirements - don't guess (chain: decision)" | removed — step 6, "Task is unclear → ask for clarification (chain: decision)" and "Error or blocker encountered → report and wait for guidance (chain: decision)" |
| apply-change: "Use contextFiles from CLI output, don't assume specific file names" | removed — step 4, "Other schemas: follow the contextFiles from CLI output" |
| archive-change: all seven lines, and the heading | removed — steps 1 (selection), 2 (completion by `orbit status --change <name> --json`), 2 and 3 (warn, confirm, proceed), 5 (the whole directory moves), 6 (the summary), and 4 (sync through `orbit-sync-specs`; "Show a combined summary before prompting") |
| continue-change: "Create ONE artifact per invocation" | removed — step 3, "STOP after creating ONE artifact" |
| continue-change: "Always read dependency artifacts before creating a new one" | removed — step 3, "Read any completed dependency files for context" |
| continue-change: "Never skip artifacts or create out of order" | removed — step 3, "Pick the FIRST artifact with `status: "ready"`" |
| continue-change: "Use the schema's artifact sequence, don't assume specific artifact names" | removed — Artifact Creation Guidelines, "The artifact types and their purpose depend on the schema" |
| continue-change: the unclear-context, file-verification and `context`/`rules` lines | kept — no step asks outside the proposal, verifies the file, or names the `<context>`, `<rules>`, `<project_context>` blocks |
| ff-change and propose: "Create ALL artifacts needed for implementation (as defined by schema's `apply.requires`)" | removed — step 4b, until every `applyRequires` artifact is done |
| ff-change and propose: "Always read dependency artifacts before creating a new one" | removed — step 4a, "Read any completed dependency files for context", and the Artifact Creation Guidelines |
| ff-change and propose: the momentum, existing-name and file-verification lines | kept — no step states them |
| new-change: "Do NOT create any artifacts yet - just show the instructions" | kept — a prohibition no step states; steps 5 and 6 show the instructions and stop, but none says not to create an artifact |
| new-change: "Do NOT advance beyond showing the first artifact template" | removed — step 6, "STOP and wait for user direction", after step 5 shows the first artifact's template |
| new-change: "Pass --schema if using a non-default workflow" | removed — step 3, "Add `--schema <name>` only if the user requested a specific workflow" |
| new-change: the invalid-name and existing-name lines | kept — no step states them |
| sync-specs: all five lines | kept — `Generated-file disposition` classes sync-specs as upstream-verbatim, its upstream body unchanged |

The table is sourced from the `**Guardrails**` blocks of the seven bodies that carry one among the twelve
`tighten-bodies` tightens (explore's and bulk-archive's are outside it): 42 lines, 23 removed. Explore's Guardrails lines
are named instead by `orbit-explore-modifications`' `Upstream explore stance preserved` (`reduce-orbit-phase2`'s
`cut-explore-onboard`), because the opening or a stance bullet states them, not a step line; bulk-archive's left with
its body (R-rop2-11).

#### Scenario: A line a step states goes

- **WHEN** apply's body is generated
- **THEN** it carries no "Pause on errors, blockers, or unclear requirements" Guardrails line, and its step 6 still
  carries "Error or blocker encountered → report and wait for guidance (chain: decision)"

#### Scenario: A line that adds to the steps stays

- **WHEN** apply's body is generated
- **THEN** its Guardrails list still carries "If task is ambiguous, pause and ask before implementing (chain: decision)"
  and "Keep code changes minimal and scoped to each task"

#### Scenario: Archive's Guardrails heading goes with its lines

- **WHEN** archive's body is generated
- **THEN** it carries no `**Guardrails**` heading

#### Scenario: Sync-specs keeps its upstream body

- **WHEN** sync-specs' body is generated
- **THEN** its upstream portion, the `**Guardrails**` list included, is unchanged

### Requirement: Tightened bodies carry no provenance

The system SHALL keep provenance — text that records where an instruction came from rather than what to do — out of
the twelve bodies `tighten-bodies` tightens: new-change, continue-change, apply-change, ff-change, sync-specs,
archive-change, verify-change, propose, review, address-reviews, audit-drift and architect. The instruction it was attached to SHALL stay,
and text only template authors need goes to a comment beside the template literal, which is not emitted:

| member | covered by |
|---|---|
| stage tags (`D-arc Stage D2` to `D6`, `C1`, `C2`, `rc04a`, `rc10`, `rc12`) | removed with the connectors that join them; a bracket goes only when nothing else is left in it; a step's number stays |
| the `NEW` before an orbit step's number, and "(orbit named edit, per …)" | removed; the number stays, so "Step 3.2" still resolves |
| ruling and decision ids (`R-d-8`, `R-crc-6`, `D-c1-2`, `D-d2-6`, `D1`) | removed; where an id is part of a name ("R-d-8 residency sweep", "R-crc-6's three lanes"), the name stays without it, the same at every use in the body |
| mirror notes (thirteen: archive 1, verify 1, propose 5, review 3, address-reviews 2, architect 1) | removed: the sentences or clauses that say the text is a copy, name its owner, say why the copy exists, or tell authors not to edit it; every other sentence or clause of the paragraph stays, and the copied text stays byte-equal, held by its parity test |
| owning-spec citations in headings | removed; the heading's own words and number stay |
| spec citations in prose | removed when the sentence gives the same instruction without it; kept where the citation names something the agent acts on, or where a requirement asks the body to name it (`Severity ladder`'s "SHALL NAME this ladder"; `Review mode decision framework`'s "the bodies that compose briefs name it") |

**The removal unit.** A removal takes only provenance and the connectors that join it to its sentence; every other
word of the paragraph or bracket stays. A span is COVERED by these patterns when, after the mirror-note spans it holds
are taken out whole, every remaining character is a match of a token pattern or a connector:

```
CONNECTORS             whitespace, the marks — – - , ; : ( ) and the emphasis marks * and **, and the words per, see, by,
                       since, from, in, at, of, the, its, and
stage tag              D-arc(?:'s)?(?: Stage D[0-9])?  |  Stage D[0-9]  |  \bC[0-9]\b  |  \brc[0-9]{2}[a-z]?\b
NEW marker             \bNEW(?= Step )  |  orbit named edit
ruling or decision id  \bR-[a-z0-9]+-[0-9]+(?:'s)?\b  |  \bD-[a-z0-9]+-[0-9]+(?:'s)?\b  |  \bD[0-9]{1,2}\b
spec citation          `orbit-[a-z-]+`(?:'s?)?(?: (?:`[^`]+`|"[^"]+"|\*\*[^*]+\*\*)(?: requirement)?)?
mirror note            the span from the clause holding a marker to the end of its sentence, or of the bracket the
                       marker sits in; a marker is, in any case: checked mirror, mirror of, parity test, installed
                       skill, has no specs, cannot open, never edit it here, the grammar module supplies it; clauses
                       split at , ; — and brackets outside backtick spans, so a note's owner clause (", its owner",
                       "— the owner of …") goes with the marker clause it follows, and a clause before it stays; the
                       sentence's closing mark stays when text before the span remains (a colon introducing a fence)
```

The patterns decide FORM: a span they cover may still name something the agent acts on, which the prose-citation row
above keeps by judgement and a grep of the specs before each removal. The kinds were found by pattern over the
generated bodies at `a5ba0f0c` and by reading the hits; the set is BOUNDED,
and its named limit is this:

Residual kind: a provenance form outside the six above (a coined tag, an archive name, a pointer to orbit's own history), or a member of the six whose removal would take characters none of the patterns covers (an id or tag with a suffix or prefix: `R-crc-11(f)`, `rc04a's`, `D1's`, `pre-D2`)
Residual method: reading each tightened body whole after its edits, recording each find in the change's account and leaving it in place for the evaluation, and the removal test, which lists every removed span with its kind

Explore and onboard keep their own text until `reduce-orbit-phase1`'s evaluation (bulk-archive did too, until
`cut-propose-archive` retired it), and so does the disciplines epitome's opening line, which explore carries; specs keep
their own tags. Provenance in text
a body shares with a block `moved-blocks.test.ts` pins leaves the body's copy only: that copy is split from the block's
constant, and the block stays byte-equal to its record. At `a5ba0f0c` the shared texts carrying provenance are four step
headings (the commit step's, the chain end step's and the two account steps') and three paragraphs a body shares with
its run-summary reference: apply's completion-prompt override, and architect's "(Per `orbit-run-summary-emit` …)"
note and "No emit without sweep" paragraph.

#### Scenario: A stage tag leaves a heading and its number stays

- **WHEN** archive's body is generated
- **THEN** its user-validation closure heading reads "Step 3.2 — User-validation closure", with no `NEW` and no
  `(rc10)`

#### Scenario: A mirror note goes and the copy stays

- **WHEN** review's body is generated
- **THEN** no sentence before its pass-genre table says it is a CHECKED MIRROR, and the table is byte-equal to
  `Review mode decision framework`'s fence

#### Scenario: A citation a requirement asks for stays

- **WHEN** review's body assigns a severity
- **THEN** it still names `orbit-conventions`' Severity ladder, as that requirement asks

#### Scenario: An instruction beside a mirror note stays

- **WHEN** review's body is generated
- **THEN** the mirror note before its pass-genre table is gone, and "The pass genre is a record and a header word; the
  gate reads nothing of it." still stands there

#### Scenario: An id that names a thing drops at every use

- **WHEN** architect's body is generated
- **THEN** it says "residency sweep" wherever it said "R-d-8 residency sweep", and carries no `R-d-8`

### Requirement: An edit ledger holds every tightened body to its recorded text

The system SHALL hold every edit `tighten-bodies` makes to a body's instructions — in the twelve bodies it tightens,
and in explore for the shared decision-writing bullet — in an edit-ledger test (bulk-archive's recorded body, and its
pairs, left the ledger when `cut-propose-archive` retired that workflow, since no body remains to undo onto): the sha256 of each
edited body's `instructions` is recorded before the first edit, and the test lists every edit as a (before, after)
pair of one kind, checks each kind, and undoes every pair on today's body to compare with the recorded hash, first
undoing the later edits to those bodies: those a cut stage's ledger names (`A cut ledger names every body edit a cut
stage makes`), undone by that ledger's own pairs, then `records-by-setting`'s:

| member | covered by |
|---|---|
| a Guardrails line removed as restated | a pair of kind `restated`, naming the step line that states it; the test asserts that line is still in the body |
| a provenance span removed | a pair of kind `provenance`; the test asserts the removed span is COVERED by the patterns in `Tightened bodies carry no provenance` — every character a token match or a connector once its mirror-note spans are taken out — so no instruction is filed as provenance |
| an id dropped from a name | a pair of kind `provenance` at each use; the test asserts the id-bearing name occurs nowhere in the body |
| a mirror note removed | a pair of kind `provenance`; the copied text after it is held unchanged by its parity test |
| the decision-writing bullet restructured | one pair of kind `restructured`, shared by the thirteen bodies that carry it (fourteen until bulk-archive's retirement); the test asserts each clause of the one-paragraph form (the five conditions with their glosses, the eighteen areas, the three commands (`orbit emit stop`, `orbit emit resolution`, `orbit emit ledger`), the seam sentence, the record-routing sentence, the reference pointer) is in the rule, which `records-by-setting` moved to `references/decision-records.md`, its opening clause replaced as `Decision-writing discipline`'s `The labelled form keeps every clause` names |
| a `reduce-orbit-phase2` cut stage's edits | undone first, by the cut ledger's pairs in reverse order, on today's body; what remains is the body as `records-by-setting` left it |
| `records-by-setting`'s swap of the labelled bullet for its basic content | undone first in each of the thirteen bodies: the basic content is replaced by the labelled bullet as `tighten-bodies` left it (the rule with "under every setting," restored), and the pairs above are then undone as before |
| review's flag row naming its two prompt references | a pair of kind `link` |
| any edit the list misses | the undo of every pair no longer matches the recorded hash, and the test fails |

The closure is DERIVED: the reconstruction equals the recorded hash only when the pairs account for every changed
byte. Each check carries a mutation shown to make it fail. An existing test SHALL change only to follow its
instruction to the text that remains, or a requirement this change modifies, and each such edit is named in the
change's archive (RG0):

| member | covered by |
|---|---|
| `chain-prompt-tags.test.ts`' rows for apply's Guardrails lines 4 and 7 | removed: the step 6 lines that state them already have their own rows, so the instruction's home stays asserted; the row for the kept line 3 is unchanged |
| an assertion that includes a provenance string (`NEW Step`, `(rc04a)`, `D-arc Stage`, a spec citation in a heading) | keeps its instruction and drops the provenance |
| a parity test anchored on a `CHECKED MIRROR` note | takes a new anchor on the copied text itself (a heading or the fence's first line); its byte-equality assertion is unchanged |
| a test tagged to a scenario this change modifies | follows the modified scenario |
| the decision-writing parity test | follows the restructured form, the constant held byte-equal in fourteen bodies until `records-by-setting` moved it to their references |
| `skill-templates-parity.test.ts`' per-body hashes | re-recorded, as for any template edit |
| `skill-body-budget.test.ts`' ceilings | each lowered to its body's new size plus 5% as a named edit, or kept where that would exceed it; explore's line ceiling and the assertion holding it at 664 followed `reduce-orbit-phase1`'s R-rop-8 and RG3 as amended to 669, the one rise, until `cut-explore-onboard` brought explore under the 500-line limit and deleted that ceiling, so no body has a line ceiling of its own (`orbit-skill-generation`'s `Every generated skill body fits what a compaction keeps`) |
| an assertion pinning removed text that fits none of the rows above | stops the edit: it is raised, not edited to pass |

The second table is sourced from a grep of `test/` for each removed string, the strings taken from the ledger's pairs.

#### Scenario: An unlisted edit fails the ledger

- **WHEN** a word is removed from a tightened body and no pair lists it
- **THEN** the undo of every pair does not match the recorded hash, and the test fails naming the body

#### Scenario: An instruction filed as provenance fails

- **WHEN** a pair of kind `provenance` removes a span the patterns do not cover — a mirror note together with the
  instruction after it, "The pass genre is a record and a header word; the gate reads nothing of it."
- **THEN** the test fails naming the pair and the words left uncovered

#### Scenario: A sentence that only names an owner is not a note

- **WHEN** a pair of kind `provenance` removes review's instruction "The owner's ONE exemption: architecture mode keeps
  its hand-computed per-doc iteration note …", which carries no mirror-note marker
- **THEN** the test fails naming the pair and the words left uncovered

#### Scenario: A restated line needs its step line

- **WHEN** a pair of kind `restated` names a step line the body no longer carries
- **THEN** the test fails naming the pair

#### Scenario: A cut stage's edits are undone first

- **WHEN** `cut-review-walk` has moved review's VERIFICATION procedure to a reference and its pairs are in the cut ledger
- **THEN** the tighten-bodies ledger undoes the cut ledger's pairs on today's review body first, and its own reconstruction
  of review's text at `ef55ee46` still matches the recorded hash

#### Scenario: A clause dropped from the bullet fails

- **WHEN** the decision-writing rule loses a clause of its one-paragraph form
- **THEN** the test fails naming the clause

### Requirement: A cut ledger names every body edit a cut stage makes

The system SHALL hold every edit a `reduce-orbit-phase2` cut stage makes to a generated body's `instructions` in a
cut-ledger test (`test/core/templates/cut-ledger.test.ts`), so that every change is named (that program's G0): before the
stage's first edit, the sha256 of each body it will edit is recorded, and the test lists every edit as a pair of one
kind, checks each kind, and undoes every pair, in reverse order, on today's body to compare with the recorded hash. Each
cut stage appends its own pairs and recorded hashes, a body a later stage edits again being recorded afresh by that
stage, whose undo runs first. A pair is of one kind:

| member | covered by |
|---|---|
| `moved` — text that leaves a body for a reference file, the body keeping its basic content | the pair names the span by a start and an end anchor, each unique in the reference, and records the sha256 of the text before the move; the undo replaces the basic content with the span read between the anchors, and where the reference already held that text before the move (a span it shared with the body) the undo copies it back into the body and adds nothing to the reference; the test asserts the span hashes to the recorded digest and that the body names the reference by path |
| `removed` — text a removal ruling takes | the pair names the ruling; the undo restores the text; the test asserts that a phrase the pair names, specific to the removed text, occurs nowhere in the generated skill, body or references |
| `reworded` — text a rewording replaces, a positional pointer that a move would make wrong included | the undo restores it; whether the rewording keeps its meaning is the reviewer's judgement, so the test asserts only the reconstruction |
| `restated` — text dropped because it restates a step the body keeps | the pair names the step text it restates; the undo restores the dropped text; the test asserts the step text is still in the body |
| `shared` — any of the three on a constant several bodies carry | undone in every carrier the pair names |
| `retired` — a whole workflow a removal ruling takes (its template, skill and launcher) | the pair names the ruling, the skill directory and the command id, and records no hash: no body remains to undo onto, so the pair is outside the reconstruction; the test asserts that no generated skill or launcher carries that directory or id, that both are in the retired-artifacts registry (`orbit-skill-generation`'s `Retired surface artifacts converge on update`), and that a phrase the pair names, specific to the workflow, occurs in no generated skill |
| an edit no pair lists | the undo does not reproduce the recorded hash, and the test fails naming the body |

The closure is DERIVED: the reconstruction equals the recorded hash only when the pairs account for every changed byte
of each body the ledger records; a workflow removed whole has no body and is held by its `retired` pair alone. Each check carries a mutation shown to make it fail. Text is reworded before it moves, so a moved text is
byte-equal to its source. Named limit — reference files are not hashed: a moved text's bytes are held by the `moved`
check and a removal's absence by its phrase check, but an edit inside a reference that is neither is outside this
ledger, and grading it is the stage's reviewers'.

#### Scenario: An unlisted edit fails the cut ledger

- **WHEN** a sentence of address-reviews' body is reworded and no pair lists it
- **THEN** the undo of every pair does not reproduce the recorded hash, and the test fails naming `orbit-address-reviews`

#### Scenario: A moved text changed in its reference fails

- **WHEN** a pair of kind `moved` names review's VERIFICATION procedure and a word of it is changed in
  `references/verification.md`
- **THEN** the test fails naming the pair, because the span between its anchors no longer hashes to the digest recorded before the move

#### Scenario: A removed text still present fails

- **WHEN** a pair of kind `removed` names R-rop2-12 and the phrase `walk_mode_source`, and a reference still carries it
- **THEN** the test fails naming the pair and the file that carries the phrase

#### Scenario: A retired workflow still generated fails

- **WHEN** a pair of kind `retired` names R-rop2-11, `orbit-bulk-archive-change` and `bulk-archive`, and the generator
  still emits that skill
- **THEN** the test fails naming the pair and the generated skill

#### Scenario: A shared constant is undone in each carrier

- **WHEN** the chain end step's tag paragraph leaves `CHAIN_END_STEP_BASIC` as one `shared` pair
- **THEN** the undo restores it in propose, ff, apply, review and address-reviews, and each of those bodies reproduces its
  recorded hash

