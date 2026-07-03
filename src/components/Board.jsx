import { CELL, cellKey } from "../game.js";

// 정적 셀 배경 + 절대 위치로 애니메이션되는 플레이어/상자를 렌더링.
export default function Board({ level, player, boxes, apples = [], facing, solved, tile }) {
  const { rows, cols, grid, goals } = level;

  const cellClass = (type, r, c) => {
    if (type === CELL.WALL) return "cell cell-wall";
    if (type === CELL.OUTSIDE) return "cell cell-outside";
    const isGoal = goals.has(cellKey(r, c));
    return `cell cell-floor${isGoal ? " cell-goal" : ""}`;
  };

  const boardStyle = {
    "--tile": `${tile}px`,
    "--cols": cols,
    "--rows": rows,
    width: `calc(var(--tile) * ${cols})`,
    height: `calc(var(--tile) * ${rows})`,
  };

  const entityStyle = (r, c) => ({
    transform: `translate(calc(var(--tile) * ${c}), calc(var(--tile) * ${r}))`,
  });

  return (
    <div className={`board ${solved ? "board-solved" : ""}`} style={boardStyle}>
      {/* 정적 레이어 */}
      <div className="board-grid" aria-hidden>
        {grid.map((row, r) =>
          row.map((type, c) => (
            <div key={`${r}-${c}`} className={cellClass(type, r, c)}>
              {type === CELL.FLOOR && goals.has(cellKey(r, c)) && (
                <span className="goal-glow" />
              )}
            </div>
          ))
        )}
      </div>

      {/* 상자 레이어 */}
      {boxes.map((b) => {
        const onGoal = goals.has(cellKey(b.r, b.c));
        return (
          <div
            key={b.id}
            className={`entity box ${onGoal ? "box-on-goal" : ""}`}
            style={entityStyle(b.r, b.c)}
          >
            {/* 위치가 바뀔 때만 key가 바뀌어 remount → 밀림 충격 애니메이션 재생 */}
            <span key={`${b.r}-${b.c}`} className="box-hit">
              <span className="box-face" />
            </span>
          </div>
        );
      })}

      {/* 사과 레이어 */}
      {apples.map((a) => (
        <div key={a.id} className="entity apple" style={entityStyle(a.r, a.c)}>
          <span className="apple-body" />
        </div>
      ))}

      {/* 플레이어 레이어 */}
      <div
        className={`entity player face-${facing}`}
        style={entityStyle(player.r, player.c)}
      >
        {/* 한 칸 이동할 때만 key가 바뀌어 remount → 발걸음(hop) 애니메이션 재생 */}
        <span key={`${player.r}-${player.c}`} className="player-hop">
          <span className="player-body" />
        </span>
        <span className="player-lamp" />
      </div>
    </div>
  );
}
