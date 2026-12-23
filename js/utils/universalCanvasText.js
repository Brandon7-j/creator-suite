import { safeLoad, safeSave, showToast } from "./safe.js?v=54";

const activeRenderHooks = new Map();

// Export helper: call bakeUniversalCanvasText(storageKey, ctx, W, H) inside ANY PNG/PDF export!
export function bakeUniversalCanvasText(storageKey, ctx, W, H, slideKey = "default") {
  const hook = activeRenderHooks.get(storageKey);
  if (hook) {
    hook(ctx, W, H, false, slideKey);
    return;
  }
  const store = safeLoad(storageKey, {});
  const items = Array.isArray(store[slideKey]) ? store[slideKey] : [];
  drawItemsToCtx(ctx, items, null);
}

function measureItemBox(ctx, item) {
  const fs = Math.max(14, Number(item.fontSize) || 54);
  const weight = item.fontWeight || 800;
  const font = item.font || "Montserrat";
  ctx.save();
  ctx.font = `${weight} ${fs}px "${font}", Arial, sans-serif`;
  const lines = String(item.text || "Text").split("\n");
  const maxW = Math.max(60, ...lines.map((ln) => ctx.measureText(ln).width));
  const lh = fs * 1.22;
  const totalH = Math.max(fs * 1.15, lines.length * lh);
  ctx.restore();
  return {
    x: Math.round(item.x - maxW / 2 - 12),
    y: Math.round(item.y - fs * 0.88 - 8),
    w: Math.round(maxW + 24),
    h: Math.round(totalH + 16),
    lh
  };
}

function drawItemsToCtx(ctx, items, selectedId = null) {
  items.forEach((item) => {
    const fs = Math.max(14, Number(item.fontSize) || 54);
    const weight = item.fontWeight || 800;
    const font = item.font || "Montserrat";
    const box = measureItemBox(ctx, item);

    ctx.save();
    if (item.bgPill) {
      ctx.fillStyle = item.bgColor || "rgba(15,23,42,0.82)";
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, Math.min(20, box.h * 0.35));
      ctx.fill();
    }
    ctx.font = `${weight} ${fs}px "${font}", Arial, sans-serif`;
    ctx.textAlign = "center";
    if (item.shadow !== false) {
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillStyle = item.color || "#FFFFFF";
    String(item.text || "").split("\n").forEach((ln, idx) => {
      ctx.fillText(ln, item.x, item.y + idx * box.lh);
    });
    ctx.restore();

    if (selectedId && item.id === selectedId) {
      ctx.save();
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.setLineDash([]);
      // 4 Drag-to-Resize Corner Handles
      const corners = [
        [box.x, box.y], [box.x + box.w, box.y],
        [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]
      ];
      corners.forEach(([cx, cy]) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#0ea5e9";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  });
}

function hitCorner(pt, box, tol = 24) {
  const pts = [
    ["tl", box.x, box.y], ["tr", box.x + box.w, box.y],
    ["bl", box.x, box.y + box.h], ["br", box.x + box.w, box.y + box.h]
  ];
  for (const [k, cx, cy] of pts) {
    if (Math.hypot(pt.x - cx, pt.y - cy) <= tol) return k;
  }
  return null;
}

export function attachUniversalCanvasText({
  host,
  baseCanvasSelector,
  barAnchorSelector,
  storageKey,
  titleLabel = "📝 Words on Canvas (Click, Edit, Enlarge or Delete)",
  defaultText = "YOUR HEADLINE HERE",
  getSlideKey = () => "default",
  getBuiltInFields = () => []
}) {
  if (!host) return null;
  const barId = `utxBar_${storageKey}`;
  if (host.querySelector(`#${barId}`)) return null;

  let store = safeLoad(storageKey, {});
  let selectedId = null;
  let activeBuiltIn = null;

  const getItems = () => {
    const k = String(getSlideKey() || "default");
    if (!Array.isArray(store[k])) store[k] = [];
    return store[k];
  };
  const persist = () => safeSave(storageKey, store);

  // Build Floating Words Control Bar
  const bar = document.createElement("div");
  bar.id = barId;
  bar.className = "card";
  bar.style.cssText = "border-color:#0ea5e9;padding:9px 11px;margin-bottom:10px;";
  bar.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;">
      <span style="font-size:0.74rem;font-weight:800;color:#38bdf8;">${titleLabel}:</span>
      <div class="utx-chips" style="display:flex;flex-wrap:wrap;gap:4px;flex:1;"></div>
      <button type="button" class="btn-sm utx-add" style="background:#0ea5e9;color:#082f49;padding:3px 9px;font-size:0.72rem;" title="Place clickable, resizable text right on top of the visual & glows">+ Add Text on Top</button>
    </div>
    <div class="utx-editrow" style="display:none;flex-wrap:wrap;align-items:center;gap:5px;margin-top:6px;padding-top:6px;border-top:1px solid var(--border);">
      <span class="utx-editlbl" style="font-size:0.72rem;font-weight:800;color:#fbbf24;">Selected Word:</span>
      <input type="text" class="utx-txtin" placeholder="Edit words here..." style="flex:1.4;min-width:140px;padding:4px 7px;font-size:0.76rem;" />
      <span class="utx-sizewrap" style="display:inline-flex;align-items:center;gap:4px;">
        <button type="button" class="btn-outline btn-sm utx-shrink" style="padding:3px 7px;font-weight:900;">A−</button>
        <input type="range" class="utx-range" min="16" max="200" value="56" style="width:84px;" />
        <span class="utx-szval" style="font-size:0.72rem;font-weight:800;min-width:34px;">56px</span>
        <button type="button" class="btn-sm utx-grow" style="background:#22c55e;color:#052e16;padding:3px 7px;font-weight:900;">A+</button>
        <input type="color" class="utx-col" value="#FFFFFF" style="width:30px;height:26px;padding:0;" title="Word Color" />
        <label style="display:flex;align-items:center;gap:3px;margin:0;cursor:pointer;font-size:0.71rem;"><input type="checkbox" class="utx-pill" style="width:auto;" /> Pill BG</label>
      </span>
      <button type="button" class="btn-sm utx-del" style="background:#ef4444;color:#fff;padding:3px 8px;font-size:0.72rem;">🗑 Delete / Clear</button>
    </div>
  `;

  const anchor = host.querySelector(barAnchorSelector) || host.querySelector(".card") || host.firstElementChild;
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
  else host.prepend(bar);

  const chipsBox = bar.querySelector(".utx-chips");
  const editRow = bar.querySelector(".utx-editrow");
  const editLbl = bar.querySelector(".utx-editlbl");
  const txtIn = bar.querySelector(".utx-txtin");
  const sizeWrap = bar.querySelector(".utx-sizewrap");
  const rangeIn = bar.querySelector(".utx-range");
  const szVal = bar.querySelector(".utx-szval");
  const colIn = bar.querySelector(".utx-col");
  const pillChk = bar.querySelector(".utx-pill");

  let ovCanvas = null;

  function syncOverlayCanvas() {
    const base = host.querySelector(baseCanvasSelector);
    if (!base) return null;
    const parent = base.parentElement;
    if (parent && getComputedStyle(parent).position === "static") parent.style.position = "relative";

    let ov = parent.querySelector(`.utx-overlay[data-utx="${storageKey}"]`);
    if (!ov) {
      ov = document.createElement("canvas");
      ov.className = "utx-overlay";
      ov.dataset.utx = storageKey;
      ov.style.cssText = "position:absolute;z-index:8;border-radius:inherit;touch-action:none;";
      parent.appendChild(ov);
      bindCanvasEvents(ov);
    }
    ov.width = base.width || 1080;
    ov.height = base.height || 1080;
    ov.style.left = `${base.offsetLeft}px`;
    ov.style.top = `${base.offsetTop}px`;
    ov.style.width = `${base.clientWidth}px`;
    ov.style.height = `${base.clientHeight}px`;
    ovCanvas = ov;
    return { base, ov };
  }

  function renderOverlay(targetCtx = null, W = 0, H = 0, showSelection = true, overrideKey = null) {
    if (targetCtx) {
      const k = String(overrideKey ?? getSlideKey() ?? "default");
      const list = Array.isArray(store[k]) ? store[k] : [];
      drawItemsToCtx(targetCtx, list, showSelection ? selectedId : null);
      return;
    }
    const pair = syncOverlayCanvas();
    if (!pair) return;
    const ctx = pair.ov.getContext("2d");
    ctx.clearRect(0, 0, pair.ov.width, pair.ov.height);
    drawItemsToCtx(ctx, getItems(), selectedId);
  }

  activeRenderHooks.set(storageKey, (ctx, W, H, showSel, sKey) => renderOverlay(ctx, W, H, showSel, sKey));

  function refreshChips() {
    const builtIns = (typeof getBuiltInFields === "function" ? getBuiltInFields() : []).filter((b) => b && b.el);
    const items = getItems();
    chipsBox.innerHTML = "";

    // 1. Built-in editable fields (e.g. Slide Tag, Headline, Body, Shop Name, Till Number)
    builtIns.forEach((b) => {
      const val = (b.el.value || "").trim();
      const chip = document.createElement("button");
      chip.type = "button";
      const isAct = activeBuiltIn && activeBuiltIn.el === b.el;
      chip.className = isAct ? "btn-sm" : "btn-outline btn-sm";
      chip.style.cssText = isAct
        ? "background:#f59e0b;color:#0f172a;padding:2px 8px;font-size:0.71rem;font-weight:800;max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"
        : "padding:2px 8px;font-size:0.71rem;max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
      const preview = val ? `${b.label}: ${val.slice(0, 14)}${val.length > 14 ? "…" : ""}` : `${b.label} (empty)`;
      chip.textContent = preview;
      chip.title = `Click to edit or clear ${b.label}`;
      chip.addEventListener("click", () => {
        selectedId = null;
        activeBuiltIn = b;
        syncEditRow();
        renderOverlay();
        txtIn.focus();
        txtIn.select();
      });
      chipsBox.appendChild(chip);
    });

    // 2. Floating custom text layers placed directly ON TOP of canvas / glows
    items.forEach((it) => {
      const chip = document.createElement("button");
      chip.type = "button";
      const isAct = it.id === selectedId;
      chip.className = isAct ? "btn-sm" : "btn-outline btn-sm";
      chip.style.cssText = isAct
        ? "background:#0ea5e9;color:#082f49;padding:2px 8px;font-size:0.71rem;font-weight:800;max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"
        : "border-color:#0ea5e9;padding:2px 8px;font-size:0.71rem;max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
      const p = (it.text || "Text").replace(/\s+/g, " ").trim();
      chip.textContent = "✦ " + (p.length > 18 ? p.slice(0, 18) + "…" : p);
      chip.title = "Click to edit, drag, corner-resize, or delete this floating word";
      chip.addEventListener("click", () => {
        activeBuiltIn = null;
        selectedId = it.id;
        syncEditRow();
        renderOverlay();
      });
      chipsBox.appendChild(chip);
    });
  }

  function syncEditRow() {
    const selItem = getItems().find((i) => i.id === selectedId);
    if (selItem) {
      editRow.style.display = "flex";
      sizeWrap.style.display = "inline-flex";
      editLbl.textContent = "Floating Word:";
      if (document.activeElement !== txtIn) txtIn.value = selItem.text || "";
      const fs = Math.round(Number(selItem.fontSize) || 56);
      rangeIn.value = String(Math.max(16, Math.min(200, fs)));
      szVal.textContent = `${fs}px`;
      colIn.value = /^#[0-9a-f]{6}$/i.test(selItem.color || "") ? selItem.color : "#FFFFFF";
      pillChk.checked = Boolean(selItem.bgPill);
      refreshChips();
      return;
    }
    if (activeBuiltIn && activeBuiltIn.el) {
      editRow.style.display = "flex";
      sizeWrap.style.display = "none";
      editLbl.textContent = `${activeBuiltIn.label}:`;
      if (document.activeElement !== txtIn) txtIn.value = activeBuiltIn.el.value || "";
      refreshChips();
      return;
    }
    editRow.style.display = "none";
    refreshChips();
  }

  // Toolbar Actions
  bar.querySelector(".utx-add").addEventListener("click", () => {
    const pair = syncOverlayCanvas();
    const W = pair?.ov.width || 1080, H = pair?.ov.height || 1080;
    const items = getItems();
    const item = {
      id: "utx_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
      text: defaultText,
      x: Math.round(W / 2),
      y: Math.round(H * 0.28 + (items.length % 4) * 70),
      fontSize: Math.round(W * 0.056),
      font: "Montserrat",
      fontWeight: 900,
      color: "#FFFFFF",
      bgPill: true,
      bgColor: "rgba(15,23,42,0.82)",
      shadow: true
    };
    items.push(item);
    persist();
    activeBuiltIn = null;
    selectedId = item.id;
    syncEditRow();
    renderOverlay();
    txtIn.focus();
    txtIn.select();
    showToast("Added editable word on top! Drag it anywhere or drag corners to enlarge.");
  });

  txtIn.addEventListener("input", () => {
    const selItem = getItems().find((i) => i.id === selectedId);
    if (selItem) {
      selItem.text = txtIn.value;
      persist();
      renderOverlay();
      return;
    }
    if (activeBuiltIn?.el) {
      activeBuiltIn.el.value = txtIn.value;
      activeBuiltIn.el.dispatchEvent(new Event("input", { bubbles: true }));
      activeBuiltIn.el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });

  const setSize = (n) => {
    const selItem = getItems().find((i) => i.id === selectedId);
    if (!selItem) return;
    selItem.fontSize = Math.max(16, Math.min(220, Math.round(n)));
    rangeIn.value = String(Math.min(200, selItem.fontSize));
    szVal.textContent = `${selItem.fontSize}px`;
    persist();
    renderOverlay();
  };
  bar.querySelector(".utx-grow").addEventListener("click", () => { const s = getItems().find((i) => i.id === selectedId); if (s) setSize((s.fontSize || 56) + 8); });
  bar.querySelector(".utx-shrink").addEventListener("click", () => { const s = getItems().find((i) => i.id === selectedId); if (s) setSize((s.fontSize || 56) - 6); });
  rangeIn.addEventListener("input", () => setSize(Number(rangeIn.value) || 56));
  colIn.addEventListener("input", () => {
    const s = getItems().find((i) => i.id === selectedId);
    if (!s) return;
    s.color = colIn.value; persist(); renderOverlay();
  });
  pillChk.addEventListener("change", () => {
    const s = getItems().find((i) => i.id === selectedId);
    if (!s) return;
    s.bgPill = pillChk.checked; persist(); renderOverlay();
  });

  bar.querySelector(".utx-del").addEventListener("click", () => {
    const items = getItems();
    const idx = items.findIndex((i) => i.id === selectedId);
    if (idx >= 0) {
      items.splice(idx, 1);
      selectedId = null;
      persist();
      syncEditRow();
      renderOverlay();
      showToast("Deleted floating word!");
      return;
    }
    if (activeBuiltIn?.el) {
      activeBuiltIn.el.value = "";
      activeBuiltIn.el.dispatchEvent(new Event("input", { bubbles: true }));
      activeBuiltIn.el.dispatchEvent(new Event("change", { bubbles: true }));
      txtIn.value = "";
      refreshChips();
      showToast(`Cleared ${activeBuiltIn.label}!`);
    }
  });

  // Direct Canvas Dragging, Corner-Resize & Double-Click Inline Editing
  function bindCanvasEvents(ov) {
    let mode = null, activeItem = null, startPt = null;
    let origX = 0, origY = 0, origFs = 56, startDist = 40, cx = 0, cy = 0;

    const getPt = (e) => {
      const r = ov.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / Math.max(1, r.width)) * ov.width,
        y: ((e.clientY - r.top) / Math.max(1, r.height)) * ov.height
      };
    };

    ov.addEventListener("pointerdown", (e) => {
      const pt = getPt(e);
      const ctx = ov.getContext("2d");
      const items = getItems();
      const sel = items.find((i) => i.id === selectedId);

      // 1. Grab corner handle of selected floating word -> resize/enlarge font!
      if (sel) {
        const box = measureItemBox(ctx, sel);
        if (hitCorner(pt, box, 26)) {
          e.preventDefault();
          mode = "resize"; activeItem = sel;
          cx = box.x + box.w / 2; cy = box.y + box.h / 2;
          startDist = Math.max(16, Math.hypot(pt.x - cx, pt.y - cy));
          origFs = Number(sel.fontSize) || 56;
          return;
        }
      }

      // 2. Hit any floating word directly -> select & drag!
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const box = measureItemBox(ctx, it);
        if (pt.x >= box.x - 10 && pt.x <= box.x + box.w + 10 && pt.y >= box.y - 10 && pt.y <= box.y + box.h + 10) {
          e.preventDefault();
          activeBuiltIn = null;
          selectedId = it.id;
          mode = "drag"; activeItem = it; startPt = pt;
          origX = it.x; origY = it.y;
          syncEditRow(); renderOverlay();
          return;
        }
      }

      // 3. Clicked empty spot -> deselect floating word cleanly
      if (selectedId) {
        selectedId = null;
        syncEditRow();
        renderOverlay();
      }
    });

    ov.addEventListener("dblclick", (e) => {
      const pt = getPt(e);
      const ctx = ov.getContext("2d");
      const items = getItems();
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const box = measureItemBox(ctx, it);
        if (pt.x >= box.x - 10 && pt.x <= box.x + box.w + 10 && pt.y >= box.y - 10 && pt.y <= box.y + box.h + 10) {
          selectedId = it.id;
          syncEditRow();
          const next = prompt("Edit text:", it.text || "");
          if (next !== null) {
            if (!next.trim()) {
              items.splice(i, 1); selectedId = null;
              showToast("Deleted empty word!");
            } else {
              it.text = next;
            }
            persist(); syncEditRow(); renderOverlay();
          }
          return;
        }
      }
      // Double-clicking empty space on a Carousel/Marketing canvas creates an instant editable word right there!
      const fresh = prompt("Add editable text here:", defaultText);
      if (fresh && fresh.trim()) {
        const it = {
          id: "utx_" + Date.now(), text: fresh.trim(),
          x: Math.round(pt.x), y: Math.round(pt.y),
          fontSize: Math.round(ov.width * 0.056), font: "Montserrat", fontWeight: 900,
          color: "#FFFFFF", bgPill: true, bgColor: "rgba(15,23,42,0.82)", shadow: true
        };
        items.push(it); selectedId = it.id;
        persist(); syncEditRow(); renderOverlay();
        showToast("Added word! Drag corners to enlarge or click Delete above.");
      }
    });

    window.addEventListener("pointermove", (e) => {
      if (!mode || !activeItem) return;
      const pt = getPt(e);
      if (mode === "resize") {
        const curDist = Math.max(10, Math.hypot(pt.x - cx, pt.y - cy));
        activeItem.fontSize = Math.max(16, Math.min(220, Math.round(origFs * (curDist / startDist))));
        rangeIn.value = String(Math.min(200, activeItem.fontSize));
        szVal.textContent = `${activeItem.fontSize}px`;
        renderOverlay();
      } else if (mode === "drag") {
        activeItem.x = Math.round(origX + (pt.x - startPt.x));
        activeItem.y = Math.round(origY + (pt.y - startPt.y));
        renderOverlay();
      }
    });

    window.addEventListener("pointerup", () => {
      if (!mode) return;
      mode = null; activeItem = null;
      persist(); syncEditRow(); renderOverlay();
    });

    ov.addEventListener("pointermove", (e) => {
      if (mode) return;
      const pt = getPt(e);
      const ctx = ov.getContext("2d");
      const items = getItems();
      const sel = items.find((i) => i.id === selectedId);
      if (sel && hitCorner(pt, measureItemBox(ctx, sel), 24)) {
        ov.style.cursor = "nwse-resize";
        return;
      }
      const over = items.some((it) => {
        const b = measureItemBox(ctx, it);
        return pt.x >= b.x - 8 && pt.x <= b.x + b.w + 8 && pt.y >= b.y - 8 && pt.y <= b.y + b.h + 8;
      });
      ov.style.cursor = over ? "move" : "default";
    });
  }

  // Keep synced on slide switch, resize, or form edits
  const resync = () => { refreshChips(); renderOverlay(); };
  window.addEventListener("resize", resync);
  host.addEventListener("input", (e) => { if (!e.target.closest(`#${barId}`)) setTimeout(refreshChips, 80); });
  host.addEventListener("click", (e) => { if (!e.target.closest(`#${barId}`)) setTimeout(resync, 110); });

  setTimeout(resync, 240);
  setTimeout(resync, 650);
  return { refresh: resync, renderOverlay };
}

// Mounts Universal Text Control across ALL of Carousel Studio (Tab 2)
export function mountCarouselDirectText(workspace) {
  const host = workspace?.querySelector(".subpanel") || workspace;
  if (!host) return;

  const getActiveSlideKey = () => {
    const activeThumb = host.querySelector(".slide-thumb.active, [data-slide-idx].active");
    if (activeThumb) return `slide_${activeThumb.dataset.slideIdx || activeThumb.textContent.trim()}`;
    const counter = [...host.querySelectorAll("span, div, strong")].find((n) => /slide\s*\d+\s*\/\s*\d+/i.test(n.textContent || ""));
    return counter ? counter.textContent.replace(/\s+/g, "_") : "slide_1";
  };

  const getBuiltInFields = () => {
    const all = [...host.querySelectorAll("input, textarea")].filter((e) => !e.closest("#carouselCoachCard") && !e.closest("#carouselGlowFxBar") && !e.closest("[id^='utxBar_']") && e.type !== "color" && e.type !== "checkbox" && e.type !== "file" && e.type !== "range");
    const pick = (rx, tag = null) => all.find((el) => {
      if (tag && el.tagName !== tag) return false;
      const lbl = el.previousElementSibling?.tagName === "LABEL" ? el.previousElementSibling.textContent : el.parentElement?.querySelector("label")?.textContent || "";
      return rx.test(`${el.id} ${el.placeholder || ""} ${lbl}`.toLowerCase());
    }) || null;
    return [
      { label: "Tag", el: pick(/tag|kicker|label|stag/, "INPUT") },
      { label: "Headline", el: pick(/title|headline|hook|stitle/) },
      { label: "Body", el: pick(/body|copy|content|sbody/, "TEXTAREA") || all.find((e) => e.tagName === "TEXTAREA") },
      { label: "Author", el: pick(/author|handle|brand|cauthor/, "INPUT") }
    ].filter((x) => x.el);
  };

  attachUniversalCanvasText({
    host,
    baseCanvasSelector: "canvas:not(#carouselFxOverlay):not(.utx-overlay)",
    barAnchorSelector: "#carouselGlowFxBar",
    storageKey: "carousel_utx_v51",
    titleLabel: "📝 Words on Carousel Slide (All Slides)",
    defaultText: "SWIPE FOR MORE →",
    getSlideKey: getActiveSlideKey,
    getBuiltInFields
  });
}

// Mounts Universal Text Control across ALL of Digital Marketing (Tab 4: M-Pesa/Promo Card Canvas + All Marketing Copy Subtabs)
export function mountMarketingDirectText(workspace) {
  if (!workspace) return;
  const host = workspace.querySelector(".subpanel") || workspace;

  // 1. Direct interactive text on top of the Marketing Card Canvas (#mqCanvas)
  const mqCard = workspace.querySelector("#mktMpesaQrCard");
  if (mqCard) {
    attachUniversalCanvasText({
      host: mqCard,
      baseCanvasSelector: "#mqCanvas",
      barAnchorSelector: "p",
      storageKey: "marketing_card_utx_v51",
      titleLabel: "📝 Words on Marketing Card (Click, Drag, Resize & Delete)",
      defaultText: "SPECIAL OFFER • 20% OFF",
      getSlideKey: () => "card_main",
      getBuiltInFields: () => [
        { label: "Number", el: mqCard.querySelector("#mqNum") },
        { label: "Account", el: mqCard.querySelector("#mqAcc") },
        { label: "Business", el: mqCard.querySelector("#mqMerch") },
        { label: "Confirm Name", el: mqCard.querySelector("#mqConfirm") },
        { label: "Footer CTA", el: mqCard.querySelector("#mqFoot") }
      ].filter((x) => x.el)
    });
  }

  // 2. Quick Copy Words Bar for ALL Digital Marketing Subtabs (UTM, Ad Copy, ROI, SEO, Social Captions)
  if (!workspace.querySelector("#mktAllCopyBar")) {
    const anchor = workspace.querySelector("#mktCoachCard") || host.querySelector(".card");
    if (anchor && anchor.parentNode) {
      const mBar = document.createElement("div");
      mBar.id = "mktAllCopyBar";
      mBar.className = "card";
      mBar.style.cssText = "border-color:#0ea5e9;padding:9px 11px;";
      mBar.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;">
          <span style="font-size:0.74rem;font-weight:800;color:#38bdf8;">📝 Quick Edit Active Marketing Fields (All Tools):</span>
          <div id="mktCopyChips" style="display:flex;flex-wrap:wrap;gap:4px;flex:1;"></div>
        </div>
        <div id="mktCopyEditor" style="display:none;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;padding-top:6px;border-top:1px solid var(--border);">
          <span id="mktCopyLbl" style="font-size:0.72rem;font-weight:800;color:#fbbf24;">Field:</span>
          <input id="mktCopyIn" type="text" style="flex:1;min-width:160px;padding:4px 7px;font-size:0.76rem;" />
          <button id="mktCopyUpperBtn" type="button" class="btn-outline btn-sm" style="padding:3px 7px;font-size:0.72rem;">AA CAPS</button>
          <button id="mktCopyClearBtn" type="button" class="btn-sm" style="background:#ef4444;color:#fff;padding:3px 8px;font-size:0.72rem;">🗑 Clear</button>
        </div>
      `;
      anchor.parentNode.insertBefore(mBar, anchor.nextSibling);

      let activeField = null;
      const chips = mBar.querySelector("#mktCopyChips");
      const ed = mBar.querySelector("#mktCopyEditor");
      const lbl = mBar.querySelector("#mktCopyLbl");
      const inp = mBar.querySelector("#mktCopyIn");

      const scanFields = () => {
        const els = [...workspace.querySelectorAll("input, textarea")].filter((el) => {
          if (el.closest("#mktCoachCard") || el.closest("#mktAllCopyBar") || el.closest("[id^='utxBar_']")) return false;
          if (["checkbox", "radio", "color", "range", "file", "hidden"].includes(el.type)) return false;
          return el.offsetParent !== null;
        });
        chips.innerHTML = "";
        els.slice(0, 14).forEach((el, idx) => {
          const prevLbl = el.previousElementSibling?.tagName === "LABEL"
            ? el.previousElementSibling.textContent
            : el.parentElement?.querySelector("label")?.textContent || el.placeholder || `Field ${idx + 1}`;
          const shortLbl = prevLbl.replace(/[:*]/g, "").trim().slice(0, 18);
          const chip = document.createElement("button");
          chip.type = "button";
          const isAct = activeField === el;
          chip.className = isAct ? "btn-sm" : "btn-outline btn-sm";
          chip.style.cssText = isAct
            ? "background:#0ea5e9;color:#082f49;padding:2px 8px;font-size:0.71rem;font-weight:800;"
            : "padding:2px 8px;font-size:0.71rem;";
          chip.textContent = shortLbl;
          chip.addEventListener("click", () => {
            activeField = el;
            ed.style.display = "flex";
            lbl.textContent = `${shortLbl}:`;
            inp.value = el.value || "";
            scanFields();
            inp.focus(); inp.select();
          });
          chips.appendChild(chip);
        });
      };

      inp.addEventListener("input", () => {
        if (!activeField) return;
        activeField.value = inp.value;
        activeField.dispatchEvent(new Event("input", { bubbles: true }));
        activeField.dispatchEvent(new Event("change", { bubbles: true }));
      });
      mBar.querySelector("#mktCopyUpperBtn").addEventListener("click", () => {
        if (!activeField) return;
        inp.value = inp.value.toUpperCase();
        activeField.value = inp.value;
        activeField.dispatchEvent(new Event("input", { bubbles: true }));
      });
      mBar.querySelector("#mktCopyClearBtn").addEventListener("click", () => {
        if (!activeField) return;
        inp.value = ""; activeField.value = "";
        activeField.dispatchEvent(new Event("input", { bubbles: true }));
        showToast("Cleared marketing field!");
      });

      workspace.addEventListener("click", (e) => { if (!e.target.closest("#mktAllCopyBar")) setTimeout(scanFields, 100); });
      setTimeout(scanFields, 220);
    }
  }
}



