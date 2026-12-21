import { exportNamespacedBackup, importNamespacedBackup, safeLoad, safeSave, showToast } from "./utils/safe.js?v=12";

const loaders = {
  resumeLinkedin: async () => (await import("./modules/resumeLinkedin.js?v=12")).renderResumeLinkedin,
  carousel: async () => (await import("./modules/carousel.js?v=12")).renderCarousel,
  design: async () => (await import("./modules/design.js?v=12")).renderDesign,
  marketing: async () => (await import("./modules/marketing.js?v=12")).renderMarketing,
};

const workspace = document.getElementById("workspace");
const navButtons = document.querySelectorAll(".nav-btn");

async function loadTab(tabName) {
  const target = loaders[tabName] ? tabName : "resumeLinkedin";
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === target));
  workspace.innerHTML = `<div class="card"><p style="color:var(--muted)">Loading module...</p></div>`;
  try {
    const renderFn = await loaders[target]();
    workspace.innerHTML = "";
    renderFn(workspace);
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
    showToast(`Restored ${count} saved items!`);
    loadTab(safeLoad("activeTab", "resumeLinkedin"));
  } catch {
    showToast("Invalid backup JSON file.");
  }
  impFile.value = "";
});

loadTab(safeLoad("activeTab", "resumeLinkedin"));
