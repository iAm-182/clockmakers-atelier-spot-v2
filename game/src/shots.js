// Screenshot staging: query parameters put the game into a real mid-play
// state so the maker's screenshots show actual gameplay — finds in a
// chosen order, a miss, a hint ripple, the lens, a combo burst, the
// keyboard reticle, a low clock. Example:
// ?shot=play&room=2&seq=0,3,m,1,4,6,9&time=107&hint=7&lens=330,300,b&burst=1

import { ROOMS } from "./scene-data.js";
import { startRoom, registerFind, registerMiss } from "./game-state.js";
import { spawnComboBurst, floatScoreText, applyHintRipple, drawLensView } from "./effects.js";

function parsePoint(text) {
  const parts = String(text || "").split(",");
  return { x: Number(parts[0] || 0), y: Number(parts[1] || 0), panel: parts[2] === "b" ? "b" : "a" };
}

export function stageShotState(state, hooks) {
  const params = new URLSearchParams(location.search);
  if (!params.has("shot")) return false;
  document.body.classList.add("shot-mode");
  const roomIndex = Math.min(ROOMS.length - 1, Math.max(0, Number(params.get("room") || 0)));
  startRoom(state, roomIndex);
  const diffs = ROOMS[roomIndex].differences;

  // Replay a find/miss sequence so score, combo and markers match play.
  const seq = (params.get("seq") || "").split(",").filter(Boolean);
  let lastFind = null;
  let lastPoints = 0;
  for (const token of seq) {
    if (token === "m") { registerMiss(state); continue; }
    const diff = diffs[Number(token)];
    if (!diff || state.found.has(diff.id)) continue;
    lastPoints = registerFind(state, diff);
    lastFind = diff;
    hooks.onFind(diff, state.found.size);
  }
  if (params.has("time")) state.timeLeft = Number(params.get("time"));
  if (params.has("misses")) state.misses = Number(params.get("misses"));
  hooks.redraw();

  if (params.has("hint")) {
    const diff = diffs[Number(params.get("hint"))];
    if (diff && !state.found.has(diff.id)) {
      state.hintsLeft = Math.max(0, state.hintsLeft - 1);
      state.score = Math.max(0, state.score - 50);
      applyHintRipple(document.getElementById("markers-a"), diff, true);
      applyHintRipple(document.getElementById("markers-b"), diff, true);
      hooks.redraw();
    }
  }
  if (params.get("burst") === "1" && lastFind) {
    const side = params.get("burstPanel") === "a" ? "a" : "b";
    const box = document.getElementById(`markers-${side}`);
    spawnComboBurst(box, lastFind.x, lastFind.y, state.combo, true);
    floatScoreText(box, lastFind.x, lastFind.y, lastPoints, true);
  }
  if (params.has("lens")) {
    const p = parsePoint(params.get("lens"));
    const canvas = document.getElementById(`canvas-${p.panel}`);
    const lens = document.getElementById("lens");
    const stage = document.getElementById("stage");
    drawLensView(lens, canvas, p.x, p.y);
    const stageRect = stage.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const px = canvasRect.left - stageRect.left + p.x;
    const py = canvasRect.top - stageRect.top + p.y;
    lens.style.left = `${Math.min(stageRect.width - 178, Math.max(2, px + 18))}px`;
    lens.style.top = `${Math.max(2, py - 188)}px`;
    lens.hidden = false;
  }
  if (params.has("reticle")) {
    const p = parsePoint(params.get("reticle"));
    hooks.placeReticle(p.panel, p.x, p.y);
  }
  if (params.has("toast")) hooks.showToast(params.get("toast"), 60000);
  return true;
}
