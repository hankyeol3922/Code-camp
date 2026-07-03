import { LEVELS } from "../levels.js";

export default function LevelSelect({ progress, onBack, onPick }) {
  return (
    <div className="screen select-screen">
      <header className="topbar">
        <button className="btn-icon" onClick={onBack} aria-label="뒤로">
          ‹
        </button>
        <h2 className="topbar-title">단계 선택</h2>
        <span className="topbar-spacer" />
      </header>

      <div className="level-grid">
        {LEVELS.map((lv, i) => {
          const unlocked = progress.isUnlocked(i);
          const done = progress.cleared.has(i);
          return (
            <button
              key={i}
              className={`level-tile ${unlocked ? "" : "locked"} ${
                done ? "done" : ""
              }`}
              disabled={!unlocked}
              onClick={() => unlocked && onPick(i)}
            >
              {unlocked ? (
                <>
                  <span className="level-num">{i + 1}</span>
                  <span className="level-name">{lv.name}</span>
                  <span className="level-badge">{done ? "★" : ""}</span>
                </>
              ) : (
                <span className="lock-icon" aria-label="잠김">
                  🔒
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
