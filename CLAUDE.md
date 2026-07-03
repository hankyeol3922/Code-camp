# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A cave-themed Sokoban puzzle game (동굴 소코반), built with React 18 + Vite. The product spec lives in `prd.md`. UI strings and code comments are in Korean.

## Commands

```bash
npm install
npm run dev      # Vite dev server (http://localhost:5173)
npm run build    # production build to dist/
npm run preview  # serve the built bundle
```

There is no test runner, linter, or formatter configured — these scripts are the entire toolchain.

## Architecture

The central design rule is a **strict split between pure game logic and React UI**. Keep all rules/state-transition code in `game.js` with no React imports; components only render state and dispatch intents.

- **`src/game.js`** — pure, framework-free game core. `parseLevel` turns an ASCII map into static data (`grid`, `goals`) plus dynamic data (`player`, `boxes`). `tryMove` is **immutable**: it returns brand-new `player`/`boxes` objects rather than mutating, which is what makes the undo history (snapshots) and React re-renders work. `isSolved` checks every box sits on a goal.

- **`src/levels.js`** — the 10 levels as ASCII strings. Legend: `#` wall, ` ` floor, `.` goal, `$` box, `*` box-on-goal, `@` player, `+` player-on-goal. **Every level must be verified solvable by a BFS solver before being added** (see file header). Box count and maze complexity ramp up by index.

- **`src/App.jsx`** — top-level screen state machine: `start | select | play`. Holds `levelIndex` and the `useProgress` hook.

- **`src/components/GameScreen.jsx`** — owns live game state (`player`, `boxes`, `facing`, `history`, `moves`) and **all input**: keyboard (arrows + WASD, `Z` undo, `R` restart), touch swipe, and on-screen D-pad. Undo pops the history stack; restart re-derives `initialState`. Clear is detected reactively, then the overlay is shown after a 360ms delay so the final slide animation finishes first.

- **`src/components/Board.jsx`** — renders **two layers**: a static grid layer (walls/floor/goals) and absolutely-positioned entity layer (boxes + player). Entities are positioned with `transform: translate(...)` and keyed by stable id, so moving a box's `{r,c}` makes CSS smoothly animate the slide. This is the mechanism behind the "smooth movement" PRD requirement — don't replace it with grid-reflow rendering.

- **`src/useProgress.js`** — cleared-level `Set` persisted to `localStorage` (`cave-sokoban-progress-v1`). Unlock is sequential: level `N` is playable only once `N-1` is cleared (level 0 always open).

### Non-obvious gotcha: the OUTSIDE flood-fill

After parsing, `markOutside` flood-fills floor cells reachable from the board edge and retags them `CELL.OUTSIDE`. These render as empty void **and `isWall` treats them as walls**. Consequence: a level map must be fully enclosed by `#` walls — any floor space that "leaks" to the edge becomes non-walkable void, not playable floor. When authoring or editing levels, keep the playable area sealed.
