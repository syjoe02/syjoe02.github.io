# Replay Carried Note Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replay의 With lane에 note 조각을 더해, 도움이 되는 case와 해를 끼치지 않는지 보는 case가 움직임만으로 구분되게 합니다.

**Architecture:** 각 case의 동작은 `skill-eval.html` table row의 `data-note`에 적습니다. `skill-eval.js`가 그 값을 With lane의 `data-note`로 넘기고, `skill-eval.css`의 keyframes가 조각을 그립니다. JS는 값을 옮기기만 하고 timing은 CSS가 `--run`에서 계산합니다.

**Tech Stack:** 빌드 없는 정적 HTML, CSS, ES module. test는 `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-30-replay-carried-note-design.md`

**Prior context:** fix 커밋 0개, 이 page를 만든 PR 기록 1개(적용할 교훈 없음), replay의 기존 상태 class 패턴 확인.

## Global Constraints

- table, 점수, 문구, Without lane, `TYPE_MS` / `RUN_MS` / `HOLD_MS`는 바꾸지 않습니다.
- 문구나 legend를 더하지 않습니다.
- `data-note` 값은 `carried`, `dropped`, `left` 셋뿐입니다.
- 빌드 도구와 의존성을 더하지 않습니다.

## Review Focus

1. Pause, 화면 밖, reduced motion: 조각이 끝난 자리에 바로 그려져야 합니다. Step 7에서 확인합니다.
2. 재생 중에 tab으로 case를 바꿈: 앞 case의 조각이 남지 않고 처음부터 시작해야 합니다. Step 7.
3. 폭 375px: 조각이 lane 이름, 결과 문장과 겹치지 않아야 합니다. Step 7.
4. Dark mode: 경고색이 `--good`, `--bad`와 구분되어야 합니다. Step 7.
5. `data-note`가 없는 row: 조각이 보이지 않고 replay는 그대로 돌아야 합니다. 빠진 값은 Step 1의 test가 잡습니다.

---

### Task 1: With lane의 note 조각

**Files:**
- Modify: `site/skill-eval.html` (tbody의 row 넷, With lane의 `.track`)
- Modify: `site/skill-eval.js` (`readCases`, `show`)
- Modify: `site/skill-eval.css`
- Test: `tests/skill-eval.test.js`

**Prior context:**
- 조각의 animation은 `.replay.run` 아래에만 선언합니다. `show()`가 `run`, `done`, `still`을 떼는 것으로 다음 case를 초기화하기 때문입니다 (`site/skill-eval.css:15`, `site/skill-eval.js` `show`).
- `.replay.still *`는 transition만 끕니다. keyframes는 still에서 끝 frame이 바로 보이도록 duration을 0으로 둡니다 (`site/skill-eval.css` `.replay.still`).
- `.node`의 delay는 `:nth-last-child`로 잡혀 있어, node 셋은 track의 마지막 세 자식으로 남아야 합니다. `.memo`는 그 앞에 둡니다 (`site/skill-eval.css` `.replay.run .node:nth-last-child(3)`).

- [x] **Step 1: 실패하는 test를 씁니다**

```js
// The replay draws what the with arm did with the note it found. A note rides to the answer
// only where the skill alone passed; where the two arms tie, it is shown put aside.
test('each row says what the with arm did with its note, and the scores agree', () => {
  for (const c of data.cases) {
    const tag = page.match(new RegExp(`<tr data-case="${c.name}"[^>]*>`))?.[0];
    assert.ok(tag, `no row for ${c.name}`);
    const note = tag.match(/data-note="([^"]*)"/)?.[1];
    const allowed = c.with > c.without ? ['carried'] : c.with === c.without ? ['dropped', 'left'] : [];
    assert.ok(allowed.includes(note), `${c.name}: data-note is ${note}, the scores allow ${allowed.join(' or ') || 'none'}`);
  }
});
```

- [x] **Step 2: 실패를 확인합니다**

Run: `node --test 'tests/*.test.js'`
Expected: FAIL, `documented-reason: data-note is undefined, the scores allow carried`

- [x] **Step 3: `skill-eval.html`에 값을 적습니다**

row의 `data-note`: documented-reason `carried`, review-decision `carried`, stale-note `dropped`, no-related-doc `left`. With lane의 `.track`에서 `.pulse` 뒤, `.node` 앞에 `<span class="memo"></span>`를 둡니다.

- [x] **Step 4: test 통과를 확인합니다**

Run: `node --test 'tests/*.test.js'`
Expected: 8 pass, 0 fail

- [x] **Step 5: `skill-eval.js`가 값을 넘깁니다**

`readCases`가 돌려주는 객체에 `note: row.dataset.note`를 더합니다. `show`는 `lanes.with.dataset.note = c.note || ''`로 넘깁니다.

- [x] **Step 6: `skill-eval.css`가 조각을 그립니다**

- `.eval`에 `--warn`을 더합니다. light와 dark 값을 따로 둡니다.
- `.memo`: track 안 absolute, pulse 위, 기본 `opacity: 0`, 색은 `--lane`. `dropped`와 `left`는 `--warn`.
- keyframes 셋을 `.replay.run .lane[data-note="…"] .memo`에 `var(--run) linear forwards`로 겁니다. pulse는 `--run` 동안 0에서 track의 5/6까지 가므로 vault는 20%, code now는 60%, answer는 100%입니다.
  - `carried`: 20%에 vault에서 나타나 100%에 answer까지 갑니다.
  - `dropped`: 20%에 나타나 60%에 code now까지 간 뒤 아래로 떨어져 흐리게 남습니다.
  - `left`: 20%에 나타나 vault에 머물다 흐려집니다.
- 끝난 모습은 `.replay.still` 아래에 animation 없이 따로 그립니다. reduced motion에서는 `style.css`가 animation을 모두 끄기 때문입니다.
- case마다 조각의 행방이 정해지는 node에 ring을 한 번 그립니다. `carried`는 answer, `dropped`는 code now, `left`는 vault입니다.

- [x] **Step 7: Browser에서 확인합니다**

Run: `python3 -m http.server -d site 4321`, `http://localhost:4321/skill-eval.html`
Expected: 네 case가 spec의 표대로 움직입니다. Review Focus 1부터 4까지를 차례로 확인합니다.

- [x] **Step 8: 전체 test를 돌립니다**

Run: `node --test 'tests/*.test.js'`
Expected: 8 pass, 0 fail

commit은 사용자가 요청할 때 합니다.
