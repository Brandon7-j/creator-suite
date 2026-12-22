const SHORTCUT_LIST = [
  ["Double-Click Text / Enter", "Edit text directly on canvas"],
  ["Ctrl + Z", "Undo last change"],
  ["Ctrl + Y / Ctrl + Shift + Z", "Redo change"],
  ["Ctrl + C / Ctrl + X / Ctrl + V", "Copy / Cut / Paste element"],
  ["Ctrl + D", "Duplicate element"],
  ["Delete / Backspace", "Delete selected element"],
  ["Ctrl + Alt + C / V", "Copy / Paste element style"],
  ["Ctrl + B", "Toggle Bold text weight"],
  ["Ctrl + Shift + . / ,", "Increase / Decrease size"],
  ["] / [", "Bring Forward / Send Backward"],
  ["Ctrl + ] / Ctrl + [", "Bring to Front / Send to Back"],
  ["Ctrl + L / Ctrl + H", "Lock / Hide element"],
  ["T / R / C / L", "Add Text / Box / Circle / Line"],
  ["P / E", "Toggle Draw Pen / Magic Delete"],
  ["Arrow / Shift + Arrow", "Nudge 1px / 10px"],
  ["Ctrl + Click", "Select buried layer underneath"],
  ["+ / - / 0", "Zoom In / Out / Reset 100%"],
  ["Ctrl + S", "Force Save to browser"],
  ["Esc", "Cancel edit / Exit tool / Deselect"],
  ["?", "Open or close this guide"]
];

export function toggleShortcutsModal() {
  const existing = document.getElementById("ochiengShortcutsModal");
  if (existing) { existing.remove(); return; }

  const wrap = document.createElement("div");
  wrap.id = "ochiengShortcutsModal";
  wrap.className = "shortcuts-backdrop";
  wrap.innerHTML = `
    <div class="shortcuts-modal">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;color:#38bdf8;">⌨ Pro Design Keyboard Shortcuts</h3>
        <button id="closeScBtn" class="btn-outline btn-sm">✕ Close (Esc)</button>
      </div>
      <p style="font-size:0.78rem;color:#94a3b8;margin:6px 0 0;">Double-click any text on the canvas to edit inline. Press <strong>Shift + Enter</strong> for a new line, <strong>Enter</strong> to save.</p>
      <div class="shortcuts-grid">
        ${SHORTCUT_LIST.map(([k, desc]) => `<div class="shortcut-row"><span>${desc}</span><kbd>${k}</kbd></div>`).join("")}
      </div>
    </div>
  `;
  wrap.addEventListener("click", (e) => { if (e.target === wrap) wrap.remove(); });
  wrap.querySelector("#closeScBtn").addEventListener("click", () => wrap.remove());
  document.body.appendChild(wrap);
}
