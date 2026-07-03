import { useState } from "react";
import StartScreen from "./components/StartScreen.jsx";
import LevelSelect from "./components/LevelSelect.jsx";
import GameScreen from "./components/GameScreen.jsx";
import { useProgress } from "./useProgress.js";
import { useApples } from "./useApples.js";
import { TOTAL_LEVELS } from "./levels.js";

export default function App() {
  const [screen, setScreen] = useState("start"); // start | select | play
  const [levelIndex, setLevelIndex] = useState(0);
  const progress = useProgress();
  const wallet = useApples(); // Supabase에 저장되는 사과 지갑 (새로고침해도 유지)

  const startGame = () => {
    // 이어하기: 아직 클리어하지 않은 첫 레벨로 이동
    let next = 0;
    for (let i = 0; i < TOTAL_LEVELS; i++) {
      if (!progress.cleared.has(i)) {
        next = i;
        break;
      }
      next = i; // 모두 클리어 시 마지막 레벨
    }
    setLevelIndex(next);
    setScreen("play");
  };

  const openLevel = (index) => {
    setLevelIndex(index);
    setScreen("play");
  };

  return (
    <div className="app">
      <div className="cave-vignette" aria-hidden />
      {screen === "start" && (
        <StartScreen
          onStart={startGame}
          onSelect={() => setScreen("select")}
          clearedCount={progress.cleared.size}
        />
      )}

      {screen === "select" && (
        <LevelSelect
          progress={progress}
          onBack={() => setScreen("start")}
          onPick={openLevel}
        />
      )}

      {screen === "play" && (
        <GameScreen
          levelIndex={levelIndex}
          progress={progress}
          wallet={wallet}
          onExit={() => setScreen("select")}
          onGoLevel={openLevel}
        />
      )}
    </div>
  );
}
