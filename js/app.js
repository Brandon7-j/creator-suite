import { exportNamespacedBackup, importNamespacedBackup, safeLoad, safeSave, showToast } from "./utils/safe.js?v=5";
import { renderResumeLinkedin } from "./modules/resumeLinkedin.js?v=5";
import { renderCarousel } from "./modules/carousel.js?v=5";
import { renderDesign } from "./modules/design.js?v=5";
import { renderVideo } from "./modules/video.js?v=5";
import { renderMarketing } from "./modules/marketing.js?v=5";

const modules = {
  resumeLinkedin: renderResumeLinkedin,
  carousel: renderCarousel,
  design: renderDesign,
  video: renderVideo,
  marketing: renderMarketing,
};

const workspace = document.getElementById("workspace");
const navButtons = document.querySelectorAll(".nav-btn");

function loadTab(tabName) {
  const target = modules[tabName] ? tabName : "resumeLinkedin";
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === target));
  workspace.innerHTML = "";
  modules[target](workspace);
  safeSave("activeTab", target);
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
