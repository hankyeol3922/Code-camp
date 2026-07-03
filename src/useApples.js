import { useCallback, useEffect, useRef, useState } from "react";
import { fetchApples, saveApples } from "./supabaseClient.js";

// 사과 지갑: Supabase의 item.apple에 누적 저장되어 새로고침해도 유지된다.
// (useProgress가 localStorage를 쓰는 것과 같은 역할을, 여기서는 Supabase가 담당)
export function useApples() {
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const totalRef = useRef(0); // 최신 합계 (비동기 저장 시 stale closure 방지)
  const loadedRef = useRef(false);

  // 최초 진입 시 저장된 사과 개수를 불러온다.
  useEffect(() => {
    let alive = true;
    fetchApples()
      .then((saved) => {
        if (!alive) return;
        // 불러오기 전에 이미 주운 사과(pending)가 있으면 합산해 덮어쓰기를 막는다.
        const pending = totalRef.current;
        const merged = saved + pending;
        totalRef.current = merged;
        setTotal(merged);
        loadedRef.current = true;
        setLoaded(true);
        if (pending > 0) saveApples(merged).catch((e) => console.warn(e));
      })
      .catch((e) => {
        if (!alive) return;
        console.warn(e); // 불러오기 실패해도 게임은 계속 진행 (합계 0에서 시작)
        loadedRef.current = true;
        setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // 주운 사과를 합계에 더하고 Supabase에 저장한다.
  const addApple = useCallback((n = 1) => {
    const next = totalRef.current + n;
    totalRef.current = next;
    setTotal(next);
    // 아직 로드 전이면 pending으로만 쌓아두고, 로드 완료 시 합산 저장한다.
    if (loadedRef.current) {
      saveApples(next).catch((e) => console.warn(e));
    }
  }, []);

  return { total, addApple, loaded };
}
