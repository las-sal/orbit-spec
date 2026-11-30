import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { generateSkillContent, getSkillTemplates } from '../../../src/core/shared/skill-generation.js';

/**
 * The skill body budget: `orbit-skill-generation`'s requirement "Every generated skill body fits what a compaction
 * keeps" (reduce-orbit-phase2's G1, made lasting at its `close` stage; first built as reduce-orbit-phase1's per-body
 * budget, R-rop-8). Every skill is rendered as `orbit init` writes its SKILL.md (`generateSkillContent`, frontmatter
 * included), the text `npm run size:report` measures, and each body is held to:
 *
 * - the CAP: 5,000 estimated tokens, the part of an invoked skill Claude Code keeps after a compaction, at four
 *   characters a token, so 20,000 characters. No character ceiling may be over it, and the test's two constants must
 *   equal the size report's (`scripts/skill-size-report.mjs`), so the two measure the same budget.
 * - a CHARACTER ceiling: its size when it was last recorded, plus 5%, rounded up, and at most the cap. No ceiling is
 *   raised to fit a body: a breach is fixed by moving a step's procedure to a reference file, as
 *   skill_body_convention.md says. The suite enforces the cap; review holds the rest of that rule, since a test cannot
 *   tell a ceiling raised to fit a body from one re-recorded.
 * - a LINE limit of 500 (Anthropic's guidance for a skill body), counted as `wc -l` counts (newlines), for every body.
 *   Explore was held by a line ceiling of its own until cut-explore-onboard brought it under the limit (664 lines to
 *   344): the ceiling was deleted, a lowering (reduce-orbit-phase2's G2, design D6).
 *
 * A failure names the body, its size and its ceiling, then states the rule for fixing it (D-cs-5, D-cs-10).
 */

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const VERSION = (JSON.parse(readFileSync(path.join(repo, 'package.json'), 'utf-8')) as { version: string }).version;

/** The tokens Claude Code keeps of an invoked skill after a compaction, and the size report's characters per token. */
const KEPT_AFTER_COMPACTION = 5000;
const CHARS_PER_TOKEN = 4;
/** The cap on every body and every character ceiling: 20,000 characters. */
const CAP = KEPT_AFTER_COMPACTION * CHARS_PER_TOKEN;

/**
 * Each body's character ceiling: its size plus 5%, rounded up (2026-11-17, measured at version 2.0.2) — after
 * conditional-steps, lowered after once-per-session-detail for the eleven bodies whose emit step it moved, and lowered
 * again after tighten-bodies, after records-by-setting, after cut-review-walk, after cut-propose-archive and after
 * cut-explore-onboard (reduce-orbit-phase2's G2) wherever the
 * new size plus 5% is below the ceiling (each line names its edit and its previous ceiling; a body whose new size plus 5%
 * would exceed its ceiling keeps it, so none rises). A body whose size plus 5% would pass the cap is capped at 20,000,
 * so the suite fails the moment it regrows past the cap (cut-review-walk's system walk, 2026-11-24). Each figure in a
 * comment is the body's size as `npm run size:report` reads it at `close`'s apply, unless the comment dates it.
 */
const CHARACTER_CEILING: Record<string, number> = {
  'orbit-explore': 20000, // 19,984, under the 20,000 cap (cut-explore-onboard; was 49997)
  'orbit-new-change': 4797, // 4,568 (cut-explore-onboard; was 4874)
  'orbit-continue-change': 8172, // 7,782 (cut-explore-onboard; was 8248)
  'orbit-apply-change': 14818, // 14,112 (cut-explore-onboard; was 14876)
  'orbit-ff-change': 11123, // 10,593 (cut-explore-onboard; was 11200)
  'orbit-sync-specs': 6497, // 6,187 (cut-explore-onboard; was 6573)
  'orbit-archive-change': 20000, // 19,434, under the 20,000 cap (cut-propose-archive; was 29573; cut-explore-onboard kept it, its size plus 5% being 20,406)
  'orbit-verify-change': 12726, // 12,120 (cut-explore-onboard; was 12803)
  'orbit-onboard': 20000, // 19,951, under the 20,000 cap (cut-explore-onboard; was 23562)
  'orbit-propose': 19309, // 18,389 (cut-explore-onboard; was 19386)
  'orbit-review': 20000, // 19,876, under the 20,000 cap (cut-review-walk's system walk, 2026-11-24; cut-explore-onboard kept it)
  'orbit-address-reviews': 20000, // 19,886, under the 20,000 cap (cut-review-walk's system walk, 2026-11-24; cut-explore-onboard kept it)
  'orbit-audit-drift': 19764, // 18,822 (cut-explore-onboard; was 19840)
  'orbit-architect': 15525, // 14,785 (cut-explore-onboard; was 15601)
};

const LINE_LIMIT = 500;
/** A body's own line ceiling, where one is over the limit: none since cut-explore-onboard (explore's was 664). */
const LINE_CEILING: Record<string, number> = {};

const BUDGET_RULE =
  "keep the step's basic content (when it runs, the command, the usual result, the link) in the body and move its procedure to a reference file — see skill_body_convention.md";

const lines = (text: string): number => text.split('\n').length - 1;

/** Every budget breach over the rendered bodies, each message naming the body, its size, its ceiling and the rule. */
function budgetFailures(bodies: Array<[string, string]>, ceilings = CHARACTER_CEILING, lineCeilings = LINE_CEILING): string[] {
  const out: string[] = [];
  for (const [dir, text] of bodies) {
    const ceiling = ceilings[dir];
    if (ceiling === undefined) {
      out.push(
        `${dir} has no character ceiling: add one at its size plus 5%, capped at ${CAP} (${Math.min(Math.ceil(text.length * 1.05), CAP)}); ${BUDGET_RULE}`,
      );
    } else if (text.length > ceiling) {
      out.push(`${dir} is ${text.length} characters, over its ceiling of ${ceiling}: ${BUDGET_RULE}`);
    }
    const lineCeiling = lineCeilings[dir] ?? LINE_LIMIT;
    if (lines(text) > lineCeiling) out.push(`${dir} is ${lines(text)} lines, over its limit of ${lineCeiling}: ${BUDGET_RULE}`);
  }
  return out;
}

/** Every character ceiling over the cap, each message naming the body, its ceiling and the rule. */
function capFailures(ceilings: Record<string, number> = CHARACTER_CEILING): string[] {
  return Object.entries(ceilings)
    .filter(([, ceiling]) => ceiling > CAP)
    .map(
      ([dir, ceiling]) =>
        `${dir}'s character ceiling is ${ceiling}, over the cap of ${CAP} (${KEPT_AFTER_COMPACTION} estimated tokens kept after a compaction): never raise a ceiling to fit a body; a body over the cap must ${BUDGET_RULE}`,
    );
}

const SIZE_REPORT = 'scripts/skill-size-report.mjs';
const REPORT_CONSTANTS: Array<[string, number]> = [
  ['KEPT_AFTER_COMPACTION', KEPT_AFTER_COMPACTION],
  ['CHARS_PER_TOKEN', CHARS_PER_TOKEN],
];

/** The source with its comments taken out: each block comment blanked (its newlines kept), then each line comment cut. */
const withoutComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');

/**
 * Where the size report's source and the test disagree on the budget. Comments are taken out first, so only a live
 * declaration is read: each constant its anchored pattern (a line `const <NAME> = <digits>;`) does not find exactly
 * once fails, else each constant whose figure differs from the test's own. Each constant is compared on its own, so a
 * report whose two figures still multiply to the cap fails too.
 */
function sizeReportFailures(source: string): string[] {
  const live = withoutComments(source);
  const found = new Map<string, number>();
  const missing: string[] = [];
  for (const [name] of REPORT_CONSTANTS) {
    const matches = [...live.matchAll(new RegExp(`^const ${name} = (\\d+);[ \\t]*$`, 'gm'))];
    if (matches.length === 1) found.set(name, Number(matches[0][1]));
    else if (matches.length === 0) missing.push(`${SIZE_REPORT} declares no \`const ${name} = <number>;\` for the budget test to read`);
    else missing.push(`${SIZE_REPORT} declares \`const ${name} = <number>;\` ${matches.length} times; the budget test reads exactly one`);
  }
  if (missing.length > 0) return missing;
  return REPORT_CONSTANTS.filter(([name, mine]) => found.get(name) !== mine).map(
    ([name, mine]) => `${SIZE_REPORT}'s ${name} is ${found.get(name)}, the budget test's is ${mine}: the two must measure the same budget`,
  );
}

const rendered = (): Array<[string, string]> => getSkillTemplates().map((s) => [s.dirName, generateSkillContent(s.template, VERSION)]);

describe('skill body budget (orbit-skill-generation: Every generated skill body fits what a compaction keeps)', () => {
  // @scenario behaviour orbit-skill-generation :: Every generated skill body fits what a compaction keeps :: Every body is within the cap
  it('every generated body is within its character ceiling, the cap and its line limit', () => {
    expect(budgetFailures(rendered())).toEqual([]);
    for (const [dir, text] of rendered()) {
      expect(text.length, dir).toBeLessThanOrEqual(CAP);
      expect(Math.ceil(text.length / CHARS_PER_TOKEN), dir).toBeLessThanOrEqual(KEPT_AFTER_COMPACTION);
      expect(lines(text), dir).toBeLessThanOrEqual(LINE_LIMIT);
    }
  });

  // @scenario behaviour orbit-skill-generation :: Every generated skill body fits what a compaction keeps :: A ceiling over the cap fails the suite
  it('no character ceiling is over the cap, and one over it fails naming the body, its ceiling and the rule', () => {
    expect(CAP).toBe(20000);
    expect(capFailures()).toEqual([]);
    const raised = { ...CHARACTER_CEILING, 'orbit-explore': CAP + 1 };
    expect(capFailures(raised)).toEqual([
      `orbit-explore's character ceiling is 20001, over the cap of 20000 (5000 estimated tokens kept after a compaction): never raise a ceiling to fit a body; a body over the cap must ${BUDGET_RULE}`,
    ]);
    expect(capFailures(raised)[0]).toContain('move its procedure to a reference file');
  });

  // @scenario behaviour orbit-skill-generation :: Every generated skill body fits what a compaction keeps :: The test and the size report measure the same budget
  it("the size report's two constants equal the test's, and each one that differs fails, even when the product holds", () => {
    const source = readFileSync(path.join(repo, SIZE_REPORT), 'utf-8');
    expect(sizeReportFailures(source)).toEqual([]);
    const kept4000 = source.replace('const KEPT_AFTER_COMPACTION = 5000;', 'const KEPT_AFTER_COMPACTION = 4000;');
    expect(sizeReportFailures(kept4000)).toEqual([
      `${SIZE_REPORT}'s KEPT_AFTER_COMPACTION is 4000, the budget test's is 5000: the two must measure the same budget`,
    ]);
    const sameProduct = kept4000.replace('const CHARS_PER_TOKEN = 4;', 'const CHARS_PER_TOKEN = 5;');
    expect(4000 * 5).toBe(CAP);
    expect(sizeReportFailures(sameProduct)).toEqual([
      `${SIZE_REPORT}'s KEPT_AFTER_COMPACTION is 4000, the budget test's is 5000: the two must measure the same budget`,
      `${SIZE_REPORT}'s CHARS_PER_TOKEN is 5, the budget test's is 4: the two must measure the same budget`,
    ]);
    const commentedOriginal = source.replace(
      'const KEPT_AFTER_COMPACTION = 5000;',
      '/*\nconst KEPT_AFTER_COMPACTION = 5000;\n*/\n// const KEPT_AFTER_COMPACTION = 5000;\nconst KEPT_AFTER_COMPACTION = 4000;',
    );
    expect(sizeReportFailures(commentedOriginal)).toEqual([
      `${SIZE_REPORT}'s KEPT_AFTER_COMPACTION is 4000, the budget test's is 5000: the two must measure the same budget`,
    ]);
  });

  // @scenario behaviour orbit-skill-generation :: Every generated skill body fits what a compaction keeps :: A size report constant the test cannot find fails the suite
  it('a size report that declares neither constant in the form the test reads fails naming the file and each constant', () => {
    const source = readFileSync(path.join(repo, SIZE_REPORT), 'utf-8');
    const neither = source
      .replace('const KEPT_AFTER_COMPACTION = 5000;', 'const KEPT_AFTER_COMPACTION = 5_000;')
      .replace('const CHARS_PER_TOKEN = 4;', 'let CHARS_PER_TOKEN = 4;');
    expect(sizeReportFailures(neither)).toEqual([
      `${SIZE_REPORT} declares no \`const KEPT_AFTER_COMPACTION = <number>;\` for the budget test to read`,
      `${SIZE_REPORT} declares no \`const CHARS_PER_TOKEN = <number>;\` for the budget test to read`,
    ]);
    const commentedLive = source.replace(
      'const KEPT_AFTER_COMPACTION = 5000;',
      '/*\nconst KEPT_AFTER_COMPACTION = 5000;\n*/\nconst KEPT_AFTER_COMPACTION = 4_000;',
    );
    expect(sizeReportFailures(commentedLive)).toEqual([
      `${SIZE_REPORT} declares no \`const KEPT_AFTER_COMPACTION = <number>;\` for the budget test to read`,
    ]);
    const twice = source.replace('const CHARS_PER_TOKEN = 4;', 'const CHARS_PER_TOKEN = 4;\nconst CHARS_PER_TOKEN = 4;');
    expect(sizeReportFailures(twice)).toEqual([
      `${SIZE_REPORT} declares \`const CHARS_PER_TOKEN = <number>;\` 2 times; the budget test reads exactly one`,
    ]);
  });

  it('every generated body has a ceiling, and no ceiling names a body that is not generated', () => {
    expect(Object.keys(CHARACTER_CEILING).sort()).toEqual(rendered().map(([d]) => d).sort());
  });

  it('every body is under the 500-line limit, and no body has a line ceiling of its own (cut-explore-onboard)', () => {
    expect(Object.keys(LINE_CEILING)).toEqual([]);
    for (const [dir, text] of rendered()) expect(lines(text), dir).toBeLessThanOrEqual(LINE_LIMIT);
  });

  it('a breach names the body, its size and its ceiling, and states the rule naming skill_body_convention.md', () => {
    const bodies = rendered();
    const apply = bodies.find(([d]) => d === 'orbit-apply-change') as [string, string];
    const lowered = { ...CHARACTER_CEILING, 'orbit-apply-change': apply[1].length - 1 };
    expect(budgetFailures(bodies, lowered)).toEqual([
      `orbit-apply-change is ${apply[1].length} characters, over its ceiling of ${apply[1].length - 1}: ${BUDGET_RULE}`,
    ]);
    const explore = bodies.find(([d]) => d === 'orbit-explore') as [string, string];
    expect(budgetFailures([explore], CHARACTER_CEILING, { 'orbit-explore': lines(explore[1]) - 1 })).toEqual([
      `orbit-explore is ${lines(explore[1])} lines, over its limit of ${lines(explore[1]) - 1}: ${BUDGET_RULE}`,
    ]);
    expect(BUDGET_RULE).toContain('skill_body_convention.md');
  });

  it('a body with no ceiling is told a ceiling of its size plus 5%, capped at the cap', () => {
    const small = 'x'.repeat(10000);
    expect(budgetFailures([['orbit-new-body', small]], {})).toEqual([
      `orbit-new-body has no character ceiling: add one at its size plus 5%, capped at 20000 (10500); ${BUDGET_RULE}`,
    ]);
    const nearCap = 'x'.repeat(19500);
    expect(budgetFailures([['orbit-new-body', nearCap]], {})).toEqual([
      `orbit-new-body has no character ceiling: add one at its size plus 5%, capped at 20000 (20000); ${BUDGET_RULE}`,
    ]);
    expect(capFailures({ 'orbit-new-body': 20000 })).toEqual([]);
  });
});
