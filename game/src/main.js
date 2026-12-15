// Boot and game flow: wires state, painting, input, HUD, effects and
// the clock together. Click either picture (or move the reticle with
// the arrow keys and press Enter) where the two pictures differ.

import { ROOMS } from "./scene-data.js";
import { paintScene } from "./scene-painter.js";
import {
  createState, startRoom, currentRoom, hitTest, registerFind, registerMiss,
  useHint, tickClock, roomCleared, timeExpired, finishRoom, isLowTime,
} from "./game-state.js";
import {
  renderHud, renderPips, drawFoundMarker, clearMarkers, showToast,
  shakePanel, markRoomButtons, formatClock,
} from "./hud.js";
import { spawnComboBurst, floatScoreText, applyHintRipple } from "./effects.js";
import { attachPanelClick, attachMagnifierLens, createReticle, moveReticle, renderReticle } from "./input.js";
import { playFind, playMiss, playHint, playTick, playWin, playLose } from "./sound.js";
import { stageShotState } from "./shots.js";

const state = createState();
const reticle = createReticle();
const canvasA = document.getElementById("canvas-a");
const canvasB = document.getElementById("canvas-b");
const lens = document.getElementById("lens");
const stage = document.getElementById("stage");
let findOrder = 0;
let lastWholeSecond = -1;

function paintBothPanels() {
  paintScene(canvasA.getContext("2d"), currentRoom(state).id, "A");
  paintScene(canvasB.getContext("2d"), currentRoom(state).id, "B");
}

function refresh() {
  renderHud(state);
  renderPips(state);
  markRoomButtons(state);
  renderReticle(reticle);
}

function markFound(diff) {
  findOrder += 1;
  drawFoundMarker("markers-a", diff, findOrder);
  drawFoundMarker("markers-b", diff, findOrder);
}

function beginRoom(index) {
  startRoom(state, index);
  findOrder = 0;
  clearMarkers();
  paintBothPanels();
  refresh();
  document.getElementById("overlay").hidden = true;
  const room = currentRoom(state);
  showToast(`${room.name} · ${room.tierLabel} — find ${room.differences.length} differences!`);
}

function endRoom(won) {
  finishRoom(state);
  refresh();
  const overlay = document.getElementById("overlay");
  const title = document.getElementById("overlay-title");
  const body = document.getElementById("overlay-body");
  const nextBtn = document.getElementById("btn-next");
  if (won) {
    playWin();
    title.textContent = "Room cleared!";
    body.textContent = `Every difference found with ${formatClock(state.timeLeft)} to spare. ` +
      `Score ${state.score} (time bonus included), best combo x${state.bestCombo}, ${state.misses} misses. ` +
      (state.roomIndex < ROOMS.length - 1 ? "The next room hides more, and subtler, changes." : "That was the last room — sharp eyes!");
    nextBtn.textContent = state.roomIndex < ROOMS.length - 1 ? "Next room" : "Back to room 1";
  } else {
    playLose();
    title.textContent = "Time's up!";
    body.textContent = `${state.found.size} of ${currentRoom(state).differences.length} differences found. ` +
      `The unfound ones are still hiding among the decoys — try again with the lens and a hint.`;
    nextBtn.textContent = "Try again";
  }
  overlay.hidden = false;
}

function attemptMark(x, y, panelSide) {
  if (!state.running || state.paused || state.finished) return;
  const diff = hitTest(state, x, y);
  if (diff) {
    const points = registerFind(state, diff);
    markFound(diff);
    const box = document.getElementById(`markers-${panelSide}`);
    spawnComboBurst(box, diff.x, diff.y, state.combo, false);
    floatScoreText(box, diff.x, diff.y, points, false);
    playFind(state.combo);
    showToast(`Found: ${diff.label} (+${points})`);
    refresh();
    if (roomCleared(state)) endRoom(true);
  } else {
    registerMiss(state);
    playMiss();
    shakePanel(panelSide === "b" ? "panel-b" : "panel-a");
    showToast("Not a difference — 10 seconds lost.");
    refresh();
    if (timeExpired(state)) endRoom(false);
  }
}

function requestHint() {
  if (!state.running || state.paused || state.finished) return;
  const diff = useHint(state);
  if (!diff) { showToast("No hints left in this room."); return; }
  playHint();
  applyHintRipple(document.getElementById("markers-a"), diff, false);
  applyHintRipple(document.getElementById("markers-b"), diff, false);
  showToast("Hint: look inside the golden rings. (−50)");
  refresh();
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  showToast(state.paused ? "Paused. Press P to resume." : "Back to the hunt!");
  refresh();
}

attachPanelClick(canvasA, (x, y) => attemptMark(x, y, "a"));
attachPanelClick(canvasB, (x, y) => attemptMark(x, y, "b"));
attachMagnifierLens(canvasA, lens, stage);
attachMagnifierLens(canvasB, lens, stage);

document.getElementById("btn-hint").addEventListener("click", requestHint);
document.getElementById("btn-pause").addEventListener("click", togglePause);
document.getElementById("btn-restart").addEventListener("click", () => beginRoom(state.roomIndex));
document.getElementById("btn-replay").addEventListener("click", () => beginRoom(state.roomIndex));
document.getElementById("btn-next").addEventListener("click", () => {
  if (roomCleared(state)) beginRoom((state.roomIndex + 1) % ROOMS.length);
  else beginRoom(state.roomIndex);
});
document.querySelectorAll(".room-btn").forEach((btn) => {
  btn.addEventListener("click", () => beginRoom(Number(btn.dataset.room)));
});

document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 4 : 15;
  if (event.key === "ArrowLeft") { moveReticle(reticle, -step, 0); refresh(); event.preventDefault(); }
  else if (event.key === "ArrowRight") { moveReticle(reticle, step, 0); refresh(); event.preventDefault(); }
  else if (event.key === "ArrowUp") { moveReticle(reticle, 0, -step); refresh(); event.preventDefault(); }
  else if (event.key === "ArrowDown") { moveReticle(reticle, 0, step); refresh(); event.preventDefault(); }
  else if (event.key === "Tab") { reticle.panel = reticle.panel === "a" ? "b" : "a"; reticle.visible = true; refresh(); event.preventDefault(); }
  else if (event.key === "Enter" || event.key === " ") { attemptMark(reticle.x, reticle.y, reticle.panel); event.preventDefault(); }
  else if (event.key === "h" || event.key === "H") requestHint();
  else if (event.key === "p" || event.key === "P") togglePause();
  else if (event.key === "r" || event.key === "R") beginRoom(state.roomIndex);
});

let lastStamp = performance.now();
function gameLoop(stamp) {
  const delta = (stamp - lastStamp) / 1000;
  lastStamp = stamp;
  if (state.running && !state.finished) {
    tickClock(state, delta);
    renderHud(state);
    const whole = Math.ceil(state.timeLeft);
    if (isLowTime(state) && whole !== lastWholeSecond && whole <= 10) playTick();
    lastWholeSecond = whole;
    if (timeExpired(state)) endRoom(false);
  }
  requestAnimationFrame(gameLoop);
}

const staged = stageShotState(state, {
  redraw: () => { paintBothPanels(); refresh(); },
  onFind: (diff, n) => {
    findOrder = n;
    drawFoundMarker("markers-a", diff, n);
    drawFoundMarker("markers-b", diff, n);
  },
  placeReticle: (panel, x, y) => {
    reticle.panel = panel;
    reticle.x = x;
    reticle.y = y;
    reticle.visible = true;
    renderReticle(reticle);
  },
  showToast,
});
if (!staged) beginRoom(0);
else { paintBothPanels(); refresh(); }
requestAnimationFrame(gameLoop);
