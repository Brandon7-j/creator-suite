function hexToRgba(hex, a = 1) {
  const h = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#FFD700";
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export const STAR_GLOW_50 = {
  cosmic: {
    group: "1. Cosmic, Space & Nebula Glow (1–10)",
    items: [
      { id: "cosmic_nebula",           label: "1. Cosmic Nebula Glow",           fill: "#9333EA", fill2: "#38BDF8", w: 1.00, h: 0.80, op: 0.78, blend: "source-over" },
      { id: "supernova_burst",         label: "2. Supernova Burst",              fill: "#FFD700", fill2: "#FFFFFF", w: 0.96, h: 0.76, op: 0.85, blend: "source-over" },
      { id: "deep_space_starfield",    label: "3. Deep-Space Starfield",         fill: "#E0F2FE", fill2: "#020617", w: 1.00, h: 1.00, op: 0.85, blend: "source-over" },
      { id: "aurora_borealis",         label: "4. Aurora Borealis Wave",         fill: "#00A651", fill2: "#22D3EE", w: 1.00, h: 0.45, op: 0.72, blend: "source-over" },
      { id: "celestial_constellation", label: "5. Celestial Gold Constellation", fill: "#F59E0B", fill2: "#FEF08A", w: 0.86, h: 0.56, op: 0.88, blend: "source-over" },
      { id: "solar_eclipse",           label: "6. Solar Eclipse Corona",         fill: "#F97316", fill2: "#FFD700", w: 0.56, h: 0.46, op: 0.96, blend: "source-over" },
      { id: "stardust_trail",          label: "7. Stardust Trail / Comet Tail",  fill: "#FEF08A", fill2: "#38BDF8", w: 0.92, h: 0.34, op: 0.90, blend: "source-over" },
      { id: "galactic_spiral",         label: "8. Galactic Spiral",              fill: "#A855F7", fill2: "#38BDF8", w: 0.88, h: 0.70, op: 0.76, blend: "source-over" },
      { id: "twilight_horizon",        label: "9. Twilight Horizon Glow",        fill: "#F97316", fill2: "#312E81", w: 1.00, h: 0.58, op: 0.74, blend: "source-over" },
      { id: "black_hole_ring",         label: "10. Black Hole Accretion Ring",   fill: "#F59E0B", fill2: "#000000", w: 0.62, h: 0.44, op: 0.96, blend: "source-over" }
    ]
  },
  neon: {
    group: "2. Neon, Cyberpunk & Electric Glow (11–20)",
    items: [
      { id: "classic_glass_neon",      label: "11. Classic Glass Neon Sign",     fill: "#00A651", fill2: "#FFFFFF", w: 0.86, h: 0.22, op: 1.00, blend: "source-over" },
      { id: "cyberpunk_dualtone",      label: "12. Cyberpunk Dual-Tone Glow",    fill: "#06B6D4", fill2: "#EC4899", w: 1.00, h: 0.72, op: 0.68, blend: "source-over" },
      { id: "laser_grid",              label: "13. Laser Grid / Synthwave",      fill: "#EC4899", fill2: "#38BDF8", w: 1.00, h: 0.42, op: 0.72, blend: "source-over" },
      { id: "electric_plasma",         label: "14. Electric Plasma Arc",         fill: "#38BDF8", fill2: "#FFFFFF", w: 0.88, h: 0.24, op: 0.96, blend: "source-over" },
      { id: "neon_outline",            label: "15. Neon Outline Silhouette",     fill: "#22C55E", fill2: "#38BDF8", w: 0.48, h: 0.42, op: 1.00, blend: "source-over" },
      { id: "led_matrix",              label: "16. LED Matrix Billboard Glow",   fill: "#FACC15", fill2: "#0F172A", w: 0.88, h: 0.18, op: 0.96, blend: "source-over" },
      { id: "bioluminescent",          label: "17. Bioluminescent Glow",         fill: "#06B6D4", fill2: "#14B8A6", w: 0.90, h: 0.60, op: 0.72, blend: "source-over" },
      { id: "holographic_iridescent",  label: "18. Holographic Iridescent Glow", fill: "#C084FC", fill2: "#38BDF8", w: 0.88, h: 0.20, op: 0.86, blend: "source-over" },
      { id: "acid_lime_glow",          label: "19. Radioactive / Acid Lime Glow",fill: "#A3E635", fill2: "#22C55E", w: 0.42, h: 0.14, op: 1.00, blend: "source-over" },
      { id: "fiber_optic_trails",      label: "20. Fiber-Optic Light Trails",    fill: "#38BDF8", fill2: "#F472B6", w: 0.96, h: 0.36, op: 0.85, blend: "source-over" }
    ]
  },
  luxury: {
    group: "3. Luxury Gold, Sparkle & Glint (21–30)",
    items: [
      { id: "diamond_glint",           label: "21. 4-Point Diamond Glint",       fill: "#FEF08A", fill2: "#FFFFFF", w: 0.82, h: 0.42, op: 0.98, blend: "source-over" },
      { id: "liquid_gold",             label: "22. Liquid Gold Metallic Glow",   fill: "#F59E0B", fill2: "#FEF08A", w: 0.84, h: 0.14, op: 1.00, blend: "source-over" },
      { id: "champagne_bokeh",         label: "23. Champagne Bokeh Lights",      fill: "#FFD700", fill2: "#FEF9C3", w: 0.96, h: 0.62, op: 0.78, blend: "source-over" },
      { id: "gold_leaf_shimmer",       label: "24. Gold Leaf Shimmer",           fill: "#D97706", fill2: "#FEF08A", w: 0.90, h: 0.26, op: 0.84, blend: "source-over" },
      { id: "starburst_seal",          label: "25. Starburst Seal / Rosette",    fill: "#FFD700", fill2: "#78350F", w: 0.28, h: 0.23, op: 1.00, blend: "source-over" },
      { id: "crystal_prism",           label: "26. Crystal Prism Refraction",    fill: "#38BDF8", fill2: "#F472B6", w: 0.92, h: 0.44, op: 0.76, blend: "source-over" },
      { id: "glitter_cascade",         label: "27. Glitter Dust Cascade",        fill: "#FDE047", fill2: "#FFFFFF", w: 1.00, h: 0.42, op: 0.92, blend: "source-over" },
      { id: "spotlight_halo",          label: "28. Spotlight Stage Halo",        fill: "#FEF3C7", fill2: "#F59E0B", w: 0.88, h: 0.68, op: 0.56, blend: "source-over" },
      { id: "velvet_royal_glow",       label: "29. Velvet & Gold Royal Glow",    fill: "#064E3B", fill2: "#FFD700", w: 0.92, h: 0.92, op: 0.95, blend: "source-over" },
      { id: "chrome_shine",            label: "30. Chrome & Steel Specular",     fill: "#E2E8F0", fill2: "#475569", w: 0.84, h: 0.12, op: 1.00, blend: "source-over" }
    ]
  },
  campaign: {
    group: "4. Campaign, Rally & Sunburst Glow (31–40)",
    items: [
      { id: "rising_sunburst",         label: "31. Rising Sunburst (God Rays)",  fill: "#FFD700", fill2: "#FFFFFF", w: 0.98, h: 0.74, op: 0.76, blend: "source-over" },
      { id: "stadium_floodlight",      label: "32. Stadium Floodlight Flare",    fill: "#FEF08A", fill2: "#FFFFFF", w: 1.00, h: 0.44, op: 0.88, blend: "source-over" },
      { id: "hero_rim_light",          label: "33. Hero Rim-Light Portrait",     fill: "#22C55E", fill2: "#FFD700", w: 0.52, h: 0.46, op: 0.92, blend: "source-over" },
      { id: "torch_flame_glow",        label: "34. Torch / Flame Warm Glow",     fill: "#F97316", fill2: "#FACC15", w: 0.72, h: 0.52, op: 0.78, blend: "source-over" },
      { id: "flag_ribbon_gloss",       label: "35. Flag-Ribbon Gloss Shine",     fill: "#006837", fill2: "#DC2626", w: 1.00, h: 0.13, op: 1.00, blend: "source-over" },
      { id: "glowing_ballot_tick",     label: "36. Glowing Ballot Tick (✔)",     fill: "#00A651", fill2: "#FFFFFF", w: 0.20, h: 0.16, op: 1.00, blend: "source-over" },
      { id: "extruded_lightbox",       label: "37. 3D Extruded Light-Box Text",  fill: "#FFD700", fill2: "#0F172A", w: 0.80, h: 0.16, op: 1.00, isTextPreset: true },
      { id: "fireworks_sparks",        label: "38. Fireworks & Celebration",     fill: "#FFD700", fill2: "#EC4899", w: 0.96, h: 0.56, op: 0.92, blend: "source-over" },
      { id: "sunrise_dawn",            label: "39. Sunrise Horizon Dawn",        fill: "#F59E0B", fill2: "#FEF08A", w: 1.00, h: 0.46, op: 0.82, blend: "source-over" },
      { id: "badge_back_glow",         label: "40. Badge Emblem Back-Glow",      fill: "#00A651", fill2: "#FFD700", w: 0.42, h: 0.34, op: 0.85, blend: "source-over" }
    ]
  },
  modern_ui: {
    group: "5. Modern UI, Glass & Futuristic Glow (41–50)",
    items: [
      { id: "glassmorphism_card",      label: "41. Glassmorphism Frosted Glow",  fill: "#FFFFFF", fill2: "#38BDF8", w: 0.84, h: 0.24, op: 0.95, blend: "source-over" },
      { id: "ambient_mesh",            label: "42. Soft Ambient Mesh Gradient",  fill: "#00A651", fill2: "#FACC15", w: 1.00, h: 0.72, op: 0.68, blend: "source-over" },
      { id: "anamorphic_flare",        label: "43. Anamorphic Cinema Flare",     fill: "#38BDF8", fill2: "#FFFFFF", w: 0.98, h: 0.14, op: 0.96, blend: "source-over" },
      { id: "glowing_qr_frame",        label: "44. Glowing QR Code Frame",       fill: "#00A651", fill2: "#FFFFFF", w: 0.30, h: 0.26, op: 1.00, blend: "source-over" },
      { id: "floating_pill_glow",      label: "45. 3D Floating Pill Glow",       fill: "#00A651", fill2: "#FFFFFF", w: 0.84, h: 0.15, op: 1.00, blend: "source-over" },
      { id: "volumetric_fog",          label: "46. Volumetric Fog & Light Shafts",fill: "#E2E8F0", fill2: "#38BDF8", w: 1.00, h: 0.56, op: 0.54, blend: "source-over" },
      { id: "hud_target_ring",         label: "47. HUD / Sci-Fi Target Ring",    fill: "#38BDF8", fill2: "#22D3EE", w: 0.44, h: 0.36, op: 0.92, blend: "source-over" },
      { id: "backlit_papercut",        label: "48. Backlit Paper-Cut Layers",    fill: "#F59E0B", fill2: "#0F172A", w: 1.00, h: 0.30, op: 0.95, blend: "source-over" },
      { id: "duotone_wash",            label: "49. Duotone Glow Wash",           fill: "#00A651", fill2: "#F59E0B", w: 1.00, h: 1.00, op: 0.34, blend: "source-over" },
      { id: "white_hot_core",          label: "50. Inner-Core White-Hot Glow",   fill: "#00A651", fill2: "#FFFFFF", w: 0.86, h: 0.20, op: 1.00, blend: "source-over" }
    ]
  }
};

export const BEST_3_STYLE_COMBOS = {
  mpesa_pro: {
    label: "💚 M-Pesa Pro (Sunburst + White-Hot Border + Diamond Glints)",
    ids: ["rising_sunburst", "neon_frame", "sparkles"]
  },
  campaign_rally: {
    label: "🇰🇪 Campaign Rally (Sunburst + Flag Gloss + Ballot Tick)",
    ids: ["rising_sunburst", "flag_ribbon_gloss", "glowing_ballot_tick"]
  },
  luxury_cosmic: {
    label: "✨ Luxury Event (Cosmic Nebula + Champagne Bokeh + Liquid Gold)",
    ids: ["cosmic_nebula", "champagne_bokeh", "liquid_gold"]
  }
};

export const PRO_LUT_PRESETS = {
  none:           { label: "LUT: Original Colors",      top: null,      bot: null,      alpha: 0 },
  rally_gold:     { label: "LUT: Kenyan Rally Gold",    top: "#F59E0B", bot: "#064E3B", alpha: 0.14 },
  mpesa_emerald:  { label: "LUT: M-Pesa Emerald Punch", top: "#00A651", bot: "#022C22", alpha: 0.15 },
  cinematic_navy: { label: "LUT: Studio Navy & Cyan",   top: "#38BDF8", bot: "#0F172A", alpha: 0.15 }
};

export function findStarGlowById(id) {
  for (const cat of Object.values(STAR_GLOW_50)) {
    const hit = cat.items.find((it) => it.id === id);
    if (hit) return hit;
  }
  return null;
}

export function getAllStarGlowIds() {
  return Object.values(STAR_GLOW_50).flatMap((c) => c.items.map((i) => i.id));
}

// Legacy alias map so older saved posters & Carousel/Marketing widgets stay 100% compatible
const SHAPE_ALIASES = {
  sunburst: "rising_sunburst",
  bokeh: "champagne_bokeh",
  kenya_wave: "flag_ribbon_gloss",
  atmos_haze: "volumetric_fog",
  ballot_tick: "glowing_ballot_tick",
  qr_bracket: "glowing_qr_frame",
  mpesa_pill: "floating_pill_glow",
  gold_foil: "liquid_gold",
  spotlight_beam: "spotlight_halo",
  stamp_badge: "starburst_seal"
};

function drawStar4(ctx, cx, cy, r, col) {
  ctx.save();
  ctx.shadowColor = col; ctx.shadowBlur = Math.max(8, r * 0.8);
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.22;
    const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawProGlowShape(ctx, el) {
  const rawShape = el.shape || "";
  const shape = SHAPE_ALIASES[rawShape] || rawShape;
  const spec = findStarGlowById(shape);
  if (!spec && shape !== "spotlight") return false;

  const { x, y, w, h } = el;
  const cx = x + w / 2, cy = y + h / 2;
  const c1 = el.fill || spec?.fill || "#FFD700";
  const c2 = spec?.fill2 || "#FFFFFF";

  ctx.save();

  switch (shape) {
    // --- 1. COSMIC, SPACE & NEBULA (1–10) ---
    case "cosmic_nebula": {
      const clouds = [[0.28, 0.38, 0.48, c1], [0.72, 0.48, 0.46, c2], [0.50, 0.62, 0.42, "#EC4899"]];
      clouds.forEach(([px, py, rr, col]) => {
        const g = ctx.createRadialGradient(x + w * px, y + h * py, 8, x + w * px, y + h * py, Math.max(w, h) * rr);
        g.addColorStop(0, hexToRgba(col, 0.78)); g.addColorStop(0.55, hexToRgba(col, 0.22)); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      });
      for (let i = 0; i < 48; i++) {
        const sx = x + (((i * 73) % 100) / 100) * w, sy = y + (((i * 41) % 100) / 100) * h;
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 3), 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "supernova_burst":
    case "rising_sunburst": {
      const r = Math.max(w, h) * 0.56;
      const rays = shape === "supernova_burst" ? 28 : 18;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, "#FFFFFF");
      g.addColorStop(shape === "supernova_burst" ? 0.24 : 0.16, hexToRgba(c1, 0.86));
      g.addColorStop(1, hexToRgba(c1, 0));
      ctx.fillStyle = g;
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2;
        const span = (Math.PI / rays) * (shape === "supernova_burst" ? 0.65 : 0.88);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + span); ctx.closePath(); ctx.fill();
      }
      if (shape === "supernova_burst") {
        const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.34);
        core.addColorStop(0, "rgba(255,255,255,1)"); core.addColorStop(0.5, hexToRgba(c1, 0.72)); core.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "deep_space_starfield": {
      for (let i = 0; i < 110; i++) {
        const sx = x + (((i * 197) % 1000) / 1000) * w;
        const sy = y + (((i * 313) % 1000) / 1000) * h;
        const rad = i % 11 === 0 ? 2.8 : i % 4 === 0 ? 1.8 : 1.0;
        ctx.fillStyle = i % 7 === 0 ? c1 : "#FFFFFF";
        ctx.globalAlpha = 0.45 + ((i % 5) * 0.12);
        ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
        if (i % 19 === 0) drawStar4(ctx, sx, sy, 9, c1);
      }
      break;
    }
    case "aurora_borealis": {
      const ribbons = [0.28, 0.48, 0.66];
      ribbons.forEach((vy, idx) => {
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, hexToRgba(c1, 0)); g.addColorStop(0.3, hexToRgba(idx % 2 ? c2 : c1, 0.75));
        g.addColorStop(0.7, hexToRgba(idx % 2 ? c1 : c2, 0.65)); g.addColorStop(1, hexToRgba(c2, 0));
        ctx.strokeStyle = g; ctx.lineWidth = Math.max(18, h * 0.16); ctx.lineCap = "round";
        ctx.shadowColor = idx % 2 ? c2 : c1; ctx.shadowBlur = 26;
        ctx.beginPath();
        ctx.moveTo(x, y + h * vy);
        ctx.bezierCurveTo(x + w * 0.3, y + h * (vy - 0.32), x + w * 0.68, y + h * (vy + 0.35), x + w, y + h * (vy - 0.08));
        ctx.stroke();
      });
      break;
    }
    case "celestial_constellation": {
      const pts = [[0.08, 0.35], [0.22, 0.18], [0.38, 0.42], [0.54, 0.22], [0.72, 0.50], [0.88, 0.28], [0.64, 0.80], [0.32, 0.76]];
      ctx.strokeStyle = hexToRgba(c1, 0.78); ctx.lineWidth = 2; ctx.shadowColor = c1; ctx.shadowBlur = 12;
      ctx.beginPath();
      pts.forEach(([px, py], i) => { const gx = x + w * px, gy = y + h * py; if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy); });
      ctx.stroke();
      pts.forEach(([px, py], i) => drawStar4(ctx, x + w * px, y + h * py, i % 2 === 0 ? 12 : 8, c1));
      break;
    }
    case "solar_eclipse":
    case "black_hole_ring": {
      const rad = Math.min(w, h) * 0.36;
      ctx.shadowColor = c1; ctx.shadowBlur = shape === "solar_eclipse" ? 42 : 28;
      ctx.strokeStyle = c1; ctx.lineWidth = shape === "solar_eclipse" ? 12 : 6;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0; ctx.fillStyle = "#020617";
      ctx.beginPath(); ctx.arc(cx, cy, rad - 3, 0, Math.PI * 2); ctx.fill();
      if (shape === "black_hole_ring") {
        ctx.strokeStyle = c1; ctx.lineWidth = 5; ctx.shadowColor = c1; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.46, h * 0.12, -0.14, 0, Math.PI * 2); ctx.stroke();
      }
      break;
    }
    case "stardust_trail": {
      const g = ctx.createLinearGradient(x, y + h, x + w, y);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.6, hexToRgba(c1, 0.7)); g.addColorStop(1, "#FFFFFF");
      ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.shadowColor = c1; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(x + w * 0.04, y + h * 0.85); ctx.quadraticCurveTo(cx, y + h * 0.72, x + w * 0.94, y + h * 0.16); ctx.stroke();
      for (let i = 0; i < 28; i++) {
        const t = i / 27;
        const px = x + w * (0.06 + t * 0.88) + Math.sin(i * 5) * (1 - t) * 18;
        const py = y + h * (0.85 - t * 0.68) + Math.cos(i * 4) * (1 - t) * 16;
        ctx.fillStyle = i % 2 ? "#FFFFFF" : c1;
        ctx.beginPath(); ctx.arc(px, py, 1.5 + t * 3, 0, Math.PI * 2); ctx.fill();
      }
      drawStar4(ctx, x + w * 0.94, y + h * 0.16, 20, c1);
      break;
    }
    case "galactic_spiral": {
      for (let arm = 0; arm < 3; arm++) {
        for (let i = 0; i < 42; i++) {
          const t = i / 41;
          const ang = arm * ((Math.PI * 2) / 3) + t * Math.PI * 2.6;
          const rx = Math.cos(ang) * t * (w * 0.45), ry = Math.sin(ang) * t * (h * 0.42);
          ctx.fillStyle = i % 3 === 0 ? "#FFFFFF" : i % 2 === 0 ? c1 : c2;
          ctx.globalAlpha = 1 - t * 0.65;
          ctx.beginPath(); ctx.arc(cx + rx, cy + ry, 2 + (1 - t) * 5, 0, Math.PI * 2); ctx.fill();
        }
      }
      drawStar4(ctx, cx, cy, 24, c1);
      break;
    }
    case "twilight_horizon":
    case "sunrise_dawn": {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, shape === "twilight_horizon" ? hexToRgba(c2, 0.78) : "rgba(0,0,0,0)");
      g.addColorStop(0.65, hexToRgba(c1, 0.72));
      g.addColorStop(1, shape === "sunrise_dawn" ? "#FEF08A" : hexToRgba(c1, 0.92));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      if (shape === "sunrise_dawn") {
        const sun = ctx.createRadialGradient(cx, y + h, 10, cx, y + h, w * 0.42);
        sun.addColorStop(0, "rgba(255,255,255,0.95)"); sun.addColorStop(0.35, hexToRgba(c1, 0.75)); sun.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sun; ctx.fillRect(x, y, w, h);
      } else {
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath(); ctx.arc(x + (((i * 89) % 100) / 100) * w, y + (((i * 37) % 45) / 100) * h, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }

    // --- 2. NEON, CYBERPUNK & ELECTRIC (11–20) ---
    case "classic_glass_neon":
    case "white_hot_core": {
      const r = Math.min(28, h * 0.35);
      ctx.shadowColor = c1; ctx.shadowBlur = 32;
      ctx.strokeStyle = c1; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, r); ctx.stroke();
      ctx.shadowBlur = 12; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, r); ctx.stroke();
      break;
    }
    case "cyberpunk_dualtone":
    case "duotone_wash": {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, hexToRgba(c1, 0.78)); g.addColorStop(1, hexToRgba(c2, 0.78));
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      break;
    }
    case "laser_grid": {
      ctx.strokeStyle = c1; ctx.lineWidth = 2; ctx.shadowColor = c1; ctx.shadowBlur = 12;
      const horizonY = y + h * 0.15;
      for (let i = 0; i <= 7; i++) {
        const py = horizonY + Math.pow(i / 7, 1.7) * (h * 0.85);
        ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
      }
      ctx.strokeStyle = c2; ctx.shadowColor = c2;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath(); ctx.moveTo(cx + i * (w * 0.04), horizonY); ctx.lineTo(cx + i * (w * 0.18), y + h); ctx.stroke();
      }
      break;
    }
    case "electric_plasma": {
      ctx.strokeStyle = c1; ctx.lineWidth = 7; ctx.shadowColor = c1; ctx.shadowBlur = 24; ctx.lineJoin = "round";
      const pts = [];
      for (let i = 0; i <= 14; i++) pts.push([x + (w / 14) * i, cy + (i % 2 === 0 ? -1 : 1) * ((i * 19) % 28 + 8)]);
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.5;
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
      break;
    }
    case "neon_outline":
    case "hero_rim_light": {
      const rx = w * 0.44, ry = h * 0.44;
      ctx.shadowColor = c1; ctx.shadowBlur = 30;
      ctx.strokeStyle = c1; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case "led_matrix": {
      ctx.fillStyle = "#0F172A";
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
      ctx.strokeStyle = c1; ctx.lineWidth = 3; ctx.stroke();
      const step = Math.max(12, Math.round(h / 7));
      ctx.shadowColor = c1; ctx.shadowBlur = 10; ctx.fillStyle = c1;
      for (let gy = y + step; gy < y + h - step * 0.5; gy += step) {
        for (let gx = x + step; gx < x + w - step * 0.5; gx += step) {
          ctx.beginPath(); ctx.arc(gx, gy, Math.max(2.5, step * 0.24), 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case "bioluminescent":
    case "ambient_mesh": {
      const orbs = [[0.22, 0.35, 0.42, c1], [0.76, 0.42, 0.44, c2], [0.48, 0.72, 0.38, c1]];
      orbs.forEach(([px, py, rr, col]) => {
        const g = ctx.createRadialGradient(x + w * px, y + h * py, 8, x + w * px, y + h * py, Math.max(w, h) * rr);
        g.addColorStop(0, hexToRgba(col, 0.85)); g.addColorStop(0.6, hexToRgba(col, 0.28)); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      });
      break;
    }
    case "holographic_iridescent": {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, "#F472B6"); g.addColorStop(0.25, "#38BDF8"); g.addColorStop(0.5, "#A7F3D0");
      g.addColorStop(0.75, "#FDE047"); g.addColorStop(1, "#C084FC");
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case "acid_lime_glow": {
      ctx.shadowColor = c1; ctx.shadowBlur = 30;
      ctx.fillStyle = c1; ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, (h - 16) / 2); ctx.fill();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case "fiber_optic_trails": {
      for (let i = 0; i < 6; i++) {
        const offset = (i - 2.5) * (h * 0.11);
        ctx.strokeStyle = i % 2 === 0 ? c1 : c2; ctx.lineWidth = 2.5;
        ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(x, cy + offset);
        ctx.bezierCurveTo(x + w * 0.32, cy - offset * 1.8, x + w * 0.68, cy + offset * 1.8, x + w, cy - offset * 0.6);
        ctx.stroke();
      }
      break;
    }

    // --- 3. LUXURY GOLD, SPARKLE & GLINT (21–30) ---
    case "diamond_glint": {
      const spots = [[0.14, 0.25, 22], [0.86, 0.22, 26], [0.50, 0.50, 16], [0.22, 0.78, 18], [0.78, 0.75, 22]];
      spots.forEach(([px, py, r0]) => drawStar4(ctx, x + w * px, y + h * py, r0, c1));
      break;
    }
    case "liquid_gold":
    case "chrome_shine": {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      if (shape === "liquid_gold") {
        g.addColorStop(0, "#78350F"); g.addColorStop(0.24, "#F59E0B"); g.addColorStop(0.5, "#FEF08A"); g.addColorStop(0.76, "#D97706"); g.addColorStop(1, "#78350F");
      } else {
        g.addColorStop(0, "#334155"); g.addColorStop(0.28, "#F8FAFC"); g.addColorStop(0.5, "#94A3B8"); g.addColorStop(0.74, "#FFFFFF"); g.addColorStop(1, "#1E293B");
      }
      ctx.shadowColor = c1; ctx.shadowBlur = 18;
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2; ctx.stroke();
      break;
    }
    case "champagne_bokeh": {
      const dots = [[0.10, 0.20, 44, 0.55], [0.24, 0.72, 62, 0.35], [0.38, 0.16, 30, 0.70], [0.54, 0.44, 76, 0.28], [0.68, 0.18, 48, 0.60], [0.84, 0.36, 66, 0.36], [0.76, 0.78, 52, 0.45], [0.46, 0.82, 36, 0.60]];
      dots.forEach(([px, py, r0, op], idx) => {
        const dx = x + w * px, dy = y + h * py, rad = Math.max(10, (r0 / 1000) * Math.max(w, h));
        const col = idx % 3 === 0 ? "#FFFFFF" : c1;
        const g = ctx.createRadialGradient(dx, dy, rad * 0.2, dx, dy, rad);
        g.addColorStop(0, hexToRgba(col, op)); g.addColorStop(0.72, hexToRgba(col, op * 0.6)); g.addColorStop(1, hexToRgba(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, rad, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }
    case "gold_leaf_shimmer": {
      for (let i = 0; i < 65; i++) {
        const px = x + (((i * 83) % 100) / 100) * w, py = y + (((i * 47) % 100) / 100) * h;
        const sw = 8 + (i % 14), sh = 4 + (i % 9);
        ctx.fillStyle = i % 3 === 0 ? "#FEF08A" : i % 2 === 0 ? c1 : "#B45309";
        ctx.save(); ctx.translate(px, py); ctx.rotate((i * 29 * Math.PI) / 180);
        ctx.fillRect(-sw / 2, -sh / 2, sw, sh); ctx.restore();
      }
      break;
    }
    case "starburst_seal": {
      const outer = Math.min(w, h) * 0.48, inner = outer * 0.82, pts = 24;
      ctx.shadowColor = c1; ctx.shadowBlur = 20;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, outer);
      g.addColorStop(0, "#FEF08A"); g.addColorStop(0.65, c1); g.addColorStop(1, "#B45309");
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i < pts * 2; i++) {
        const a = (i * Math.PI) / pts, rad = i % 2 === 0 ? outer : inner;
        const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = "#451A03"; ctx.textAlign = "center";
      ctx.font = `900 ${Math.max(12, Math.round(outer * 0.28))}px "Montserrat", Arial, sans-serif`;
      ctx.fillText("OFFICIAL", cx, cy + 5);
      break;
    }
    case "crystal_prism": {
      const cols = ["#EF4444", "#F59E0B", "#22C55E", "#38BDF8", "#A855F7"];
      cols.forEach((col, i) => {
        const g = ctx.createLinearGradient(x, y + h * 0.5, x + w, y + h * (0.12 + i * 0.19));
        g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(0.4, hexToRgba(col, 0.65)); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x + w * 0.08, cy);
        ctx.lineTo(x + w, y + h * (i * 0.2)); ctx.lineTo(x + w, y + h * (i * 0.2 + 0.16)); ctx.closePath(); ctx.fill();
      });
      break;
    }
    case "glitter_cascade": {
      for (let i = 0; i < 95; i++) {
        const t = ((i * 37) % 100) / 100;
        const px = x + (((i * 113) % 100) / 100) * w;
        const py = y + Math.pow(t, 1.55) * h;
        ctx.fillStyle = i % 3 === 0 ? "#FFFFFF" : c1;
        ctx.globalAlpha = 1 - t * 0.72;
        ctx.beginPath(); ctx.arc(px, py, 1.5 + (1 - t) * 3.5, 0, Math.PI * 2); ctx.fill();
        if (i % 15 === 0) drawStar4(ctx, px, py, 10, c1);
      }
      break;
    }
    case "spotlight_halo": {
      const beams = [[0.22, 0.50], [0.78, 0.50]];
      beams.forEach(([tp, bp]) => {
        const g = ctx.createLinearGradient(x + w * tp, y, x + w * bp, y + h);
        g.addColorStop(0, hexToRgba(c1, 0.85)); g.addColorStop(0.65, hexToRgba(c2, 0.25)); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x + w * tp - 16, y); ctx.lineTo(x + w * tp + 16, y);
        ctx.lineTo(x + w * bp + w * 0.26, y + h); ctx.lineTo(x + w * bp - w * 0.26, y + h); ctx.closePath(); ctx.fill();
      });
      break;
    }
    case "velvet_royal_glow": {
      ctx.strokeStyle = c2; ctx.lineWidth = 6; ctx.shadowColor = c2; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 22); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 22, y + 22, w - 44, h - 44, 16); ctx.stroke();
      drawStar4(ctx, x + 22, y + 22, 14, c2); drawStar4(ctx, x + w - 22, y + h - 22, 14, c2);
      break;
    }

    // --- 4. CAMPAIGN, RALLY & SUNBURST (31–40) ---
    case "stadium_floodlight": {
      [[0.16, 0.22], [0.84, 0.22]].forEach(([px, py]) => {
        const lx = x + w * px, ly = y + h * py;
        const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, w * 0.28);
        g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.28, hexToRgba(c1, 0.72)); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, w * 0.28, 0, Math.PI * 2); ctx.fill();
        drawStar4(ctx, lx, ly, 36, c1);
      });
      break;
    }
    case "torch_flame_glow":
    case "badge_back_glow":
    case "spotlight": {
      const r = Math.max(w, h) * 0.52;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
      g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(0.32, hexToRgba(c1, 0.78)); g.addColorStop(1, hexToRgba(c1, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "flag_ribbon_gloss": {
      const bands = [
        { c: "#111827", o: 0.00, t: 0.26 }, { c: "#FFFFFF", o: 0.26, t: 0.07 },
        { c: "#DC2626", o: 0.33, t: 0.32 }, { c: "#FFFFFF", o: 0.65, t: 0.07 }, { c: "#006837", o: 0.72, t: 0.28 }
      ];
      bands.forEach((b) => {
        const y0 = y + h * b.o, y1 = y0 + h * b.t;
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.moveTo(x, y0 + h * 0.12); ctx.bezierCurveTo(x + w * 0.33, y0 - h * 0.22, x + w * 0.66, y0 + h * 0.38, x + w, y0 + h * 0.05);
        ctx.lineTo(x + w, y1 + h * 0.05); ctx.bezierCurveTo(x + w * 0.66, y1 + h * 0.38, x + w * 0.33, y1 - h * 0.22, x, y1 + h * 0.12);
        ctx.closePath(); ctx.fill();
      });
      const satin = ctx.createLinearGradient(x, y, x, y + h);
      satin.addColorStop(0, "rgba(255,255,255,0.34)"); satin.addColorStop(0.45, "rgba(255,255,255,0)"); satin.addColorStop(1, "rgba(0,0,0,0.20)");
      ctx.fillStyle = satin; ctx.fillRect(x, y, w, h);
      break;
    }
    case "glowing_ballot_tick": {
      const s = Math.min(w, h), bx = cx - s / 2, by = cy - s / 2;
      ctx.shadowColor = c1; ctx.shadowBlur = 26;
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = c1; ctx.lineWidth = Math.max(6, s * 0.08);
      ctx.beginPath(); ctx.roundRect(bx, by, s, s, s * 0.16); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = c1; ctx.lineWidth = Math.max(10, s * 0.14); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(bx + s * 0.20, by + s * 0.54); ctx.lineTo(bx + s * 0.44, by + s * 0.78); ctx.lineTo(bx + s * 0.88, by + s * 0.18); ctx.stroke();
      break;
    }
    case "fireworks_sparks": {
      const bursts = [[0.22, 0.35, c1], [0.76, 0.30, c2], [0.50, 0.55, "#38BDF8"]];
      bursts.forEach(([px, py, col]) => {
        const bx = x + w * px, by = y + h * py, rad = Math.min(w, h) * 0.24;
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.shadowColor = col; ctx.shadowBlur = 12;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * 10, by + Math.sin(a) * 10);
          ctx.lineTo(bx + Math.cos(a) * rad, by + Math.sin(a) * rad); ctx.stroke();
        }
        drawStar4(ctx, bx, by, 12, col);
      });
      break;
    }

    // --- 5. MODERN UI, GLASS & FUTURISTIC (41–50) ---
    case "glassmorphism_card": {
      const r = Math.min(28, h * 0.25);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
      ctx.shadowColor = c2; ctx.shadowBlur = 20;
      ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
      break;
    }
    case "anamorphic_flare": {
      const g = ctx.createLinearGradient(x, cy, x + w, cy);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.28, hexToRgba(c1, 0.6)); g.addColorStop(0.5, "#FFFFFF");
      g.addColorStop(0.72, hexToRgba(c1, 0.6)); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(x, cy - Math.max(2, h * 0.08), w, Math.max(4, h * 0.16));
      drawStar4(ctx, cx, cy, Math.min(w * 0.14, h * 0.45), c1);
      break;
    }
    case "glowing_qr_frame": {
      const bLen = Math.min(w, h) * 0.22;
      ctx.shadowColor = c1; ctx.shadowBlur = 20; ctx.strokeStyle = c1; ctx.lineWidth = 7; ctx.lineCap = "round";
      [
        [[x, y + bLen], [x, y], [x + bLen, y]], [[x + w - bLen, y], [x + w, y], [x + w, y + bLen]],
        [[x, y + h - bLen - 28], [x, y + h - 28], [x + bLen, y + h - 28]], [[x + w - bLen, y + h - 28], [x + w, y + h - 28], [x + w, y + h - bLen - 28]]
      ].forEach(([p0, p1, p2]) => { ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); });
      ctx.shadowBlur = 0; ctx.fillStyle = c1; ctx.beginPath(); ctx.roundRect(x + 10, y + h - 24, w - 20, 26, 13); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center"; ctx.font = `900 ${Math.max(11, Math.round(w * 0.085))}px "Montserrat", Arial, sans-serif`;
      ctx.fillText("SCAN TO PAY", cx, y + h - 7);
      break;
    }
    case "floating_pill_glow": {
      const r = Math.min(36, h * 0.42);
      ctx.shadowColor = c1; ctx.shadowBlur = 32; ctx.shadowOffsetY = 14;
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.strokeStyle = c1; ctx.lineWidth = 4; ctx.stroke();
      break;
    }
    case "volumetric_fog": {
      const mist = ctx.createRadialGradient(cx, y + h * 0.78, 16, cx, y + h * 0.68, Math.max(w, h) * 0.65);
      mist.addColorStop(0, hexToRgba(c1, 0.75)); mist.addColorStop(0.55, hexToRgba(c2, 0.25)); mist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mist; ctx.fillRect(x, y, w, h);
      const shaft = ctx.createLinearGradient(x + w * 0.25, y, x + w * 0.65, y + h);
      shaft.addColorStop(0, hexToRgba("#FFFFFF", 0.48)); shaft.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = shaft;
      ctx.beginPath(); ctx.moveTo(x + w * 0.18, y); ctx.lineTo(x + w * 0.36, y); ctx.lineTo(x + w * 0.76, y + h); ctx.lineTo(x + w * 0.44, y + h); ctx.closePath(); ctx.fill();
      break;
    }
    case "hud_target_ring": {
      const r = Math.min(w, h) * 0.44;
      ctx.shadowColor = c1; ctx.shadowBlur = 16; ctx.strokeStyle = c1; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([14, 10]); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.80, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - r * 1.12, cy); ctx.lineTo(cx - r * 0.62, cy); ctx.moveTo(cx + r * 0.62, cy); ctx.lineTo(cx + r * 1.12, cy);
      ctx.moveTo(cx, cy - r * 1.12); ctx.lineTo(cx, cy - r * 0.62); ctx.moveTo(cx, cy + r * 0.62); ctx.lineTo(cx, cy + r * 1.12); ctx.stroke();
      break;
    }
    case "backlit_papercut": {
      [0.18, 0.44, 0.70].forEach((offset, idx) => {
        ctx.shadowColor = c1; ctx.shadowBlur = 22; ctx.shadowOffsetY = -6;
        ctx.fillStyle = idx === 0 ? "#1E293B" : idx === 1 ? "#0F172A" : "#020617";
        ctx.beginPath();
        ctx.moveTo(x, y + h * offset);
        ctx.bezierCurveTo(x + w * 0.32, y + h * (offset - 0.18), x + w * 0.68, y + h * (offset + 0.22), x + w, y + h * offset);
        ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
      });
      break;
    }
    default:
      ctx.restore();
      return false;
  }

  ctx.restore();
  return true;
}

export function applyGlobalPostFx(ctx, w, h, fx = {}) {
  const lut = PRO_LUT_PRESETS[fx.lut] || PRO_LUT_PRESETS.none;
  if (lut.top && lut.alpha > 0) {
    ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = lut.alpha * 1.4;
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, lut.top); g.addColorStop(1, lut.bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
  }
  if (fx.vignette) {
    ctx.save(); const r = Math.hypot(w, h) * 0.55;
    const vg = ctx.createRadialGradient(w / 2, h / 2, r * 0.42, w / 2, h / 2, r);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h); ctx.restore();
  }
  if (fx.cmykSafe) {
    ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "hsl(0, 74%, 50%)";
    ctx.globalAlpha = 0.28; ctx.fillRect(0, 0, w, h); ctx.restore();
  }
}

export function applyHighPassSharpen(img) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const src = ctx.getImageData(0, 0, c.width, c.height), out = ctx.createImageData(c.width, c.height);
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

export function applyChromaticAberration(img, shift = 3) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const src = ctx.getImageData(0, 0, c.width, c.height), out = ctx.createImageData(c.width, c.height);
  const s = src.data, d = out.data, W = c.width, H = c.height;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      d[i] = s[(y * W + Math.min(W - 1, x + shift)) * 4];
      d[i + 1] = s[i + 1];
      d[i + 2] = s[(y * W + Math.max(0, x - shift)) * 4 + 2];
      d[i + 3] = s[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
  return c.toDataURL("image/png");
}

export function applySkinGlareSmooth(img) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
  const blurC = document.createElement("canvas"); blurC.width = img.width; blurC.height = img.height;
  const bctx = blurC.getContext("2d"); bctx.filter = "blur(4px)"; bctx.drawImage(img, 0, 0);
  const orig = ctx.getImageData(0, 0, c.width, c.height), soft = bctx.getImageData(0, 0, c.width, c.height);
  const o = orig.data, b = soft.data;
  for (let i = 0; i < o.length; i += 4) {
    if (o[i + 3] < 120) continue;
    const lum = 0.299 * o[i] + 0.587 * o[i + 1] + 0.114 * o[i + 2];
    if (lum > 175 && o[i] >= o[i + 1] && o[i + 1] >= o[i + 2] - 12) {
      o[i] = Math.round(o[i] * 0.55 + b[i] * 0.42);
      o[i + 1] = Math.round(o[i + 1] * 0.55 + b[i + 1] * 0.42);
      o[i + 2] = Math.round(o[i + 2] * 0.55 + b[i + 2] * 0.41);
    }
  }
  ctx.putImageData(orig, 0, 0);
  return c.toDataURL("image/png");
}

export function applyThreeSizeHierarchy(layers, docW) {
  const texts = layers.filter((l) => !l.hidden && !l.locked && l.type === "text" && (l.text || "").trim());
  if (texts.length < 2) return 0;
  const sorted = [...texts].sort((a, b) => (Number(b.fontSize) || 30) - (Number(a.fontSize) || 30));
  sorted[0].fontSize = Math.max(Math.round(docW * 0.082), sorted[0].fontSize);
  sorted[0].fontWeight = 900;
  sorted.slice(1).forEach((t, idx) => {
    if (idx < Math.ceil((sorted.length - 1) / 2)) { t.fontSize = Math.round(docW * 0.042); t.fontWeight = 800; }
    else { t.fontSize = Math.round(docW * 0.025); t.fontWeight = 600; }
  });
  return sorted.length;
}








