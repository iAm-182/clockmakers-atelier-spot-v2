// Find effects: the combo burst of sparks on a good mark, the floating
// score text, and the hint ripple that rings an unfound difference.
// A frozen variant renders the same effect mid-burst for screenshots.

const SPARK_COLOURS = ["#ffd166", "#ff6b81", "#7bed9f", "#70a1ff", "#f4e9c8", "#ff9f43"];

export function spawnComboBurst(container, x, y, combo, frozen) {
  const burst = document.createElement("div");
  burst.className = "burst" + (frozen ? " frozen" : "");
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  const sparks = 8 + Math.min(combo, 6) * 2;
  for (let i = 0; i < sparks; i++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    const angle = (Math.PI * 2 * i) / sparks + (i % 3) * 0.13;
    const dist = 34 + (i % 4) * 11;
    spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    spark.style.background = SPARK_COLOURS[i % SPARK_COLOURS.length];
    spark.style.animationDelay = `${(i % 5) * 18}ms`;
    burst.appendChild(spark);
  }
  const flash = document.createElement("span");
  flash.className = "burst-flash";
  burst.appendChild(flash);
  container.appendChild(burst);
  if (!frozen) setTimeout(() => burst.remove(), 950);
  return burst;
}

export function floatScoreText(container, x, y, points, frozen) {
  const node = document.createElement("div");
  node.className = "float-score" + (frozen ? " frozen" : "");
  node.textContent = `+${points}`;
  node.style.left = `${x}px`;
  node.style.top = `${y - 34}px`;
  container.appendChild(node);
  if (!frozen) setTimeout(() => node.remove(), 1150);
  return node;
}

// Two expanding gold rings around an unfound difference. The inner ring
// stays visible so the hint reads clearly even in a still screenshot.
export function applyHintRipple(container, diff, frozen) {
  const wrap = document.createElement("div");
  wrap.className = "hint-ripple" + (frozen ? " frozen" : "");
  wrap.style.left = `${diff.x}px`;
  wrap.style.top = `${diff.y}px`;
  const size = diff.r * 3.4;
  wrap.style.width = `${size}px`;
  wrap.style.height = `${size}px`;
  for (const cls of ["ripple-ring outer", "ripple-ring inner", "ripple-core"]) {
    const ring = document.createElement("span");
    ring.className = cls;
    wrap.appendChild(ring);
  }
  container.appendChild(wrap);
  if (!frozen) setTimeout(() => wrap.remove(), 2800);
  return wrap;
}

// Draws the magnifier's zoomed view of a panel region into the lens
// canvas, with a fine crosshair at its centre.
export function drawLensView(lensCanvas, sourceCanvas, x, y) {
  const ctx = lensCanvas.getContext("2d");
  const size = lensCanvas.width;
  const zoom = 2.4;
  const view = size / zoom;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(sourceCanvas, x - view / 2, y - view / 2, view, view, 0, 0, size, size);
  ctx.strokeStyle = "rgba(43,33,24,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(size / 2 - 12, size / 2); ctx.lineTo(size / 2 + 12, size / 2);
  ctx.moveTo(size / 2, size / 2 - 12); ctx.lineTo(size / 2, size / 2 + 12);
  ctx.stroke();
}
