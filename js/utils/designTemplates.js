export const TOP_20_FONTS = [
  { name: "Montserrat", category: "Geometric Sans", weights: "300;400;600;700;800;900" },
  { name: "Poppins", category: "Modern Sans", weights: "300;400;600;700;800;900" },
  { name: "Inter", category: "UI / Clean Sans", weights: "300;400;600;700;800;900" },
  { name: "Roboto", category: "Neutral Sans", weights: "300;400;500;700;900" },
  { name: "Open Sans", category: "Friendly Sans", weights: "300;400;600;700;800" },
  { name: "Lato", category: "Corporate Sans", weights: "300;400;700;900" },
  { name: "Oswald", category: "Condensed Poster", weights: "300;400;600;700" },
  { name: "Bebas Neue", category: "All-Caps Impact", weights: "400" },
  { name: "Anton", category: "Ultra-Bold Display", weights: "400" },
  { name: "Playfair Display", category: "Luxury Serif", weights: "400;600;700;800;900" },
  { name: "Merriweather", category: "Editorial Serif", weights: "300;400;700;900" },
  { name: "Cinzel", category: "Royal / Ministry Serif", weights: "400;600;700;800;900" },
  { name: "Raleway", category: "Elegant Sans", weights: "300;400;600;700;800;900" },
  { name: "Nunito", category: "Soft Brand Sans", weights: "300;400;600;700;800;900" },
  { name: "Rubik", category: "Bold Rounded", weights: "300;400;600;700;800;900" },
  { name: "Plus Jakarta Sans", category: "Startup Premium", weights: "300;400;600;700;800" },
  { name: "DM Sans", category: "Marketing Sans", weights: "400;500;700;900" },
  { name: "Space Grotesk", category: "Tech / Futuristic", weights: "300;400;600;700" },
  { name: "Pacifico", category: "Brush Script", weights: "400" },
  { name: "Lobster", category: "Bold Event Script", weights: "400" },
  { name: "JetBrains Mono", category: "Developer Code Mono", weights: "400;600;700" },
  { name: "League Spartan", category: "Heavy Promo Sans", weights: "600;700;800;900" }
];

const loadedFonts = new Set();

export async function loadGoogleFontOnDemand(fontName, onReady) {
  const clean = (fontName || "").split(",")[0].replace(/['"]/g, "").trim();
  const entry = TOP_20_FONTS.find((f) => f.name.toLowerCase() === clean.toLowerCase());
  if (!entry) return;
  if (!loadedFonts.has(entry.name)) {
    loadedFonts.add(entry.name);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(entry.name)}:wght@${entry.weights}&display=swap`;
    document.head.appendChild(link);
  }
  try {
    await document.fonts.load(`700 48px "${entry.name}"`);
    onReady?.();
  } catch {}
}

export const STICKER_LIBRARY = [
  { id: "cross", label: "Cross / Ministry", glyph: "✝" },
  { id: "star", label: "Star Badge", glyph: "★" },
  { id: "spark", label: "Sparkles", glyph: "✦" },
  { id: "fire", label: "Fire / Revival", glyph: "🔥" },
  { id: "megaphone", label: "Campaign / Promo", glyph: "📢" },
  { id: "pin", label: "Location Pin", glyph: "📍" },
  { id: "calendar", label: "Date / Event", glyph: "📅" },
  { id: "phone", label: "Call / Contact", glyph: "☎" },
  { id: "check", label: "Verified Check", glyph: "✔" },
  { id: "crown", label: "VIP / Premium", glyph: "♛" },
  { id: "arrow", label: "Bold Arrow", glyph: "➜" },
  { id: "heart", label: "Community / Love", glyph: "❤" }
];

export const STYLE_PALETTES = [
  { name: "@brandonochiengtech Dark Tech", bg: "#121212", accent: "#06B6D4", panel: "#1E293B", text: "#F8FAFC", muted: "#CBD5E1", headFont: "Space Grotesk", bodyFont: "Inter" },
  { name: "Marketing Clean Light", bg: "#F8FAFC", accent: "#2563EB", panel: "#EFF6FF", text: "#0F172A", muted: "#64748B", headFont: "Montserrat", bodyFont: "DM Sans" },
  { name: "Royal Crusade Gold", bg: "#120926", accent: "#f59e0b", panel: "#231447", text: "#ffffff", muted: "#fde68a", headFont: "Cinzel", bodyFont: "Montserrat" },
  { name: "Electric Tech Dark", bg: "#0b1120", accent: "#38bdf8", panel: "#16223b", text: "#f8fafc", muted: "#94a3b8", headFont: "Space Grotesk", bodyFont: "Inter" },
  { name: "Clean Editorial Light", bg: "#f8fafc", accent: "#2563eb", panel: "#e2e8f0", text: "#0f172a", muted: "#475569", headFont: "Playfair Display", bodyFont: "DM Sans" },
  { name: "Bold Promo Crimson", bg: "#180a0c", accent: "#ef4444", panel: "#2e1217", text: "#ffffff", muted: "#fecaca", headFont: "Bebas Neue", bodyFont: "Poppins" },
  { name: "Emerald Growth", bg: "#052e16", accent: "#22c55e", panel: "#0b4624", text: "#ecfdf5", muted: "#bbf7d0", headFont: "Oswald", bodyFont: "Plus Jakarta Sans" },
  { name: "Luxury Warm Cream", bg: "#faf5eb", accent: "#b45309", panel: "#f0e4ce", text: "#1c1917", muted: "#57534e", headFont: "Cinzel", bodyFont: "Lato" }
];

export function buildPromptTemplate(rawTopic, width = 1080, height = 1350, forcedTheme = "auto") {
  const topic = (rawTopic || "").trim() || "Custom Marketing Campaign";
  const lower = (forcedTheme === "auto" ? topic : forcedTheme + " " + topic).toLowerCase();
  const isWide = width > height;
  const titleUpper = topic.toUpperCase();

  // Detect Campaign Archetype
  let theme = "others";
  if (/crusade|revival|gospel|church|ministry|prayer|worship|fellowship|miracle|pastor/.test(lower)) theme = "crusade";
  else if (/sale|discount|promo|shop|offer|laundry|salon|barber|black friday|store/.test(lower)) theme = "promo";
  else if (/tech|code|ai|web|workshop|webinar|bootcamp|developer|startup|saas/.test(lower)) theme = "tech";
  else if (/concert|festival|party|night|music|dj|event|conference|summit/.test(lower)) theme = "event";
  else if (/real estate|house|plot|land|apartment|rent|property/.test(lower)) theme = "realestate";
  else if (/wedding|birthday|anniversary|graduation|invite|invitation/.test(lower)) theme = "celebration";

  const cx = Math.round(width / 2);
  const pad = Math.round(Math.min(width, height) * 0.075);

  if (theme === "crusade") {
    return {
      id: "gen_" + Date.now(),
      name: topic,
      category: "campaign",
      width,
      height,
      bg: "#120926",
      layers: [
        { type: "shape", name: "Divine Halo Glow", shape: "circle", x: cx - Math.round(width * 0.36), y: -Math.round(height * 0.14), w: Math.round(width * 0.72), h: Math.round(width * 0.72), fill: "#2e1065", opacity: 0.75 },
        { type: "shape", name: "Top Gold Strip", shape: "rect", x: 0, y: 0, w: width, h: 18, fill: "#f59e0b", radius: 0 },
        { type: "text", name: "Ministry Badge", text: "✝  LIVE REVIVAL & HEALING  ✝", x: cx, y: Math.round(height * 0.085), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 800, color: "#fbbf24", align: "center", letterSpacing: 4 },
        { type: "text", name: "Main Crusade Title", text: titleUpper.length > 26 ? titleUpper.slice(0, 26) : titleUpper, x: cx, y: Math.round(height * 0.18), fontSize: Math.round(width * 0.082), font: "Cinzel", fontWeight: 900, strokeWidth: 1, strokeColor: "#f59e0b", color: "#ffffff", align: "center", effect: "lift" },
        { type: "text", name: "Theme Scripture", text: "THEME: WALKING IN POWER, GRACE & RESTORATION", x: cx, y: Math.round(height * 0.245), fontSize: Math.round(width * 0.027), font: "Poppins", fontWeight: 600, color: "#fde68a", align: "center", letterSpacing: 2 },
        { type: "shape", name: "Guest Speaker Photo Frame", shape: "rect", x: Math.round(width * 0.12), y: Math.round(height * 0.29), w: Math.round(width * 0.76), h: Math.round(height * 0.33), fill: "#1f1242", radius: 26, strokeWidth: 4, strokeColor: "#f59e0b" },
        { type: "text", name: "Photo Placeholder Hint", text: "UPLOAD SPEAKER / CRUSADE PHOTO HERE", x: cx, y: Math.round(height * 0.46), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 700, color: "#c4b5fd", align: "center" },
        { type: "shape", name: "Date & Venue Card", shape: "rect", x: pad, y: Math.round(height * 0.66), w: width - pad * 2, h: Math.round(height * 0.16), fill: "#231447", radius: 20, strokeWidth: 2, strokeColor: "#fbbf24" },
        { type: "text", name: "Date & Time", text: "📅  FRI 26 – SUN 28 DEC  |  4:00 PM DAILY", x: cx, y: Math.round(height * 0.72), fontSize: Math.round(width * 0.032), font: "Oswald", fontWeight: 700, color: "#ffffff", align: "center", letterSpacing: 1 },
        { type: "text", name: "Venue Line", text: "📍  CENTRAL GROUNDS, NAIROBI  •  FREE ENTRY", x: cx, y: Math.round(height * 0.78), fontSize: Math.round(width * 0.026), font: "Montserrat", fontWeight: 600, color: "#fde68a", align: "center" },
        { type: "shape", name: "CTA Button", shape: "rect", x: Math.round(width * 0.18), y: Math.round(height * 0.86), w: Math.round(width * 0.64), h: Math.round(height * 0.075), fill: "#f59e0b", radius: 48 },
        { type: "text", name: "CTA Contact", text: "INVITE A FRIEND • INFO: +254 700 000 000", x: cx, y: Math.round(height * 0.908), fontSize: Math.round(width * 0.027), font: "Montserrat", fontWeight: 900, color: "#120926", align: "center" }
      ]
    };
  }

  if (theme === "promo") {
    return {
      id: "gen_" + Date.now(),
      name: topic,
      category: "promo",
      width,
      height,
      bg: "#0f172a",
      layers: [
        { type: "shape", name: "Hero Header Band", shape: "rect", x: 0, y: 0, w: width, h: Math.round(height * 0.28), fill: "#dc2626", radius: 0 },
        { type: "text", name: "Flash Badge", text: "📢  LIMITED TIME SPECIAL OFFER", x: cx, y: Math.round(height * 0.08), fontSize: Math.round(width * 0.028), font: "Poppins", fontWeight: 800, color: "#fef08a", align: "center", letterSpacing: 3 },
        { type: "text", name: "Promo Headline", text: titleUpper.slice(0, 28), x: cx, y: Math.round(height * 0.19), fontSize: Math.round(width * 0.095), font: "Bebas Neue", fontWeight: 700, color: "#ffffff", align: "center", effect: "lift" },
        { type: "shape", name: "Product Photo Frame", shape: "rect", x: pad, y: Math.round(height * 0.32), w: width - pad * 2, h: Math.round(height * 0.36), fill: "#1e293b", radius: 24, strokeWidth: 3, strokeColor: "#facc15" },
        { type: "text", name: "Photo Hint", text: "UPLOAD PRODUCT OR SERVICE PHOTO", x: cx, y: Math.round(height * 0.50), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 700, color: "#94a3b8", align: "center" },
        { type: "text", name: "Offer Details", text: "UP TO 30% OFF  •  SAME-DAY DELIVERY AVAILABLE", x: cx, y: Math.round(height * 0.755), fontSize: Math.round(width * 0.032), font: "Oswald", fontWeight: 700, color: "#facc15", align: "center" },
        { type: "shape", name: "Order CTA Pill", shape: "rect", x: Math.round(width * 0.16), y: Math.round(height * 0.82), w: Math.round(width * 0.68), h: Math.round(height * 0.085), fill: "#facc15", radius: 50 },
        { type: "text", name: "Order CTA Copy", text: "ORDER NOW ON WHATSAPP: 0700 000 000", x: cx, y: Math.round(height * 0.873), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 900, color: "#0f172a", align: "center" }
      ]
    };
  }

  if (theme === "tech" || theme === "event") {
    const acc = theme === "tech" ? "#38bdf8" : "#ec4899";
    const bg = theme === "tech" ? "#0b1120" : "#14081f";
    return {
      id: "gen_" + Date.now(),
      name: topic,
      category: theme,
      width,
      height,
      bg,
      layers: [
        { type: "shape", name: "Accent Corner Orb", shape: "circle", x: width - 260, y: -120, w: 420, h: 420, fill: acc, opacity: 0.2 },
        { type: "shape", name: "Top Tag Pill", shape: "rect", x: pad, y: Math.round(height * 0.08), w: 320, h: 52, fill: acc, radius: 26 },
        { type: "text", name: "Tag Text", text: theme === "tech" ? "LIVE MASTERCLASS" : "FEATURED EVENT", x: pad + 160, y: Math.round(height * 0.08) + 34, fontSize: 24, font: "Space Grotesk", fontWeight: 800, color: bg, align: "center" },
        { type: "text", name: "Main Heading", text: titleUpper.slice(0, 26), x: pad, y: Math.round(height * 0.24), fontSize: Math.round(width * 0.08), font: theme === "tech" ? "Space Grotesk" : "Anton", fontWeight: 800, color: "#ffffff", align: "left", effect: "neon" },
        { type: "text", name: "Subtitle", text: "Practical insights, live demos & networking for builders", x: pad, y: Math.round(height * 0.32), fontSize: Math.round(width * 0.03), font: "Inter", fontWeight: 400, color: "#cbd5e1", align: "left" },
        { type: "shape", name: "Visual Frame", shape: "rect", x: pad, y: Math.round(height * 0.38), w: width - pad * 2, h: Math.round(height * 0.34), fill: "#1e293b", radius: 22, strokeWidth: 2, strokeColor: acc },
        { type: "text", name: "Visual Hint", text: "DROP PHOTO, SCREENSHOT OR CHART HERE", x: cx, y: Math.round(height * 0.55), fontSize: Math.round(width * 0.026), font: "Inter", fontWeight: 700, color: "#94a3b8", align: "center" },
        { type: "text", name: "Schedule", text: "📅  SATURDAY  |  10:00 AM EAT  |  NAIROBI & ONLINE", x: pad, y: Math.round(height * 0.79), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 700, color: acc, align: "left" },
        { type: "shape", name: "Register Button", shape: "rect", x: pad, y: Math.round(height * 0.84), w: Math.round(width * 0.48), h: 86, fill: acc, radius: 16 },
        { type: "text", name: "Register Copy", text: "RESERVE YOUR SEAT →", x: pad + Math.round(width * 0.24), y: Math.round(height * 0.84) + 54, fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 900, color: bg, align: "center" }
      ]
    };
  }

  // UNIVERSAL "OTHERS / CUSTOM" SMART GENERATOR (Works for any typed topic!)
  const pal = theme === "celebration" ? STYLE_PALETTES[5] : theme === "realestate" ? STYLE_PALETTES[4] : STYLE_PALETTES[2];
  return {
    id: "gen_" + Date.now(),
    name: topic,
    category: "others",
    width,
    height,
    bg: pal.bg,
    layers: [
      { type: "shape", name: "Accent Header Bar", shape: "rect", x: 0, y: 0, w: width, h: isWide ? 140 : 210, fill: pal.accent, radius: 0 },
      { type: "text", name: "Kicker Label", text: "✦  CUSTOM DESIGN CAMPAIGN  ✦", x: cx, y: isWide ? 52 : 76, fontSize: Math.round(width * 0.025), font: pal.bodyFont, fontWeight: 800, color: pal.bg, align: "center", letterSpacing: 3 },
      { type: "text", name: "Main Heading", text: titleUpper.slice(0, 30), x: cx, y: isWide ? 112 : 158, fontSize: Math.round(width * (isWide ? 0.055 : 0.072)), font: pal.headFont, fontWeight: 800, color: "#ffffff", align: "center", effect: "lift" },
      { type: "shape", name: "Main Visual Card", shape: "rect", x: pad, y: Math.round(height * 0.24), w: width - pad * 2, h: Math.round(height * 0.42), fill: pal.panel, radius: 24, strokeWidth: 3, strokeColor: pal.accent },
      { type: "text", name: "Visual Slot Hint", text: "UPLOAD YOUR PHOTO, LOGO OR CHART HERE", x: cx, y: Math.round(height * 0.45), fontSize: Math.round(width * 0.026), font: pal.bodyFont, fontWeight: 700, color: pal.muted, align: "center" },
      { type: "text", name: "Supporting Message", text: "Edit every word, drag corner handles to resize, or drag the amber diamond to thicken letters.", x: cx, y: Math.round(height * 0.74), fontSize: Math.round(width * 0.025), font: pal.bodyFont, fontWeight: 600, color: pal.text, align: "center" },
      { type: "shape", name: "Primary CTA Pill", shape: "rect", x: Math.round(width * 0.20), y: Math.round(height * 0.81), w: Math.round(width * 0.60), h: Math.round(height * 0.085), fill: pal.accent, radius: 44 },
      { type: "text", name: "CTA Text", text: "GET STARTED TODAY  •  CONTACT US", x: cx, y: Math.round(height * 0.865), fontSize: Math.round(width * 0.027), font: pal.bodyFont, fontWeight: 800, color: "#ffffff", align: "center" }
    ]
  };
}

export function generateQrDataUrl(text, fg = "#0f172a", bg = "#ffffff") {
  const payload = (text || "https://brandon7-j.github.io/creator-suite/").trim();
  const c = document.createElement("canvas");
  c.width = 400; c.height = 400;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 400, 400);

  if (window.qrcode) {
    const qr = window.qrcode(0, "M");
    qr.addData(payload);
    qr.make();
    const count = qr.getModuleCount();
    const pad = 28;
    const cell = (400 - pad * 2) / count;
    ctx.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(r, col)) {
          ctx.fillRect(Math.floor(pad + col * cell), Math.floor(pad + r * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  } else {
    ctx.fillStyle = fg;
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("QR OFFLINE", 200, 210);
  }
  return c.toDataURL("image/png");
}

export function drawChartLayer(ctx, el) {
  const { x, y, w, h, chartType = "bar", chartData = "Q1:40,Q2:68,Q3:92,Q4:120", fill = "#38bdf8", color = "#ffffff" } = el;
  const pairs = chartData.split(",").map((p) => {
    const [lbl, val] = p.split(":");
    return { label: (lbl || "").trim(), val: Math.max(0, Number(val) || 0) };
  }).filter((p) => p.label);
  if (!pairs.length) return;

  ctx.save();
  ctx.fillStyle = "rgba(15,23,42,0.85)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();

  const palette = [fill, "#22c55e", "#f59e0b", "#ec4899", "#a78bfa", "#06b6d4"];
  if (chartType === "pie" || chartType === "donut") {
    const total = pairs.reduce((s, p) => s + p.val, 0) || 1;
    const cx = x + w * 0.4, cy = y + h * 0.5, rad = Math.min(w * 0.32, h * 0.38);
    let ang = -Math.PI / 2;
    pairs.forEach((p, i) => {
      const slice = (p.val / total) * Math.PI * 2;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rad, ang, ang + slice); ctx.closePath(); ctx.fill();
      ang += slice;
      ctx.fillRect(x + w * 0.74, y + 34 + i * 32, 16, 16);
      ctx.fillStyle = color; ctx.font = "700 18px system-ui, sans-serif";
      ctx.fillText(`${p.label} (${p.val})`, x + w * 0.74 + 24, y + 48 + i * 32);
    });
    if (chartType === "donut") {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(cx, cy, rad * 0.52, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    const maxV = Math.max(...pairs.map((p) => p.val), 1);
    const pad = 34;
    const innerW = w - pad * 2, innerH = h - pad * 2 - 24;
    const bw = (innerW / pairs.length) * 0.65;
    const step = innerW / pairs.length;
    pairs.forEach((p, i) => {
      const bh = (p.val / maxV) * innerH;
      const bx = x + pad + i * step + (step - bw) / 2;
      const by = y + pad + innerH - bh;
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
      ctx.fillStyle = color; ctx.font = "700 18px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(String(p.val), bx + bw / 2, by - 8);
      ctx.fillText(p.label, bx + bw / 2, y + h - 14);
    });
    ctx.textAlign = "left";
  }
  ctx.restore();
}



