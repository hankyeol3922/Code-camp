// Supabase 연동 (SDK 없이 PostgREST REST API를 fetch로 직접 호출한다).
// 사과 지갑은 item 테이블의 고정 행(id=1) 하나로 관리하며, apple 컬럼에 누적 개수를 저장한다.

const BASE_URL = import.meta.env.VITE_SUPABASE_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const REST = `${BASE_URL}/rest/v1`;
const HEADERS = {
  apikey: API_KEY,
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
};

const WALLET_ID = 1; // 전역 사과 지갑을 담는 item 행

// 저장된 사과 개수를 불러온다. 행이 없으면 0.
export async function fetchApples() {
  const res = await fetch(`${REST}/item?id=eq.${WALLET_ID}&select=apple`, {
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`사과 불러오기 실패: ${res.status}`);
  const rows = await res.json();
  return rows[0]?.apple ?? 0;
}

// 사과 개수를 저장한다. upsert라 행이 없으면 새로 만들고, 있으면 갱신한다.
export async function saveApples(total) {
  const res = await fetch(`${REST}/item`, {
    method: "POST",
    headers: { ...HEADERS, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ id: WALLET_ID, apple: total }),
  });
  if (!res.ok) throw new Error(`사과 저장 실패: ${res.status}`);
}
