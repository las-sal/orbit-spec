## MODIFIED Requirements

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
