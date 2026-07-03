import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Board from "./Board.jsx";
import ClearOverlay from "./ClearOverlay.jsx";
import { LEVELS, TOTAL_LEVELS } from "../levels.js";
import { parseLevel, tryMove, isSolved, emptyFloorCells } from "../game.js";

const APPLE_DROP_CHANCE = 0.1; // 이동할 때마다 사과가 떨어질 확률 (10%)

const KEY_TO_DIR = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  W: "up",
  S: "down",
  A: "left",
  D: "right",
};

function initialState(level) {
  return {
    player: level.player,
    boxes: level.boxes,
    facing: "down",
    history: [],
    moves: 0,
    apples: [], // 바닥에 떨어져 있는 사과 [{id,r,c}]
    appleSeq: 0, // 사과 고유 id 시퀀스
    picks: 0, // 이번 판에서 주운 사과 누적 수 (지갑 저장 트리거용, 단조 증가)
  };
}

export default function GameScreen({
  levelIndex,
  progress,
  wallet,
  onExit,
  onGoLevel,
}) {
  const levelDef = LEVELS[levelIndex];
  const level = useMemo(() => parseLevel(levelDef), [levelDef]);

  const [state, setState] = useState(() => initialState(level));
  const [showClear, setShowClear] = useState(false);
  const [tile, setTile] = useState(44);

  const solved = useMemo(
    () => isSolved(level.goals, state.boxes),
    [level.goals, state.boxes]
  );
  const solvedRef = useRef(solved);
  solvedRef.current = solved;

  // 주운 사과를 Supabase 지갑에 누적 저장한다.
  // picks 증가분(delta)만큼만 더해, 레벨 전환으로 picks가 0으로 초기화돼도 감소하지 않는다.
  const { addApple } = wallet;
  const prevPicksRef = useRef(0);
  useEffect(() => {
    const delta = state.picks - prevPicksRef.current;
    prevPicksRef.current = state.picks;
    if (delta > 0) addApple(delta);
  }, [state.picks, addApple]);

  // 레벨이 바뀌면 상태 초기화
  useEffect(() => {
    setState(initialState(level));
    setShowClear(false);
  }, [level]);

  // 반응형 타일 크기 계산
  useEffect(() => {
    const calc = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxW = Math.min(vw - 24, 560);
      const maxH = vh - 250; // 헤더 + 컨트롤 영역 확보
      const t = Math.floor(Math.min(maxW / level.cols, maxH / level.rows));
      setTile(Math.max(26, Math.min(t, 60)));
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [level.cols, level.rows]);

  const move = useCallback(
    (dir) => {
      if (solvedRef.current) return;
      setState((prev) => {
        const res = tryMove(level.grid, prev.player, prev.boxes, dir);
        if (!res.moved) {
          return prev.facing === dir ? prev : { ...prev, facing: dir };
        }

        // 도착한 칸에 사과가 있으면 줍는다 (+1)
        let apples = prev.apples;
        const picked = apples.find(
          (a) => a.r === res.player.r && a.c === res.player.c
        );
        if (picked) {
          apples = apples.filter((a) => a.id !== picked.id);
        }

        // 10% 확률로 빈 바닥 칸에 새 사과를 떨어뜨린다
        let appleSeq = prev.appleSeq;
        if (Math.random() < APPLE_DROP_CHANCE) {
          const spots = emptyFloorCells(
            level.grid,
            res.player,
            res.boxes,
            apples,
            level.goals
          );
          if (spots.length > 0) {
            const spot = spots[Math.floor(Math.random() * spots.length)];
            apples = [...apples, { id: appleSeq, r: spot.r, c: spot.c }];
            appleSeq += 1;
          }
        }

        return {
          player: res.player,
          boxes: res.boxes,
          facing: dir,
          history: [
            ...prev.history,
            {
              player: prev.player,
              boxes: prev.boxes,
              apples: prev.apples,
            },
          ],
          moves: prev.moves + 1,
          apples,
          appleSeq,
          // 사과를 주웠으면 +1 (되돌리기로 감소하지 않는 단조 증가 값)
          picks: prev.picks + (picked ? 1 : 0),
        };
      });
    },
    [level.grid, level.goals]
  );

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.history.length === 0) return prev;
      const history = prev.history.slice();
      const last = history.pop();
      return {
        player: last.player,
        boxes: last.boxes,
        facing: prev.facing,
        history,
        moves: prev.moves + 1,
        apples: last.apples,
        appleSeq: prev.appleSeq, // id 시퀀스는 되돌리지 않아 충돌 방지
        picks: prev.picks, // 지갑에 이미 저장된 사과는 되돌려도 유지
      };
    });
  }, []);

  const restart = useCallback(() => {
    setState(initialState(level));
    setShowClear(false);
  }, [level]);

  // 키보드 입력
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        undo();
        return;
      }
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        restart();
        return;
      }
      const dir = KEY_TO_DIR[e.key];
      if (dir) {
        e.preventDefault();
        move(dir);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, undo, restart]);

  // 클리어 처리: 마지막 슬라이드 애니메이션이 끝난 뒤 오버레이 표시
  useEffect(() => {
    if (!solved) return;
    progress.markCleared(levelIndex);
    const t = setTimeout(() => setShowClear(true), 360);
    return () => clearTimeout(t);
  }, [solved, levelIndex, progress]);

  // 스와이프 입력
  const touchRef = useRef(null);
  const onTouchStart = (e) => {
    const t = e.changedTouches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    const start = touchRef.current;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const THRESHOLD = 24;
    if (Math.max(adx, ady) < THRESHOLD) return;
    if (adx > ady) move(dx > 0 ? "right" : "left");
    else move(dy > 0 ? "down" : "up");
    touchRef.current = null;
  };

  const hasNext = levelIndex < TOTAL_LEVELS - 1;

  return (
    <div className="screen game-screen">
      <header className="topbar">
        <button className="btn-icon" onClick={onExit} aria-label="단계 목록">
          ‹
        </button>
        <div className="topbar-center">
          <span className="topbar-title">
            {levelIndex + 1}. {levelDef.name}
          </span>
          <span className="stat-gauge">
            <span className="gauge-cell" aria-label={`이동 ${state.moves}회`}>
              <span className="gauge-glyph" aria-hidden>
                ⛏
              </span>
              <span className="gauge-cap">이동</span>
              <span className="move-val">{state.moves}</span>
            </span>
            <span
              className="gauge-cell"
              aria-label={`주운 사과 ${wallet.total}개`}
            >
              <span className="apple-pip" aria-hidden />
              <span className="gauge-cap">사과</span>
              <span className="apple-num" key={wallet.total}>
                {wallet.total}
              </span>
            </span>
          </span>
        </div>
        <button
          className="btn-icon"
          onClick={restart}
          aria-label="다시 시작"
          title="다시 시작 (R)"
        >
          ↺
        </button>
      </header>

      <p className="hint">{levelDef.hint}</p>

      <div
        className="board-wrap"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <Board
          level={level}
          player={state.player}
          boxes={state.boxes}
          apples={state.apples}
          facing={state.facing}
          solved={solved}
          tile={tile}
        />
        {showClear && (
          <ClearOverlay
            levelIndex={levelIndex}
            moves={state.moves}
            hasNext={hasNext}
            onNext={() => hasNext && onGoLevel(levelIndex + 1)}
            onReplay={restart}
            onLevels={onExit}
          />
        )}
      </div>

      <div className="controls">
        <div className="dpad">
          <button
            className="dbtn up"
            onClick={() => move("up")}
            aria-label="위로"
          >
            ▲
          </button>
          <button
            className="dbtn left"
            onClick={() => move("left")}
            aria-label="왼쪽으로"
          >
            ◀
          </button>
          <button
            className="dbtn down"
            onClick={() => move("down")}
            aria-label="아래로"
          >
            ▼
          </button>
          <button
            className="dbtn right"
            onClick={() => move("right")}
            aria-label="오른쪽으로"
          >
            ▶
          </button>
        </div>

        <div className="action-buttons">
          <button
            className="btn btn-ghost btn-sm"
            onClick={undo}
            disabled={state.history.length === 0}
          >
            ↶ 되돌리기
          </button>
          <button className="btn btn-ghost btn-sm" onClick={restart}>
            ↺ 재시작
          </button>
        </div>
      </div>
    </div>
  );
}
