// 소코반 순수 게임 로직 (UI와 분리)

export const CELL = {
  WALL: "wall",
  FLOOR: "floor",
  GOAL: "goal",
  OUTSIDE: "outside", // 외곽(렌더링 시 비워둠)
};

export const DIRS = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
};

export const cellKey = (r, c) => `${r},${c}`;

/**
 * 레벨 문자열 맵을 파싱해 정적/동적 데이터로 분리한다.
 * 정적: rows, cols, grid(셀 종류), goals(Set)
 * 동적: player {r,c}, boxes [{id,r,c}]
 */
export function parseLevel(level) {
  const map = level.map;
  const rows = map.length;
  const cols = Math.max(...map.map((line) => line.length));

  const grid = [];
  const goals = new Set();
  const boxes = [];
  let player = null;
  let boxId = 0;

  for (let r = 0; r < rows; r++) {
    const gridRow = [];
    const line = map[r].padEnd(cols, " ");
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      let type;
      if (ch === "#") type = CELL.WALL;
      else if (ch === ".") type = CELL.GOAL;
      else if (ch === "*") type = CELL.GOAL; // 목표 위 상자
      else if (ch === "+") type = CELL.GOAL; // 목표 위 플레이어
      else if (ch === " ") type = CELL.FLOOR;
      else type = CELL.FLOOR; // $, @ 등은 바닥 위에 존재

      if (ch === "." || ch === "*" || ch === "+") goals.add(cellKey(r, c));
      if (ch === "$" || ch === "*") boxes.push({ id: boxId++, r, c });
      if (ch === "@" || ch === "+") player = { r, c };

      gridRow.push(type);
    }
    grid.push(gridRow);
  }

  // 벽으로 둘러싸이지 않은 바깥쪽 바닥을 OUTSIDE로 표시 (가장자리에서 flood fill)
  markOutside(grid, rows, cols);

  return { rows, cols, grid, goals, player, boxes };
}

// 보드 가장자리에 닿은 바닥은 '동굴 외부'로 표시해 빈 공간으로 렌더링한다.
function markOutside(grid, rows, cols) {
  const stack = [];
  const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));

  const pushIfFloor = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols) return;
    if (visited[r][c]) return;
    if (grid[r][c] === CELL.WALL) return;
    visited[r][c] = true;
    stack.push([r, c]);
  };

  for (let r = 0; r < rows; r++) {
    pushIfFloor(r, 0);
    pushIfFloor(r, cols - 1);
  }
  for (let c = 0; c < cols; c++) {
    pushIfFloor(0, c);
    pushIfFloor(rows - 1, c);
  }

  while (stack.length) {
    const [r, c] = stack.pop();
    if (grid[r][c] === CELL.FLOOR) grid[r][c] = CELL.OUTSIDE;
    pushIfFloor(r - 1, c);
    pushIfFloor(r + 1, c);
    pushIfFloor(r, c - 1);
    pushIfFloor(r, c + 1);
  }
}

export function isWall(grid, r, c) {
  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return true;
  const t = grid[r][c];
  return t === CELL.WALL || t === CELL.OUTSIDE;
}

const boxAt = (boxes, r, c) => boxes.find((b) => b.r === r && b.c === c);

/**
 * 한 방향으로 이동 시도. 결과로 새 player/boxes와 이동 여부, 미는 방향을 반환.
 * 상태는 불변(immutable)으로 새 객체를 생성한다.
 */
export function tryMove(grid, player, boxes, dirName) {
  const dir = DIRS[dirName];
  if (!dir) return { moved: false, player, boxes };

  const nr = player.r + dir.dr;
  const nc = player.c + dir.dc;

  if (isWall(grid, nr, nc)) return { moved: false, player, boxes };

  const pushed = boxAt(boxes, nr, nc);
  if (pushed) {
    const br = nr + dir.dr;
    const bc = nc + dir.dc;
    if (isWall(grid, br, bc) || boxAt(boxes, br, bc)) {
      return { moved: false, player, boxes };
    }
    const newBoxes = boxes.map((b) =>
      b.id === pushed.id ? { ...b, r: br, c: bc } : b
    );
    return { moved: true, player: { r: nr, c: nc }, boxes: newBoxes, facing: dirName };
  }

  return { moved: true, player: { r: nr, c: nc }, boxes, facing: dirName };
}

export function isSolved(goals, boxes) {
  if (boxes.length === 0) return false;
  return boxes.every((b) => goals.has(cellKey(b.r, b.c)));
}

/**
 * 사과가 떨어질 수 있는 빈 바닥 칸 목록을 반환한다. (순수 함수)
 * 벽/외부/상자/플레이어/기존 사과/목표 지점은 제외한다.
 * 랜덤 선택은 호출하는 UI 레이어에서 수행한다.
 */
export function emptyFloorCells(grid, player, boxes, apples, goals) {
  const occupied = new Set();
  occupied.add(cellKey(player.r, player.c));
  for (const b of boxes) occupied.add(cellKey(b.r, b.c));
  for (const a of apples) occupied.add(cellKey(a.r, a.c));

  const cells = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (isWall(grid, r, c)) continue;
      const key = cellKey(r, c);
      if (occupied.has(key)) continue;
      if (goals.has(key)) continue; // 목표 지점은 빛나는 룬이라 사과를 두지 않는다
      cells.push({ r, c });
    }
  }
  return cells;
}
