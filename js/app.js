import { initDualPaneScroll, applyDualPaneScroll } from "./utils/dualPaneScroll.js?v=54";
import { exportNamespacedBackup, importNamespacedBackup, safeLoad, safeSave, showToast } from "./utils/safe.js?v=54";

const loaders = {
  resumeLinkedin: async () => (await import("./modules/resumeLinkedin.js?v=54")).renderResumeLinkedin,
  carousel: async () => (await import("./modules/carousel.js?v=54")).renderCarousel,
  design: async () => (await import("./modules/design.js?v=54")).renderDesign,
  marketing: async () => (await import("./modules/marketing.js?v=54")).renderMarketing,
  ochiengsNotes: async () => (await import("./modules/ochiengsNotes.js?v=54")).renderOchiengsNotes,
};

const DEFAULT_THEME = { bg: "#0b1120", text: "#f8fafc", custom: false };

function hexToRgb(hex) {
  const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#0b1120";
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
function rgbToHex(r, g, b) {
  const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}
function adjustHex(hex, delta) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + delta, g + delta, b + delta);
}
function mixHex(h1, h2, w = 0.4) {
  const [r1, g1, b1] = hexToRgb(h1);
  const [r2, g2, b2] = hexToRgb(h2);
  return rgbToHex(r1 * (1 - w) + r2 * w, g1 * (1 - w) + g2 * w, b1 * (1 - w) + b2 * w);
}
function isLightHex(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 140;
}

function applySiteTheme(theme, persist = true) {
  const bg = /^#[0-9a-f]{6}$/i.test(theme?.bg) ? theme.bg : DEFAULT_THEME.bg;
  const text = /^#[0-9a-f]{6}$/i.test(theme?.text) ? theme.text : DEFAULT_THEME.text;
  const custom = Boolean(theme?.custom);
  const light = isLightHex(bg);
  const s = document.documentElement.style;
  s.setProperty("--bg", bg);
  s.setProperty("--panel", light ? adjustHex(bg, -8) : adjustHex(bg, 12));
  s.setProperty("--panel-alt", light ? adjustHex(bg, -18) : adjustHex(bg, -6));
  s.setProperty("--border", light ? adjustHex(bg, -42) : adjustHex(bg, 34));
  s.setProperty("--text", text);
  s.setProperty("--muted", mixHex(text, bg, 0.38));

  if (custom) document.body.dataset.customTheme = "true";
  else delete document.body.dataset.customTheme;

  const bgPicker = document.getElementById("siteBgPicker");
  const txtPicker = document.getElementById("siteTextPicker");
  if (bgPicker) bgPicker.value = bg;
  if (txtPicker) txtPicker.value = text;
  if (persist) safeSave("siteTheme", { bg, text, custom });
}

const currentTheme = safeLoad("siteTheme", DEFAULT_THEME);
applySiteTheme(currentTheme, false);

document.getElementById("siteBgPicker")?.addEventListener("input", (e) => {
  applySiteTheme({ bg: e.target.value, text: document.getElementById("siteTextPicker")?.value || DEFAULT_THEME.text, custom: true });
});
document.getElementById("siteTextPicker")?.addEventListener("input", (e) => {
  applySiteTheme({ bg: document.getElementById("siteBgPicker")?.value || DEFAULT_THEME.bg, text: e.target.value, custom: true });
});
document.getElementById("themeDarkBtn")?.addEventListener("click", () => {
  applySiteTheme({ bg: "#0b1120", text: "#f8fafc", custom: true });
  showToast("Dark theme applied to all pages");
});
document.getElementById("themeLightBtn")?.addEventListener("click", () => {
  applySiteTheme({ bg: "#f8fafc", text: "#0f172a", custom: true });
  showToast("Light theme applied to all pages");
});
document.getElementById("themeResetBtn")?.addEventListener("click", () => {
  applySiteTheme({ ...DEFAULT_THEME, custom: false });
  showToast("Restored recommended backgrounds for Pages 1–3");
});

const workspace = document.getElementById("workspace");
const navButtons = document.querySelectorAll(".nav-btn");

async function loadTab(tabName) {
  const target = loaders[tabName] ? tabName : "resumeLinkedin";
  document.body.dataset.page = target;
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === target));
  workspace.innerHTML = `<div class="card"><p style="color:var(--muted)">Loading module...</p></div>`;
  try {
    const renderFn = await loaders[target]();
    workspace.innerHTML = "";
    renderFn(workspace);
    applyDualPaneScroll(workspace);
    if (target === "carousel") { const { mountCarouselCoach } = await import("./utils/carouselCoach.js?v=54"); mountCarouselCoach(workspace); const { mountCarouselGlowFx } = await import("./utils/carouselGlowFx.js?v=54"); mountCarouselGlowFx(workspace); const { mountCarouselDirectText } = await import("./utils/universalCanvasText.js?v=54"); mountCarouselDirectText(workspace); }
    if (target === "ochiengsNotes") { const { mountNotesProStudio } = await import("./utils/notesProStudio.js?v=54"); mountNotesProStudio(workspace); }
    if (target === "marketing") { const { mountMarketingCoach } = await import("./utils/marketingCoach.js?v=54"); mountMarketingCoach(workspace); const { mountMarketingDirectText } = await import("./utils/universalCanvasText.js?v=54"); setTimeout(() => mountMarketingDirectText(workspace), 160); }
    if (target === "marketing") { const { mountMarketingMpesaQr } = await import("./utils/marketingMpesaQr.js?v=54"); mountMarketingMpesaQr(workspace); }
    safeSave("activeTab", target);
  } catch (err) {
    console.error("Module load failed:", target, err);
    workspace.innerHTML = `<div class="card"><h3>Module Error (${target})</h3><p style="color:#f87171;">${err.message}</p></div>`;
  }
}

navButtons.forEach((btn) => btn.addEventListener("click", () => loadTab(btn.dataset.tab)));

document.getElementById("exportDataBtn")?.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(exportNamespacedBackup(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "creator-suite-backup.json";
  a.click();
  showToast("Backup exported (.json)");
});

const impBtn = document.getElementById("importDataBtn");
const impFile = document.getElementById("importDataFile");
impBtn?.addEventListener("click", () => impFile?.click());
impFile?.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const count = importNamespacedBackup(await file.text());
    applySiteTheme(safeLoad("siteTheme", DEFAULT_THEME), false);
    showToast(`Restored ${count} saved items!`);
    loadTab(safeLoad("activeTab", "resumeLinkedin"));
  } catch {
    showToast("Invalid backup JSON file.");
  }
  impFile.value = "";
});

loadTab(safeLoad("activeTab", "resumeLinkedin"));
initDualPaneScroll();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js?v=54").catch(() => {});
  });
}

