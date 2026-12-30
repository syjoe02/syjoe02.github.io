# Replay carried note: 설계

## 목적

Skill eval page의 Replay는 네 case가 모두 같은 움직임입니다. pulse가 notes vault, code now, answer를 지나고
마지막 node의 색만 달라집니다. 그래서 두 arm이 모두 pass인 Stale note와 No related note가 "skill이 없어도
된다"로 읽힙니다. 이 두 case는 skill이 답을 망치지 않는지 보는 확인용입니다.

설명 문장을 더하지 않고, 움직임만 보고 그 차이가 읽히게 합니다.

## 목표 / 비목표 / 실패 조건

- 목표: With lane의 pulse가 notes vault에서 note 조각을 집어 들고, 그 조각이 어디까지 가는지가 case마다
  다르게 보입니다.
- 비목표: table, 점수, 문구, Without lane, replay의 timing 상수를 바꾸는 것. legend나 설명 문장을 더하는 것.
- 실패 조건: 기록된 run이 뒷받침하지 않는 장면을 그리는 것. 예: 두 arm이 모두 pass인 case에서 note가
  answer까지 실려 가는 것.

## 접근 방식

- A. Carried note (선택): pulse가 조각을 집어 들고, 틀린 조각은 중간에 떨어뜨립니다. 한 가지 장치로 네
  case가 모두 설명되고, 결과 문장에 이미 있는 사실만 그립니다. 새 요소 하나와 동작 세 가지가 필요합니다.
- B. Marked step: 조각 없이 vault node의 색과 pulse의 멈춤으로 표현합니다. 변경이 가장 작지만 무엇을
  버렸는지가 덜 분명하고, 멈춤이 "skill이 느리다"로 읽힐 수 있어 제외했습니다.
- C. Forked path: 틀린 답으로 가는 점선 길을 그립니다. 도움이 되는 두 case는 지금과 같게 남고, 기록되지 않은
  가상의 틀린 답을 그리게 되어 제외했습니다.

## 결정된 것

조각의 동작은 세 가지이고, With lane에만 있습니다.

| `data-note` | case | 동작 | 색 |
|---|---|---|---|
| `carried` | documented-reason, review-decision | vault에서 나타나 pulse와 함께 answer까지 가서 남습니다 | lane 색 (`--with`) |
| `dropped` | stale-note | vault에서 나타나 code now까지 실려 간 뒤 떨어집니다 | 경고색 |
| `left` | no-related-doc | vault에서 집혀 한 걸음 따라가다 되돌아옵니다. 제자리에서 흐려집니다 | 경고색 |

- 동작은 `skill-eval.html`의 table row에 `data-note` 속성으로 적습니다. `data-with`, `data-without` 문장과
  같은 자리입니다. `skill-eval.js`가 읽어 With lane에 넘기고, 움직임은 `skill-eval.css`가 그립니다.
- 끝난 모습에서도 조각이 어디에 남았는지 보입니다. Pause, 화면 밖, reduced motion은 끝난 모습을 바로
  그리기 때문입니다. `carried`는 answer 위, `dropped`는 code now 아래에 흐리게, `left`는 vault 위에 흐리게
  남습니다.
- test 하나를 `tests/skill-eval.test.js`에 더합니다. with 점수가 without보다 높은 case는 `carried`, 두 점수가
  같은 case는 `dropped` 또는 `left`여야 합니다. 위의 실패 조건을 막는 test입니다.

## 구현자에게 맡기는 것

- 조각의 크기와 모양, 떨어지는 각도, 경고색의 값. 경고색은 light와 dark 모두에서 `--good`, `--bad`와
  구분되어야 합니다.
- track 높이를 늘릴지 여부. phone 폭에서 조각이 lane 이름이나 결과 문장과 겹치면 안 됩니다.
- transition과 keyframes 중 무엇으로 그릴지. 지금 replay는 class를 떼면 바로 초기화되고 다음 case가 깨끗하게
  시작하므로, 그 성질을 유지해야 합니다.

## 확인 방법

- `node --test 'tests/*.test.js'`
- Browser에서 네 case를 각각 재생하고, Pause 상태, 폭 375px, dark mode를 확인합니다.
