import { generateQrDataUrl } from "./designTemplates.js?v=54";

const isHex = (h) => /^#[0-9a-f]{6}$/i.test(h || "");

const POSTER_TYPOS = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bmanagment\b/gi, "management"],
  [/\bexperiance\b/gi, "experience"], [/\bproffesional\b/gi, "professional"],
  [/\bsucessful\b/gi, "successful"], [/\bbussiness\b/gi, "business"],
  [/\bservies\b/gi, "services"], [/\bavailabe\b/gi, "available"],
  [/\bdiscoun\b/gi, "discount"], [/\bcontac\b/gi, "contact"],
  [/\bdelievery\b/gi, "delivery"], [/\boppening\b/gi, "opening"],
  [/\bregistraton\b/gi, "registration"], [/\binvitaton\b/gi, "invitation"],
  [/\b(\w+)\s+\1\b/gi, "$1"], [/\s+,/g, ","], [/\s+\./g, "."], [/[ \t]{2,}/g, " "]
];

const POSTER_FILLERS = [
  [/\bin order to\b/gi, "to"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bat this point in time\b/gi, "now"],
  [/\bfor more information please\b/gi, "Info:"],
  [/\bwe are pleased to announce that\b/gi, ""]
];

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
    if (el.type === "shape" && b.w >= docW * 0.88 && b.h >= docH * 0.88) return;
    boxes.push(b);
  });
  for (let r = 0; r < rows; r++) {
    const py = ((r + 0.5) / rows) * docH;
    for (let c = 0; c < cols; c++) {
      const px = ((c + 0.5) / cols) * docW;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) { filled++; break; }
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

  const sortedTexts = [...texts].sort((a, b) => (Number(b.fontSize) || 24) - (Number(a.fontSize) || 24));
  const topHeadline = sortedTexts[0] || null;
  const smallestText = sortedTexts[sortedTexts.length - 1] || null;
  const maxF = topHeadline ? (Number(topHeadline.fontSize) || 24) : 0;
  const minF = smallestText ? (Number(smallestText.fontSize) || 24) : 0;

  // --- 1. VISUAL STRUCTURE & LAYOUT ---
  const hierRatio = minF > 0 ? maxF / minF : 0;
  checks.push({
    id: "p_hierarchy", pillar: "Layout", name: "Visual Hierarchy",
    pass: texts.length >= 2 && hierRatio >= 1.45,
    status: texts.length < 2 ? "warn" : hierRatio >= 1.45 ? "ok" : "miss",
    detail: texts.length < 2 ? "Add a headline + supporting details" : `Ratio ${hierRatio.toFixed(1)}× (Headline ${maxF}px vs Body ${minF}px)`,
    targetId: topHeadline?.id || null
  });

  const wsPct = estimateWhiteSpacePct(docW, docH, visible, getBounds);
  const wsGood = wsPct >= 26 && wsPct <= 62;
  checks.push({
    id: "p_whitespace", pillar: "Layout", name: "White Space (30–40%)",
    pass: wsGood,
    status: wsGood ? "ok" : "warn",
    detail: `${wsPct}% open space ${wsPct < 26 ? "(Too cluttered)" : wsPct > 62 ? "(Add visual focus)" : "(Balanced)"}`,
    targetId: null
  });

  const clipped = visible.filter((el) => {
    if (el.type === "shape" && (el.w >= docW * 0.9 || ["kenya_ribbon", "scrim", "paper_tear", "light_beam", "blob"].includes(el.shape))) return false;
    const b = getBounds(el);
    return b.x < -8 || b.y < -8 || b.x + b.w > docW + 8 || b.y + b.h > docH + 8;
  });
  const topFlowOk = topHeadline ? getBounds(topHeadline).y < docH * 0.55 : false;
  checks.push({
    id: "p_flow", pillar: "Layout", name: "Logical Flow & Margins",
    pass: clipped.length === 0 && topFlowOk,
    status: clipped.length === 0 && topFlowOk ? "ok" : "warn",
    detail: clipped.length ? `${clipped.length} element(s) extend past edges` : topFlowOk ? "Top-to-bottom flow aligned" : "Move main headline into upper half",
    targetId: clipped[0]?.id || topHeadline?.id || null
  });

  // --- 2. TYPOGRAPHY & READABILITY ---
  const minHeadTarget = Math.round(docW * 0.048);
  const minBodyTarget = Math.round(docW * 0.017);
  const tinyText = texts.find((t) => (Number(t.fontSize) || 24) < minBodyTarget);
  const distOk = maxF >= minHeadTarget && !tinyText;
  checks.push({
    id: "p_legibility", pillar: "Typography", name: "Distance Legibility",
    pass: distOk,
    status: distOk ? "ok" : "miss",
    detail: distOk ? `Readable from afar (${maxF}px / ${minF}px)` : `Headline ≥${minHeadTarget}px & body ≥${minBodyTarget}px recommended`,
    targetId: maxF < minHeadTarget ? topHeadline?.id : tinyText?.id || null
  });

  const fontFamilies = [...new Set(texts.map((t) => (t.font || "Montserrat").split(",")[0].replace(/["']/g, "").trim()))];
  const fontOk = fontFamilies.length >= 1 && fontFamilies.length <= 2;
  checks.push({
    id: "p_fonts", pillar: "Typography", name: "Simple Font Pairing (1–2)",
    pass: fontOk,
    status: fontOk ? "ok" : "warn",
    detail: `${fontFamilies.length} font(s): ${fontFamilies.slice(0, 3).join(", ") || "None"}`,
    targetId: texts.find((t) => t.font !== topHeadline?.font)?.id || topHeadline?.id || null
  });

  const wordyLayer = texts.find((t) => t.text.trim().split(/\s+/).filter(Boolean).length > 24);
  const totalWords = texts.reduce((sum, t) => sum + t.text.trim().split(/\s+/).filter(Boolean).length, 0);
  const maxBlockWords = Math.max(0, ...texts.map((t) => t.text.trim().split(/\s+/).filter(Boolean).length));
  const conciseOk = totalWords <= 75 && !wordyLayer;
  checks.push({
    id: "p_concise", pillar: "Typography", name: "Concise Copy",
    pass: conciseOk,
    status: conciseOk ? "ok" : "warn",
    detail: `${totalWords} total words (max block: ${maxBlockWords}w)`,
    targetId: wordyLayer?.id || topHeadline?.id || null
  });

  let typoLayer = null, typoSample = "";
  for (const t of texts) {
    for (const [rx] of POSTER_TYPOS) {
      const m = t.text.match(rx);
      if (m) { typoLayer = t; typoSample = m[0].trim() || "double space"; break; }
    }
    if (typoLayer) break;
  }
  checks.push({
    id: "p_typos", pillar: "Typography", name: "Zero Typos & Spacing",
    pass: !typoLayer,
    status: typoLayer ? "miss" : "ok",
    detail: typoLayer ? `Found "${typoSample}" in "${typoLayer.name}"` : "Clean spelling & punctuation",
    targetId: typoLayer?.id || null
  });

  // --- 3. COLOR & GRAPHICS ---
  let lowContrastCount = 0, worstRatio = 21, lowContrastLayer = null;
  texts.forEach((t) => {
    const bgBehind = getEffectiveBgBehind(t, layers, docBg, getBounds);
    const cr = contrast(t.color || "#0F172A", bgBehind);
    if (cr < worstRatio) worstRatio = cr;
    if (cr < 4.2) { lowContrastCount++; if (!lowContrastLayer) lowContrastLayer = t; }
  });
  checks.push({
    id: "p_contrast", pillar: "Color", name: "High Contrast Text",
    pass: lowContrastCount === 0 && texts.length > 0,
    status: lowContrastCount === 0 ? "ok" : "miss",
    detail: lowContrastCount === 0 ? `Crisp readability (min ${worstRatio.toFixed(1)}:1)` : `${lowContrastCount} text block(s) below 4.2:1 contrast`,
    targetId: lowContrastLayer?.id || null
  });

  const brandColors = new Set();
  if (!isNeutralColor(docBg)) brandColors.add(docBg.toUpperCase());
  visible.forEach((el) => {
    const c = el.type === "text" ? el.color : el.type === "shape" ? el.fill : null;
    if (c && !isNeutralColor(c)) brandColors.add(c.toUpperCase());
  });
  const palOk = brandColors.size >= 1 && brandColors.size <= 3;
  checks.push({
    id: "p_palette", pillar: "Color", name: "2–3 Color Palette",
    pass: palOk,
    status: palOk ? "ok" : "warn",
    detail: `${brandColors.size} brand color(s) ${brandColors.size > 3 ? "(Simplify to 2–3)" : "(Cohesive)"}`,
    targetId: null
  });

  let lowResImgs = 0, lowResLayer = null;
  images.forEach((imLayer) => {
    if (imLayer.iconifyName || (imLayer.src || "").startsWith("data:image/svg")) return;
    const im = imgCache?.get(imLayer.src);
    if (im && (im.naturalWidth < imLayer.w * 0.7 || im.naturalHeight < imLayer.h * 0.7)) {
      lowResImgs++;
      if (!lowResLayer) lowResLayer = imLayer;
    }
  });
  checks.push({
    id: "p_sharp", pillar: "Graphics", name: "Sharp Visuals (Print Ready)",
    pass: lowResImgs === 0,
    status: lowResImgs === 0 ? "ok" : "warn",
    detail: images.length === 0 ? "Vector crisp (300 DPI ready)" : lowResImgs === 0 ? `${images.length} sharp graphic(s)` : `${lowResImgs} photo(s) may blur when printed`,
    targetId: lowResLayer?.id || null
  });

  // --- 4. PURPOSE & MESSAGING ---
  const headWords = topHeadline ? topHeadline.text.trim().split(/\s+/).filter(Boolean).length : 0;
  const focusOk = Boolean(topHeadline) && headWords >= 1 && headWords <= 9;
  checks.push({
    id: "p_headline", pillar: "Message", name: "Focused Main Headline",
    pass: focusOk,
    status: focusOk ? "ok" : "warn",
    detail: focusOk ? `Punchy ${headWords}-word main hook` : "Keep main headline under 9 words",
    targetId: topHeadline?.id || null
  });

  const combinedText = texts.map((t) => t.text).join(" ");
  const hasAction = /(call|whatsapp|book|visit|register|order|join|scan|pay|buy|apply|rsvp|enroll|vote|learn|attend|piga|agiza|jiunge|weka|lipa|nunua)/i.test(combinedText);
  const hasContactOrDetail = /(\b07\d{2}|\b01\d{2}|\+254|\d{3}\s*\d{3}|https?:\/\/|@|am\b|pm\b|sat|sun|mon|tue|wed|thu|fri|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ruiru|nairobi|hall|ground|till|paybill)/i.test(combinedText);
  const hasQr = images.some((i) => /qr/i.test(i.name || ""));
  const hasMpesaWidget = visible.some((l) => l.type === "mpesa_card");
  const ctaOk = hasMpesaWidget || (hasAction && (hasContactOrDetail || hasQr));
  checks.push({
    id: "p_cta", pillar: "Message", name: "Clear Call to Action (CTA)",
    pass: ctaOk,
    status: ctaOk ? "ok" : "miss",
    detail: ctaOk ? `Action + ${hasQr ? "QR / " : ""}contact/date ready` : "Add CTA verb + phone, date, venue, or QR",
    targetId: null
  });

  const glowLayers = visible.filter((l) => l.isGlowStyle);
  if (glowLayers.length > 0) {
    const glowOk = glowLayers.length <= 3;
    checks.push({
      id: "p_glow_limit", pillar: "Clarity", name: "2–3 Glow Styles Max",
      pass: glowOk,
      status: glowOk ? "ok" : "warn",
      detail: glowOk ? `${glowLayers.length}/3 glow style(s) — clean & readable` : `${glowLayers.length} glow styles stacked — trim to 2–3 so digits stay sharp`,
      targetId: glowLayers[glowLayers.length - 1]?.id || null
    });
  }

  const passed = checks.filter((c) => c.pass).length;
  const score = Math.round((passed / checks.length) * 100);
  return { score, passed, total: checks.length, whiteSpacePct: wsPct, checks, missingCta: !ctaOk };
}

// Click-to-Fix a SINGLE poster rule directly on the canvas
export function autoFixSinglePosterRule({ ruleId, docW, docH, docBg, layers, imgCache, getBounds, addCtaFn, upscaleLayerFn }) {
  const texts = layers.filter((l) => !l.hidden && !l.locked && l.type === "text" && (l.text || "").trim());
  const sortedTexts = [...texts].sort((a, b) => (Number(b.fontSize) || 24) - (Number(a.fontSize) || 24));
  const topHead = sortedTexts[0] || null;
  const changes = [];

  if (ruleId === "p_hierarchy") {
    if (topHead) {
      const targetHead = Math.max(Math.round(docW * 0.068), Number(topHead.fontSize) || 56);
      topHead.fontSize = Math.min(180, targetHead);
      topHead.fontWeight = 900;
      sortedTexts.slice(1).forEach((t) => {
        if (t.fontSize > topHead.fontSize * 0.62) t.fontSize = Math.max(Math.round(docW * 0.024), Math.round(topHead.fontSize * 0.50));
      });
      changes.push(`Enforced hierarchy (Headline ${topHead.fontSize}px > supporting text)`);
    }
  } else if (ruleId === "p_whitespace") {
    const ws = estimateWhiteSpacePct(docW, docH, layers.filter((l) => !l.hidden), getBounds);
    const factor = ws < 26 ? 0.88 : ws > 62 ? 1.12 : 1;
    if (factor !== 1) {
      layers.forEach((el) => {
        if (el.hidden || el.locked) return;
        if (el.type === "shape" && el.w >= docW * 0.88) return;
        if (el.type === "text") {
          el.fontSize = Math.max(18, Math.min(200, Math.round(el.fontSize * factor)));
        } else {
          const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
          el.w = Math.max(36, Math.round(el.w * factor));
          el.h = Math.max(24, Math.round(el.h * factor));
          el.x = Math.round(cx - el.w / 2);
          el.y = Math.round(cy - el.h / 2);
        }
      });
      changes.push(ws < 26 ? "Scaled elements gently to open 30–40% breathing space" : "Enlarged focal elements to balance empty space");
    }
  } else if (ruleId === "p_flow") {
    const padX = Math.round(docW * 0.05), padY = Math.round(docH * 0.045);
    let moved = 0;
    layers.forEach((el) => {
      if (el.hidden || el.locked) return;
      if (el.type === "shape" && (el.w >= docW * 0.88 || ["kenya_ribbon", "scrim", "paper_tear", "light_beam", "blob"].includes(el.shape))) return;
      const b = getBounds(el);
      let dx = 0, dy = 0;
      if (b.x < padX) dx = padX - b.x;
      else if (b.x + b.w > docW - padX) dx = (docW - padX) - (b.x + b.w);
      if (b.y < padY) dy = padY - b.y;
      else if (b.y + b.h > docH - padY) dy = (docH - padY) - (b.y + b.h);
      if (dx || dy) { el.x = Math.round(el.x + dx); el.y = Math.round(el.y + dy); moved++; }
    });
    if (topHead && getBounds(topHead).y >= docH * 0.55) {
      topHead.y = Math.round(docH * 0.18);
      moved++;
    }
    if (moved) changes.push(`Aligned ${moved} element(s) inside safe margins & top-to-bottom flow`);
  } else if (ruleId === "p_legibility") {
    const minH = Math.round(docW * 0.062);
    const minB = Math.round(docW * 0.022);
    if (topHead && topHead.fontSize < minH) { topHead.fontSize = minH; changes.push(`Boosted headline to ${minH}px`); }
    let bumped = 0;
    texts.forEach((t) => {
      if (t !== topHead && t.fontSize < minB) { t.fontSize = minB; bumped++; }
    });
    if (bumped) changes.push(`Boosted ${bumped} small text block(s) to ≥${minB}px`);
  } else if (ruleId === "p_fonts") {
    if (topHead) {
      const headFont = (topHead.font || "Montserrat").split(",")[0].replace(/["']/g, "").trim();
      const bodyFont = headFont === "Inter" ? "Montserrat" : "Inter";
      texts.forEach((t, i) => {
        t.font = (t.fontSize >= topHead.fontSize * 0.72 || i === 0) ? headFont : bodyFont;
      });
      changes.push(`Locked typography to 2 fonts (${headFont} + ${bodyFont})`);
    }
  } else if (ruleId === "p_concise") {
    let trimmed = 0;
    texts.forEach((t) => {
      let s = String(t.text || "");
      const orig = s;
      POSTER_FILLERS.forEach(([rx, rep]) => { s = s.replace(rx, rep); });
      s = s.replace(/[ \t]{2,}/g, " ").trim();
      // Wrap long single-line copy cleanly into short readable lines
      const words = s.split(/\s+/);
      if (words.length > 24) {
        s = words.slice(0, 22).join(" ") + "...";
      } else if (!s.includes("\n") && words.length >= 10) {
        const mid = Math.ceil(words.length / 2);
        s = words.slice(0, mid).join(" ") + "\n" + words.slice(mid).join(" ");
      }
      if (s !== orig) { t.text = s; trimmed++; }
    });
    if (trimmed) changes.push(`Tightened & formatted ${trimmed} wordy text block(s)`);
  } else if (ruleId === "p_typos") {
    let fixed = 0;
    texts.forEach((t) => {
      let s = String(t.text || "");
      const orig = s;
      POSTER_TYPOS.forEach(([rx, rep]) => { s = s.replace(rx, rep); });
      if (s !== orig) { t.text = s.trim(); fixed++; }
    });
    if (fixed) changes.push(`Fixed typos & spacing on ${fixed} text layer(s)`);
  } else if (ruleId === "p_contrast") {
    let fixed = 0;
    texts.forEach((t) => {
      const bgBehind = getEffectiveBgBehind(t, layers, docBg, getBounds);
      if (contrast(t.color || "#0F172A", bgBehind) < 4.5) {
        t.color = luminance(bgBehind) > 0.45 ? "#0F172A" : "#FFFFFF";
        fixed++;
      }
    });
    if (fixed) changes.push(`Fixed WCAG contrast on ${fixed} text layer(s)`);
  } else if (ruleId === "p_palette") {
    // Keep top 2 dominant brand colors and unify stray colors to them
    const counts = new Map();
    if (!isNeutralColor(docBg)) counts.set(docBg.toUpperCase(), 3);
    layers.filter((l) => !l.hidden).forEach((el) => {
      const c = el.type === "text" ? el.color : el.type === "shape" ? el.fill : null;
      if (c && !isNeutralColor(c)) counts.set(c.toUpperCase(), (counts.get(c.toUpperCase()) || 0) + 1);
    });
    const top2 = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c);
    if (top2.length) {
      let unified = 0;
      layers.forEach((el) => {
        if (el.hidden || el.locked) return;
        if (el.type === "shape" && el.fill && !isNeutralColor(el.fill) && !top2.includes(el.fill.toUpperCase())) {
          el.fill = top2[0]; unified++;
        } else if (el.type === "text" && el.color && !isNeutralColor(el.color) && !top2.includes(el.color.toUpperCase())) {
          const bgBehind = getEffectiveBgBehind(el, layers, docBg, getBounds);
          el.color = contrast(top2[1] || top2[0], bgBehind) >= 4.2 ? (top2[1] || top2[0]) : (luminance(bgBehind) > 0.45 ? "#0F172A" : "#FFFFFF");
          unified++;
        }
      });
      if (unified) changes.push(`Unified ${unified} layer(s) into a cohesive ${top2.length}-color palette`);
    }
  } else if (ruleId === "p_sharp") {
    const blurry = layers.find((l) => {
      if (l.hidden || l.type !== "image" || l.iconifyName || (l.src || "").startsWith("data:image/svg")) return false;
      const im = imgCache?.get(l.src);
      return im && (im.naturalWidth < l.w * 0.7 || im.naturalHeight < l.h * 0.7);
    });
    if (blurry && typeof upscaleLayerFn === "function") {
      upscaleLayerFn(blurry);
      changes.push(`Upscaled & sharpened "${blurry.name}" (2×)`);
    }
  } else if (ruleId === "p_headline") {
    if (topHead) {
      const words = topHead.text.trim().split(/\s+/);
      if (words.length > 9) {
        topHead.text = words.slice(0, 6).join(" ");
        changes.push("Tightened main headline to a punchy 6-word hook");
      }
    }
  } else if (ruleId === "p_glow_limit") {
    const activeGlows = layers.filter((l) => !l.hidden && l.isGlowStyle);
    let removed = 0;
    while (activeGlows.length > 3) {
      const extra = activeGlows.pop();
      const idx = layers.indexOf(extra);
      if (idx >= 0) { layers.splice(idx, 1); removed++; }
    }
    if (removed) changes.push(`Trimmed ${removed} extra glow style(s) so your digits stay razor-sharp`);
  } else if (ruleId === "p_cta") {
    if (typeof addCtaFn === "function") {
      addCtaFn();
      changes.push("Added high-contrast CTA pill & scannable QR code");
    }
  }

  return changes;
}

export function autoFixPosterLayers(opts) {
  const allChanges = [];
  ["p_typos", "p_fonts", "p_hierarchy", "p_legibility", "p_contrast", "p_flow", "p_concise"].forEach((ruleId) => {
    allChanges.push(...autoFixSinglePosterRule({ ...opts, ruleId }));
  });
  return allChanges;
}

export function buildPosterByType(type = "event", width = 1080, height = 1350) {
  const cx = Math.round(width / 2), pad = 84;
  const qr = generateQrDataUrl("https://brandon7-j.github.io/creator-suite/", "#0F172A", "#FFFFFF");

  if (type === "business") {
    return {
      id: "poster_biz_" + Date.now(), name: "Business Promotion Poster (10/10 Spec)", category: "promo",
      width, height, bg: "#FFFFFF", bgStyle: "corporate_wave",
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
      id: "poster_school_" + Date.now(), name: "School / Research Project Poster (10/10 Spec)", category: "education",
      width, height, bg: "#FFFFFF", bgStyle: "subtle_paper",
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

  return {
    id: "poster_event_" + Date.now(), name: "Event Poster (10/10 Spec)", category: "event",
    width, height, bg: "#0F172A", bgStyle: "dark_tech_grid",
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










