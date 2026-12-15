// Game state: the current room, what has been found, the clock, the score
// and the combo streak that makes consecutive finds pay more.

import { ROOMS } from "./scene-data.js";

export const MISS_PENALTY_SECONDS = 10;
export const HINTS_PER_ROOM = 3;
export const LOW_TIME_SECONDS = 30;

export function createState() {
  return {
    roomIndex: 0,
    found: new Set(),
    misses: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hintsLeft: HINTS_PER_ROOM,
    timeLeft: ROOMS[0].timeLimit,
    running: false,
    paused: false,
    finished: false,
    completedRooms: new Set(),
    totalScore: 0,
  };
}

export function currentRoom(state) {
  return ROOMS[state.roomIndex];
}

export function remainingCount(state) {
  return currentRoom(state).differences.length - state.found.size;
}

export function startRoom(state, roomIndex) {
  state.roomIndex = roomIndex;
  state.found = new Set();
  state.misses = 0;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.hintsLeft = HINTS_PER_ROOM;
  state.timeLeft = currentRoom(state).timeLimit;
  state.running = true;
  state.paused = false;
  state.finished = false;
}

// Returns the unfound difference hit at (x, y), or null for a miss.
export function hitTest(state, x, y) {
  for (const diff of currentRoom(state).differences) {
    if (state.found.has(diff.id)) continue;
    const dx = x - diff.x;
    const dy = y - diff.y;
    if (dx * dx + dy * dy <= diff.r * diff.r) return diff;
  }
  return null;
}

export function registerFind(state, diff) {
  state.found.add(diff.id);
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const points = 100 + (state.combo - 1) * 25;
  state.score += points;
  return points;
}

export function registerMiss(state) {
  state.misses += 1;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - MISS_PENALTY_SECONDS);
  state.score = Math.max(0, state.score - 30);
}

export function useHint(state) {
  if (state.hintsLeft <= 0) return null;
  const unfound = currentRoom(state).differences.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return null;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  return unfound[Math.floor(Math.random() * unfound.length)];
}

export function tickClock(state, deltaSeconds) {
  if (!state.running || state.paused || state.finished) return;
  state.timeLeft = Math.max(0, state.timeLeft - deltaSeconds);
}

export function isLowTime(state) {
  return state.timeLeft < LOW_TIME_SECONDS && !state.finished;
}

export function roomCleared(state) {
  return remainingCount(state) === 0;
}

export function timeExpired(state) {
  return state.timeLeft <= 0 && !roomCleared(state);
}

export function finishRoom(state) {
  state.finished = true;
  state.running = false;
  if (roomCleared(state)) {
    state.score += Math.round(state.timeLeft) * 5;
    state.completedRooms.add(state.roomIndex);
  }
  state.totalScore += state.score;
}
