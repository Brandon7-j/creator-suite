import { safeLoad, safeSave, showToast } from "./safe.js?v=45";

const NOTE_THEMES = {
  clean:      { label: "Official Clean (Classic Print)", cls: "" },
  navy_glow:  { label: "✨ Midnight Navy & Gold Glow Header", cls: "notes-fx-navy-glow" },
  mpesa_exec: { label: "💚 Emerald Fintech & Gold Accent", cls: "notes-fx-emerald" },
  kenya_pro:  { label: "🇰🇪 Kenyan Official Ribbon Header", cls: "notes-fx-kenya" },
  paper_exec: { label: "📄 Subtle Executive Paper Texture", cls: "notes-fx-paper" }
};

export function mountNotesDesignFx(root) {
  if (!root || root.querySelector("#notesVisualThemeBar")) return;
  const anchor = root.querySelector("#notesCoachCard") || root.querySelector(".card");
  if (!anchor) return;

  let cfg = safeLoad("ochiengNotesVisualFx", { theme: "navy_glow", glowDivider: true, threeSize: true });

  const bar = document.createElement("div");
  bar.className = "card";
  bar.id = "notesVisualThemeBar";
  bar.style.borderColor = "#f59e0b";
  bar.innerHTML = `
    <h3>✨ Executive Document Visual Polish (Applies to Live Preview, .HTML &amp; .DOC)</h3>
    <div class="row" style="margin-top:0;align-items:center;">
      <select id="nfxThemeSel" style="flex:1.4;">
        ${Object.entries(NOTE_THEMES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
      </select>
      <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-size:0.78rem;"><input type="checkbox" id="nfxDivider" style="width:auto;" /> Glowing Section Dividers</label>
      <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;font-size:0.78rem;"><input type="checkbox" id="nfx3Size" style="width:auto;" /> 3-Size Typography Hierarchy</label>
    </div>
  `;
  anchor.parentNode.insertBefore(bar, anchor.nextSibling);

  bar.querySelector("#nfxThemeSel").value = cfg.theme || "clean";
  bar.querySelector("#nfxDivider").checked = Boolean(cfg.glowDivider);
  bar.querySelector("#nfx3Size").checked = cfg.threeSize !== false;

  function applyNotesFx() {
    safeSave("ochiengNotesVisualFx", cfg);
    const paper = root.querySelector("#nPreview, .notes-paper");
    if (!paper) return;
    Object.values(NOTE_THEMES).forEach((t) => { if (t.cls) paper.classList.remove(t.cls); });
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
      showToast(`Applied document theme: ${NOTE_THEMES[cfg.theme].label}`);
    });
  });

  // Re-apply cleanly whenever notes re-render
  root.addEventListener("input", () => setTimeout(applyNotesFx, 60));
  root.addEventListener("change", () => setTimeout(applyNotesFx, 60));
  setTimeout(applyNotesFx, 200);
  setTimeout(applyNotesFx, 600);
}
