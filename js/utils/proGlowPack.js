function hexToRgba(hex, a = 1) {
  const h = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#00A651";
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export const PRO_GLOW_CATALOG = {
  glows: [
    { id: "sunburst",         label: "1. Sunburst God Rays",      shape: "sunburst",         fill: "#FFD700", w: 0.95, h: 0.72, op: 0.72 },
    { id: "anamorphic_flare", label: "2. Anamorphic Lens Flare",  shape: "anamorphic_flare", fill: "#38BDF8", w: 0.96, h: 0.14, op: 0.95 },
    { id: "radial_glow",      label: "3. Soft Portrait Glow",     shape: "spotlight",        fill: "#00A651", w: 0.62, h: 0.50, op: 0.75, blend: "screen" },
    { id: "neon_ring",        label: "4. Neon Rim Halo Ring",     shape: "neon_ring",        fill: "#22C55E", w: 0.44, h: 0.36, op: 1.00 },
    { id: "bokeh",            label: "5. Bokeh Light Overlays",   shape: "bokeh",            fill: "#FFD700", w: 0.94, h: 0.60, op: 0.78, blend: "screen" },
    { id: "sparkles",         label: "6. Sparkle Starbursts",     shape: "sparkles",         fill: "#FEF08A", w: 0.86, h: 0.50, op: 0.95 },
    { id: "light_leak",       label: "7. Corner Light Leak",      shape: "light_leak",       fill: "#F59E0B", w: 0.70, h: 0.55, op: 0.68, blend: "screen" },
    { id: "glow_divider",     label: "8. Glowing Divider Line",   shape: "glow_divider",     fill: "#38BDF8", w: 0.82, h: 0.04, op: 1.00 },
    { id: "neon_frame",       label: "9. Neon Double Border",     shape: "neon_frame",       fill: "#22C55E", w: 0.88, h: 0.24, op: 1.00 },
    { id: "spotlight_beam",   label: "10. Stage Spotlight Beams", shape: "spotlight_beam",   fill: "#FFFFFF", w: 0.92, h: 0.65, op: 0.42, blend: "screen" }
  ],
  campaign: [
    { id: "kenya_wave",       label: "11. Glossy Kenya Wave Ribbon", shape: "kenya_wave",       fill: "#006837", w: 1.00, h: 0.14, op: 1.00 },
    { id: "fabric_texture",   label: "12. Waving Rally Cloth",       shape: "fabric_texture",   fill: "#FFFFFF", w: 1.00, h: 1.00, op: 0.22, blend: "overlay" },
    { id: "crowd_silhouette", label: "13. Rally Crowd Silhouette",   shape: "crowd_silhouette", fill: "#0F172A", w: 1.00, h: 0.22, op: 0.55 },
    { id: "halftone",         label: "14. Halftone Street Dots",     shape: "halftone",         fill: "#FFD700", w: 0.45, h: 0.35, op: 0.48 },
    { id: "ribbon_banner",    label: "16. Folded 'VOTE 2027' Ribbon",shape: "ribbon_banner",    fill: "#DC2626", w: 0.64, h: 0.11, op: 1.00 },
    { id: "ballot_tick",      label: "17. Glowing Ballot Tick ☑",    shape: "ballot_tick",      fill: "#00A651", w: 0.18, h: 0.15, op: 1.00 },
    { id: "brush_swipe",      label: "18. Slogan Paint Brush Swipe", shape: "brush_swipe",      fill: "#F59E0B", w: 0.78, h: 0.14, op: 0.94 },
    { id: "gold_foil",        label: "19. Metallic Gold Foil Bar",   shape: "gold_foil",        fill: "#F59E0B", w: 0.86, h: 0.08, op: 1.00 },
    { id: "grunge_texture",   label: "20. Urban Concrete/Paper",     shape: "grunge_texture",   fill: "#94A3B8", w: 1.00, h: 1.00, op: 0.16, blend: "overlay" },
    { id: "fg_blur_bokeh",    label: "★ Depth-of-Field Edge Blur",   shape: "fg_blur_bokeh",    fill: "#00A651", w: 1.00, h: 1.00, op: 0.65 },
    { id: "atmos_haze",       label: "★ Atmospheric Smoke / Haze",   shape: "atmos_haze",       fill: "#FFFFFF", w: 1.00, h: 0.42, op: 0.48 },
    { id: "eye_catchlight",   label: "★ Eye Catchlight Glint",       shape: "eye_catchlight",   fill: "#FFFFFF", w: 0.08, h: 0.06, op: 0.95 }
  ],
  mpesa: [
    { id: "mpesa_pill",       label: "21. Recessed White Pill Box",  shape: "mpesa_pill",       fill: "#00A651", w: 0.84, h: 0.14, op: 1.00 },
    { id: "phone_mockup",     label: "22. 3D M-Pesa Phone Mockup",   shape: "phone_mockup",     fill: "#00A651", w: 0.34, h: 0.42, op: 1.00 },
    { id: "glow_arrow",       label: "23. Glowing Curved Arrow",     shape: "glow_arrow",       fill: "#FFE600", w: 0.28, h: 0.20, op: 1.00 },
    { id: "step_badges",      label: "24. Glowing Step Badges 1–5",  shape: "step_badges",      fill: "#00A651", w: 0.82, h: 0.09, op: 1.00 },
    { id: "mpesa_grad_bar",   label: "25. M-Pesa Green+Gold Bar",    shape: "mpesa_grad_bar",   fill: "#00A651", w: 0.92, h: 0.12, op: 1.00 },
    { id: "qr_bracket",       label: "26. Glowing 'SCAN TO PAY' QR", shape: "qr_bracket",       fill: "#00A651", w: 0.30, h: 0.26, op: 1.00 },
    { id: "cutout_frame",     label: "27. Cutout Pop-Out Frame",     shape: "cutout_frame",     fill: "#FFD700", w: 0.50, h: 0.44, op: 1.00 },
    { id: "tech_grid",        label: "28. Fintech Subtle Grid",      shape: "tech_grid",        fill: "#38BDF8", w: 0.92, h: 0.34, op: 0.35 },
    { id: "stamp_badge",      label: "29. Tilted 12° Official Stamp",shape: "stamp_badge",      fill: "#FFD700", w: 0.26, h: 0.21, op: 0.96 },
    { id: "micro_icons",      label: "30. Kenyan Campaign Micro-Icons", shape: "micro_icons",   fill: "#FFD700", w: 0.84, h: 0.11, op: 1.00 }
  ]
};

export const PRO_LUT_PRESETS = {
  none:           { label: "LUT: Original Colors",       top: null,      bot: null,      alpha: 0 },
  rally_gold:     { label: "LUT: Kenyan Rally Gold",     top: "#F59E0B", bot: "#064E3B", alpha: 0.14 },
  mpesa_emerald:  { label: "LUT: M-Pesa Emerald Punch",  top: "#00A651", bot: "#022C22", alpha: 0.15 },
  cinematic_navy: { label: "LUT: Studio Navy & Cyan",    top: "#38BDF8", bot: "#0F172A", alpha: 0.15 },
  warm_sunset:    { label: "LUT: Warm Sunset Contrast",  top: "#F97316", bot: "#4C1D95", alpha: 0.13 }
};

export function drawProGlowShape(ctx, el) {
  const { x, y, w, h, shape } = el;
  const col = el.fill || "#FFD700";
  const cx = x + w / 2, cy = y + h / 2;

  if (shape === "sunburst") {
    ctx.save();
    const r = Math.max(w, h) * 0.55;
    const rays = 18;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
    grad.addColorStop(0, "rgba(255,255,255,0.92)");
    grad.addColorStop(0.28, hexToRgba(col, 0.70));
    grad.addColorStop(1, hexToRgba(col, 0));
    ctx.fillStyle = grad;
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = a0 + (Math.PI / rays) * 0.85;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (shape === "anamorphic_flare") {
    ctx.save();
    const g = ctx.createLinearGradient(x, cy, x + w, cy);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.28, hexToRgba(col, 0.55));
    g.addColorStop(0.5, "rgba(255,255,255,0.98)");
    g.addColorStop(0.72, hexToRgba(col, 0.55));
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, cy - Math.max(2, h * 0.08), w, Math.max(4, h * 0.16));
    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.min(w * 0.25, h * 0.6));
    core.addColorStop(0, "rgba(255,255,255,1)");
    core.addColorStop(0.35, hexToRgba(col, 0.72));
    core.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.28, h * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return true;
  }

  if (shape === "bokeh") {
    ctx.save();
    const dots = [
      [0.10, 0.20, 44, 0.55], [0.24, 0.72, 62, 0.35], [0.38, 0.16, 30, 0.70],
      [0.54, 0.44, 78, 0.28], [0.68, 0.18, 48, 0.60], [0.84, 0.36, 68, 0.36],
      [0.16, 0.48, 26, 0.75], [0.76, 0.78, 52, 0.45], [0.46, 0.82, 36, 0.60], [0.90, 0.72, 38, 0.55]
    ];
    dots.forEach(([px, py, r0, op], idx) => {
      const dx = x + w * px, dy = y + h * py, rad = Math.max(10, (r0 / 1000) * Math.max(w, h));
      const c = idx % 3 === 0 ? "#FFFFFF" : col;
      const g = ctx.createRadialGradient(dx, dy, rad * 0.2, dx, dy, rad);
      g.addColorStop(0, hexToRgba(c, op));
      g.addColorStop(0.72, hexToRgba(c, op * 0.65));
      g.addColorStop(1, hexToRgba(c, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(dx, dy, rad, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    return true;
  }

  if (shape === "light_leak") {
    ctx.save();
    const g = ctx.createRadialGradient(x + w * 0.15, y + h * 0.15, 10, x + w * 0.25, y + h * 0.25, Math.max(w, h) * 0.95);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.28, hexToRgba(col, 0.72));
    g.addColorStop(0.65, hexToRgba("#00A651", 0.28));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return true;
  }

  if (shape === "glow_divider") {
    ctx.save();
    ctx.shadowColor = col; ctx.shadowBlur = 24;
    const g = ctx.createLinearGradient(x, cy, x + w, cy);
    g.addColorStop(0, hexToRgba(col, 0));
    g.addColorStop(0.18, col);
    g.addColorStop(0.5, "#FFFFFF");
    g.addColorStop(0.82, col);
    g.addColorStop(1, hexToRgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x, cy - Math.max(3, h * 0.22), w, Math.max(6, h * 0.44), 6); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x + w * 0.15, cy - 1.5, w * 0.7, 3);
    ctx.restore();
    return true;
  }

  if (shape === "spotlight_beam") {
    ctx.save();
    const beams = [[0.18, 0.52], [0.82, 0.48]];
    beams.forEach(([topP, botP]) => {
      const tx = x + w * topP, bx = x + w * botP;
      const g = ctx.createLinearGradient(tx, y, bx, y + h);
      g.addColorStop(0, hexToRgba(col, 0.75));
      g.addColorStop(0.6, hexToRgba(col, 0.22));
      g.addColorStop(1, hexToRgba(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(tx - 18, y); ctx.lineTo(tx + 18, y);
      ctx.lineTo(bx + w * 0.24, y + h); ctx.lineTo(bx - w * 0.24, y + h);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    return true;
  }

  if (shape === "kenya_wave") {
    ctx.save();
    const bands = [
      { c: "#111827", o: 0.00, t: 0.26 },
      { c: "#FFFFFF", o: 0.26, t: 0.07 },
      { c: "#DC2626", o: 0.33, t: 0.32 },
      { c: "#FFFFFF", o: 0.65, t: 0.07 },
      { c: "#006837", o: 0.72, t: 0.28 }
    ];
    bands.forEach((b) => {
      const y0 = y + h * b.o, y1 = y0 + h * b.t;
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.moveTo(x, y0 + h * 0.12);
      ctx.bezierCurveTo(x + w * 0.33, y0 - h * 0.22, x + w * 0.66, y0 + h * 0.38, x + w, y0 + h * 0.05);
      ctx.lineTo(x + w, y1 + h * 0.05);
      ctx.bezierCurveTo(x + w * 0.66, y1 + h * 0.38, x + w * 0.33, y1 - h * 0.22, x, y1 + h * 0.12);
      ctx.closePath(); ctx.fill();
    });
    // Gloss highlight
    const gloss = ctx.createLinearGradient(x, y, x, y + h);
    gloss.addColorStop(0, "rgba(255,255,255,0.28)");
    gloss.addColorStop(0.5, "rgba(255,255,255,0)");
    gloss.addColorStop(1, "rgba(0,0,0,0.18)");
    ctx.fillStyle = gloss;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return true;
  }

  if (shape === "fabric_texture") {
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const gx = x + (w / 8) * i;
      const g = ctx.createLinearGradient(gx, y, gx + w / 8, y + h * 0.25);
      g.addColorStop(0, "rgba(0,0,0,0.35)");
      g.addColorStop(0.45, "rgba(255,255,255,0.40)");
      g.addColorStop(1, "rgba(0,0,0,0.35)");
      ctx.fillStyle = g;
      ctx.fillRect(gx, y, w / 8 + 2, h);
    }
    ctx.restore();
    return true;
  }

  if (shape === "crowd_silhouette") {
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    const count = 22;
    for (let i = 0; i <= count; i++) {
      const px = x + (w / count) * i;
      const headH = h * (0.28 + ((i * 37) % 10) * 0.035);
      const py = y + h - headH;
      ctx.lineTo(px - 10, py + 16);
      ctx.arc(px, py, Math.max(8, w / (count * 2.4)), Math.PI, 0);
      if (i % 3 === 0) {
        // Raised cheering arm
        ctx.lineTo(px + 12, py - h * 0.28);
        ctx.lineTo(px + 20, py - h * 0.24);
      }
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  }

  if (shape === "halftone") {
    ctx.save();
    ctx.fillStyle = col;
    const step = Math.max(14, Math.round(Math.min(w, h) / 14));
    for (let gy = 0; gy < h; gy += step) {
      for (let gx = 0; gx < w; gx += step) {
        const dist = Math.hypot(gx / w, gy / h);
        const r = Math.max(0, (1 - dist * 0.92) * (step * 0.42));
        if (r > 1) { ctx.beginPath(); ctx.arc(x + gx + step / 2, y + gy + step / 2, r, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
    return true;
  }

  if (shape === "ribbon_banner") {
    ctx.save();
    const wing = Math.min(w * 0.14, 70);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.25); ctx.lineTo(x + wing, y + h * 0.25); ctx.lineTo(x + wing, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x + wing * 0.45, y + h * 0.62); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w, y + h * 0.25); ctx.lineTo(x + w - wing, y + h * 0.25); ctx.lineTo(x + w - wing, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - wing * 0.45, y + h * 0.62); ctx.closePath(); ctx.fill();
    ctx.shadowColor = col; ctx.shadowBlur = 16;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(x + wing * 0.65, y, w - wing * 1.3, h * 0.84, 12); ctx.fill();
    ctx.strokeStyle = "#FFD700"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x + wing * 0.65 + 6, y + 6, w - wing * 1.3 - 12, h * 0.84 - 12, 8); ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center";
    ctx.font = `900 ${Math.max(16, Math.round(h * 0.44))}px "Montserrat", Arial, sans-serif`;
    ctx.fillText("★ VOTE FOR PROGRESS • 2027 ★", cx, y + h * 0.56);
    ctx.restore();
    return true;
  }

  if (shape === "ballot_tick") {
    ctx.save();
    const s = Math.min(w, h), bx = cx - s / 2, by = cy - s / 2;
    ctx.shadowColor = col; ctx.shadowBlur = 24;
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(6, s * 0.08);
    ctx.beginPath(); ctx.roundRect(bx, by, s, s, s * 0.16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(10, s * 0.14); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx + s * 0.22, by + s * 0.54);
    ctx.lineTo(bx + s * 0.44, by + s * 0.76);
    ctx.lineTo(bx + s * 0.82, by + s * 0.26);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (shape === "brush_swipe") {
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.04, y + h * 0.18);
    ctx.quadraticCurveTo(cx, y - h * 0.06, x + w * 0.96, y + h * 0.12);
    ctx.lineTo(x + w, y + h * 0.42);
    ctx.lineTo(x + w * 0.92, y + h * 0.55);
    ctx.lineTo(x + w * 0.98, y + h * 0.85);
    ctx.quadraticCurveTo(cx, y + h * 1.06, x + w * 0.02, y + h * 0.88);
    ctx.lineTo(x + w * 0.08, y + h * 0.58);
    ctx.lineTo(x, y + h * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  }

  if (shape === "gold_foil") {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#92400E"); g.addColorStop(0.22, "#F59E0B");
    g.addColorStop(0.48, "#FEF08A"); g.addColorStop(0.72, "#D97706"); g.addColorStop(1, "#78350F");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "#FEF9C3"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    return true;
  }

  if (shape === "grunge_texture") {
    ctx.save();
    for (let i = 0; i < 420; i++) {
      const px = x + (((i * 97) % 1000) / 1000) * w;
      const py = y + (((i * 233) % 1000) / 1000) * h;
      const sz = 1 + (i % 4);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)";
      ctx.fillRect(px, py, sz * 2, sz);
    }
    ctx.restore();
    return true;
  }

  if (shape === "fg_blur_bokeh") {
    ctx.save();
    const edgeOrbs = [
      [0.03, 0.08, 70, "#00A651"], [0.96, 0.12, 84, "#FFD700"],
      [0.04, 0.90, 90, "#DC2626"], [0.94, 0.88, 76, "#00A651"]
    ];
    edgeOrbs.forEach(([px, py, rad, c]) => {
      const ox = x + w * px, oy = y + h * py;
      const g = ctx.createRadialGradient(ox, oy, rad * 0.1, ox, oy, rad);
      g.addColorStop(0, hexToRgba(c, 0.72));
      g.addColorStop(0.6, hexToRgba(c, 0.25));
      g.addColorStop(1, hexToRgba(c, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(ox, oy, rad, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    return true;
  }

  if (shape === "atmos_haze") {
    ctx.save();
    const g = ctx.createRadialGradient(cx, y + h * 0.75, 20, cx, y + h * 0.65, Math.max(w, h) * 0.62);
    g.addColorStop(0, hexToRgba(col, 0.80));
    g.addColorStop(0.55, hexToRgba(col, 0.28));
    g.addColorStop(1, hexToRgba(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return true;
  }

  if (shape === "eye_catchlight") {
    ctx.save();
    const r = Math.max(6, Math.min(w, h) / 2);
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.7)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return true;
  }

  if (shape === "mpesa_pill") {
    ctx.save();
    const r = Math.min(34, h * 0.35);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    // Recessed Inner Bevel / Inner Glow (#9 Pro Secret)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.24)";
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(x + 2, y + 3, w - 4, h - 2, r); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
    ctx.restore();
    return true;
  }

  if (shape === "phone_mockup") {
    ctx.save();
    const r = Math.min(34, w * 0.12);
    ctx.fillStyle = "#0F172A";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 4; ctx.stroke();
    const p = Math.max(10, Math.round(w * 0.055));
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath(); ctx.roundRect(x + p, y + p, w - p * 2, h - p * 2, r * 0.72); ctx.fill();
    // Green M-Pesa screen header
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(x + p, y + p, w - p * 2, h * 0.24, r * 0.6); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center";
    ctx.font = `900 ${Math.max(12, Math.round(w * 0.095))}px "Montserrat", Arial, sans-serif`;
    ctx.fillText("LIPA NA M-PESA", cx, y + p + h * 0.14);
    // Checkmark + Confirmed SMS preview
    ctx.fillStyle = "#22C55E";
    ctx.beginPath(); ctx.arc(cx, y + h * 0.44, w * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.font = `900 ${Math.max(16, Math.round(w * 0.14))}px Arial`;
    ctx.fillText("✓", cx, y + h * 0.48);
    ctx.fillStyle = "#0F172A"; ctx.font = `800 ${Math.max(10, Math.round(w * 0.075))}px "Montserrat", Arial, sans-serif`;
    ctx.fillText("CONFIRMED!", cx, y + h * 0.66);
    ctx.fillStyle = "#475569"; ctx.font = `700 ${Math.max(9, Math.round(w * 0.055))}px "Inter", Arial, sans-serif`;
    ctx.fillText("KES 1,000 SENT", cx, y + h * 0.74);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(x + p * 2, y + h * 0.80, w - p * 4, h * 0.10, 10); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.font = `800 ${Math.max(9, Math.round(w * 0.06))}px Arial`;
    ctx.fillText("DONE", cx, y + h * 0.865);
    ctx.restore();
    return true;
  }

  if (shape === "glow_arrow") {
    ctx.save();
    ctx.shadowColor = col; ctx.shadowBlur = 22;
    ctx.strokeStyle = col; ctx.fillStyle = col;
    ctx.lineWidth = Math.max(8, Math.min(w, h) * 0.10);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.10, y + h * 0.15);
    ctx.quadraticCurveTo(x + w * 0.18, y + h * 0.80, x + w * 0.82, y + h * 0.74);
    ctx.stroke();
    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(x + w * 0.94, y + h * 0.72);
    ctx.lineTo(x + w * 0.70, y + h * 0.54);
    ctx.lineTo(x + w * 0.73, y + h * 0.92);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  }

  if (shape === "step_badges") {
    ctx.save();
    const steps = ["1. M-PESA", "2. LIPA", "3. TILL/POCHI", "4. NUMBER", "5. PIN"];
    const segW = w / steps.length;
    const rad = Math.min(h * 0.36, segW * 0.24);
    steps.forEach((lbl, i) => {
      const sx = x + segW * (i + 0.5), sy = y + rad + 4;
      ctx.shadowColor = col; ctx.shadowBlur = 14;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center";
      ctx.font = `900 ${Math.max(12, Math.round(rad * 1.05))}px "Montserrat", Arial, sans-serif`;
      ctx.fillText(String(i + 1), sx, sy + rad * 0.36);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${Math.max(9, Math.round(rad * 0.55))}px "Inter", Arial, sans-serif`;
      ctx.fillText(lbl.replace(/^\d+\.\s*/, ""), sx, y + h - 4);
    });
    ctx.restore();
    return true;
  }

  if (shape === "mpesa_grad_bar") {
    ctx.save();
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, "#006837"); g.addColorStop(0.55, "#00A651"); g.addColorStop(1, "#43B02A");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
    ctx.fillStyle = "#FFD700";
    ctx.fillRect(x + 20, y + h - 10, w - 40, 6);
    ctx.restore();
    return true;
  }

  if (shape === "qr_bracket") {
    ctx.save();
    const bLen = Math.min(w, h) * 0.22;
    ctx.shadowColor = col; ctx.shadowBlur = 20;
    ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = "round";
    // 4 Corner Scan Brackets
    const corners = [
      [[x, y + bLen], [x, y], [x + bLen, y]],
      [[x + w - bLen, y], [x + w, y], [x + w, y + bLen]],
      [[x, y + h - bLen - 28], [x, y + h - 28], [x + bLen, y + h - 28]],
      [[x + w - bLen, y + h - 28], [x + w, y + h - 28], [x + w, y + h - bLen - 28]]
    ];
    corners.forEach(([p0, p1, p2]) => {
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    });
    ctx.shadowBlur = 0;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(x + 10, y + h - 24, w - 20, 26, 13); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center";
    ctx.font = `900 ${Math.max(11, Math.round(w * 0.085))}px "Montserrat", Arial, sans-serif`;
    ctx.fillText("SCAN TO PAY", cx, y + h - 7);
    ctx.restore();
    return true;
  }

  if (shape === "cutout_frame") {
    ctx.save();
    ctx.shadowColor = col; ctx.shadowBlur = 20;
    ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = "round";
    // Open-top U-frame so a candidate cutout head breaks out of the top edge cleanly
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.28);
    ctx.lineTo(x, y + h - 24);
    ctx.quadraticCurveTo(x, y + h, x + 24, y + h);
    ctx.lineTo(x + w - 24, y + h);
    ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - 24);
    ctx.lineTo(x + w, y + h * 0.28);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (shape === "tech_grid") {
    ctx.save();
    ctx.strokeStyle = hexToRgba(col, 0.55); ctx.lineWidth = 1.5;
    const step = 32;
    for (let gx = x; gx <= x + w; gx += step) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
    for (let gy = y; gy <= y + h; gy += step) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
    ctx.restore();
    return true;
  }

  if (shape === "stamp_badge") {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-12 * Math.PI) / 180);
    const rad = Math.min(w, h) / 2 - 4;
    ctx.shadowColor = col; ctx.shadowBlur = 16;
    ctx.strokeStyle = col; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.84, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = hexToRgba(col, 0.16);
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col; ctx.textAlign = "center";
    ctx.font = `900 ${Math.max(12, Math.round(rad * 0.30))}px "Oswald", Arial, sans-serif`;
    ctx.fillText("100%", 0, -rad * 0.18);
    ctx.font = `900 ${Math.max(11, Math.round(rad * 0.24))}px "Montserrat", Arial, sans-serif`;
    ctx.fillText("APPROVED", 0, rad * 0.14);
    ctx.font = `800 ${Math.max(9, Math.round(rad * 0.17))}px "Inter", Arial, sans-serif`;
    ctx.fillText("★ OFFICIAL ★", 0, rad * 0.44);
    ctx.restore();
    return true;
  }

  if (shape === "micro_icons") {
    ctx.save();
    const items = [["💧", "WATER"], ["🛣", "ROADS"], ["🎓", "BURSARIES"], ["🧺", "BIASHARA"]];
    const segW = w / items.length;
    items.forEach(([ico, lbl], i) => {
      const ix = x + segW * (i + 0.5);
      ctx.fillStyle = "rgba(15,23,42,0.72)";
      ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(x + segW * i + 6, y, segW - 12, h, 14); ctx.fill(); ctx.stroke();
      ctx.textAlign = "center";
      ctx.font = `${Math.max(20, Math.round(h * 0.42))}px "Segoe UI Emoji", Arial`;
      ctx.fillText(ico, ix, y + h * 0.50);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${Math.max(10, Math.round(h * 0.19))}px "Montserrat", Arial, sans-serif`;
      ctx.fillText(lbl, ix, y + h * 0.84);
    });
    ctx.restore();
    return true;
  }

  return false;
}

// Global Pro Depth Finishing Pass: Color Grading LUT (#2) + Vignette Framing (#11) + CMYK Safe-Glow Preview (#14)
export function applyGlobalPostFx(ctx, w, h, fx = {}) {
  const lut = PRO_LUT_PRESETS[fx.lut] || PRO_LUT_PRESETS.none;
  if (lut.top && lut.alpha > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = lut.alpha * 1.4;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, lut.top);
    g.addColorStop(1, lut.bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (fx.vignette) {
    ctx.save();
    const r = Math.hypot(w, h) * 0.55;
    const vg = ctx.createRadialGradient(w / 2, h / 2, r * 0.42, w / 2, h / 2, r);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (fx.cmykSafe) {
    // Simulates ink-gamut desaturation of neon RGB greens/blues before sending to River Road/Ruiru printers
    ctx.save();
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "hsl(0, 74%, 50%)";
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// #6 Pro Secret: High-Pass Face & Print Sharpening
export function applyHighPassSharpen(img) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const src = ctx.getImageData(0, 0, c.width, c.height);
  const out = ctx.createImageData(c.width, c.height);
  const s = src.data, d = out.data, W = c.width, H = c.height, amt = 0.72;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = (y * W + x) * 4;
      const u = ((y - 1) * W + x) * 4, dn = ((y + 1) * W + x) * 4, l = (y * W + x - 1) * 4, r = (y * W + x + 1) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const avg = (s[u + ch] + s[dn + ch] + s[l + ch] + s[r + ch]) * 0.25;
        d[i + ch] = Math.max(0, Math.min(255, Math.round(s[i + ch] + (s[i + ch] - avg) * amt * 4)));
      }
      d[i + 3] = s[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
  return c.toDataURL("image/png");
}

// #8 Pro Secret: Subtle RGB Chromatic Aberration Split
export function applyChromaticAberration(img, shift = 3) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const src = ctx.getImageData(0, 0, c.width, c.height);
  const out = ctx.createImageData(c.width, c.height);
  const s = src.data, d = out.data, W = c.width, H = c.height;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const rx = Math.min(W - 1, x + shift), bx = Math.max(0, x - shift);
      d[i]     = s[(y * W + rx) * 4];
      d[i + 1] = s[i + 1];
      d[i + 2] = s[(y * W + bx) * 4 + 2];
      d[i + 3] = s[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
  return c.toDataURL("image/png");
}

// #12 Pro Secret: Outdoor Rally Sweat-Glare Reducer & Gentle Skin Smoothing
export function applySkinGlareSmooth(img) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const blurC = document.createElement("canvas"); blurC.width = img.width; blurC.height = img.height;
  const bctx = blurC.getContext("2d"); bctx.filter = "blur(4px)"; bctx.drawImage(img, 0, 0);
  // Softly blend blurred skin tones onto bright forehead/cheek glare spots while preserving sharp eyes/edges
  const orig = ctx.getImageData(0, 0, c.width, c.height);
  const soft = bctx.getImageData(0, 0, c.width, c.height);
  const o = orig.data, b = soft.data;
  for (let i = 0; i < o.length; i += 4) {
    if (o[i + 3] < 120) continue;
    const lum = 0.299 * o[i] + 0.587 * o[i + 1] + 0.114 * o[i + 2];
    const isWarmHighlight = lum > 175 && o[i] >= o[i + 1] && o[i + 1] >= o[i + 2] - 12;
    if (isWarmHighlight) {
      o[i]     = Math.round(o[i] * 0.55 + b[i] * 0.45 * 0.94);
      o[i + 1] = Math.round(o[i + 1] * 0.55 + b[i + 1] * 0.45 * 0.93);
      o[i + 2] = Math.round(o[i + 2] * 0.55 + b[i + 2] * 0.45 * 0.92);
    }
  }
  ctx.putImageData(orig, 0, 0);
  return c.toDataURL("image/png");
}

// #13 Pro Secret: 3-Size Typography Hierarchy (Massive Headline / Medium Slogan / Small Steps)
export function applyThreeSizeHierarchy(layers, docW) {
  const texts = layers.filter((l) => !l.hidden && !l.locked && l.type === "text" && (l.text || "").trim());
  if (texts.length < 2) return 0;
  const sorted = [...texts].sort((a, b) => (Number(b.fontSize) || 30) - (Number(a.fontSize) || 30));
  const massive = Math.round(docW * 0.082);
  const medium = Math.round(docW * 0.042);
  const small = Math.round(docW * 0.025);

  sorted[0].fontSize = Math.max(massive, sorted[0].fontSize);
  sorted[0].fontWeight = 900;
  sorted.slice(1).forEach((t, idx) => {
    if (idx < Math.ceil((sorted.length - 1) / 2)) {
      t.fontSize = medium; t.fontWeight = 800;
    } else {
      t.fontSize = small; t.fontWeight = 600;
    }
  });
  return sorted.length;
}
