import { drawProGlowShape } from "./proGlowPack.js?v=46";
let cachedGrain = null;

export function getGrainPattern(ctx) {
  if (!cachedGrain) {
    const g = document.createElement("canvas"); g.width = 180; g.height = 180;
    const gx = g.getContext("2d"), img = gx.createImageData(180, 180), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 32; }
    gx.putImageData(img, 0, 0);
    cachedGrain = g;
  }
  return ctx.createPattern(cachedGrain, "repeat");
}

function hexToRgba(hex, a = 1) {
  const h = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#38bdf8";
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function drawSpecialShape(ctx, el) {
  if (drawProGlowShape(ctx, el)) return true;
  const { x, y, w, h, fill, shape, radius } = el;

  if (shape === "scrim") {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.55, "rgba(0,0,0,0.48)");
    grad.addColorStop(1, "rgba(0,0,0,0.92)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    return true;
  }
  if (shape === "floor_shadow") {
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2;
    const grad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.05, cx, cy, w * 0.5);
    grad.addColorStop(0, "rgba(0,0,0,0.65)");
    grad.addColorStop(0.65, "rgba(0,0,0,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return true;
  }
  if (shape === "spotlight") {
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2, r = Math.max(w, h) / 2;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    grad.addColorStop(0, fill || "#06B6D4");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return true;
  }
  if (shape === "neon_ring") {
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2;
    const col = fill || "#F59E0B";
    ctx.shadowColor = col;
    ctx.shadowBlur = Math.max(24, el.glowBlur || 34);
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(6, el.strokeWidth || 10);
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(8, w / 2 - 12), Math.max(8, h / 2 - 12), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 10;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = Math.max(2, Math.round((el.strokeWidth || 10) * 0.35));
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (shape === "lens_flare") {
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
    const col = fill || "#FACC15";
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    glow.addColorStop(0, "rgba(255,255,255,0.98)");
    glow.addColorStop(0.22, hexToRgba(col, 0.85));
    glow.addColorStop(0.55, hexToRgba(col, 0.25));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

    // 4-point crisp starburst rays
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.shadowColor = col; ctx.shadowBlur = 18;
    for (let a = 0; a < 2; a++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((a * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, 0);
      ctx.quadraticCurveTo(0, -r * 0.08, r * 0.95, 0);
      ctx.quadraticCurveTo(0, r * 0.08, -r * 0.95, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }
  if (shape === "sparkles") {
    ctx.save();
    const col = fill || "#FDE047";
    const pts = [
      [0.12, 0.22, 22], [0.34, 0.14, 14], [0.62, 0.18, 28], [0.85, 0.26, 18],
      [0.20, 0.56, 16], [0.48, 0.45, 32], [0.78, 0.58, 22], [0.15, 0.84, 24],
      [0.54, 0.82, 18], [0.88, 0.86, 26], [0.38, 0.72, 12], [0.70, 0.34, 14]
    ];
    ctx.shadowColor = col; ctx.shadowBlur = 16;
    pts.forEach(([px, py, sz], i) => {
      const sx = x + w * px, sy = y + h * py;
      ctx.fillStyle = i % 2 === 0 ? "#FFFFFF" : col;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sz); ctx.lineTo(sx + sz * 0.24, sy - sz * 0.24);
      ctx.lineTo(sx + sz, sy); ctx.lineTo(sx + sz * 0.24, sy + sz * 0.24);
      ctx.lineTo(sx, sy + sz); ctx.lineTo(sx - sz * 0.24, sy + sz * 0.24);
      ctx.lineTo(sx - sz, sy); ctx.lineTo(sx - sz * 0.24, sy - sz * 0.24);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    return true;
  }
  if (shape === "light_beam") {
    ctx.save();
    const col = fill || "#06B6D4";
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.45, hexToRgba(col, 0.55));
    grad.addColorStop(0.5, "rgba(255,255,255,0.88)");
    grad.addColorStop(0.55, hexToRgba(col, 0.55));
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return true;
  }
  if (shape === "neon_frame") {
    ctx.save();
    const col = fill || "#38BDF8";
    ctx.shadowColor = col; ctx.shadowBlur = Math.max(22, el.glowBlur || 30);
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(5, el.strokeWidth || 8);
    ctx.beginPath(); ctx.roundRect(x + 8, y + 8, Math.max(16, w - 16), Math.max(16, h - 16), radius || 28); ctx.stroke();
    ctx.shadowBlur = 8; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    return true;
  }
  if (shape === "kenya_ribbon") {
    ctx.save();
    const bands = ["#111827", "#FFFFFF", "#DC2626", "#FFFFFF", "#006837"];
    const bh = h / bands.length;
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y + i * bh, w, Math.ceil(bh) + 1);
    });
    ctx.restore();
    return true;
  }
  if (shape === "seal_badge") {
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2, outerR = Math.min(w, h) / 2, innerR = outerR * 0.82;
    const col = fill || "#F59E0B";
    ctx.shadowColor = col; ctx.shadowBlur = Math.max(14, el.glowBlur || 18);
    ctx.fillStyle = col;
    ctx.beginPath();
    const spikes = 16;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / spikes;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, innerR * 0.84, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    return true;
  }
  if (shape === "glass") {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius || 24); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    return true;
  }
  if (shape === "blob") {
    ctx.save();
    ctx.fillStyle = fill || "#06B6D4";
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
    ctx.beginPath();
    ctx.moveTo(cx + rx * 0.85, cy - ry * 0.15);
    ctx.bezierCurveTo(cx + rx * 1.05, cy + ry * 0.55, cx + rx * 0.35, cy + ry * 1.05, cx - rx * 0.25, cy + ry * 0.9);
    ctx.bezierCurveTo(cx - rx * 0.95, cy + ry * 0.72, cx - rx * 1.05, cy - ry * 0.25, cx - rx * 0.55, cy - ry * 0.78);
    ctx.bezierCurveTo(cx - rx * 0.1, cy - ry * 1.1, cx + rx * 0.7, cy - ry * 0.75, cx + rx * 0.85, cy - ry * 0.15);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  }
  if (shape === "paper_tear") {
    ctx.save();
    ctx.fillStyle = fill || "#F8FAFC";
    ctx.beginPath(); ctx.moveTo(x, y + 18);
    const steps = 26, sw = w / steps;
    for (let i = 1; i <= steps; i++) {
      const jag = (i % 2 === 0 ? 4 : 22) + ((i * 7) % 10);
      ctx.lineTo(x + i * sw, y + jag);
    }
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  }
  if (shape === "line") {
    ctx.save();
    ctx.fillStyle = fill || "#38bdf8";
    ctx.beginPath(); ctx.roundRect(x, y, w, Math.max(4, h), 4); ctx.fill();
    ctx.restore();
    return true;
  }
  return false;
}

export function createRimGlowDataUrl(img, glowHex = "#06B6D4") {
  const c = document.createElement("canvas");
  c.width = img.width + 40; c.height = img.height + 40;
  const cx = c.getContext("2d");
  cx.filter = "blur(10px)";
  cx.drawImage(img, 20, 20);
  cx.filter = "none";
  cx.globalCompositeOperation = "source-in";
  cx.fillStyle = glowHex;
  cx.fillRect(0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}

export function knockOutSolidBg(img, tol = 38) {
  const off = document.createElement("canvas"); off.width = img.width; off.height = img.height;
  const octx = off.getContext("2d"); octx.drawImage(img, 0, 0);
  const W = off.width, H = off.height;
  const idata = octx.getImageData(0, 0, W, H), d = idata.data;
  const visited = new Uint8Array(W * H);

  // Sample 4 corners so subject interiors (like white shirts or eyes) are protected
  const corners = [0, W - 1, (H - 1) * W, H * W - 1];
  const seeds = [];
  corners.forEach((p) => {
    const o = p * 4;
    seeds.push({ idx: p, r: d[o], g: d[o + 1], b: d[o + 2] });
  });

  const queue = new Int32Array(W * H);
  let head = 0, tail = 0;
  seeds.forEach((s) => {
    if (!visited[s.idx]) { visited[s.idx] = 1; queue[tail++] = s.idx; }
  });

  const maxTol = tol + 20;
  while (head < tail) {
    const p = queue[head++];
    const o = p * 4;
    const r = d[o], g = d[o + 1], b = d[o + 2];

    let bestDist = 999;
    for (let k = 0; k < seeds.length; k++) {
      const dist = Math.hypot(r - seeds[k].r, g - seeds[k].g, b - seeds[k].b);
      if (dist < bestDist) bestDist = dist;
    }

    if (bestDist <= tol) {
      d[o + 3] = 0;
      const x = p % W, y = (p - x) / W;
      if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; queue[tail++] = p - 1; }
      if (x < W - 1 && !visited[p + 1]) { visited[p + 1] = 1; queue[tail++] = p + 1; }
      if (y > 0 && !visited[p - W]) { visited[p - W] = 1; queue[tail++] = p - W; }
      if (y < H - 1 && !visited[p + W]) { visited[p + W] = 1; queue[tail++] = p + W; }
    } else if (bestDist < maxTol) {
      // Soft anti-aliased transition feather to eliminate jagged edges
      d[o + 3] = Math.round(((bestDist - tol) / 20) * d[o + 3]);
    }
  }
  octx.putImageData(idata, 0, 0);
  return off.toDataURL("image/png");
}

export function eraseTransparentAtPoint(offCanvas, relX, relY, radius) {
  const ec = offCanvas.getContext("2d");
  const r = Math.max(5, radius);
  ec.save();
  ec.globalCompositeOperation = "destination-out";
  const grad = ec.createRadialGradient(relX, relY, r * 0.45, relX, relY, r);
  grad.addColorStop(0, "rgba(0,0,0,1)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ec.fillStyle = grad;
  ec.beginPath(); ec.arc(relX, relY, r, 0, Math.PI * 2); ec.fill();
  ec.restore();
}

export function magicPatchAtPoint(offCanvas, relX, relY, radius) {
  const ec = offCanvas.getContext("2d");
  const W = offCanvas.width, H = offCanvas.height;
  const r = Math.max(6, radius);
  const sampleDist = r + Math.max(5, Math.round(r * 0.45));
  let sumR = 0, sumG = 0, sumB = 0, count = 0;

  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const sx = Math.max(0, Math.min(W - 1, Math.round(relX + Math.cos(ang) * sampleDist)));
    const sy = Math.max(0, Math.min(H - 1, Math.round(relY + Math.sin(ang) * sampleDist)));
    const px = ec.getImageData(sx, sy, 1, 1).data;
    if (px[3] > 120) { sumR += px[0]; sumG += px[1]; sumB += px[2]; count++; }
  }
  if (!count) return;
  const avgR = Math.round(sumR / count), avgG = Math.round(sumG / count), avgB = Math.round(sumB / count);

  ec.save();
  const grad = ec.createRadialGradient(relX, relY, r * 0.2, relX, relY, r);
  grad.addColorStop(0, `rgba(${avgR},${avgG},${avgB},0.94)`);
  grad.addColorStop(0.7, `rgba(${avgR},${avgG},${avgB},0.75)`);
  grad.addColorStop(1, `rgba(${avgR},${avgG},${avgB},0)`);
  ec.fillStyle = grad;
  ec.beginPath(); ec.arc(relX, relY, r, 0, Math.PI * 2); ec.fill();
  ec.restore();
}

// Samples the dominant border color around a dragged box on a canvas (for seamless text/object replacement)
export function sampleRegionEdgeColor(srcCanvas, rx, ry, rw, rh) {
  try {
    const c = srcCanvas.getContext("2d");
    const W = srcCanvas.width, H = srcCanvas.height;
    const pts = [];
    const stepX = Math.max(4, Math.round(rw / 8));
    const stepY = Math.max(4, Math.round(rh / 6));
    const topY = Math.max(0, Math.min(H - 1, Math.round(ry - 3)));
    const botY = Math.max(0, Math.min(H - 1, Math.round(ry + rh + 3)));
    const leftX = Math.max(0, Math.min(W - 1, Math.round(rx - 3)));
    const rightX = Math.max(0, Math.min(W - 1, Math.round(rx + rw + 3)));

    for (let x = rx; x <= rx + rw; x += stepX) {
      const cx = Math.max(0, Math.min(W - 1, Math.round(x)));
      pts.push([cx, topY], [cx, botY]);
    }
    for (let y = ry; y <= ry + rh; y += stepY) {
      const cy = Math.max(0, Math.min(H - 1, Math.round(y)));
      pts.push([leftX, cy], [rightX, cy]);
    }

    const rList = [], gList = [], bList = [];
    for (const [px, py] of pts) {
      const d = c.getImageData(px, py, 1, 1).data;
      if (d[3] > 120) { rList.push(d[0]); gList.push(d[1]); bList.push(d[2]); }
    }
    if (!rList.length) return "#FFFFFF";
    const med = (arr) => { arr.sort((a, b) => a - b); return arr[Math.floor(arr.length / 2)]; };
    const toH = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
    return `#${toH(med(rList))}${toH(med(gList))}${toH(med(bList))}`;
  } catch {
    return "#FFFFFF";
  }
}

// Smoothly erases & blends an entire rectangular area inside a photo image
export function smartPatchPhotoRect(img, relX, relY, relW, relH) {
  const off = document.createElement("canvas");
  off.width = img.width; off.height = img.height;
  const c = off.getContext("2d");
  c.drawImage(img, 0, 0);
  const fillCol = sampleRegionEdgeColor(off, relX, relY, relW, relH);
  c.save();
  c.fillStyle = fillCol;
  c.beginPath();
  c.roundRect(relX - 2, relY - 2, relW + 4, relH + 4, 6);
  c.fill();
  c.restore();
  return { dataUrl: off.toDataURL("image/png"), fillCol };
}



