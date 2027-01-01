const MODES = Object.freeze([
  { name: "solid", fill: "currentColor" },
  { name: "striped", fill: "url(#wordmark-stripes)" },
  { name: "outlined", fill: "var(--color-bg)" },
]);

function initWordmark(root = document) {
  const wordmark = root.querySelector("[data-wordmark]");
  if (!wordmark) return null;

  const front = wordmark.querySelector("#wordmark-front");
  const layers = [...wordmark.querySelectorAll(".wordmark-layer")];
  if (!front || layers.length === 0) return null;

  const initialTransforms = layers.map((layer) => layer.getAttribute("transform") || "");

  const setDepth = (dx, dy) => {
    const count = layers.length;
    for (let i = 0; i < count; i += 1) {
      const step = count - i;
      layers[i].setAttribute(
        "transform",
        `translate(${Math.round(step * dx * 100) / 100} ${Math.round(step * dy * 100) / 100})`,
      );
    }
  };

  let modeIndex = Math.max(
    0,
    MODES.findIndex((mode) => mode.name === wordmark.dataset.mode),
  );

  const applyMode = (index) => {
    const mode = MODES[index];
    wordmark.dataset.mode = mode.name;
    front.setAttribute("fill", mode.fill);
  };

  wordmark.addEventListener("click", () => {
    modeIndex = (modeIndex + 1) % MODES.length;
    applyMode(modeIndex);
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const handlePointerMove = (event) => {
    if (reducedMotion.matches) return;
    const rect = wordmark.getBoundingClientRect();
    if (rect.width <= 0) return;
    const dx = 3 * (0.5 - (event.clientX - rect.left) / rect.width);
    setDepth(dx, 1.4);
  };

  const resetDepth = () => {
    for (let i = 0; i < layers.length; i += 1) {
      if (initialTransforms[i]) {
        layers[i].setAttribute("transform", initialTransforms[i]);
      } else {
        layers[i].removeAttribute("transform");
      }
    }
  };

  wordmark.addEventListener("pointermove", handlePointerMove);
  wordmark.addEventListener("pointerleave", resetDepth);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) resetDepth();
  });

  return { applyMode, resetDepth };
}

initWordmark();

const clock = document.querySelector("time");
const cairo = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  hour: "2-digit",
  minute: "2-digit",
});

function tick() {
  clock.textContent = cairo.format(new Date());
}
tick();
document.querySelector("[data-clock]").hidden = false;
setInterval(tick, 1000);

const share = document.querySelector("#share");
const label = share.querySelector("span");
let resetLabel;
share.hidden = false;
share.addEventListener("click", async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    label.textContent = "Link copied";
    clearTimeout(resetLabel);
    resetLabel = setTimeout(() => { label.textContent = "Share"; }, 2200);
  } catch {
    window.prompt("Copy this link", url);
  }
});
