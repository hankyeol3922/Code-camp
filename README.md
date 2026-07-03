# 동굴 소코반 (Cave Sokoban)

[`prd.md`](./prd.md)를 기반으로 만든 동굴 테마 소코반 퍼즐 게임입니다. (React + Vite)

## 실행 방법

```bash
npm install
npm run dev      # 개발 서버 (보통 http://localhost:5173)
```

빌드 / 미리보기:

```bash
npm run build
npm run preview
```

## 조작

| 입력 | 동작 |
| --- | --- |
| 방향키 / WASD | 이동 |
| 화면 D-패드 | 이동 (모바일) |
| 스와이프 | 이동 (모바일) |
| `Z` / 되돌리기 버튼 | 한 수 무르기 |
| `R` / 재시작 버튼 | 단계 다시 시작 |

## 구현된 PRD 요구사항

- **1~10단계**: 난이도 점진 상승 (1박스 → 4박스, 후반 미로형). 모든 레벨은 BFS 솔버로 풀이 가능 검증 완료.
- **동굴 테마**: 어두운 바위 벽 / 빛나는 크리스탈 목표 / 나무 궤짝 / 헤드램프 광부, 횃불·비네팅 연출.
- **부드러운 이동 애니메이션**: 플레이어·상자가 CSS `transform` 트랜지션으로 칸 사이를 미끄러지듯 이동.
- **단계 잠금/해제 + 진행 저장**: 직전 단계 클리어 시 다음 단계 해제, `localStorage` 자동 저장.
- **되돌리기 / 재시작**: 막힌 상황 복구 지원.
- **회원가입 없이 즉시 플레이**, 모바일 우선 반응형 레이아웃.

## 구조

```
src/
  App.jsx              # 화면 전환 (시작 / 단계선택 / 플레이)
  game.js              # 순수 게임 로직 (파싱, 이동, 클리어 판정)
  levels.js            # 검증된 10개 레벨 데이터
  useProgress.js       # localStorage 진행 저장 훅
  components/
    StartScreen.jsx
    LevelSelect.jsx
    GameScreen.jsx     # 입력(키보드/스와이프/D패드) + 게임 상태
    Board.jsx          # 정적 타일 + 애니메이션 개체 렌더링
    ClearOverlay.jsx
  styles.css           # 동굴 테마 & 애니메이션
```
