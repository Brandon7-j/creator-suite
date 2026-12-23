const IGNORE_CLASSES = [
  "cv-coach-grid",
  "svg-icon-grid",
  "shortcuts-grid",
  "swatch-row",
  "row",
  "subtabs"
];

function isTwoColumnWorkspaceGrid(el) {
  if (!el || el.nodeType !== 1) return false;
  if (IGNORE_CLASSES.some((c) => el.classList.contains(c))) return false;
  if (el.id === "cvChecksGrid" || el.id === "notesChecksGrid" || el.id === "svgIconGrid") return false;

  const kids = [...el.children].filter((c) => c.nodeType === 1 && c.tagName !== "STYLE" && c.tagName !== "SCRIPT");
  if (kids.length !== 2) return false;

  if (el.classList.contains("grid-2") || el.classList.contains("studio-grid") || el.classList.contains("design-grid")) {
    return true;
  }

  const cs = window.getComputedStyle(el);
  if (cs.display === "grid") {
    const cols = (cs.gridTemplateColumns || "").trim().split(/\s+/).filter(Boolean);
    if (cols.length === 2) return true;
  }
  return false;
}

export function applyDualPaneScroll(scope = null) {
  const root = scope || document.getElementById("workspace") || document.querySelector("main") || document.body;
  if (!root) return;

  const candidates = root.querySelectorAll(".grid-2, .studio-grid, .design-grid, div");
  candidates.forEach((el) => {
    if (!isTwoColumnWorkspaceGrid(el)) return;
    // Do not nest split-scroll inside another split-scroll pane
    if (el.parentElement && el.parentElement.closest(".dual-scroll-grid")) return;

    el.classList.add("dual-scroll-grid");
    const kids = [...el.children].filter((c) => c.nodeType === 1 && c.tagName !== "STYLE" && c.tagName !== "SCRIPT");
    kids.forEach((pane) => {
      pane.classList.add("dual-scroll-pane");
      if (pane.querySelector("canvas")) {
        pane.classList.add("dual-scroll-canvas");
      }
    });
  });
}

let initialized = false;
export function initDualPaneScroll() {
  if (initialized) {
    applyDualPaneScroll();
    return;
  }
  initialized = true;

  const target = document.getElementById("workspace") || document.querySelector("main") || document.body;
  let rafId = null;
  const schedule = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => applyDualPaneScroll(target));
  };

  const observer = new MutationObserver(schedule);
  observer.observe(target, { childList: true, subtree: true });
  window.addEventListener("resize", schedule);

  schedule();
  setTimeout(schedule, 300);
}










