import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tally } from '../site/tally.js';

const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), 'utf8');
const data = JSON.parse(read('data/skill-eval.json'));
const page = read('skill-eval.html');

// The replay and the run dots are drawn from the table by tally(), so a score that is
// neither 0 nor 1 must not round into a clean pass or fail.
test('tally turns a score into passed runs and a tone', () => {
  assert.deepEqual(tally(1, 3), { passed: 3, runs: 3, tone: 'pass' });
  assert.deepEqual(tally(0, 3), { passed: 0, runs: 3, tone: 'fail' });
  assert.deepEqual(tally(0.67, 3), { passed: 2, runs: 3, tone: 'mixed' });
  assert.deepEqual(tally(0.33, 3), { passed: 1, runs: 3, tone: 'mixed' });
});

test('the table states the recorded runs per arm, which the replay reads', () => {
  assert.ok(page.includes(`data-runs="${data.runsPerArm}"`));
});

// skill-eval.html is static, so nothing recomputes its numbers. These tests are what tie
// them to the recorded run in data/skill-eval.json.
test('every case row carries the recorded with and without scores', () => {
  for (const c of data.cases) {
    const row = page.match(new RegExp(`<tr data-case="${c.name}"[^>]*>[\\s\\S]*?</tr>`))?.[0];
    assert.ok(row, `no row for ${c.name}`);
    const cells = [...row.matchAll(/<td class="num[^"]*">([^<]*)<\/td>/g)].map((m) => m[1]);
    assert.deepEqual(cells, [c.with.toFixed(2), c.without.toFixed(2)], c.name);
  }
});

test('the summary cards show the recorded cost per run and how often the skill fired', () => {
  const { costPerRun, skillFired } = data;
  const shown = [
    `$${costPerRun.with.toFixed(2)}`,
    `$${costPerRun.without.toFixed(2)}`,
    `${skillFired.runs} of ${skillFired.of}`,
  ];
  for (const text of shown) assert.ok(page.includes(text), `page does not show ${text}`);
});
