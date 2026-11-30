#!/usr/bin/env node
// The ceiling history for `close`'s G2 grade (reduce-orbit-phase2): every ceiling in skill-body-budget.test.ts at
// e2eabb02 (phase 1's merge) against each commit that edited the test since, and against the endpoint, the test as it
// stands in the working tree. Run from anywhere in the repository; it prints markdown:
//
//   node orbit/changes/close/ceiling-history.mjs > orbit/changes/close/ceiling-history.md
//
// It reads git and the one test file, and writes nothing itself.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const FILE = 'test/core/templates/skill-body-budget.test.ts';
const BASE = 'e2eabb02';
const git = (...a) => execFileSync('git', a, { encoding: 'utf-8' });
const repo = git('rev-parse', '--show-toplevel').trim();
const gitIn = (...a) => git('-C', repo, ...a);

function parse(src) {
  const block = (name) => {
    const m = src.match(new RegExp(`const ${name}: Record<string, number> = \\{([\\s\\S]*?)\\};`));
    const out = {};
    if (!m) return out;
    for (const e of m[1].matchAll(/'([a-z-]+)':\s*(\d+)/g)) out[e[1]] = Number(e[2]);
    return out;
  };
  return { chars: block('CHARACTER_CEILING'), lines: block('LINE_CEILING') };
}
const atRev = (rev) => parse(gitIn('show', `${rev}:${FILE}`));
const KINDS = [['chars', ''], ['lines', ' (lines)']];

const head = gitIn('rev-parse', '--short=8', 'HEAD').trim();
const dirty = gitIn('status', '--porcelain', '--', FILE).trim() !== '';
const commits = gitIn('log', '--reverse', '--format=%H%x09%h%x09%cs', `${BASE}..HEAD`, '--', FILE)
  .trim().split('\n').filter(Boolean).map((l) => { const [full, short, date] = l.split('\t'); return { full, short, date }; });
const endpointLabel = dirty ? `the working tree (HEAD ${head}, the test edited since)` : `HEAD (${head}, the working tree clean)`;
const steps = [...commits.map((c) => ({ label: `\`${c.short}\``, date: c.date, ceilings: atRev(c.full) }))];
if (dirty) steps.push({ label: 'working tree', date: '—', ceilings: parse(readFileSync(path.join(repo, FILE), 'utf-8')) });

const out = [];
out.push('# Ceiling history — `close` (reduce-orbit-phase2, G2)');
out.push('');
out.push(`Generated ${new Date().toISOString().replace(/\.\d+Z$/, 'Z')} by \`orbit/changes/close/ceiling-history.mjs\` (kept beside this file, so the`);
out.push(`comparison can be re-run): every ceiling in \`CHARACTER_CEILING\` and \`LINE_CEILING\` at \`${BASE}\` (phase 1's merge) compared`);
out.push(`with each commit that edited \`${FILE}\` since (${commits.length} commits) and with the endpoint, ${endpointLabel}.`);
out.push('Each map is parsed from its literal\'s `\'<dir>\': <n>` entries. A **rise** is a ceiling higher than at the step before it.');
out.push('');
out.push('## Per step');
out.push('');
out.push('| step | date | lowered | raised | added | removed |');
out.push('|---|---|---|---|---|---|');
let prev = atRev(BASE);
const base = prev;
let rises = 0;
for (const s of steps) {
  const d = { lowered: [], raised: [], added: [], removed: [] };
  for (const [kind, tag] of KINDS) {
    for (const [k, v] of Object.entries(s.ceilings[kind])) {
      const p = prev[kind][k];
      if (p === undefined) d.added.push(`${k}${tag} ${v}`);
      else if (v < p) d.lowered.push(`${k}${tag} ${p}→${v}`);
      else if (v > p) d.raised.push(`${k}${tag} ${p}→${v}`);
    }
    for (const [k, p] of Object.entries(prev[kind])) if (!(k in s.ceilings[kind])) d.removed.push(`${k}${tag} ${p}`);
  }
  rises += d.raised.length;
  const cell = (a) => (a.length ? a.join(', ') : '—');
  out.push(`| ${s.label} | ${s.date} | ${cell(d.lowered)} | ${cell(d.raised)} | ${cell(d.added)} | ${cell(d.removed)} |`);
  prev = s.ceilings;
}
out.push('');
out.push(`## \`${BASE}\` against the endpoint`);
out.push('');
out.push(`| ceiling | at ${BASE} | at the endpoint | change |`);
out.push('|---|---|---|---|');
let higher = 0;
for (const [kind, tag] of KINDS) {
  for (const k of [...new Set([...Object.keys(base[kind]), ...Object.keys(prev[kind])])]) {
    const a = base[kind][k];
    const b = prev[kind][k];
    let change;
    if (a === undefined) change = 'added';
    else if (b === undefined) change = 'deleted';
    else if (b < a) change = `lower by ${a - b}`;
    else if (b > a) { change = `**higher by ${b - a}**`; higher += 1; }
    else change = 'unchanged';
    out.push(`| ${k}${tag} | ${a ?? '—'} | ${b ?? '—'} | ${change} |`);
  }
}
out.push('');
out.push('## Result');
out.push('');
out.push(`- Rises across the ${steps.length} steps: ${rises}.`);
out.push(`- Ceilings higher at the endpoint than at ${BASE}: ${higher}.`);
console.log(out.join('\n'));
