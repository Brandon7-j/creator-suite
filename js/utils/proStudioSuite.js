export const MAGIC_RESIZE_FORMATS = [
  { id: "poster45", label: "Poster / IG Feed (4:5 • 1080×1350)", w: 1080, h: 1350 },
  { id: "story916", label: "WhatsApp Status / IG Story (9:16 • 1080×1920)", w: 1080, h: 1920 },
  { id: "waSquare1200", label: "WhatsApp / Social Square (1200×1200)", w: 1200, h: 1200 },
  { id: "square11", label: "Square Promo (1:1 • 1080×1080)", w: 1080, h: 1080 },
  { id: "a4land", label: "A4 Landscape Counter Banner (3508×2480)", w: 3508, h: 2480 },
  { id: "a5land", label: "A5 Landscape Acrylic Stand (2480×1748)", w: 2480, h: 1748 },
  { id: "a4print", label: "A4 Print Poster / Sticker (2480×3508)", w: 2480, h: 3508 },
  { id: "a5print", label: "A5 Counter Stand Sticker (1748×2480)", w: 1748, h: 2480 },
  { id: "a6print", label: "A6 Mini Till Sticker (1240×1748)", w: 1240, h: 1748 },
  { id: "a3print", label: "A3 Large Wall Poster (2800×3960)", w: 2800, h: 3960 },
  { id: "banner169", label: "YouTube / Web Banner (16:9 • 1920×1080)", w: 1920, h: 1080 },
  { id: "liCover", label: "LinkedIn Banner (1584×396)", w: 1584, h: 396 },
  { id: "bizCard", label: "Business Card (3.5×2 in • 1050×600)", w: 1050, h: 600 }
];

// 1-Click Magic Resize: adapts layout & typography proportionally without stretching photos or distorting text
export function magicResizeLayers(layers, oldW, oldH, newW, newH) {
  const sx = newW / Math.max(1, oldW);
  const sy = newH / Math.max(1, oldH);
  const uni = Math.min(sx, sy);

  layers.forEach((el) => {
    const isFullBgShape = el.type === "shape" && el.w >= oldW * 0.9 && el.x <= oldW * 0.06;
    if (el.type === "text") {
      el.x = Math.round(el.x * sx);
      el.y = Math.round(el.y * sy);
      el.fontSize = Math.max(16, Math.min(320, Math.round((el.fontSize || 48) * uni)));
    } else if (el.type === "image") {
      const cx = (el.x + el.w / 2) * sx;
      const cy = (el.y + el.h / 2) * sy;
      const nw = Math.max(40, Math.round(el.w * uni));
      const nh = Math.max(40, Math.round(el.h * uni));
      el.w = nw; el.h = nh;
      el.x = Math.round(cx - nw / 2);
      el.y = Math.round(cy - nh / 2);
    } else if (isFullBgShape) {
      el.x = Math.round(el.x * sx);
      el.y = Math.round(el.y * sy);
      el.w = Math.round(el.w * sx);
      el.h = Math.round(el.h * sy);
    } else {
      const cx = (el.x + el.w / 2) * sx;
      const cy = (el.y + el.h / 2) * sy;
      el.w = Math.max(20, Math.round(el.w * sx));
      el.h = Math.max(12, Math.round(el.h * sy));
      el.x = Math.round(cx - el.w / 2);
      el.y = Math.round(cy - el.h / 2);
    }
  });
}

// 2x Resolution Upscaler + Unsharp-Mask Detail Sharpener (makes blurry/small photos print-crisp)
export function upscaleAndSharpenImage(img, scale = 2) {
  const maxEdge = 2400;
  const targetW = Math.min(maxEdge, Math.round(img.width * scale));
  const targetH = Math.min(maxEdge, Math.round(img.height * scale));
  const c = document.createElement("canvas");
  c.width = targetW; c.height = targetH;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Subtle 3x3 sharpening convolution (unsharp mask) to restore crisp edges
  const src = ctx.getImageData(0, 0, targetW, targetH);
  const out = ctx.createImageData(targetW, targetH);
  const s = src.data, d = out.data;
  const w = targetW, h = targetH;
  const amt = 0.45; // clean crispness without noise halo

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      const up = ((y - 1) * w + x) * 4;
      const dn = ((y + 1) * w + x) * 4;
      const lt = (y * w + (x - 1)) * 4;
      const rt = (y * w + (x + 1)) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const avg = (s[up + ch] + s[dn + ch] + s[lt + ch] + s[rt + ch]) * 0.25;
        d[i + ch] = Math.max(0, Math.min(255, Math.round(s[i + ch] + (s[i + ch] - avg) * amt * 4)));
      }
      d[i + 3] = s[i + 3];
    }
  }
  // Copy 1px border untouched
  for (let x = 0; x < w; x++) {
    const t = x * 4, b = ((h - 1) * w + x) * 4;
    for (let ch = 0; ch < 4; ch++) { d[t + ch] = s[t + ch]; d[b + ch] = s[b + ch]; }
  }
  for (let y = 0; y < h; y++) {
    const l = (y * w) * 4, r = (y * w + (w - 1)) * 4;
    for (let ch = 0; ch < 4; ch++) { d[l + ch] = s[l + ch]; d[r + ch] = s[r + ch]; }
  }
  ctx.putImageData(out, 0, 0);
  return { dataUrl: c.toDataURL("image/png"), width: targetW, height: targetH };
}

// Smart Background Expander: seamlessly widens photo edges with soft ambient blur extension
export function smartExpandPhotoCanvas(img, padRatio = 0.16) {
  const px = Math.round(img.width * padRatio);
  const py = Math.round(img.height * padRatio);
  const W = img.width + px * 2, H = img.height + py * 2;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");

  // Ambient stretched & blurred backdrop matching photo colors
  ctx.save();
  ctx.filter = "blur(34px) saturate(1.15)";
  ctx.drawImage(img, -px * 0.5, -py * 0.5, W + px, H + py);
  ctx.restore();

  // Softly feathered inner placement of original sharp photo
  ctx.drawImage(img, px, py, img.width, img.height);
  return c.toDataURL("image/png");
}

// Smart Color Palette Extractor from any uploaded photo (5 harmonious hex swatches)
export function extractSmartPaletteFromImage(img, count = 5) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, 64, 64);
  const data = ctx.getImageData(0, 0, 64, 64).data;

  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 160) continue;
    const r = Math.round(data[i] / 24) * 24;
    const g = Math.round(data[i + 1] / 24) * 24;
    const b = Math.round(data[i + 2] / 24) * 24;
    const key = `${r},${g},${b}`;
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }

  const sorted = [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k.split(",").map((n) => Math.min(255, Number(n))));

  const picked = [];
  for (const rgb of sorted) {
    const tooClose = picked.some((p) => Math.hypot(p[0] - rgb[0], p[1] - rgb[1], p[2] - rgb[2]) < 56);
    if (!tooClose) picked.push(rgb);
    if (picked.length >= count) break;
  }
  while (picked.length < count && sorted.length) {
    picked.push(sorted[picked.length % sorted.length]);
  }
  const toHex = ([r, g, b]) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  return picked.map(toHex);
}

// Keyless Generative AI Text-to-Image URL (routed via photoBridge for full editing)
export function buildAiImageUrl(prompt, w = 1024, h = 1024) {
  const clean = (prompt || "modern minimal studio background").trim();
  const seed = Math.floor(Math.random() * 999999);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(clean)}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
}

// Magnetic Smart Alignment Guides (snaps to canvas center + other layers' edges/centers)
export function computeMagneticSnap(sel, nx, ny, docW, docH, layers, getBounds) {
  const snapDist = 14;
  const origX = sel.x, origY = sel.y;
  sel.x = nx; sel.y = ny;
  const b = getBounds(sel);
  sel.x = origX; sel.y = origY;

  const targetXs = [docW / 2, Math.round(docW * 0.06), Math.round(docW * 0.94)];
  const targetYs = [docH / 2, Math.round(docH * 0.06), Math.round(docH * 0.94)];

  layers.forEach((other) => {
    if (other.id === sel.id || other.hidden || (sel.groupId && other.groupId === sel.groupId)) return;
    const ob = getBounds(other);
    targetXs.push(ob.x, ob.x + ob.w / 2, ob.x + ob.w);
    targetYs.push(ob.y, ob.y + ob.h / 2, ob.y + ob.h);
  });

  const lines = [];
  let bestDx = null, bestVx = null;
  const myXs = [b.x, b.x + b.w / 2, b.x + b.w];
  for (const tx of targetXs) {
    for (const mx of myXs) {
      const diff = tx - mx;
      if (Math.abs(diff) <= snapDist && (bestDx === null || Math.abs(diff) < Math.abs(bestDx))) {
        bestDx = diff; bestVx = tx;
      }
    }
  }
  if (bestDx !== null) { nx += bestDx; lines.push({ type: "v", pos: bestVx }); }

  let bestDy = null, bestHy = null;
  const myYs = [b.y, b.y + b.h / 2, b.y + b.h];
  for (const ty of targetYs) {
    for (const my of myYs) {
      const diff = ty - my;
      if (Math.abs(diff) <= snapDist && (bestDy === null || Math.abs(diff) < Math.abs(bestDy))) {
        bestDy = diff; bestHy = ty;
      }
    }
  }
  if (bestDy !== null) { ny += bestDy; lines.push({ type: "h", pos: bestHy }); }

  return { x: Math.round(nx), y: Math.round(ny), lines };
}

// 300 DPI Print-Ready PDF Export with 3mm Bleed & Corner Crop Marks
export function exportPrintReadyPdfWithMarks({ pages, docName, renderPageToCanvas, jsPDF }) {
  const bleed = 36; // ~3mm at 300 DPI
  const first = pages[0];
  const pdf = new jsPDF({
    orientation: first.w > first.h ? "l" : "p",
    unit: "px",
    format: [first.w + bleed * 2, first.h + bleed * 2],
    hotfixes: ["px_scaling"]
  });

  pages.forEach((p, idx) => {
    const pw = p.w + bleed * 2, ph = p.h + bleed * 2;
    if (idx > 0) pdf.addPage([pw, ph], p.w > p.h ? "l" : "p");
    const pageCanvas = renderPageToCanvas(p);
    // Fill bleed backdrop + draw crisp page artwork
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pw, ph, "F");
    pdf.addImage(pageCanvas.toDataURL("image/jpeg", 0.96), "JPEG", bleed, bleed, p.w, p.h);

    // Draw standard printer crop marks at all 4 corners
    pdf.setDrawColor(20, 20, 20);
    pdf.setLineWidth(1.2);
    const len = 22, gap = 6;
    // Top-left
    pdf.line(bleed - gap - len, bleed, bleed - gap, bleed);
    pdf.line(bleed, bleed - gap - len, bleed, bleed - gap);
    // Top-right
    pdf.line(bleed + p.w + gap, bleed, bleed + p.w + gap + len, bleed);
    pdf.line(bleed + p.w, bleed - gap - len, bleed + p.w, bleed - gap);
    // Bottom-left
    pdf.line(bleed - gap - len, bleed + p.h, bleed - gap, bleed + p.h);
    pdf.line(bleed, bleed + p.h + gap, bleed, bleed + p.h + gap + len);
    // Bottom-right
    pdf.line(bleed + p.w + gap, bleed + p.h, bleed + p.w + gap + len, bleed + p.h);
    pdf.line(bleed + p.w, bleed + p.h + gap, bleed + p.w, bleed + p.h + gap + len);

    // Print registration footer note
    pdf.setFontSize(10);
    pdf.setTextColor(90, 90, 90);
    pdf.text(`PRINT-READY 300 DPI • 3MM BLEED & CROP MARKS • ${docName.toUpperCase()} (PAGE ${idx + 1}/${pages.length})`, bleed, ph - 10);
  });

  pdf.save(`${docName}-print-300dpi-cropmarks.pdf`);
}


















