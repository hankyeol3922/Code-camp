import { TOTAL_LEVELS } from "../levels.js";

export default function ClearOverlay({
  levelIndex,
  moves,
  hasNext,
  onNext,
  onReplay,
  onLevels,
}) {
  const isLast = !hasNext;
  return (
    <div className="clear-overlay">
      <div className="clear-card">
        <div className="clear-spark" aria-hidden>
          ✦
        </div>
        <h2 className="clear-title">
          {isLast ? "모든 단계 클리어!" : "단계 클리어!"}
        </h2>
        <p className="clear-sub">
          {isLast
            ? `${TOTAL_LEVELS}개의 동굴을 모두 정복했어요 🎉`
            : `${levelIndex + 1}단계 완료 · 이동 ${moves}회`}
        </p>

        <div className="clear-buttons">
          {hasNext ? (
            <button className="btn btn-primary" onClick={onNext}>
              다음 단계 ▶
            </button>
          ) : (
            <button className="btn btn-primary" onClick={onLevels}>
              단계 목록으로
            </button>
          )}
          <button className="btn btn-ghost" onClick={onReplay}>
            다시하기
          </button>
          {hasNext && (
            <button className="btn btn-text" onClick={onLevels}>
              단계 목록
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
