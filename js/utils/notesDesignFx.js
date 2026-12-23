import { safeLoad, safeSave, showToast } from "./safe.js?v=51";

const NOTE_THEMES = {
  clean:      { label: "Official Clean (Classic Print)", cls: "" },
  navy_glow:  { label: "✨ Cosmic Navy & Gold Glow Header", cls: "notes-fx-navy-glow" },
  mpesa_exec: { label: "💚 Emerald M-Pesa Glow Header", cls: "notes-fx-emerald" },
  velvet_gold:{ label: "👑 Velvet & Gold Royal Header", cls: "notes-fx-velvet" }
};

export function mountNotesDesignFx(root) {
  if (!root || root.querySelector("#notesVisualThemeBar")) return;
  const anchor = root.querySelector("#notesCoachCard") || root.querySelector(".card");
  if (!anchor) return;

  let cfg = safeLoad("ochiengNotesVisualFx", { theme: "navy_glow", glowDivider: true, threeSize: true });
  if (!NOTE_THEMES[cfg.theme]) cfg.theme = "navy_glow";

  const bar = document.createElement("div");
  bar.className = "card";
  bar.id = "notesVisualThemeBar";
  bar.style.borderColor = "#f59e0b";
  bar.innerHTML = `
    <h3>✨ Executive Document Glow Polish (Clean Print-Safe Headers)</h3>
    <div class="row" style="margin-top:0;align-items:center;">
      <select id="nfxThemeSel" style="flex:1.4;">
        ${Object.entries(NOTE_THEMES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
      </select>
      <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-size:0.78rem;"><input type="checkbox" id="nfxDivider" style="width:auto;" /> Gold Glow Dividers</label>
      <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-size:0.78rem;"><input type="checkbox" id="nfx3Size" style="width:auto;" /> 3-Size Hierarchy</label>
    </div>
  `;
  anchor.parentNode.insertBefore(bar, anchor.nextSibling);

  bar.querySelector("#nfxThemeSel").value = cfg.theme;
  bar.querySelector("#nfxDivider").checked = Boolean(cfg.glowDivider);
  bar.querySelector("#nfx3Size").checked = cfg.threeSize !== false;

  function applyNotesFx() {
    safeSave("ochiengNotesVisualFx", cfg);
    const paper = root.querySelector("#nPreview, .notes-paper");
    if (!paper) return;
    ["notes-fx-navy-glow", "notes-fx-emerald", "notes-fx-kenya", "notes-fx-paper", "notes-fx-velvet"].forEach((c) => paper.classList.remove(c));
    const chosen = NOTE_THEMES[cfg.theme];
    if (chosen?.cls) paper.classList.add(chosen.cls);
    paper.classList.toggle("notes-fx-glow-dividers", Boolean(cfg.glowDivider));
    paper.classList.toggle("notes-fx-3size", Boolean(cfg.threeSize));
  }

  bar.querySelectorAll("select, input").forEach((el) => {
    el.addEventListener("change", () => {
      cfg = {
        theme: bar.querySelector("#nfxThemeSel").value,
        glowDivider: bar.querySelector("#nfxDivider").checked,
        threeSize: bar.querySelector("#nfx3Size").checked
      };
      applyNotesFx();
      showToast(`Applied theme: ${NOTE_THEMES[cfg.theme].label}`);
    });
  });

  root.addEventListener("input", () => setTimeout(applyNotesFx, 60));
  root.addEventListener("change", () => setTimeout(applyNotesFx, 60));
  setTimeout(applyNotesFx, 200);
  setTimeout(applyNotesFx, 600);
}





