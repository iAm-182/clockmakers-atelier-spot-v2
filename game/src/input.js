// Input: mouse clicks on either panel, a magnifier lens that follows the
// pointer, and a keyboard reticle for playing without a mouse.

import { PANEL_W, PANEL_H } from "./scene-data.js";
import { drawLensView } from "./effects.js";

export function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

export function attachPanelClick(canvas, onMark) {
  canvas.addEventListener("click", (event) => {
    const p = panelPoint(event, canvas);
    onMark(p.x, p.y);
  });
}

// The lens floats beside the pointer showing a 2.4x view of the panel
// under it, so small details can be inspected before marking.
export function attachMagnifierLens(canvas, lensCanvas, stageEl) {
  canvas.addEventListener("mousemove", (event) => {
    const p = panelPoint(event, canvas);
    drawLensView(lensCanvas, canvas, p.x, p.y);
    const stageRect = stageEl.getBoundingClientRect();
    const lensSize = lensCanvas.width;
    let left = event.clientX - stageRect.left + 22;
    let top = event.clientY - stageRect.top - lensSize - 16;
    if (top < 0) top = event.clientY - stageRect.top + 22;
    if (left + lensSize > stageRect.width) left = event.clientX - stageRect.left - lensSize - 22;
    lensCanvas.style.left = `${left}px`;
    lensCanvas.style.top = `${top}px`;
    lensCanvas.hidden = false;
  });
  canvas.addEventListener("mouseleave", () => { lensCanvas.hidden = true; });
}

export function createReticle() {
  return { panel: "a", x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
}

export function moveReticle(reticle, dx, dy) {
  reticle.x = Math.min(PANEL_W - 5, Math.max(5, reticle.x + dx));
  reticle.y = Math.min(PANEL_H - 5, Math.max(5, reticle.y + dy));
  reticle.visible = true;
}

export function renderReticle(reticle) {
  for (const side of ["a", "b"]) {
    const node = document.getElementById(`reticle-${side}`);
    const show = reticle.visible && reticle.panel === side;
    node.hidden = !show;
    if (show) {
      node.style.left = `${reticle.x}px`;
      node.style.top = `${reticle.y}px`;
    }
  }
}
