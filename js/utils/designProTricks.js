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

export function drawSpecialShape(ctx, el) {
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
  const idata = octx.getImageData(0, 0, off.width, off.height), d = idata.data;
  const bgR = d[0], bgG = d[1], bgB = d[2];
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.hypot(d[i] - bgR, d[i + 1] - bgG, d[i + 2] - bgB);
    if (dist < tol) d[i + 3] = 0;
    else if (dist < tol + 18) d[i + 3] = Math.round(((dist - tol) / 18) * 255);
  }
  octx.putImageData(idata, 0, 0);
  return off.toDataURL("image/png");
}

// Soft transparent eraser on an offscreen photo canvas
export function eraseTransparentAtPoint(offCanvas, relX, relY, radius) {
  const ec = offCanvas.getContext("2d");
  const r = Math.max(5, radius);
  ec.save();
  ec.globalCompositeOperation = "destination-out";
  const grad = ec.createRadialGradient(relX, relY, r * 0.45, relX, relY, r);
  grad.addColorStop(0, "rgba(0,0,0,1)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ec.fillStyle = grad;
  ec.beginPath();
  ec.arc(relX, relY, r, 0, Math.PI * 2);
  ec.fill();
  ec.restore();
}

// Magic Patch Remover: samples surrounding ring pixels to cleanly remove objects/clutter inside a photo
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
  ec.beginPath();
  ec.arc(relX, relY, r, 0, Math.PI * 2);
  ec.fill();
  ec.restore();
}
