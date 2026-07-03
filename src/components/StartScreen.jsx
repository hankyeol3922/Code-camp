import { TOTAL_LEVELS } from "../levels.js";

export default function StartScreen({ onStart, onSelect, clearedCount }) {
  const allCleared = clearedCount >= TOTAL_LEVELS;
  return (
    <div className="screen start-screen">
      <div className="torch torch-left" aria-hidden />
      <div className="torch torch-right" aria-hidden />

      <div className="start-content">
        <p className="eyebrow">동굴 퍼즐</p>
        <h1 className="game-title">
          동굴 <span className="accent">소코반</span>
        </h1>
        <p className="subtitle">상자를 밀어 빛나는 자리로 옮기세요.</p>

        <div className="start-buttons">
          <button className="btn btn-primary" onClick={onStart}>
            {clearedCount > 0 && !allCleared ? "이어하기" : "게임 시작"}
          </button>
          <button className="btn btn-ghost" onClick={onSelect}>
            단계 선택
          </button>
        </div>

        <p className="progress-line">
          {allCleared
            ? "🎉 모든 단계를 클리어했어요!"
            : `클리어 ${clearedCount} / ${TOTAL_LEVELS} 단계`}
        </p>
      </div>

      <p className="footnote">버스·지하철에서 짧게 즐기는 논리 퍼즐</p>
    </div>
  );
}
