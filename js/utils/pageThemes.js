export const CANVAS_BG_STYLES = [
  { id: "solid", label: "Solid Clean Color" },
  { id: "corporate_wave", label: "1. Clean Corporate Light Wave" },
  { id: "dark_tech_grid", label: "2. Modern Dark Tech Grid" },
  { id: "soft_mesh", label: "3. Soft Mesh Aura Gradient" },
  { id: "subtle_paper", label: "4. Subtle Paper & Linen Texture" }
];

export const MASTER_STYLE_PRESETS = [
  {
    id: "tech_dev",
    name: "Tech & Dev (Ochieng Dev)",
    bg: "#121212", card: "#1E293B", text: "#F8FAFC", accent: "#06B6D4", accent2: "#2563EB",
    headFont: "Space Grotesk", bodyFont: "JetBrains Mono", bgStyle: "dark_tech_grid"
  },
  {
    id: "li_light",
    name: "LinkedIn Carousel (Light)",
    bg: "#F8FAFC", card: "#EFF6FF", text: "#0F172A", accent: "#2563EB", accent2: "#F59E0B",
    headFont: "Poppins", bodyFont: "Inter", bgStyle: "corporate_wave"
  },
  {
    id: "li_dark",
    name: "LinkedIn Carousel (Dark Slate)",
    bg: "#0F172A", card: "#1E293B", text: "#F8FAFC", accent: "#2563EB", accent2: "#F59E0B",
    headFont: "Plus Jakarta Sans", bodyFont: "Open Sans", bgStyle: "dark_tech_grid"
  },
  {
    id: "ig_promo",
    name: "Instagram Promo & Flyer",
    bg: "#FAF8F5", card: "#EFF6FF", text: "#0F172A", accent: "#10B981", accent2: "#EF4444",
    headFont: "Anton", bodyFont: "DM Sans", bgStyle: "soft_mesh"
  },
  {
    id: "cyber_price",
    name: "Cyber Cafe / Local Price List",
    bg: "#FFFFFF", card: "#EFF6FF", text: "#222222", accent: "#1B365D", accent2: "#EF4444",
    headFont: "Oswald", bodyFont: "Roboto", bgStyle: "subtle_paper"
  }
];

let paperTile = null;
function getPaperPattern(ctx) {
  if (!paperTile) {
    const c = document.createElement("canvas");
    c.width = 160; c.height = 160;
    const x = c.getContext("2d");
    const img = x.createImageData(160, 160);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = 135 + Math.floor(Math.random() * 65);
      d[i] = v; d[i + 1] = v - 4; d[i + 2] = v - 10; d[i + 3] = 20;
    }
    x.putImageData(img, 0, 0);
    x.strokeStyle = "rgba(120,113,108,0.06)";
    x.lineWidth = 1;
    for (let y = 0; y < 160; y += 8) { x.beginPath(); x.moveTo(0, y); x.lineTo(160, y); x.stroke(); }
    paperTile = c;
  }
  return ctx.createPattern(paperTile, "repeat");
}

function hexAlpha(hex, a) {
  const h = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#06B6D4";
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function drawCanvasBackground(ctx, W, H, bgHex, accentHex = "#06B6D4", styleKey = "solid") {
  ctx.save();
  ctx.fillStyle = bgHex || "#0F172A";
  ctx.fillRect(0, 0, W, H);

  if (styleKey === "corporate_wave") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, hexAlpha(accentHex, 0.08));
    g.addColorStop(0.55, "rgba(255,255,255,0)");
    g.addColorStop(1, hexAlpha(accentHex, 0.14));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = hexAlpha(accentHex, 0.11);
    ctx.beginPath();
    ctx.moveTo(0, H * 0.84);
    ctx.bezierCurveTo(W * 0.32, H * 0.76, W * 0.68, H * 0.94, W, H * 0.82);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hexAlpha(accentHex, 0.07);
    ctx.beginPath();
    ctx.moveTo(0, H * 0.12);
    ctx.bezierCurveTo(W * 0.35, H * 0.04, W * 0.72, H * 0.18, W, H * 0.08);
    ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath();
    ctx.fill();
  } else if (styleKey === "dark_tech_grid") {
    const step = Math.max(40, Math.round(W / 20));
    ctx.strokeStyle = hexAlpha(accentHex, 0.12);
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const rg = ctx.createRadialGradient(W * 0.84, H * 0.14, 10, W * 0.84, H * 0.14, W * 0.55);
    rg.addColorStop(0, hexAlpha(accentHex, 0.24));
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  } else if (styleKey === "soft_mesh") {
    const blobs = [
      [W * 0.15, H * 0.15, W * 0.55, hexAlpha(accentHex, 0.26)],
      [W * 0.88, H * 0.22, W * 0.52, "rgba(124,58,237,0.20)"],
      [W * 0.80, H * 0.86, W * 0.56, "rgba(245,158,11,0.18)"]
    ];
    blobs.forEach(([bx, by, br, col]) => {
      const rg = ctx.createRadialGradient(bx, by, 10, bx, by, br);
      rg.addColorStop(0, col);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    });
  } else if (styleKey === "subtle_paper") {
    ctx.fillStyle = getPaperPattern(ctx);
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
