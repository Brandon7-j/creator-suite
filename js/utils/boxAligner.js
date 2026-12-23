import { MPESA_THEMES, MPESA_TYPES } from "./mpesaCardWidget.js?v=54";

const HOLLOW_FRAME_SHAPES = new Set([
  "neon_frame", "white_hot_core", "classic_glass_neon",
  "velvet_royal_glow", "cutout_frame", "glowing_qr_frame", "hud_target_ring"
]);

const DECOR_OVERLAY_SHAPES = new Set([
  "sparkles", "diamond_glint", "champagne_bokeh", "rising_sunburst",
  "supernova_burst", "deep_space_starfield", "cosmic_nebula", "aurora_borealis",
  "glitter_cascade", "volumetric_fog", "duotone_wash", "ambient_mesh",
  "spotlight_halo", "stadium_floodlight", "fireworks_sparks", "spotlight",
  "lens_flare", "light_beam", "anamorphic_flare", "gold_leaf_shimmer",
  "stardust_trail", "crystal_prism", "fiber_optic_trails", "torch_flame_glow",
  "sunrise_dawn", "twilight_horizon", "badge_back_glow"
]);

function inBox(pt, b, pad = 8) {
  return pt.x >= b.x - pad && pt.x <= b.x + b.w + pad && pt.y >= b.y - pad && pt.y <= b.y + b.h + pad;
}

function isNearBorderEdge(pt, b, edgeTol = 28) {
  if (!inBox(pt, b, 10)) return false;
  const innerL = b.x + edgeTol;
  const innerR = b.x + b.w - edgeTol;
  const innerT = b.y + edgeTol;
  const innerB = b.y + b.h - edgeTol;
  if (innerR <= innerL || innerB <= innerT) return true;
  return !(pt.x > innerL && pt.x < innerR && pt.y > innerT && pt.y < innerB);
}

export function isDecorOverlay(el) {
  if (!el) return false;
  if (el.type === "shape" && (DECOR_OVERLAY_SHAPES.has(el.shape) || HOLLOW_FRAME_SHAPES.has(el.shape))) return true;
  return Boolean(el.isGlowStyle && el.type !== "text");
}

// Smart Click-Through Picker: clicks on text (like "POCHI LA BIASHARA") & digit boxes pass straight through Sparkles & Neon Frames!
export function smartPickLayer(pt, layers, getLayerBounds, docW, docH, preferText = false) {
  const textHits = [];
  const interactiveHits = [];
  const hollowEdgeHits = [];
  const decorHits = [];
  const bgHits = [];

  for (let i = layers.length - 1; i >= 0; i--) {
    const el = layers[i];
    if (el.hidden) continue;
    const b = getLayerBounds(el);
    if (!inBox(pt, b, 10)) continue;

    if (el.type === "text") {
      textHits.push(el);
      continue;
    }

    if (el.type === "shape" && HOLLOW_FRAME_SHAPES.has(el.shape)) {
      if (isNearBorderEdge(pt, b, 28)) hollowEdgeHits.push(el);
      continue;
    }

    if (isDecorOverlay(el)) {
      decorHits.push(el);
      continue;
    }

    const isHugeBg = (b.w >= docW * 0.85 && b.h >= docH * 0.75);
    if (isHugeBg) {
      bgHits.push(el);
      continue;
    }

    interactiveHits.push(el);
  }

  // 1. Always prioritize clickable Text first so "POCHI LA BIASHARA", names, and digits are effortless to edit
  if (textHits.length) return textHits[0];

  // 2. Next prioritize individual interactive elements (digit boxes, photos, icons, ballot ticks, M-Pesa cards)
  if (interactiveHits.length) return interactiveHits[0];

  // 3. Border clicks on hollow neon frames
  if (hollowEdgeHits.length) return hollowEdgeHits[0];

  // 4. On double-click, prioritize base poster image over decorative sparkles so double-click in-photo text works
  if (preferText && bgHits.length) return bgHits[0];

  // 5. Clicking empty space over Sparkles / Glow FX selects the Sparkles box cleanly
  if (decorHits.length) return decorHits[0];

  // 6. Full-canvas background photo / background shape
  if (bgHits.length) return bgHits[0];

  return null;
}

// Helper: checks if a shape looks like a single digit box (Till / Paybill / Pochi / Send Money)
export function isCandidateDigitBox(el, docW = 1080) {
  if (!el || el.hidden || el.type !== "shape") return false;
  if (el.shape !== "rect") return false;
  if (el.isDigitBox) return true;
  if (/(till|paybill|phone|pochi|digit|send|acc).*box/i.test(el.name || "")) return true;
  // Geometric fallback: manually drawn/duplicated small-to-medium boxes (width < 28% of poster)
  return el.w >= 26 && el.w <= docW * 0.28 && el.h >= 34 && el.h <= docW * 0.36;
}

// Finds the digit box row matching the selected box (or auto-detects the main digit-box row on the canvas!)
export function findDigitBoxGroup(layers, selectedEl, docW = 1080) {
  const allBoxes = layers.filter((el) => isCandidateDigitBox(el, docW));
  if (allBoxes.length < 2) return null;

  let seedBox = null;
  if (selectedEl && isCandidateDigitBox(selectedEl, docW)) {
    seedBox = selectedEl;
  } else if (selectedEl && selectedEl.type === "text") {
    // If user clicked a single digit text ("4") inside a box, grab that box
    seedBox = allBoxes.find((bx) =>
      selectedEl.x >= bx.x - 10 && selectedEl.x <= bx.x + bx.w + 10 &&
      selectedEl.y >= bx.y - 10 && selectedEl.y <= bx.y + bx.h + 24
    ) || null;
  }

  const groupForSeed = (seed) => {
    const midY = seed.y + seed.h / 2;
    const matches = allBoxes.filter((bx) => {
      const bmY = bx.y + bx.h / 2;
      const sameBand = Math.abs(bmY - midY) <= Math.max(70, seed.h * 0.85);
      const similarH = bx.h >= seed.h * 0.55 && bx.h <= seed.h * 1.65;
      const similarW = bx.w >= seed.w * 0.45 && bx.w <= seed.w * 1.85;
      return sameBand && similarH && similarW;
    });
    matches.sort((a, b) => a.x - b.x);
    return matches;
  };

  let rowBoxes = [];
  if (seedBox) {
    rowBoxes = groupForSeed(seedBox);
  }
  if (rowBoxes.length < 2) {
    // Auto-scan the canvas for the largest horizontal row of digit boxes (e.g., 10 Pochi boxes or 6 Till boxes)
    let best = [];
    for (const cand of allBoxes) {
      const grp = groupForSeed(cand);
      if (grp.length > best.length) best = grp;
    }
    rowBoxes = best;
  }

  if (rowBoxes.length < 2) return null;

  // Map any single-character digit text currently sitting inside each box so it moves & centers with its box!
  const textPairs = rowBoxes.map((bx) => {
    const txt = layers.find((l) =>
      !l.hidden && l.type === "text" &&
      (l.text || "").trim().length <= 3 &&
      l.x >= bx.x - 8 && l.x <= bx.x + bx.w + 8 &&
      l.y >= bx.y && l.y <= bx.y + bx.h + 22
    ) || null;
    return { box: bx, text: txt };
  });

  return { boxes: rowBoxes, pairs: textPairs };
}

// 1-Click Auto-Align Digit Boxes (equalizes size, straightens Y, sets clean gap, centers on poster, centers digits)
export function alignDigitBoxRow(layers, docW, selectedEl, opts = {}) {
  const grp = findDigitBoxGroup(layers, selectedEl, docW);
  if (!grp) return null;

  const { boxes, pairs } = grp;
  const count = boxes.length;
  const gap = typeof opts.gap === "number" ? opts.gap : (count >= 9 ? 10 : 16);
  const alignMode = opts.align || "center"; // "center" | "left" | "right"
  const dyNudge = Number(opts.nudgeY) || 0;

  // Target Y: median Y of the row so one stray box doesn't pull the whole row off
  const sortedYs = boxes.map((b) => b.y).sort((a, b) => a - b);
  const baseY = sortedYs[Math.floor(sortedYs.length / 2)] + dyNudge;

  // Target Height: median height of the row
  const sortedHs = boxes.map((b) => b.h).sort((a, b) => a - b);
  const targetH = Math.max(44, Math.round(sortedHs[Math.floor(sortedHs.length / 2)]));

  // Target Width: fit cleanly inside safe margins (6.5% left & right)
  const padX = Math.round(docW * 0.062);
  const availW = docW - padX * 2;
  const maxBoxW = Math.floor((availW - gap * (count - 1)) / count);
  const sortedWs = boxes.map((b) => b.w).sort((a, b) => a - b);
  const medianW = Math.round(sortedWs[Math.floor(sortedWs.length / 2)]);
  const targetW = opts.fitFullWidth
    ? Math.max(28, maxBoxW)
    : Math.max(28, Math.min(maxBoxW, Math.max(medianW, Math.round(maxBoxW * 0.92))));

  const totalRowW = targetW * count + gap * (count - 1);
  let startX = Math.round((docW - totalRowW) / 2);
  if (alignMode === "left") startX = padX;
  else if (alignMode === "right") startX = Math.round(docW - padX - totalRowW);

  const fontSize = Math.min(Math.round(targetH * 0.66), Math.round(targetW * 0.78));

  pairs.forEach(({ box, text }, idx) => {
    box.x = Math.round(startX + idx * (targetW + gap));
    box.y = Math.round(baseY);
    box.w = targetW;
    box.h = targetH;
    box.isDigitBox = true;

    if (text) {
      text.x = Math.round(box.x + targetW / 2);
      text.y = Math.round(box.y + targetH * 0.73);
      text.align = "center";
      text.fontSize = Math.max(18, fontSize);
    }
  });

  return { count, targetW, targetH, gap };
}

// Add +1 matching digit box to the current row and re-align all boxes cleanly
export function addDigitBoxToRow(layers, docW, selectedEl, normalizeLayer) {
  const grp = findDigitBoxGroup(layers, selectedEl, docW);
  if (!grp) return null;
  const last = grp.boxes[grp.boxes.length - 1];
  if (grp.boxes.length >= 14) return null;

  const newBox = normalizeLayer({
    type: "shape",
    name: `Digit Box ${grp.boxes.length + 1}`,
    shape: "rect",
    x: last.x + last.w + 10,
    y: last.y,
    w: last.w,
    h: last.h,
    fill: last.fill || "#FFFFFF",
    radius: last.radius ?? 10,
    strokeWidth: last.strokeWidth ?? 4,
    strokeColor: last.strokeColor || "#00A651",
    isDigitBox: true
  });
  const insertAt = layers.indexOf(last) + 1;
  layers.splice(insertAt, 0, newBox);
  alignDigitBoxRow(layers, docW, newBox, { fitFullWidth: true });
  return newBox;
}

// Remove the selected (or last) digit box from the row and auto-re-align remaining boxes
export function removeDigitBoxFromRow(layers, docW, selectedEl) {
  const grp = findDigitBoxGroup(layers, selectedEl, docW);
  if (!grp || grp.boxes.length <= 2) return null;
  const targetPair = grp.pairs.find((p) => p.box.id === selectedEl?.id) || grp.pairs[grp.pairs.length - 1];
  const remainingSeed = grp.boxes.find((b) => b.id !== targetPair.box.id);

  const bIdx = layers.indexOf(targetPair.box);
  if (bIdx >= 0) layers.splice(bIdx, 1);
  if (targetPair.text) {
    const tIdx = layers.indexOf(targetPair.text);
    if (tIdx >= 0) layers.splice(tIdx, 1);
  }
  alignDigitBoxRow(layers, docW, remainingSeed, { fitFullWidth: true });
  return remainingSeed;
}

// Type a full number (e.g. "0742790442" or "418433" or "" for blank write-in) into the aligned digit boxes
export function fillDigitsIntoRow(layers, docW, selectedEl, digitsStr, normalizeLayer) {
  const grp = findDigitBoxGroup(layers, selectedEl, docW);
  if (!grp) return null;

  const chars = String(digitsStr || "").replace(/\s+/g, "").split("");
  const { pairs } = grp;

  pairs.forEach(({ box, text }, idx) => {
    const ch = chars[idx] || "";
    if (!ch) {
      if (text) {
        const ti = layers.indexOf(text);
        if (ti >= 0) layers.splice(ti, 1);
      }
      return;
    }
    const fSize = Math.max(18, Math.min(Math.round(box.h * 0.66), Math.round(box.w * 0.78)));
    if (text) {
      text.text = ch;
      text.x = Math.round(box.x + box.w / 2);
      text.y = Math.round(box.y + box.h * 0.73);
      text.fontSize = fSize;
      text.align = "center";
    } else {
      const nt = normalizeLayer({
        type: "text",
        name: `Digit ${idx + 1}`,
        text: ch,
        x: Math.round(box.x + box.w / 2),
        y: Math.round(box.y + box.h * 0.73),
        fontSize: fSize,
        font: "Anton",
        fontWeight: 900,
        color: "#0F172A",
        align: "center"
      });
      const bIdx = layers.indexOf(box);
      layers.splice(bIdx + 1, 0, nt);
    }
  });
  return { count: pairs.length, filled: Math.min(chars.length, pairs.length) };
}

// Insert a brand-new, neatly aligned M-Pesa row (clickable title + individual clickable boxes!)
export function createAlignedDigitRow(presetType, docW, docH, normalizeLayer) {
  const presets = {
    pochi:      { label: "POCHI LA BIASHARA",     count: 10, border: "#00A651", digits: "" },
    till:       { label: "BUY GOODS TILL NUMBER", count: 6,  border: "#00A651", digits: "" },
    paybill:    { label: "PAYBILL NUMBER",        count: 6,  border: "#E31E24", digits: "" },
    send_money: { label: "M-PESA SEND MONEY",     count: 10, border: "#006837", digits: "" }
  };
  const spec = presets[presetType] || presets.pochi;
  const padX = Math.round(docW * 0.062);
  const availW = docW - padX * 2;
  const gap = spec.count >= 9 ? 10 : 16;
  const boxW = Math.floor((availW - gap * (spec.count - 1)) / spec.count);
  const boxH = Math.round(Math.min(160, Math.max(92, boxW * 1.45)));
  const rowY = Math.round(docH * 0.36);

  const labelLayer = normalizeLayer({
    type: "text",
    name: `${spec.label} Title`,
    text: spec.label,
    x: Math.round(docW / 2),
    y: Math.round(rowY - 28),
    fontSize: Math.round(docW * 0.036),
    font: "Montserrat",
    fontWeight: 800,
    color: "#0F172A",
    align: "center",
    letterSpacing: 3
  });

  const newLayers = [labelLayer];
  const totalW = boxW * spec.count + gap * (spec.count - 1);
  const startX = Math.round((docW - totalW) / 2);

  for (let i = 0; i < spec.count; i++) {
    newLayers.push(normalizeLayer({
      type: "shape",
      name: `${presetType.toUpperCase()} Box ${i + 1}`,
      shape: "rect",
      x: Math.round(startX + i * (boxW + gap)),
      y: rowY,
      w: boxW,
      h: boxH,
      fill: "#FFFFFF",
      radius: 12,
      strokeWidth: 4,
      strokeColor: spec.border,
      isDigitBox: true
    }));
  }

  return newLayers;
}

// 1-Click Split monolithic mpesa_card widget into individually clickable, replaceable & deletable elements!
export function splitMpesaCardIntoLayers(card, normalizeLayer) {
  const { x, y, w, h } = card;
  const tSpec = MPESA_TYPES[card.mpesaType] || MPESA_TYPES.till;
  const theme = MPESA_THEMES[card.mpesaTheme] || MPESA_THEMES.safaricom;
  const cx = Math.round(x + w / 2);
  const padX = Math.max(16, Math.round(w * 0.065));
  const innerW = w - padX * 2;
  const headH = Math.round(h * 0.20);
  const title = (card.mpesaTitle || tSpec.title).toUpperCase();
  const sub = (tSpec.sub || "POCHI LA BIASHARA").toUpperCase();
  const numStr = String(card.mpesaNumber || tSpec.defNum).replace(/\s+/g, "");
  const chars = numStr.split("");
  const count = Math.max(6, Math.min(12, chars.length || 6));
  const gap = count >= 9 ? 8 : 14;
  const boxW = Math.floor((innerW - gap * (count - 1)) / count);
  const boxH = Math.round(Math.min(h * 0.14, boxW * 1.45));
  const rowY = Math.round(y + headH + h * 0.14);

  const out = [
    normalizeLayer({ type: "shape", name: "M-Pesa Card Frame", shape: "rect", x, y, w, h, fill: "#FFFFFF", radius: 24, strokeWidth: 5, strokeColor: theme.primary }),
    normalizeLayer({ type: "shape", name: "M-Pesa Header Band", shape: "rect", x, y, w, h: headH, fill: theme.primary, radius: 20 }),
    normalizeLayer({ type: "text", name: "M-Pesa Header Title", text: title, x: cx, y: Math.round(y + headH * 0.62), fontSize: Math.max(24, Math.round(w * 0.082)), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" }),
    normalizeLayer({ type: "text", name: "Service Label (Editable)", text: sub, x: cx, y: Math.round(rowY - 22), fontSize: Math.max(18, Math.round(w * 0.036)), font: "Montserrat", fontWeight: 800, color: "#0F172A", align: "center", letterSpacing: 2 })
  ];

  const totalRowW = boxW * count + gap * (count - 1);
  const startX = Math.round(x + (w - totalRowW) / 2);
  const digitFont = Math.max(18, Math.min(Math.round(boxH * 0.64), Math.round(boxW * 0.76)));

  for (let i = 0; i < count; i++) {
    const bx = Math.round(startX + i * (boxW + gap));
    out.push(normalizeLayer({
      type: "shape", name: `Digit Box ${i + 1}`, shape: "rect",
      x: bx, y: rowY, w: boxW, h: boxH, fill: "#FFFFFF", radius: 10,
      strokeWidth: 4, strokeColor: theme.primary, isDigitBox: true
    }));
    if (chars[i]) {
      out.push(normalizeLayer({
        type: "text", name: `Digit ${i + 1}`, text: chars[i],
        x: Math.round(bx + boxW / 2), y: Math.round(rowY + boxH * 0.72),
        fontSize: digitFont, font: "Anton", fontWeight: 900, color: "#0F172A", align: "center"
      }));
    }
  }

  out.push(
    normalizeLayer({ type: "text", name: "Merchant / Business Name", text: (card.mpesaMerchant || "YOUR BUSINESS NAME").toUpperCase(), x: cx, y: Math.round(rowY + boxH + h * 0.12), fontSize: Math.max(20, Math.round(w * 0.048)), font: "Montserrat", fontWeight: 900, color: theme.dark, align: "center" }),
    normalizeLayer({ type: "text", name: "Footer Line", text: (card.mpesaFooter || "FAST • CASHLESS • INSTANT").toUpperCase(), x: cx, y: Math.round(y + h - h * 0.06), fontSize: Math.max(14, Math.round(w * 0.026)), font: "Montserrat", fontWeight: 800, color: theme.dark, align: "center" })
  );

  return out;
}






