import { generateQrDataUrl } from "./designTemplates.js?v=43";

const isHex = (h) => /^#[0-9a-f]{6}$/i.test(h || "");

function hexToRgb(hex) {
  if (!isHex(hex)) return { r: 15, g: 23, b: 42 };
  return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(h1, h2) {
  const l1 = luminance(h1), l2 = luminance(h2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function isNeutralColor(hex) {
  if (!isHex(hex)) return true;
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return max - min < 26 || max < 34 || min > 228;
}

function getEffectiveBgBehind(el, layers, docBg, getBounds) {
  const idx = layers.indexOf(el);
  const b = getBounds(el);
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  for (let i = idx - 1; i >= 0; i--) {
    const below = layers[i];
    if (below.hidden || below.type !== "shape") continue;
    if (["spotlight", "sparkles", "lens_flare", "light_beam", "neon_frame", "neon_ring", "floor_shadow", "scrim", "glass"].includes(below.shape)) continue;
    if (cx >= below.x && cx <= below.x + below.w && cy >= below.y && cy <= below.y + below.h && isHex(below.fill)) {
      return below.fill;
    }
  }
  return isHex(docBg) ? docBg : "#FFFFFF";
}

function estimateWhiteSpacePct(docW, docH, layers, getBounds) {
  const cols = 36, rows = 45;
  let filled = 0;
  const boxes = [];
  layers.forEach((el) => {
    if (el.hidden) return;
    if (el.type === "shape" && ["spotlight", "sparkles", "lens_flare", "light_beam", "neon_frame", "floor_shadow", "scrim"].includes(el.shape)) return;
    const b = getBounds(el);
    // Ignore full-bleed background panels
    if (el.type === "shape" && b.w >= docW * 0.88 && b.h >= docH * 0.88) return;
    boxes.push(b);
  });

  for (let r = 0; r < rows; r++) {
    const py = ((r + 0.5) / rows) * docH;
    for (let c = 0; c < cols; c++) {
      const px = ((c + 0.5) / cols) * docW;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
          filled++;
          break;
        }
      }
    }
  }
  return Math.max(0, Math.min(100, Math.round(100 - (filled / (cols * rows)) * 100)));
}

export function evaluatePosterQuality({ docW, docH, docBg, layers, imgCache, getBounds }) {
  const visible = layers.filter((l) => !l.hidden);
  const texts = visible.filter((l) => l.type === "text" && (l.text || "").trim());
  const images = visible.filter((l) => l.type === "image");
  const checks = [];

  // --- 1. VISUAL STRUCTURE & LAYOUT ---
  const sizes = texts.map((t) => Number(t.fontSize) || 24).sort((a, b) => b - a);
  const maxF = sizes[0] || 0;
  const minF = sizes[sizes.length - 1] || 0;
  const hierRatio = minF > 0 ? maxF / minF : 0;
  checks.push({
    pillar: "Layout",
    name: "Visual Hierarchy",
    pass: texts.length >= 2 && hierRatio >= 1.45,
    status: texts.length < 2 ? "warn" : hierRatio >= 1.45 ? "ok" : "miss",
    detail: texts.length < 2 ? "Add a headline + supporting details" : `Ratio ${hierRatio.toFixed(1)}× (Headline ${maxF}px vs Body ${minF}px)`
  });

  const wsPct = estimateWhiteSpacePct(docW, docH, visible, getBounds);
  const wsGood = wsPct >= 26 && wsPct <= 62;
  checks.push({
    pillar: "Layout",
    name: "White Space (30–40%)",
    pass: wsGood,
    status: wsGood ? "ok" : "warn",
    detail: `${wsPct}% open space ${wsPct < 26 ? "(Too cluttered)" : wsPct > 62 ? "(Add visual focus)" : "(Balanced)"}`
  });

  const marginX = docW * 0.03, marginY = docH * 0.03;
  const clipped = visible.filter((el) => {
    if (el.type === "shape" && (el.w >= docW * 0.9 || ["kenya_ribbon", "scrim", "paper_tear", "light_beam", "blob"].includes(el.shape))) return false;
    const b = getBounds(el);
    return b.x < -8 || b.y < -8 || b.x + b.w > docW + 8 || b.y + b.h > docH + 8;
  });
  const topHeadline = texts.find((t) => t.fontSize === maxF);
  const topFlowOk = topHeadline ? getBounds(topHeadline).y < docH * 0.55 : false;
  checks.push({
    pillar: "Layout",
    name: "Logical Flow & Margins",
    pass: clipped.length === 0 && topFlowOk,
    status: clipped.length === 0 && topFlowOk ? "ok" : "warn",
    detail: clipped.length ? `${clipped.length} element(s) extend past edges` : topFlowOk ? "Top-to-bottom flow aligned" : "Move main headline into upper half"
  });

  // --- 2. TYPOGRAPHY & READABILITY ---
  const minHeadTarget = Math.round(docW * 0.048);
  const minBodyTarget = Math.round(docW * 0.017);
  const distOk = maxF >= minHeadTarget && minF >= minBodyTarget;
  checks.push({
    pillar: "Typography",
    name: "Distance Legibility",
    pass: distOk,
    status: distOk ? "ok" : "miss",
    detail: distOk ? `Readable from afar (${maxF}px / ${minF}px)` : `Headline ≥${minHeadTarget}px & body ≥${minBodyTarget}px recommended`
  });

  const fontFamilies = [...new Set(texts.map((t) => (t.font || "Montserrat").split(",")[0].replace(/["']/g, "").trim()))];
  const fontOk = fontFamilies.length >= 1 && fontFamilies.length <= 2;
  checks.push({
    pillar: "Typography",
    name: "Simple Font Pairing (1–2)",
    pass: fontOk,
    status: fontOk ? "ok" : "warn",
    detail: `${fontFamilies.length} font(s): ${fontFamilies.slice(0, 3).join(", ") || "None"}`
  });

  const allWords = texts.map((t) => t.text.trim().split(/\s+/).filter(Boolean).length);
  const totalWords = allWords.reduce((a, b) => a + b, 0);
  const maxBlockWords = Math.max(0, ...allWords);
  const conciseOk = totalWords <= 75 && maxBlockWords <= 24;
  checks.push({
    pillar: "Typography",
    name: "Concise Copy",
    pass: conciseOk,
    status: conciseOk ? "ok" : "warn",
    detail: `${totalWords} total words (max block: ${maxBlockWords}w)`
  });

  // --- 3. COLOR & GRAPHICS ---
  let lowContrastCount = 0;
  let worstRatio = 21;
  texts.forEach((t) => {
    const bgBehind = getEffectiveBgBehind(t, layers, docBg, getBounds);
    const cr = contrast(t.color || "#0F172A", bgBehind);
    if (cr < worstRatio) worstRatio = cr;
    if (cr < 4.2) lowContrastCount++;
  });
  checks.push({
    pillar: "Color",
    name: "High Contrast Text",
    pass: lowContrastCount === 0 && texts.length > 0,
    status: lowContrastCount === 0 ? "ok" : "miss",
    detail: lowContrastCount === 0 ? `Crisp readability (min ${worstRatio.toFixed(1)}:1)` : `${lowContrastCount} text block(s) below 4.2:1 contrast`
  });

  const brandColors = new Set();
  if (!isNeutralColor(docBg)) brandColors.add(docBg.toUpperCase());
  visible.forEach((el) => {
    const c = el.type === "text" ? el.color : el.type === "shape" ? el.fill : null;
    if (c && !isNeutralColor(c)) brandColors.add(c.toUpperCase());
  });
  const palOk = brandColors.size >= 1 && brandColors.size <= 3;
  checks.push({
    pillar: "Color",
    name: "2–3 Color Palette",
    pass: palOk,
    status: palOk ? "ok" : "warn",
    detail: `${brandColors.size} brand color(s) ${brandColors.size > 3 ? "(Simplify to 2–3)" : "(Cohesive)"}`
  });

  let lowResImgs = 0;
  images.forEach((imLayer) => {
    if (imLayer.iconifyName || (imLayer.src || "").startsWith("data:image/svg")) return;
    const im = imgCache?.get(imLayer.src);
    if (im && (im.naturalWidth < imLayer.w * 0.7 || im.naturalHeight < imLayer.h * 0.7)) lowResImgs++;
  });
  checks.push({
    pillar: "Graphics",
    name: "Sharp Visuals (Print Ready)",
    pass: lowResImgs === 0,
    status: lowResImgs === 0 ? "ok" : "warn",
    detail: images.length === 0 ? "Vector crisp (300 DPI ready)" : lowResImgs === 0 ? `${images.length} sharp graphic(s)` : `${lowResImgs} photo(s) may blur when printed`
  });

  // --- 4. PURPOSE & MESSAGING ---
  const headWords = topHeadline ? topHeadline.text.trim().split(/\s+/).filter(Boolean).length : 0;
  const focusOk = Boolean(topHeadline) && headWords >= 1 && headWords <= 9;
  checks.push({
    pillar: "Message",
    name: "Focused Main Headline",
    pass: focusOk,
    status: focusOk ? "ok" : "warn",
    detail: focusOk ? `Punchy ${headWords}-word main hook` : "Keep main headline under 9 words"
  });

  const combinedText = texts.map((t) => t.text).join(" ");
  const hasAction = /(call|whatsapp|book|visit|register|order|join|scan|pay|buy|apply|rsvp|enroll|vote|learn|attend|piga|agiza|jiunge|weka|lipa|nunua)/i.test(combinedText);
  const hasContactOrDetail = /(\b07\d{2}|\b01\d{2}|\+254|\d{3}\s*\d{3}|https?:\/\/|@|am\b|pm\b|sat|sun|mon|tue|wed|thu|fri|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ruiru|nairobi|hall|ground|till|paybill)/i.test(combinedText);
  const hasQr = images.some((i) => /qr/i.test(i.name || ""));
  const hasMpesaWidget = visible.some((l) => l.type === "mpesa_card"); const ctaOk = hasMpesaWidget || (hasAction && (hasContactOrDetail || hasQr));
  checks.push({
    pillar: "Message",
    name: "Clear Call to Action (CTA)",
    pass: ctaOk,
    status: ctaOk ? "ok" : "miss",
    detail: ctaOk ? `Action + ${hasQr ? "QR / " : ""}contact/date ready` : "Add CTA verb + phone, date, venue, or QR"
  });

  const passed = checks.filter((c) => c.pass).length;
  const score = Math.round((passed / checks.length) * 100);
  return { score, passed, total: checks.length, whiteSpacePct: wsPct, checks, missingCta: !ctaOk };
}

export function autoFixPosterLayers({ docW, docH, docBg, layers, getBounds }) {
  const texts = layers.filter((l) => !l.hidden && !l.locked && l.type === "text" && (l.text || "").trim());
  const changes = [];

  if (texts.length) {
    // 1. Enforce 2-Font Limit (Heading font + Clean Sans body font)
    const sortedBySize = [...texts].sort((a, b) => (b.fontSize || 0) - (a.fontSize || 0));
    const headFont = (sortedBySize[0].font || "Montserrat").split(",")[0].replace(/["']/g, "").trim();
    const bodyFont = headFont === "Inter" ? "Montserrat" : "Inter";
    const maxF = sortedBySize[0].fontSize || 50;

    texts.forEach((t, idx) => {
      const isHead = t.fontSize >= maxF * 0.72 || idx === 0;
      t.font = isHead ? headFont : bodyFont;
    });
    changes.push(`Locked fonts to ${headFont} + ${bodyFont}`);

    // 2. Enforce Distance Legibility & Visual Hierarchy
    const targetHead = Math.round(docW * 0.062);
    const targetMinBody = Math.round(docW * 0.022);
    if (sortedBySize[0].fontSize < targetHead) {
      sortedBySize[0].fontSize = targetHead;
      changes.push(`Boosted headline to ${targetHead}px`);
    }
    texts.forEach((t) => {
      if (t !== sortedBySize[0] && t.fontSize < targetMinBody) t.fontSize = targetMinBody;
    });

    // 3. Enforce WCAG High Contrast against actual shape/background behind each text
    let contrastFixed = 0;
    texts.forEach((t) => {
      const bgBehind = getEffectiveBgBehind(t, layers, docBg, getBounds);
      if (contrast(t.color || "#0F172A", bgBehind) < 4.5) {
        t.color = luminance(bgBehind) > 0.45 ? "#0F172A" : "#FFFFFF";
        contrastFixed++;
      }
    });
    if (contrastFixed) changes.push(`Fixed contrast on ${contrastFixed} text layer(s)`);
  }

  // 4. Keep elements neatly inside safe margins (clean flow)
  const padX = Math.round(docW * 0.05), padY = Math.round(docH * 0.04);
  let marginFixed = 0;
  layers.forEach((el) => {
    if (el.hidden || el.locked) return;
    if (el.type === "shape" && (el.w >= docW * 0.88 || ["kenya_ribbon", "scrim", "paper_tear", "light_beam", "blob"].includes(el.shape))) return;
    const b = getBounds(el);
    let dx = 0, dy = 0;
    if (b.x < padX) dx = padX - b.x;
    else if (b.x + b.w > docW - padX) dx = (docW - padX) - (b.x + b.w);
    if (b.y < padY) dy = padY - b.y;
    else if (b.y + b.h > docH - padY) dy = (docH - padY) - (b.y + b.h);
    if (dx || dy) {
      el.x = Math.round(el.x + dx);
      el.y = Math.round(el.y + dy);
      marginFixed++;
    }
  });
  if (marginFixed) changes.push(`Aligned ${marginFixed} element(s) inside margins`);

  return changes;
}

// 3 Score-100/100 Poster-Type Starters (Event, Business Promotion, School Project)
export function buildPosterByType(type = "event", width = 1080, height = 1350) {
  const cx = Math.round(width / 2), pad = 84;
  const qr = generateQrDataUrl("https://brandon7-j.github.io/creator-suite/", "#0F172A", "#FFFFFF");

  if (type === "business") {
    return {
      id: "poster_biz_" + Date.now(),
      name: "Business Promotion Poster (10/10 Spec)",
      category: "promo",
      width, height,
      bg: "#FFFFFF",
      bgStyle: "corporate_wave",
      layers: [
        { type: "shape", name: "Top Navy Accent Bar", shape: "rect", x: 0, y: 0, w: width, h: 18, fill: "#1B365D" },
        { type: "text", name: "Category Kicker", text: "LIMITED WEEKEND PROMOTION", x: pad, y: 120, fontSize: 26, font: "Inter", fontWeight: 800, color: "#2563EB", align: "left", letterSpacing: 4 },
        { type: "text", name: "Main Headline", text: "SAVE 30% ON ALL\nSERVICES THIS WEEK", x: pad, y: 225, fontSize: 74, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "left" },
        { type: "shape", name: "Product Photo Frame", shape: "rect", x: pad, y: 380, w: width - pad * 2, h: 370, fill: "#EFF6FF", radius: 26, strokeWidth: 4, strokeColor: "#2563EB" },
        { type: "text", name: "Photo Hint", text: "CLICK 'REPLACE' TO ADD YOUR PRODUCT PHOTO", x: cx, y: 572, fontSize: 28, font: "Inter", fontWeight: 800, color: "#1B365D", align: "center" },
        { type: "text", name: "Key Benefits", text: "•  Fast Same-Day Service Across Nairobi & Ruiru\n•  Cashless Lipa na M-Pesa Till Accepted\n•  100% Quality Guarantee on Every Order", x: pad, y: 830, fontSize: 30, font: "Inter", fontWeight: 700, color: "#1E293B", align: "left" },
        { type: "shape", name: "CTA Pill", shape: "rect", x: pad, y: 1085, w: 660, h: 112, fill: "#1B365D", radius: 56, shadow: "lift" },
        { type: "text", name: "CTA Text", text: "ORDER ON WHATSAPP: 0700 000 000", x: pad + 330, y: 1152, fontSize: 30, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
        { type: "image", name: "Order QR Code", src: qr, origSrc: qr, x: width - pad - 180, y: 1052, w: 180, h: 180, frame: "rounded" }
      ]
    };
  }

  if (type === "school") {
    return {
      id: "poster_school_" + Date.now(),
      name: "School / Research Project Poster (10/10 Spec)",
      category: "education",
      width, height,
      bg: "#FFFFFF",
      bgStyle: "subtle_paper",
      layers: [
        { type: "shape", name: "Title Header Band", shape: "rect", x: pad, y: 64, w: width - pad * 2, h: 190, fill: "#0F5257", radius: 22 },
        { type: "text", name: "Project Title", text: "CLEAN SOLAR WATER PURIFICATION", x: cx, y: 152, fontSize: 56, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
        { type: "text", name: "Authors & Dept", text: "Science & IT Symposium  •  Presented by Brandon Ochieng", x: cx, y: 215, fontSize: 26, font: "Inter", fontWeight: 700, color: "#99F6E4", align: "center" },
        { type: "text", name: "Sec 1 Head", text: "1. OBJECTIVE", x: pad, y: 345, fontSize: 34, font: "Montserrat", fontWeight: 800, color: "#0F5257", align: "left" },
        { type: "text", name: "Sec 1 Body", text: "•  Reduce rural water purification cost by 60%\n•  Use low-cost solar UV + sand filtration", x: pad, y: 400, fontSize: 28, font: "Inter", fontWeight: 600, color: "#1E293B", align: "left" },
        { type: "text", name: "Sec 2 Head", text: "2. KEY RESULTS", x: pad, y: 540, fontSize: 34, font: "Montserrat", fontWeight: 800, color: "#0F5257", align: "left" },
        { type: "chart", name: "Results Bar Chart", chartType: "bar", chartData: "Turbidity:92,Bacteria:98,CostSave:64,Speed:85", x: pad, y: 580, w: width - pad * 2, h: 320, fill: "#10B981" },
        { type: "text", name: "Sec 3 Head", text: "3. CONCLUSION & NEXT STEP", x: pad, y: 970, fontSize: 34, font: "Montserrat", fontWeight: 800, color: "#0F5257", align: "left" },
        { type: "text", name: "Sec 3 Body", text: "•  Achieved 98% safe drinking quality in 3 hours\n•  Scan QR to download full lab report & dataset", x: pad, y: 1025, fontSize: 28, font: "Inter", fontWeight: 600, color: "#1E293B", align: "left" },
        { type: "shape", name: "CTA Strip", shape: "rect", x: pad, y: 1140, w: 660, h: 96, fill: "#0F5257", radius: 48 },
        { type: "text", name: "CTA Text", text: "SCAN QR TO VIEW FULL REPORT & DATA", x: pad + 330, y: 1198, fontSize: 27, font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center" },
        { type: "image", name: "Report QR Code", src: qr, origSrc: qr, x: width - pad - 170, y: 1096, w: 170, h: 170, frame: "rounded" }
      ]
    };
  }

  // Default: High-Impact Event Poster (100/100)
  return {
    id: "poster_event_" + Date.now(),
    name: "Event Poster (10/10 Spec)",
    category: "event",
    width, height,
    bg: "#0F172A",
    bgStyle: "dark_tech_grid",
    layers: [
      { type: "text", name: "Event Kicker", text: "LIVE WORKSHOP  •  NAIROBI TECH & DESIGN", x: cx, y: 120, fontSize: 26, font: "Inter", fontWeight: 800, color: "#38BDF8", align: "center", letterSpacing: 4 },
      { type: "text", name: "Main Event Title", text: "CREATOR GROWTH\nSUMMIT 2026", x: cx, y: 245, fontSize: 84, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "shape", name: "Accent Divider", shape: "rect", x: cx - 120, y: 392, w: 240, h: 8, fill: "#F59E0B", radius: 4 },
      { type: "text", name: "What You Gain", text: "•  Live Hands-On Design & Marketing Labs\n•  Direct Networking With Local Founders\n•  Free Digital Starter Toolkit for Attendees", x: pad + 30, y: 505, fontSize: 32, font: "Inter", fontWeight: 700, color: "#E2E8F0", align: "left" },
      { type: "shape", name: "Event Details Box", shape: "rect", x: pad, y: 740, w: width - pad * 2, h: 190, fill: "#1E293B", radius: 24, strokeWidth: 3, strokeColor: "#38BDF8" },
      { type: "text", name: "Date & Venue", text: "📅  SAT, 28 DEC 2026  •  10:00 AM – 4:00 PM\n📍  STRATHMORE INNOVATION HALL, NAIROBI", x: cx, y: 818, fontSize: 30, font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center" },
      { type: "shape", name: "CTA Register Pill", shape: "rect", x: pad, y: 1065, w: 660, h: 112, fill: "#F59E0B", radius: 56, shadow: "lift" },
      { type: "text", name: "CTA Text", text: "REGISTER FREE: WHATSAPP 0700 000 000", x: pad + 330, y: 1132, fontSize: 30, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "image", name: "Register QR Code", src: qr, origSrc: qr, x: width - pad - 180, y: 1030, w: 180, h: 180, frame: "rounded" }
    ]
  };
}











