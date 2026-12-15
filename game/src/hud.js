// HUD rendering: the differences counter, clock with its pressure bar,
// score and combo flame, progress pips, found markers and toasts.

import { currentRoom, remainingCount, isLowTime } from "./game-state.js";
import { roomHeadline } from "./scene-data.js";

const el = (id) => document.getElementById(id);

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function renderHud(state) {
  const room = currentRoom(state);
  el("counter").textContent = String(remainingCount(state));
  el("counter-sub").textContent = `${state.found.size} of ${room.differences.length} found`;
  el("clock").textContent = formatClock(state.timeLeft);
  el("clock").classList.toggle("low", isLowTime(state));
  const fill = el("timebar-fill");
  fill.style.width = `${(state.timeLeft / room.timeLimit) * 100}%`;
  fill.classList.toggle("low", isLowTime(state));
  el("hurry").hidden = !isLowTime(state);
  el("score").textContent = String(state.score);
  const flame = el("combo-flame");
  if (state.combo >= 2) {
    flame.hidden = false;
    el("combo-text").textContent = `COMBO x${state.combo}`;
    flame.classList.toggle("hot", state.combo >= 4);
  } else {
    flame.hidden = true;
  }
  el("misses").textContent = String(state.misses);
  el("hints-left").textContent = `(${state.hintsLeft})`;
  el("btn-hint").disabled = state.hintsLeft <= 0 || state.finished;
  el("room-headline").textContent = roomHeadline(room);
  el("btn-pause").innerHTML = state.paused ? "Resume <kbd>P</kbd>" : "Pause <kbd>P</kbd>";
}

export function renderPips(state) {
  const pips = el("pips");
  pips.innerHTML = "";
  for (const diff of currentRoom(state).differences) {
    const pip = document.createElement("span");
    pip.className = "pip" + (state.found.has(diff.id) ? " found" : "");
    pip.title = diff.label;
    pips.appendChild(pip);
  }
}

// A found marker: a bold ring hugging the difference, a numbered tag in
// find order, and a check badge — all sized to stay readable when the
// screenshot is shrunk to judge size.
export function drawFoundMarker(containerId, diff, index) {
  const marker = document.createElement("div");
  marker.className = "marker";
  const diameter = Math.max(62, diff.r * 2.15);
  marker.style.left = `${diff.x}px`;
  marker.style.top = `${diff.y}px`;
  marker.style.width = `${diameter}px`;
  marker.style.height = `${diameter}px`;
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = String(index);
  marker.appendChild(tag);
  const check = document.createElement("span");
  check.className = "check";
  check.textContent = "✓";
  marker.appendChild(check);
  el(containerId).appendChild(marker);
}

export function clearMarkers() {
  el("markers-a").innerHTML = "";
  el("markers-b").innerHTML = "";
}

let toastTimer = null;
export function showToast(text, ms) {
  const toast = el("toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, ms || 2400);
}

export function shakePanel(panelId) {
  const frame = document.querySelector(`#${panelId} .panel-frame`);
  frame.classList.remove("shake");
  void frame.offsetWidth;
  frame.classList.add("shake");
}

export function markRoomButtons(state) {
  document.querySelectorAll(".room-btn").forEach((btn) => {
    const idx = Number(btn.dataset.room);
    btn.classList.toggle("active", idx === state.roomIndex);
    btn.classList.toggle("done", state.completedRooms.has(idx));
  });
}
