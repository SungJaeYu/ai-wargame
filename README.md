# AI 합동전 워게임

현대 합동전(육·해·공·전자전·경제·정치) 헥스 워게임. 브라우저에서 규칙 기반 AI와 대전하고, 별도 페이지에서 에이전트 리그(강화학습 벤치마크)를 돌린다. 빌드 과정 없음. 정적 파일만 있다.

- `index.html` — 플레이 화면 (사람 vs 규칙 AI, AI vs AI 관전)
- `bench.html` — 벤치마크 (라운드로빈 리그, Elo, 대진표, 사용자 JS 정책, CSV/JSON)
- `js/engine.js` — 게임 엔진 (DOM 의존 없음, Node·Worker 공용)
- `js/agents.js` — 내장 에이전트 + Gym 형식 API `WG`
- `tools/bench.js` — 헤드리스 리그, `tools/env-server.js` — JSON 줄 프로토콜 서버
- `python/wargame_env.py` — Python Gym 스타일 래퍼 (유닛 단위 명령)
- `python/macro_env.py`, `python/train_reinforce.py` — 강화학습 베이스라인 (작전 태세 선택, numpy만 사용)
- `tools/tune.js`, `tools/validate.js` — 규칙 AI 파라미터 리그 탐색·검증

## 실행

```sh
python3 -m http.server 8000   # http://localhost:8000
node tools/bench.js 20 ruleA,ruleD,greedy,random 1
python3 python/wargame_env.py
python3 python/train_reinforce.py --iters 30 --batch 12   # RL 베이스라인 학습
node tools/tune.js 8 16 4 tune-out.json                  # 규칙 AI 리그 탐색
```

처음이면 메뉴의 "튜토리얼"로 시작한다. 각 턴 결과는 상단 "↺ 다시 보기"(R)로 다시 재생할 수 있다.

플레이: https://sungjaeyu.github.io/ai-wargame/ · 벤치마크: https://sungjaeyu.github.io/ai-wargame/bench.html

`main` 브랜치에 푸시하면 GitHub Pages(브랜치 배포)로 자동 반영된다.

## 핵심 규칙

- **축척**: 헥스 1칸 ≈ 10km, 맵 약 250×220km. 사거리는 실제 무기 기준이다(`js/engine.js`의 `RG`).
  - 자주포 2~4, 다연장 3~8, 탄도미사일 3~30(전 지역), 순항미사일 30, 해안 대함 2~20, 대전차 1, FPV 1~2.
  - 지대공 8(저공 3), 탄도탄 요격 8, 공대공 6, 대레이더 6, 정밀유도폭탄 3. 레이더 15, 조기경보기 25(저공 10).
  - 이동: 전투기 16, 폭격기 12, 자폭드론·정찰 무인기·헬기 4. 느린 무인기는 방공에 두 번 노출되고 전투기 기관포에 잡힌다.

- **동시 턴(WEGO)**: 양측이 각자 명령을 내린 뒤 판정 단계에서 한 번에 공개. 선후공 없음.
  - 이동은 펄스 방식: 모든 유닛이 한 칸씩 무작위 순서로 전진. 같은 칸을 노리거나 서로 엇갈리면 정지, 지상군끼리 맞닿으면 조우전(양측 동시 피해).
  - 사격은 스냅샷: 판정 시작 시점 전력 기준으로 동시에 계산. 먼저 맞아도 반격력은 유지.
- **경제**: 자금(도시·산업 소득), 유류(정유소), 전력(화력·원자력 발전소, 변전소), 탄약 비축.
  - 모든 생산은 공장 필요: 지상장비 공장, 항공기 공장, 조선소, 탄약공장. 공장은 타격·점령 가능, 공병이 재건·복구.
  - 탄약은 소모성. 초기 비축분 이후 구매. 유류 없으면 항공기·차량 기동 불가, 화력발전 정지.
  - 전력 부족 시 공장 생산 지연·소득 감소·지지도 하락.
- **정치**: 국내 지지도, 국제 여론. 민간 피해·원전 타격 시 여론 급락 → 자원 가격 상승, 제재 시 첨단 무기 구매 불가. 지지도 0이면 정부 붕괴.
- **승패**: 적 수도 점령, 적 기동 부대 전멸, 적 정부 붕괴(지지도 0) 중 하나로만 승리. 25턴 안에 못 끝내면 장기전 휴전으로 무승부. 승점(보유 도시)은 우세 지표로만 쓴다.
- **영토**: 육군 주둔 위치와 도시 기준으로 그린 표시용 영역. 진입 제한 없음.

## 유닛

보병·기갑·보병전투차·전차 수송·공병·특수부대·공수·해병, 자주포·다연장로켓·탄도미사일·해안 대함미사일, 대전차팀·FPV 드론팀, 방공(지대공·단거리·탄도탄 요격)·레이더·재머·기만체, 전투기 3종·전자전기·폭격기·공격헬기·자폭드론·정찰 무인기·조기경보기·공중급유기, 구축함·호위함·잠수함·무인수상정·상륙함, 지휘소·보급·정비 부대.

## 에이전트 API

```js
WG.reset(seed)                       // {B: obs, R: obs}
WG.legal('B')                        // 가능한 이동·공격·행동·구매
WG.step({B: orders, R: orders})      // {obs, reward, done, info}
```

명령 형식은 `bench.html` 하단 문서 참고.

## 내장 에이전트

- `ruleA`, `ruleD`: 공세·방어 가중치 규칙 AI. 작전 계획(주공 축)과 구매 규칙을 쓴다.
- `tS` 탐색 AI · 전면 압박, `tA` 탐색 AI · 강습, `tC` 탐색 AI · 소모전: 리그 탐색으로 찾은 규칙 AI 파라미터. tS는 새 시드 검증에서 ruleA 94%, ruleD 84%, tA 69%. 근거는 `docs/unit-review.md`.
- `greedy`, `random`: 하한선 기준.

## 강화학습 베이스라인 (Python)

유닛 단위 행동 공간은 너무 크다. 그래서 계층형으로 나눴다.

- 상위(학습): 매 턴 작전 태세 8개 중 하나를 고른다. 공세 기본, 방어 기본, 기동 돌파, 진지 고수, 항공 우세, 화력 집중, 총동원, 긴축.
- 하위(고정): 규칙 AI가 고른 태세의 파라미터로 실제 명령을 만든다. `env-server`의 `planp` 명령을 쓴다.
- 관측: 22차원 특징. 턴, 자금, 유류, 전력, 지지도, 여론, 병력, 동원, 점수차, 부대 수, 도시, 진지, 탄약 등.
- 보상: 매 턴 점수 변화 /100, 종료 시 승 +1, 패 −1, 무 0.

```sh
python3 python/train_reinforce.py --baselines --games 12      # 고정 태세별 승률
python3 python/train_reinforce.py --iters 30 --batch 12       # REINFORCE 학습 → python/policy.npz
python3 python/train_reinforce.py --eval python/policy.npz    # 탐욕 정책 평가
```

측정값(청군, 상대 ruleA, 시드 9001~9024, 24판, 태세 5턴 유지, 무승부 0.5):

| 정책 | 승률 |
|---|---|
| 고정: 공세 기본 · 기동 돌파 | 0.54 |
| 고정: 방어 기본 | 0.52 |
| 학습 정책 (REINFORCE 50회 × 12판, 탐욕 실행) | 0.52 |
| 고정: 항공 우세 · 화력 집중 | 0.48 |
| 고정: 진지 고수 · 총동원 · 긴축 | 0.42 · 0.35 · 0.25 |

학습 정책은 좋은 고정 태세와 비슷한 수준이다. 600판 정도로는 판 결과의 잡음이 커서 그 이상을 배우지 못한다. 엔트로피 보정 없이 학습률을 높이면 운 좋은 태세 하나로 쏠려 버린다(화력 집중 100%, 0.48). 출발점으로 쓰고, PPO나 유닛 단위 정책으로 넘어가면 된다.

`gymnasium`이 설치돼 있으면 `GymMacroEnv`(Discrete 8, Box 22)를 stable-baselines3 등에 바로 넣을 수 있다.

```python
from macro_env import GymMacroEnv
from stable_baselines3 import PPO
PPO("MlpPolicy", GymMacroEnv("B", "ruleA"), n_steps=256).learn(20_000)
```
