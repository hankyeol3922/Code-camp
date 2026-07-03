import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "cave-sokoban-progress-v1";

// 진행 상황: 클리어한 레벨 인덱스 Set. localStorage에 자동 저장.
function loadCleared() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((n) => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

export function useProgress() {
  const [cleared, setCleared] = useState(() => new Set(loadCleared()));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...cleared]));
    } catch {
      /* 저장 실패는 무시 (시크릿 모드 등) */
    }
  }, [cleared]);

  const markCleared = useCallback((index) => {
    setCleared((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => setCleared(new Set()), []);

  // 0단계는 항상 열림, 그 외에는 직전 단계를 클리어해야 열림.
  const isUnlocked = useCallback(
    (index) => index === 0 || cleared.has(index - 1),
    [cleared]
  );

  return { cleared, markCleared, resetProgress, isUnlocked };
}
