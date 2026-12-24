import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tally } from '../site/tally.js';

const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), 'utf8');
const page = read('index.html');
const work = JSON.parse(read('data/work-loop.json'));
const evalRun = JSON.parse(read('data/skill-eval.json'));

// The eval cases where only a note held the fact: the baseline scored 0 on them.
const notesOnly = evalRun.cases.filter((c) => c.without === 0);
const passed = (arm) => notesOnly.reduce((sum, c) => sum + tally(c[arm], evalRun.runsPerArm).passed, 0);
const asked = notesOnly.length * evalRun.runsPerArm;
const { findings } = work;

const recorded = {
  works: work.works,
  pullRequests: work.pullRequests,
  designs: work.designs,
  reviews: work.reviews,
  notes: work.notes,
  findings: findings.fixed + findings.deferred + findings.dismissed,
  findingReviews: findings.reviews,
  untallied: work.reviews - findings.reviews,
  fixed: findings.fixed,
  deferred: findings.deferred,
  dismissed: findings.dismissed,
  fired: `${evalRun.skillFired.runs} / ${evalRun.skillFired.of}`,
  withNotes: `${asked}번 중 ${passed('with')}번`,
  withoutNotes: `${asked}번 중 ${passed('without')}번`,
};

test('every figure on the main page is the recorded one', () => {
  const shown = [...page.matchAll(/data-fig="([\w-]+)"[^>]*>([^<]*)</g)].map(([, name, text]) => [name, text.trim()]);
  for (const [name, text] of shown) {
    assert.ok(name in recorded, `${name} is not a recorded figure`);
    assert.equal(text, String(recorded[name]), name);
  }
  const names = new Set(shown.map(([name]) => name));
  for (const name of Object.keys(recorded)) assert.ok(names.has(name), `${name} is missing from the page`);
});

test('the review bar is drawn from the recorded outcomes', () => {
  assert.equal(page.match(/class="stack"[^>]*style="--total: (\d+)"/)?.[1], String(recorded.findings));
  for (const outcome of ['fixed', 'deferred', 'dismissed']) {
    const [, size, tip] = page.match(new RegExp(`<i class="${outcome}" style="--v: (\\d+)" title="[^"]*?(\\d+)"`)) ?? [];
    assert.equal(size, String(findings[outcome]), `${outcome} segment`);
    assert.equal(tip, String(findings[outcome]), `${outcome} tooltip`);
  }
});
