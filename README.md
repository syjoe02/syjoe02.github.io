# syjoe02.github.io

Claude Code 하네스 엔지니어링(`claude-config`)을 소개하는 정적 페이지 두 장입니다. 작업 기록 집계와 하네스 구조 그림,
그리고 skill 하나를 with/without 로 잰 결과를 보여 줍니다. 빌드 도구 없이 `site/` 폴더를 그대로 GitHub Pages에 배포합니다.

## 구조

| 경로 | 내용 |
|---|---|
| `site/index.html`, `site/style.css` | 페이지 본문과 스타일 |
| `site/effects.js` | 두 page가 함께 쓰는 효과. 화면에 들어온 block에 class를 붙이고 card 위 pointer 위치를 넘겨주며, 그리는 일은 `style.css`가 맡습니다 |
| `site/skill-eval.html`, `skill-eval.css`, `skill-eval.js`, `tally.js` | skill 하나를 with/without 로 잰 결과. 숫자는 HTML에 있고, script는 표를 읽어 replay와 run dot을 그립니다 |
| `site/data/skill-eval.json` | 그 실행의 기록. `tests/skill-eval.test.js`가 페이지의 숫자와 대조합니다 |
| `site/data/work-loop.json` | main 페이지의 작업, 기록, review 집계. `tests/work-loop.test.js`가 페이지의 숫자와 대조합니다 |
| `tests/links.test.js` | page와 script가 가리키는 파일이 모두 `site/`에 있는지 확인합니다 |

## 로컬 미리보기

```bash
python3 -m http.server -d site 4321
```

`http://localhost:4321`을 엽니다. 파일을 직접 열면(`file://`) 브라우저에 따라 script가 막혀 replay와 animation이 동작하지 않습니다.

## 테스트

```bash
node --test 'tests/*.test.js'
```

배포 워크플로도 같은 테스트를 통과해야 `site/`를 올립니다.
