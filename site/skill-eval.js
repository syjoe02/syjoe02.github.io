import { startEffects } from './effects.js';
import { tally } from './tally.js';

// The replay's timing is illustrative. Its outcomes are read from the results table, and
// tests/skill-eval.test.js ties that table to the recorded run.
const TYPE_MS = 26;
const RUN_MS = 2400;
const HOLD_MS = 5200;
const ARMS = ['with', 'without'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function dots({ passed, runs }, offset = 0) {
  const wrap = el('span', 'dots');
  wrap.title = `${passed} of ${runs} runs passed`;
  wrap.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < runs; i += 1) {
    const dot = el('i', i < passed ? 'on' : '');
    dot.style.setProperty('--d', offset + i);
    wrap.append(dot);
  }
  return wrap;
}

function readCases(table) {
  const runs = Number(table.dataset.runs);
  return [...table.querySelectorAll('tbody tr')].map((row) => {
    const [withScore, withoutScore] = [...row.querySelectorAll('td.num')].map((cell) => Number(cell.textContent));
    return {
      row,
      name: row.querySelector('.case-name').textContent,
      question: row.querySelector('.q').textContent,
      setup: row.querySelector('.setup').textContent,
      note: row.dataset.note,
      with: { ...tally(withScore, runs), line: row.dataset.with },
      without: { ...tally(withoutScore, runs), line: row.dataset.without },
    };
  });
}

function addRunDots(cases) {
  for (const c of cases) {
    const cells = c.row.querySelectorAll('td.num');
    ARMS.forEach((arm, i) => cells[i].prepend(dots(c[arm], i * c[arm].runs)));
  }
}

function startReplay(panel, cases) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = panel.querySelector('.replay-toggle');
  const question = panel.querySelector('.replay-q-text');
  const setup = panel.querySelector('.replay-setup');
  const lanes = Object.fromEntries([...panel.querySelectorAll('.lane')].map((lane) => [lane.dataset.arm, lane]));
  let index = 0;
  let playing = !still;
  let onScreen = true;
  let running = false;
  let timers = [];

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const wanted = () => playing && onScreen && !document.hidden;

  // animate false draws the case's end state at once: paused, off screen, or reduced motion.
  function show(i, animate) {
    timers.forEach(clearTimeout);
    timers = [];
    index = i;
    running = animate;
    const c = cases[i];
    tabs.forEach((tab, j) => {
      tab.setAttribute('aria-pressed', String(j === i));
      tab.classList.remove('playing');
    });
    setup.textContent = c.setup;
    for (const arm of ARMS) {
      const result = c[arm];
      lanes[arm].dataset.tone = result.tone;
      lanes[arm].querySelector('.verdict').textContent = `${result.passed} of ${result.runs} passed`;
      lanes[arm].querySelector('.lane-line').textContent = result.line;
    }
    lanes.with.dataset.note = c.note || ''; // skill-eval.css draws the memo from this
    panel.classList.remove('run', 'done', 'still');
    if (!animate) {
      question.textContent = c.question;
      panel.classList.add('run', 'done', 'still');
      return;
    }
    const typeMs = c.question.length * TYPE_MS;
    panel.style.setProperty('--case-ms', `${typeMs + RUN_MS + HOLD_MS}ms`);
    question.textContent = '';
    void panel.offsetWidth; // flush the reset, so the transitions and the tab's bar start over
    tabs[i].classList.add('playing');
    for (let n = 1; n <= c.question.length; n += 1) {
      later(() => { question.textContent = c.question.slice(0, n); }, n * TYPE_MS);
    }
    later(() => panel.classList.add('run'), typeMs);
    later(() => panel.classList.add('done'), typeMs + RUN_MS);
    // One pass through the cases, then rest on the first one with the play button on offer
    later(() => {
      if (i + 1 < cases.length) return show(i + 1, true);
      index = 0;
      setPlaying(false);
    }, typeMs + RUN_MS + HOLD_MS);
  }

  const sync = () => { if (wanted() !== running) show(index, wanted()); };

  const tabs = cases.map((c, i) => {
    const tab = el('button', '', c.name);
    tab.type = 'button';
    tab.addEventListener('click', () => show(i, wanted()));
    panel.querySelector('.replay-tabs').append(tab);
    return tab;
  });

  function setPlaying(on) {
    playing = on;
    toggle.textContent = on ? 'Pause' : 'Play';
    panel.classList.toggle('playing', on);
    document.body.classList.toggle('paused', !on);
    sync();
  }
  toggle.addEventListener('click', () => setPlaying(!playing));
  toggle.hidden = still;

  panel.style.setProperty('--run', `${RUN_MS}ms`);
  panel.hidden = false;
  show(0, false);
  setPlaying(playing);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }, { threshold: 0.2 }).observe(panel);
  document.addEventListener('visibilitychange', sync);
}

const cases = readCases(document.querySelector('table.results'));
addRunDots(cases);
startEffects();
startReplay(document.getElementById('replay'), cases);
