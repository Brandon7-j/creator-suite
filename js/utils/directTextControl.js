import { showToast } from "./safe.js?v=54";

function getTextVisualRect(el, getLayerBounds) {
  const b = getLayerBounds(el);
  if (b && b.w > 4 && b.h > 4) return b;
  const fs = Number(el.fontSize) || 36;
  const lines = String(el.text || "Text").split("\n");
  const maxLen = Math.max(1, ...lines.map((l) => l.length));
  const estW = Math.max(60, Math.round(maxLen * fs * 0.58));
  const estH = Math.max(fs * 1.2, Math.round(lines.length * fs * (el.lineHeight || 1.25)));
  const x = el.align === "center" ? el.x - estW / 2 : el.align === "right" ? el.x - estW : el.x;
  return { x, y: el.y - fs * 0.85, w: estW, h: estH };
}

function hitCornerHandle(pt, b, tol = 24) {
  const corners = [
    ["tl", b.x, b.y],
    ["tr", b.x + b.w, b.y],
    ["bl", b.x, b.y + b.h],
    ["br", b.x + b.w, b.y + b.h]
  ];
  for (const [name, cx, cy] of corners) {
    if (Math.hypot(pt.x - cx, pt.y - cy) <= tol) return name;
  }
  return null;
}

function hitBox(pt, b, pad = 12) {
  return pt.x >= b.x - pad && pt.x <= b.x + b.w + pad && pt.y >= b.y - pad && pt.y <= b.y + b.h + pad;
}

export function mountDirectTextControl(api) {
  const {
    root, canvas, getLayers, setLayers, getSelectedId, setSelectedId,
    getDocSize, getCanvasCoords, getLayerBounds, isToolBusy,
    normalizeLayer, openInlineTextEditor, loadFont,
    pushHistory, syncAll, renderStudio, flushAutoSave, splitCard
  } = api;

  if (!root || !canvas || root.querySelector("#wordsControlBar")) return { refreshBar: () => {} };

  const bar = document.createElement("div");
  bar.id = "wordsControlBar";
  bar.className = "canva-topbar";
  bar.style.cssText = "border-color:#0ea5e9;background:rgba(14,165,233,0.10);margin-top:-2px;flex-direction:column;align-items:stretch;gap:6px;padding:7px 9px;";
  bar.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;">
      <span style="font-size:0.73rem;font-weight:800;color:#38bdf8;">📝 Words on Canvas (All Designs):</span>
      <div id="dtcChips" style="display:flex;flex-wrap:wrap;gap:4px;flex:1;"></div>
      <button id="dtcUnlockCardBtn" type="button" class="btn-sm" style="display:none;background:#f59e0b;color:#0f172a;padding:3px 8px;font-size:0.72rem;" title="Break grouped card into individually clickable & resizable words">✂ Unlock Card Words</button>
      <button id="dtcAddWordBtn" type="button" class="btn-sm" style="background:#0ea5e9;color:#082f49;padding:3px 8px;font-size:0.72rem;" title="Add new editable text directly on top of any design or glow style">+ Add Text</button>
      <button id="dtcLiftAllBtn" type="button" class="btn-outline btn-sm" style="padding:3px 7px;font-size:0.72rem;" title="Lift all text layers above Sparkles, Sunburst & glow styles">⬆ Words On Top</button>
    </div>
    <div id="dtcSelectedControls" style="display:none;flex-wrap:wrap;align-items:center;gap:5px;padding-top:5px;border-top:1px solid rgba(56,189,248,0.28);">
      <span style="font-size:0.72rem;font-weight:800;color:#fbbf24;">Edit Word:</span>
      <input id="dtcQuickTextIn" type="text" placeholder="Type words here..." style="flex:1.4;min-width:140px;padding:4px 7px;font-size:0.76rem;" />
      <button id="dtcInlineBtn" type="button" class="btn-outline btn-sm" style="padding:3px 7px;font-size:0.72rem;" title="Edit multi-line text directly on the canvas">✏ Inline</button>
      <button id="dtcShrinkBtn" type="button" class="btn-outline btn-sm" style="padding:3px 8px;font-size:0.74rem;font-weight:900;" title="Shrink text size">A−</button>
      <input id="dtcSizeRange" type="range" min="12" max="240" value="44" style="width:92px;" title="Drag to resize/enlarge text" />
      <span id="dtcSizeVal" style="font-size:0.72rem;font-weight:800;min-width:36px;">44px</span>
      <button id="dtcGrowBtn" type="button" class="btn-sm" style="background:#22c55e;color:#052e16;padding:3px 8px;font-size:0.74rem;font-weight:900;" title="Enlarge text size">A+</button>
      <input id="dtcColorIn" type="color" value="#0F172A" style="width:30px;height:26px;padding:0;" title="Text Color" />
      <button id="dtcDupWordBtn" type="button" class="btn-outline btn-sm" style="padding:3px 7px;font-size:0.72rem;" title="Duplicate this word">⧉ Copy</button>
      <button id="dtcFrontBtn" type="button" class="btn-outline btn-sm" style="padding:3px 7px;font-size:0.72rem;" title="Bring this word in front of all styles">⬆ Front</button>
      <button id="dtcUnlockBtn" type="button" class="btn-outline btn-sm" style="display:none;padding:3px 7px;font-size:0.72rem;color:#fbbf24;">🔓 Unlock</button>
      <button id="dtcDelWordBtn" type="button" class="btn-sm" style="background:#ef4444;color:#ffffff;padding:3px 8px;font-size:0.72rem;" title="Delete this word from design">🗑 Delete</button>
    </div>
  `;

  const anchor = root.querySelector("#boxAlignBar") || canvas.parentElement;
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);

  const chipsBox = bar.querySelector("#dtcChips");
  const selCtrl = bar.querySelector("#dtcSelectedControls");
  const quickIn = bar.querySelector("#dtcQuickTextIn");
  const sizeRange = bar.querySelector("#dtcSizeRange");
  const sizeVal = bar.querySelector("#dtcSizeVal");
  const colorIn = bar.querySelector("#dtcColorIn");
  const unlockBtn = bar.querySelector("#dtcUnlockBtn");
  const unlockCardBtn = bar.querySelector("#dtcUnlockCardBtn");

  function getSelectedText() {
    const id = getSelectedId();
    const el = getLayers().find((l) => l.id === id);
    return el && el.type === "text" ? el : null;
  }

  function refreshBar() {
    const layers = getLayers();
    const selId = getSelectedId();
    const texts = layers.filter((l) => !l.hidden && l.type === "text");
    const hasMpesaCard = layers.some((l) => !l.hidden && l.type === "mpesa_card");

    unlockCardBtn.style.display = hasMpesaCard ? "inline-block" : "none";

    chipsBox.innerHTML = "";
    if (!texts.length) {
      const hint = document.createElement("span");
      hint.style.cssText = "font-size:0.72rem;color:var(--muted);";
      hint.textContent = hasMpesaCard
        ? "Click '✂ Unlock Card Words' to edit, resize & delete individual words!"
        : "Click '+ Add Text' to place editable words on top of any style, or double-click any word on a photo.";
      chipsBox.appendChild(hint);
    } else {
      texts.forEach((t) => {
        const chip = document.createElement("button");
        chip.type = "button";
        const active = t.id === selId;
        chip.className = active ? "btn-sm" : "btn-outline btn-sm";
        chip.style.cssText = active
          ? "background:#0ea5e9;color:#082f49;padding:2px 8px;font-size:0.71rem;font-weight:800;max-width:165px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"
          : "padding:2px 8px;font-size:0.71rem;max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
        const previewTxt = (t.text || t.name || "Text").replace(/\s+/g, " ").trim();
        chip.textContent = (t.locked ? "🔒 " : "") + (previewTxt.length > 20 ? previewTxt.slice(0, 20) + "…" : previewTxt);
        chip.title = `Click to select "${previewTxt}" (Double-click to edit inline)`;
        chip.addEventListener("click", () => {
          setSelectedId(t.id);
          syncAll();
          refreshBar();
          canvas.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
        chip.addEventListener("dblclick", () => {
          setSelectedId(t.id);
          syncAll();
          openInlineTextEditor(t);
        });
        chipsBox.appendChild(chip);
      });
    }

    const selTxt = getSelectedText();
    if (selTxt) {
      selCtrl.style.display = "flex";
      if (document.activeElement !== quickIn) quickIn.value = selTxt.text || "";
      const fs = Math.round(Number(selTxt.fontSize) || 36);
      sizeRange.value = String(Math.max(12, Math.min(240, fs)));
      sizeVal.textContent = `${fs}px`;
      if (/^#[0-9a-f]{6}$/i.test(selTxt.color || "")) colorIn.value = selTxt.color;
      unlockBtn.style.display = selTxt.locked ? "inline-block" : "none";
    } else {
      selCtrl.style.display = "none";
    }
  }

  quickIn.addEventListener("input", () => {
    const t = getSelectedText();
    if (!t) return;
    if (t.locked) { showToast("Click 🔓 Unlock first to edit this locked word."); return; }
    t.text = quickIn.value;
    t._enText = null;
    renderStudio();
    flushAutoSave();
    const activeChip = chipsBox.querySelector("button.btn-sm:not(.btn-outline)");
    if (activeChip) {
      const p = (t.text || "Text").replace(/\s+/g, " ").trim();
      activeChip.textContent = p.length > 20 ? p.slice(0, 20) + "…" : p;
    }
  });

  bar.querySelector("#dtcInlineBtn").addEventListener("click", () => {
    const t = getSelectedText();
    if (!t) return;
    if (t.locked) t.locked = false;
    openInlineTextEditor(t);
  });

  const setFontSize = (nextSize) => {
    const t = getSelectedText();
    if (!t) return;
    if (t.locked) t.locked = false;
    pushHistory();
    t.fontSize = Math.max(12, Math.min(280, Math.round(nextSize)));
    sizeRange.value = String(Math.min(240, t.fontSize));
    sizeVal.textContent = `${t.fontSize}px`;
    syncAll();
    flushAutoSave();
  };

  bar.querySelector("#dtcGrowBtn").addEventListener("click", () => { const t = getSelectedText(); if (t) setFontSize((Number(t.fontSize) || 36) + 8); });
  bar.querySelector("#dtcShrinkBtn").addEventListener("click", () => { const t = getSelectedText(); if (t) setFontSize((Number(t.fontSize) || 36) - 6); });
  sizeRange.addEventListener("input", () => {
    const t = getSelectedText(); if (!t) return;
    if (t.locked) t.locked = false;
    t.fontSize = Math.max(12, Math.min(280, Number(sizeRange.value) || 36));
    sizeVal.textContent = `${t.fontSize}px`;
    renderStudio();
  });
  sizeRange.addEventListener("change", () => { pushHistory(); syncAll(); flushAutoSave(); });

  colorIn.addEventListener("input", () => {
    const t = getSelectedText(); if (!t) return;
    t.color = colorIn.value;
    renderStudio();
    flushAutoSave();
  });

  bar.querySelector("#dtcDupWordBtn").addEventListener("click", () => {
    const t = getSelectedText(); if (!t) return;
    pushHistory();
    const copy = normalizeLayer({ ...t, id: undefined, name: `${t.name || "Text"} Copy`, x: t.x + 24, y: t.y + 42, locked: false });
    getLayers().push(copy);
    setSelectedId(copy.id);
    syncAll(); refreshBar(); flushAutoSave();
    showToast("Duplicated word!");
  });

  bar.querySelector("#dtcFrontBtn").addEventListener("click", () => {
    const t = getSelectedText(); if (!t) return;
    pushHistory();
    const layers = getLayers();
    const idx = layers.indexOf(t);
    if (idx >= 0) {
      layers.splice(idx, 1); layers.push(t);
      syncAll(); flushAutoSave();
      showToast(`Brought "${(t.text || "").slice(0, 22)}" to the top!`);
    }
  });

  unlockBtn.addEventListener("click", () => {
    const t = getSelectedText(); if (!t) return;
    pushHistory(); t.locked = false;
    syncAll(); refreshBar(); flushAutoSave();
    showToast("Unlocked word — edit, resize, move, or delete freely!");
  });

  bar.querySelector("#dtcDelWordBtn").addEventListener("click", () => {
    const t = getSelectedText(); if (!t) return;
    pushHistory();
    const layers = getLayers();
    const idx = layers.indexOf(t);
    if (idx >= 0) {
      layers.splice(idx, 1); setSelectedId(null);
      syncAll(); refreshBar(); flushAutoSave();
      showToast("Deleted word!");
    }
  });

  // Universal "+ Add Text" for ANY graphic design (not hardcoded to M-Pesa)
  bar.querySelector("#dtcAddWordBtn").addEventListener("click", () => {
    const { w, h } = getDocSize();
    pushHistory();
    const nt = normalizeLayer({
      type: "text",
      name: "Custom Text",
      text: "YOUR HEADLINE HERE",
      x: Math.round(w / 2),
      y: Math.round(h * 0.36),
      fontSize: Math.max(36, Math.round(w * 0.052)),
      font: "Montserrat",
      fontWeight: 800,
      color: "#0F172A",
      align: "center"
    });
    loadFont("Montserrat", () => renderStudio());
    getLayers().push(nt);
    setSelectedId(nt.id);
    syncAll(); refreshBar(); flushAutoSave();
    openInlineTextEditor(nt);
  });

  bar.querySelector("#dtcLiftAllBtn").addEventListener("click", () => {
    pushHistory();
    const layers = getLayers();
    const nonText = layers.filter((l) => l.type !== "text");
    const onlyText = layers.filter((l) => l.type === "text");
    setLayers([...nonText, ...onlyText]);
    syncAll(); refreshBar(); flushAutoSave();
    showToast(`Lifted all ${onlyText.length} word(s) above styles & sparkles!`);
  });

  unlockCardBtn.addEventListener("click", () => {
    const layers = getLayers();
    const card = layers.find((l) => l.id === getSelectedId() && l.type === "mpesa_card")
      || layers.find((l) => !l.hidden && l.type === "mpesa_card");
    if (!card || typeof splitCard !== "function") return;
    pushHistory();
    const idx = layers.indexOf(card);
    const parts = splitCard(card, normalizeLayer);
    layers.splice(idx, 1, ...parts);
    const subLayer = parts.find((p) => p.type === "text" && /service|pochi|till|paybill/i.test(p.name || "")) || parts[0];
    setSelectedId(subLayer?.id || null);
    parts.forEach((p) => { if (p.type === "text") loadFont(p.font, () => renderStudio()); });
    syncAll(); refreshBar(); flushAutoSave();
    showToast("Unlocked every word & box on the card! Click any word to edit, enlarge, or delete.");
  });

  // --- CAPTURE-PHASE CANVAS CONTROLLER: TEXT WINS CLICKS + CORNER-DRAG FONT RESIZE ---
  let mode = null, activeText = null, startPt = null;
  let origX = 0, origY = 0, origFont = 36, startDist = 40, centerX = 0, centerY = 0;
  let didMove = false, historyPushed = false, lastTapId = null, lastTapTime = 0;

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || (typeof isToolBusy === "function" && isToolBusy())) return;
    const pt = getCanvasCoords(e);
    const layers = getLayers();
    const selEl = layers.find((l) => l.id === getSelectedId() && !l.hidden);

    if (selEl && selEl.type === "text") {
      const tb = getTextVisualRect(selEl, getLayerBounds);
      if (hitCornerHandle(pt, tb, 24)) {
        e.stopImmediatePropagation(); e.preventDefault();
        if (selEl.locked) { showToast("Click 🔓 Unlock in the blue bar above to resize this word."); return; }
        mode = "resize_text"; activeText = selEl;
        centerX = tb.x + tb.w / 2; centerY = tb.y + tb.h / 2;
        startDist = Math.max(18, Math.hypot(pt.x - centerX, pt.y - centerY));
        origFont = Number(selEl.fontSize) || 36;
        didMove = false; historyPushed = false;
        return;
      }
    }

    if (selEl && selEl.type !== "text" && hitCornerHandle(pt, getLayerBounds(selEl), 14)) return;

    let hitText = null;
    for (let i = layers.length - 1; i >= 0; i--) {
      const el = layers[i];
      if (el.hidden || el.type !== "text") continue;
      if (hitBox(pt, getTextVisualRect(el, getLayerBounds), 12)) { hitText = el; break; }
    }

    if (hitText) {
      e.stopImmediatePropagation(); e.preventDefault();
      setSelectedId(hitText.id);
      syncAll(); refreshBar();

      const now = Date.now();
      if (lastTapId === hitText.id && now - lastTapTime < 360) {
        lastTapId = null;
        if (hitText.locked) { hitText.locked = false; syncAll(); refreshBar(); }
        openInlineTextEditor(hitText);
        return;
      }
      lastTapId = hitText.id; lastTapTime = now;
      if (hitText.locked) { showToast("This word is locked — click 🔓 Unlock above."); return; }

      mode = "drag_text"; activeText = hitText; startPt = pt;
      origX = hitText.x; origY = hitText.y; didMove = false; historyPushed = false;
    }
  }, true);

  window.addEventListener("pointermove", (e) => {
    if (!mode || !activeText) return;
    const pt = getCanvasCoords(e);
    if (mode === "resize_text") {
      const curDist = Math.max(10, Math.hypot(pt.x - centerX, pt.y - centerY));
      const nextFs = Math.max(12, Math.min(280, Math.round(origFont * (curDist / startDist))));
      if (nextFs !== activeText.fontSize) {
        if (!historyPushed) { pushHistory(); historyPushed = true; }
        activeText.fontSize = nextFs; didMove = true;
        sizeRange.value = String(Math.min(240, nextFs)); sizeVal.textContent = `${nextFs}px`;
        renderStudio();
      }
    } else if (mode === "drag_text") {
      const dx = pt.x - startPt.x, dy = pt.y - startPt.y;
      if (!didMove && Math.hypot(dx, dy) < 4) return;
      if (!historyPushed) { pushHistory(); historyPushed = true; }
      activeText.x = Math.round(origX + dx); activeText.y = Math.round(origY + dy);
      didMove = true; renderStudio();
    }
  });

  window.addEventListener("pointerup", () => {
    if (!mode) return;
    const changed = didMove;
    mode = null; activeText = null; didMove = false; historyPushed = false;
    if (changed) { syncAll(); refreshBar(); flushAutoSave(); }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (mode || (typeof isToolBusy === "function" && isToolBusy())) return;
    const selTxt = getSelectedText(); if (!selTxt) return;
    const c = hitCornerHandle(getCanvasCoords(e), getTextVisualRect(selTxt, getLayerBounds), 22);
    if (c) canvas.style.cursor = (c === "tl" || c === "br") ? "nwse-resize" : "nesw-resize";
  });

  refreshBar();
  return { refreshBar };
}



