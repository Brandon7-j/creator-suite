import { loadEditableImageSrc } from "../utils/photoBridge.js?v=54";
import { generateQrDataUrl } from "../utils/designTemplates.js?v=54";
import { normalizeKePhone } from "../utils/mpesaCardWidget.js?v=54";
import { TOP_LANGUAGES, getLangMeta, translateTextOnline } from "../utils/multiLang.js?v=54";
import { saveWorkspace, loadWorkspace } from "../utils/studioStore.js?v=54";
import { translateTextBetweenEnSw } from "../utils/kiswahiliHelper.js?v=54";
import { CANVAS_BG_STYLES, drawCanvasBackground } from "../utils/pageThemes.js?v=54";
import { loadGoogleFontOnDemand } from "../utils/designTemplates.js?v=54";
import { LOCAL_BUSINESS_PRESETS, MPESA_CHROME_CHIPS, getWwwSearchLinks, generateCarouselDeckFromQuery, searchOnlineAssets } from "../utils/aiTemplateSearch.js?v=54";
import { knockOutSolidBg } from "../utils/designProTricks.js?v=54";
import { safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=54";
import { LINKEDIN_BG_COLORS, LINKEDIN_ACCENT_COLORS, LINKEDIN_CARD_COLORS } from "../utils/colorPalettes.js?v=54";

const DEFAULT_SLIDES = [
  { role: "cover", tag: "TECH & GROWTH SYSTEM", title: "7 Rules for High-Converting LinkedIn Carousels", body: "Stop wasting hours dragging text boxes. Swipe for the mobile-first 60-30-10 blueprint →", imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.9, note: "" },
  { role: "content", tag: "01 • FORMAT", title: "Design at 4:5 Portrait (1080×1350)", body: "Vertical slides occupy 25% more phone screen real estate on LinkedIn and Instagram feeds.", imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.9, note: "" },
  { role: "content", tag: "02 • SEAMLESS FLOW", title: "Use Bridge Elements Across Borders", body: "Arrows, waves, and split circles crossing the edge pull the reader naturally into the next swipe.", imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.9, note: "" },
  { role: "cta", tag: "NEXT STEP", title: "Want This Swipeable System?", body: "Save this post, follow @brandonochiengtech for daily tech workflows, and comment 'KIT'.", imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.9, note: "" }
];

const BUILTIN_KITS = [
  { id: "brandon_dark", name: "@brandonochiengtech Dark", bg: "#121212", card: "#1E293B", fg: "#F8FAFC", acc: "#06B6D4", font: "Space Grotesk", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" },
  { id: "dm_light", name: "Marketing Clean Light", bg: "#F8FAFC", card: "#EFF6FF", fg: "#0F172A", acc: "#2563EB", font: "Poppins", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" },
  { id: "mpesa_green", name: "Lipa na M-Pesa Green", bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#4ADE80", font: "Montserrat", author: "Ochieng's Tools", handle: "@brandonochiengtech", avatar: "" },
  { id: "li_navy", name: "LinkedIn Navy Emerald", bg: "#0F172A", card: "#1E293B", fg: "#F8FAFC", acc: "#10B981", font: "Plus Jakarta Sans", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" }
];

function makeGrainCanvas() {
  const g = document.createElement("canvas"); g.width = 180; g.height = 180;
  const gx = g.getContext("2d"), img = gx.createImageData(180, 180), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 28; }
  gx.putImageData(img, 0, 0); return g;
}

export function renderCarousel(root) {
  let activeSub = safeLoad("carouselSubTab", "studio");
  let slides = safeLoad("carouselSlides", DEFAULT_SLIDES).map((s, i, arr) => ({
    role: s.role || (i === 0 ? "cover" : i === arr.length - 1 ? "cta" : "content"),
    tag: s.tag ?? (i === 0 ? "SWIPE GUIDE" : `0${i} • INSIGHT`),
    title: s.title || "", body: s.body || "",
    imgSrc: s.imgSrc || "", imgFlipH: Boolean(s.imgFlipH), imgFlipV: Boolean(s.imgFlipV),
    imgOp: s.imgOp ?? 0.92, note: s.note || ""
  }));
  let brand = {
    bg: "#121212", card: "#1E293B", fg: "#F8FAFC", acc: "#06B6D4", font: "Space Grotesk",
    author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "",
    aspect: "1080x1350", flow: "bridge", bgStyle: "dark_tech_grid", pad: 80, grain: true,
    ...safeLoad("carouselBrand", {})
  };
  let savedKits = safeLoad("carouselBrandKits", BUILTIN_KITS);
  let idx = 0, avatarImg = null, timerSec = 0, timerHandle = null, copiedSlideStyle = null, cHydrated = false, cSaveTimer = null, cLangMode = "en", cUndoStack = [], cRedoStack = [];
  const grainTile = makeGrainCanvas();
  const slideImgCache = new Map();

  function loadAvatar(url, cb) {
    if (!url) { avatarImg = null; cb?.(); return; }
    const im = new Image(); im.onload = () => { avatarImg = im; cb?.(); }; im.onerror = () => { avatarImg = null; cb?.(); }; im.src = url;
  }

  function getSlideImg(src, cb) {
    if (!src) return null;
    if (slideImgCache.has(src)) return slideImgCache.get(src);
    const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => { slideImgCache.set(src, im); cb?.(); };
    im.src = src;
    return null;
  }

  root.innerHTML = `
    <h2 class="page-title">2. 10/10 Carousel Studio (AI Online Search + Canva Controls)</h2>
    <p class="page-sub">Search online templates (e.g. Lipa na M-Pesa, Laundry), replace/flip/delete slide photos, preview animations, and export watermark-free PDFs.</p>

    <div class="subtabs" id="cTabs">
      <button class="subtab-btn" data-sub="studio">1. Studio & Canva Controls</button>
      <button class="subtab-btn" data-sub="aiSearch">2. AI Online Template & Photo Search</button>
      <button class="subtab-btn" data-sub="brandKit">3. Brand Kits (@brandonochiengtech)</button>
    </div>

    <!-- SUBTAB 1: STUDIO -->
    <div class="subpanel" data-panel="studio">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Format, Canvas Background & LinkedIn Colors</h3>
            <div class="row">
              <div style="flex:1;"><label>Aspect Ratio</label><select id="cAspect"><option value="1080x1350">4:5 Portrait (1080×1350)</option><option value="1080x1080">1:1 Square (1080×1080)</option></select></div>
              <div style="flex:1;"><label>Seamless Flow</label><select id="cFlow"><option value="bridge">Bridge Arrow Cue</option><option value="wave">Flowing Ribbon Wave</option><option value="circles">Split Border Circles</option><option value="clean">Minimal Clean</option></select></div>
            </div>
            <label>Recommended Canvas Background Style</label>
            <select id="cBgStyle">${CANVAS_BG_STYLES.map((b) => `<option value="${b.id}">${b.label}</option>`).join("")}</select>
            <div class="row">
              <div style="flex:1;"><label>Padding: <span id="cPadVal">80px</span></label><input type="range" id="cPad" min="56" max="120" step="4" value="80" /></div>
              <label style="display:flex;align-items:center;gap:6px;margin:14px 0 0;cursor:pointer;"><input type="checkbox" id="cGrainChk" checked style="width:auto;" /> Tactile Grain</label>
            </div>
            <label>60% Backgrounds</label><div id="liBgSwatches" class="swatch-row"></div>
            <label>10% Accents</label><div id="liAccSwatches" class="swatch-row"></div>
            <label>30% Cards</label><div id="liCardSwatches" class="swatch-row"></div>
            <div class="row" style="margin-top:10px;"><div id="quickKitBtns" style="display:flex;gap:6px;flex-wrap:wrap;"></div></div>
          </div>

          <div class="card">
            <h3>Slide Editor <span id="slideCounter" style="color:var(--muted);font-size:0.84rem;"></span></h3>
            <div class="row" style="margin-top:0;">
              <button class="btn-outline btn-sm" id="prevBtn">← Prev</button>
              <button class="btn-outline btn-sm" id="nextBtn">Next →</button>
              <button class="btn-outline btn-sm" id="dupBtn">⧉ Duplicate</button>
              <button class="btn-danger btn-sm" id="delBtn">🗑 Delete Slide</button>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Slide Role</label><select id="sRole"><option value="cover">Cover Hook</option><option value="content">Value Slide</option><option value="cta">Closing CTA</option></select></div>
              <div style="flex:1;"><label>Micro-Contrast Tag</label><input id="sTag" /></div>
            </div>
            <label>Headline</label><input id="sTitle" />
            <label>Body Copy <span id="wordGuard" style="float:right;"></span></label><textarea id="sBody"></textarea>
            <div class="row" style="margin-top:12px;">
              <button id="exportPdfBtn">Export LinkedIn PDF</button>
              <button id="exportPngBtn" class="btn-outline">Slide PNG</button>
              <button id="exportAllPngBtn" class="btn-outline">All PNGs</button>
              <button id="exportAllJpgBtn" class="btn-outline">All JPGs</button>
            </div>
            <p id="cStatus" style="font-size:0.8rem;color:var(--muted);margin-top:6px;">Ready — zero watermarks.</p>
          </div>
        </div>

        <!-- RIGHT LIVE PREVIEW WITH CANVA TOP & BOTTOM BARS -->
        <div class="card" style="position:sticky;top:16px;">
          <!-- Canva-Style Top Bar -->
          <div class="canva-topbar">
            <label style="margin:0;cursor:pointer;">
              <span class="btn-outline btn-sm" style="padding:5px 9px;border-radius:7px;display:inline-block;">⇄ Replace Photo</span>
              <input type="file" id="cSlidePhotoIn" accept="image/*" style="display:none;" />
            </label>
            <button id="cBgRmBtn" class="btn-outline btn-sm">BG Remover</button>
            <button id="cFlipHBtn" class="btn-outline btn-sm">Flip H</button>
            <button id="cFlipVBtn" class="btn-outline btn-sm">Flip V</button>
            <button id="cDelPhotoBtn" class="btn-danger btn-sm">🗑 Del Photo</button>
            <span class="canva-sep"></span>
            <button id="cAnimBtn" class="btn-outline btn-sm">✨ Animate</button>
            <button id="cCopyStyleBtn" class="btn-outline btn-sm">🖌 Copy Style</button>
            <button id="cPasteStyleBtn" class="btn-outline btn-sm">Paste</button>
            <select id="cLangSel" style="width:112px;padding:4px 6px;font-size:0.74rem;">${TOP_LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}</select><button id="cTranslateBtn" class="btn-outline btn-sm">🌍 Translate</button><button id="cMobileZoomBtn" class="btn-outline btn-sm">25% Check</button>
          </div>

          <canvas id="slideCanvas" width="1080" height="1350" style="max-width:390px;"></canvas>
          <div class="row" style="margin-top:8px;"><button id="addPageBtn" class="add-page-btn" style="flex:2;margin-top:0;">+ Add page</button><button id="addMpesaSlideBtn" class="btn-sm" style="flex:1;background:#00A651;color:#fff;" title="Insert Lipa na M-Pesa + WhatsApp Confirmation QR slide">💚 + M-Pesa Slide</button></div>

          <!-- Canva-Style Bottom Bar (Notes, Timer, Zoom, Pages) -->
          <div class="canva-bottombar">
            <div style="display:flex;gap:6px;align-items:center;">
              <button id="cNotesToggle" class="btn-outline btn-sm">📝 Notes</button>
              <button id="cTimerBtn" class="btn-outline btn-sm">⏱ Timer</button>
              <span id="cTimerTxt" style="color:var(--accent);font-weight:700;"></span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="range" id="cZoomRange" min="150" max="440" value="390" style="width:85px;" />
              <span id="cPagesTxt" style="font-weight:700;">Pages 1/4</span>
            </div>
          </div>
          <textarea id="cSlideNoteBox" style="display:none;margin-top:8px;min-height:60px;" placeholder="Speaker / slide notes for this page..."></textarea>

          <p style="font-size:0.74rem;color:var(--muted);margin:10px 0 4px;text-align:center;"><strong>Seamless Bridge Seam Check</strong> (Slide → Next)</p>
          <canvas id="seamCanvas" width="760" height="475" style="max-width:390px;border-radius:8px;"></canvas>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: AI ONLINE TEMPLATE & PHOTO SEARCH -->
    <div class="subpanel" data-panel="aiSearch">
      <div class="grid-2">
        <div class="card">
          <h3>🤖 AI Online Template & Photo Search</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Search online for templates & royalty-free images (e.g., <em>Lipa na M-Pesa</em>, <em>Laundry Services</em>, <em>Tech Tools</em>).</p>
          <div class="row" style="margin-top:0;">
            <input id="cAiQuery" value="Lipa na M-Pesa" placeholder="Search template or photo online..." style="flex:2;" />
            <button id="cAiSearchBtn">Search Online</button>
          </div>
          <div class="row">
            <select id="cLocalBizSel" style="width:auto;padding:5px 8px;font-size:0.76rem;font-weight:700;">
              <option value="">🇰🇪 All Matatu, Sacco & Local Business Decks (21)...</option>
              ${LOCAL_BUSINESS_PRESETS.map((p) => `<option value="${p.query}">${p.label}</option>`).join("")}
            </select>
            <button class="btn-outline btn-sm c-q-chip" data-q="Matatu Route & Fare Poster">Matatu</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Sacco Savings & Loans">Sacco</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Lipa na M-Pesa">Lipa na M-Pesa</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="M-Pesa Agent Float">M-Pesa Agent Float</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Kinyozi & Salon Price List">Kinyozi / Salon</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Prime 50x100 Real Estate Plots">Real Estate Plots</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Aqualine Laundry Services">Laundry Services</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Digital Marketing Tips">Digital Marketing</button>
            <button class="btn-outline btn-sm c-q-chip" data-q="Church Crusade Campaign">Crusade Campaign</button>
          </div>
          <div id="cAiDeckBox" style="margin-top:10px;"></div>
          <div id="cOnlineGrid" class="online-res-grid"></div>
        </div>
        <div class="card">
          <h3>Bulk Line-by-Line Importer</h3>
          <textarea id="bulkInput" style="min-height:200px;" placeholder="Headline 1 | Body 1&#10;Headline 2 | Body 2"></textarea>
          <div class="row"><button id="bulkBtn" class="btn-outline">Import Bulk Slides →</button></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: BRAND KITS -->
    <div class="subpanel" data-panel="brandKit">
      <div class="grid-2">
        <div class="card">
          <h3>One-Click Brand Kit Builder</h3>
          <div class="row">
            <div style="flex:1;"><label>60% Bg</label><input type="color" id="cBg" /></div>
            <div style="flex:1;"><label>30% Card</label><input type="color" id="cCard" /></div>
            <div style="flex:1;"><label>Text</label><input type="color" id="cText" /></div>
            <div style="flex:1;"><label>10% Accent</label><input type="color" id="cAcc" /></div>
          </div>
          <label>Font</label>
          <select id="cFont">
            <option value="Space Grotesk">Space Grotesk (Ochieng Dev Tech)</option>
            <option value="Poppins">Poppins (LinkedIn Recommended)</option>
            <option value="Plus Jakarta Sans">Plus Jakarta Sans (B2B)</option>
            <option value="Montserrat">Montserrat (Bold Authority)</option>
            <option value="Inter">Inter (Clean Mobile Sans)</option>
            <option value="Georgia, serif">Executive Serif</option>
          </select>
          <div class="row">
            <div style="flex:1;"><label>Creator Name</label><input id="cAuthor" /></div>
            <div style="flex:1;"><label>@Handle</label><input id="cBrand" /></div>
          </div>
          <label>Profile Photo / Logo</label>
          <div class="row"><input type="file" id="cAvatar" accept="image/*" style="flex:1;" /><button id="clearAvatarBtn" class="btn-outline btn-sm">Remove</button></div>
          <div class="row"><input id="kitNameInput" placeholder="New kit name..." style="flex:1;" /><button id="saveKitBtn">Save Kit</button></div>
          <div id="savedKitsList" style="margin-top:10px;"></div>
        </div>
        <div class="card">
          <h3>Ready-to-Use Brand Palettes</h3>
          <div class="list-item"><span><strong>@brandonochiengtech Dark:</strong> #121212 + #06B6D4 Cyan + Space Grotesk</span></div>
          <div class="list-item"><span><strong>Lipa na M-Pesa Green:</strong> #052E16 + #4ADE80 Green + Montserrat</span></div>
          <div class="list-item"><span><strong>Marketing Clean Light:</strong> #F8FAFC + #2563EB Blue + Poppins</span></div>
        </div>
      </div>
    </div>
  `;

  const mainCanvas = root.querySelector("#slideCanvas"), seamCanvas = root.querySelector("#seamCanvas");
  function switchSub(name) {
    activeSub = name; safeSave("carouselSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
    if (name === "studio") renderAllPreviews();
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  function renderLiSwatches() {
    const mk = (boxId, list, key, autoText = false) => {
      const box = root.querySelector(boxId); box.innerHTML = "";
      list.forEach((c) => {
        const b = document.createElement("button");
        b.className = "swatch-dot" + (c.hex.toLowerCase() === (brand[key] || "").toLowerCase() ? " active" : "");
        b.style.background = c.hex; b.title = `${c.name} (${c.hex})`;
        b.addEventListener("click", () => {
          brand[key] = c.hex;
          if (autoText) brand.fg = ["#F8FAFC", "#FAF8F5"].includes(c.hex) ? "#0F172A" : "#F8FAFC";
          syncBrandInputs(); renderLiSwatches(); renderAllPreviews();
        });
        box.appendChild(b);
      });
    };
    mk("#liBgSwatches", LINKEDIN_BG_COLORS, "bg", true);
    mk("#liAccSwatches", LINKEDIN_ACCENT_COLORS, "acc", false);
    mk("#liCardSwatches", LINKEDIN_CARD_COLORS, "card", false);
  }

  function breakLines(ctx, text, maxW) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean), lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawAutoFit(ctx, text, x, startY, maxW, maxH, maxF, minF, weight, fontFam, align = "left") {
    let size = maxF, lines = [];
    const fam = fontFam.includes(",") ? fontFam : `"${fontFam}", system-ui, sans-serif`;
    while (size >= minF) { ctx.font = `${weight} ${size}px ${fam}`; lines = breakLines(ctx, text, maxW); if (lines.length * (size * 1.28) <= maxH) break; size -= 4; }
    const lh = Math.round(size * 1.28); ctx.textAlign = align;
    let y = startY;
    for (const l of lines) { if (y > startY + maxH) break; ctx.fillText(l, x, y); y += lh; }
    ctx.textAlign = "left"; return y;
  }

  function drawSlideToCanvas(target, i, animAlpha = 1, animShiftY = 0) {
    const [W, H] = (brand.aspect || "1080x1350").split("x").map(Number);
    if (target.width !== W || target.height !== H) { target.width = W; target.height = H; }
    const ctx = target.getContext("2d"), s = slides[i], pad = Number(brand.pad) || 80, maxW = W - pad * 2;
    const { bg, card, fg, acc, font, author, handle, flow } = brand;

    drawCanvasBackground(ctx, W, H, bg, acc, brand.bgStyle || "solid");
    if (brand.grain) { ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = ctx.createPattern(grainTile, "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore(); }

    if (s.role === "content" || s.role === "cta") {
      ctx.save(); ctx.fillStyle = card || "#1E293B"; ctx.globalAlpha = ["#F8FAFC", "#FAF8F5"].includes(bg) ? 0.9 : 0.68;
      ctx.beginPath(); ctx.roundRect(pad - 24, H * 0.14, maxW + 48, H * 0.66, 28); ctx.fill();
      ctx.strokeStyle = "#CBD5E1"; ctx.globalAlpha = 0.22; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    }

    if (flow === "bridge") {
      const cy = H * 0.50;
      ctx.save(); ctx.fillStyle = acc;
      if (i < slides.length - 1) { ctx.beginPath(); ctx.roundRect(W - 58, cy - 42, 116, 84, 42); ctx.fill(); ctx.fillStyle = bg; ctx.font = "900 40px system-ui"; ctx.fillText("→", W - 40, cy + 14); }
      if (i > 0) { ctx.beginPath(); ctx.roundRect(-58, cy - 42, 116, 84, 42); ctx.fill(); }
      ctx.restore();
    } else if (flow === "wave") {
      ctx.save(); ctx.strokeStyle = acc; ctx.globalAlpha = 0.26; ctx.lineWidth = 22; ctx.beginPath();
      for (let x = 0; x <= W; x += 14) { const y = H * 0.80 + Math.sin(((i * W + x) / W) * Math.PI) * 44; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke(); ctx.restore();
    } else if (flow === "circles") {
      ctx.save(); ctx.fillStyle = acc; ctx.globalAlpha = 0.18;
      if (i < slides.length - 1) { ctx.beginPath(); ctx.arc(W, H * 0.46, 130, 0, Math.PI * 2); ctx.fill(); }
      if (i > 0) { ctx.beginPath(); ctx.arc(0, H * 0.46, 130, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }

    // Tag + Counter
    ctx.save(); ctx.globalAlpha = animAlpha; ctx.translate(0, animShiftY);
    ctx.fillStyle = acc; ctx.font = `800 22px "${font}", system-ui, sans-serif`;
    ctx.fillText((s.tag || "SWIPE GUIDE").toUpperCase(), pad, pad + 26);
    ctx.font = `800 28px "${font}", system-ui, sans-serif`; ctx.textAlign = "right";
    ctx.fillText(`${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`, W - pad, pad + 28);
    ctx.textAlign = "left";

    const hasPhoto = Boolean(s.imgSrc);
    const isSq = H === 1080;
    const tStart = hasPhoto ? (isSq ? 185 : 225) : (s.role === "cover" ? (isSq ? 260 : 330) : (isSq ? 250 : 300));
    ctx.fillStyle = fg;
    const nextY = drawAutoFit(ctx, s.title, pad, tStart, maxW, hasPhoto ? 180 : 320, hasPhoto ? 64 : 78, 34, 800, font, "left");
    ctx.globalAlpha = animAlpha * 0.88;
    const bodyEnd = drawAutoFit(ctx, s.body, pad, nextY + 26, maxW, hasPhoto ? 140 : 320, hasPhoto ? 34 : 40, 24, 400, font, "left");

    // Optional Slide Photo (supports Replace, Flip H/V & BG Remover)
    if (hasPhoto) {
      const im = getSlideImg(s.imgSrc, () => renderAllPreviews());
      if (im) {
        const boxY = Math.max(bodyEnd + 18, H * 0.45);
        const boxH = Math.max(180, (H - pad - 105) - boxY);
        ctx.save();
        ctx.globalAlpha = animAlpha * (s.imgOp ?? 0.95);
        ctx.beginPath(); ctx.roundRect(pad, boxY, maxW, boxH, 24); ctx.clip();
        ctx.translate(pad + maxW / 2, boxY + boxH / 2);
        ctx.scale(s.imgFlipH ? -1 : 1, s.imgFlipV ? -1 : 1);
        ctx.drawImage(im, -maxW / 2, -boxH / 2, maxW, boxH);
        ctx.restore();
      }
    }
    ctx.restore();

    // Footer
    const fy = H - pad - 54;
    ctx.fillStyle = fg; ctx.globalAlpha = 0.14; ctx.fillRect(pad, fy - 28, maxW, 2); ctx.globalAlpha = 1;
    let tx = pad;
    if (avatarImg) {
      ctx.save(); ctx.beginPath(); ctx.arc(pad + 32, fy + 18, 32, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(avatarImg, pad, fy - 14, 64, 64); ctx.restore();
      ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pad + 32, fy + 18, 32, 0, Math.PI * 2); ctx.stroke();
      tx = pad + 82;
    }
    ctx.fillStyle = fg; ctx.font = `700 28px "${font}", system-ui, sans-serif`; ctx.fillText(author || "Creator", tx, fy + 14);
    ctx.fillStyle = acc; ctx.font = `700 24px "${font}", system-ui, sans-serif`; ctx.fillText(handle || "@handle", tx, fy + 44);
    if (i < slides.length - 1) { ctx.textAlign = "right"; ctx.fillStyle = acc; ctx.font = `800 26px "${font}", system-ui, sans-serif`; ctx.fillText("SWIPE →", W - pad, fy + 30); ctx.textAlign = "left"; }
  }

  function renderAllPreviews() {
    safeSave("carouselSlides", slides); safeSave("carouselBrand", brand); if (cHydrated) { clearTimeout(cSaveTimer); cSaveTimer = setTimeout(() => saveWorkspace("carouselStudio_v1", { slides, brand, idx, cLangMode }), 350); }
    const s = slides[idx];
    root.querySelector("#sRole").value = s.role; root.querySelector("#sTag").value = s.tag || "";
    root.querySelector("#sTitle").value = s.title; root.querySelector("#sBody").value = s.body;
    root.querySelector("#cSlideNoteBox").value = s.note || "";
    root.querySelector("#slideCounter").textContent = `Slide ${idx + 1} / ${slides.length}`;
    root.querySelector("#cPagesTxt").textContent = `Pages ${idx + 1}/${slides.length}`;
    root.querySelector("#cPadVal").textContent = `${brand.pad}px`;
    const words = (s.body || "").trim().split(/\s+/).filter(Boolean).length;
    const g = root.querySelector("#wordGuard"); g.textContent = `${words} words`; g.style.color = words > 28 ? "#fbbf24" : "#4ade80";

    drawSlideToCanvas(mainCanvas, idx);
    const [W, H] = brand.aspect.split("x").map(Number);
    seamCanvas.width = 760; seamCanvas.height = Math.round(H * (380 / W));
    const sctx = seamCanvas.getContext("2d"), off = document.createElement("canvas");
    drawSlideToCanvas(off, idx); sctx.drawImage(off, 0, 0, 380, seamCanvas.height);
    if (idx + 1 < slides.length) { drawSlideToCanvas(off, idx + 1); sctx.drawImage(off, 380, 0, 380, seamCanvas.height); }
    else { sctx.fillStyle = "#080d1a"; sctx.fillRect(380, 0, 380, seamCanvas.height); }
    sctx.strokeStyle = "rgba(255,255,255,0.4)"; sctx.setLineDash([6, 6]); sctx.beginPath(); sctx.moveTo(380, 0); sctx.lineTo(380, seamCanvas.height); sctx.stroke(); sctx.setLineDash([]);
  }

  function syncBrandInputs() {
    root.querySelector("#cBg").value = brand.bg; root.querySelector("#cCard").value = brand.card || "#1E293B";
    root.querySelector("#cText").value = brand.fg; root.querySelector("#cAcc").value = brand.acc;
    if ([...root.querySelector("#cFont").options].some((o) => o.value === brand.font)) root.querySelector("#cFont").value = brand.font;
    root.querySelector("#cAuthor").value = brand.author; root.querySelector("#cBrand").value = brand.handle;
    root.querySelector("#cAspect").value = brand.aspect; root.querySelector("#cFlow").value = brand.flow;
    root.querySelector("#cBgStyle").value = brand.bgStyle || "solid";
    root.querySelector("#cPad").value = brand.pad; root.querySelector("#cGrainChk").checked = Boolean(brand.grain);
  }

  function applyKit(k) {
    brand = { ...brand, bg: k.bg, card: k.card || "#1E293B", fg: k.fg, acc: k.acc, font: k.font, author: k.author, handle: k.handle, avatar: k.avatar ?? brand.avatar };
    loadGoogleFontOnDemand(brand.font, renderAllPreviews);
    syncBrandInputs(); renderLiSwatches(); loadAvatar(brand.avatar, renderAllPreviews); showToast(`Applied: ${k.name}`);
  }

  function renderKitsUI() {
    safeSave("carouselBrandKits", savedKits);
    const q = root.querySelector("#quickKitBtns"), l = root.querySelector("#savedKitsList"); q.innerHTML = ""; l.innerHTML = "";
    savedKits.forEach((k) => {
      const qb = document.createElement("button"); qb.className = "btn-outline btn-sm"; qb.textContent = k.name; qb.addEventListener("click", () => applyKit(k)); q.appendChild(qb);
      const row = document.createElement("div"); row.className = "list-item";
      const sp = document.createElement("strong"); sp.textContent = `${k.name} (${k.bg} / ${k.acc})`;
      const btn = document.createElement("button"); btn.className = "btn-outline btn-sm"; btn.textContent = "Apply"; btn.addEventListener("click", () => { applyKit(k); switchSub("studio"); });
      row.append(sp, btn); l.appendChild(row);
    });
  }

  // Canva Top/Bottom Bar Events for Carousel Studio
  root.querySelector("#cSlidePhotoIn").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { slides[idx].imgSrc = r.result; renderAllPreviews(); showToast("Replaced slide photo!"); }; r.readAsDataURL(f); e.target.value = "";
  });
  root.querySelector("#cBgRmBtn").addEventListener("click", () => {
    const src = slides[idx].imgSrc; if (!src) { showToast("Add or replace a slide photo first."); return; }
    const im = slideImgCache.get(src); if (!im) return;
    try {
      const cut = knockOutSolidBg(im, 40);
      slides[idx].imgSrc = cut; renderAllPreviews(); showToast("Removed solid background from slide photo!");
    } catch { showToast("Upload photo from PC to remove its background."); }
  });
  root.querySelector("#cFlipHBtn").addEventListener("click", () => { slides[idx].imgFlipH = !slides[idx].imgFlipH; renderAllPreviews(); });
  root.querySelector("#cFlipVBtn").addEventListener("click", () => { slides[idx].imgFlipV = !slides[idx].imgFlipV; renderAllPreviews(); });
  root.querySelector("#cDelPhotoBtn").addEventListener("click", () => { slides[idx].imgSrc = ""; renderAllPreviews(); showToast("Removed photo from slide"); });
  root.querySelector("#cCopyStyleBtn").addEventListener("click", () => { copiedSlideStyle = { bg: brand.bg, card: brand.card, fg: brand.fg, acc: brand.acc, bgStyle: brand.bgStyle, font: brand.font }; showToast("Slide style copied!"); });
  root.querySelector("#cPasteStyleBtn").addEventListener("click", () => { if (!copiedSlideStyle) return; Object.assign(brand, copiedSlideStyle); syncBrandInputs(); renderLiSwatches(); renderAllPreviews(); showToast("Slide style pasted!"); });
  root.querySelector("#cAnimBtn").addEventListener("click", () => {
    let step = 0;
    const tick = () => {
      step++;
      const t = Math.min(1, step / 18);
      drawSlideToCanvas(mainCanvas, idx, t, Math.round((1 - t) * 44));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  root.querySelector("#cMobileZoomBtn").addEventListener("click", (e) => {
    const on = mainCanvas.classList.toggle("mobile-zoom-25");
    e.target.textContent = on ? "100% Size" : "25% Check";
  });
  root.querySelector("#cZoomRange").addEventListener("input", (e) => {
    mainCanvas.classList.remove("mobile-zoom-25");
    mainCanvas.style.maxWidth = `${e.target.value}px`;
  });
  root.querySelector("#cNotesToggle").addEventListener("click", () => {
    const nb = root.querySelector("#cSlideNoteBox");
    nb.style.display = nb.style.display === "none" ? "block" : "none";
  });
  root.querySelector("#cSlideNoteBox").addEventListener("input", (e) => { slides[idx].note = e.target.value; safeSave("carouselSlides", slides); });
  root.querySelector("#cTimerBtn").addEventListener("click", () => {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; root.querySelector("#cTimerTxt").textContent = ""; return; }
    timerSec = 300;
    const upd = () => {
      const m = Math.floor(timerSec / 60), s = String(timerSec % 60).padStart(2, "0");
      root.querySelector("#cTimerTxt").textContent = `${m}:${s}`;
      if (timerSec <= 0) { clearInterval(timerHandle); timerHandle = null; showToast("Design sprint timer finished!"); }
      timerSec--;
    };
    upd(); timerHandle = setInterval(upd, 1000);
  });

  // AI Online Template & Photo Search inside Carousel Studio
  async function runCarouselAiSearch(queryText) {
    const q = (queryText || root.querySelector("#cAiQuery").value || "").trim();
    if (!q) return;
    root.querySelector("#cAiQuery").value = q;
    const deck = generateCarouselDeckFromQuery(q);
    const box = root.querySelector("#cAiDeckBox");
    box.innerHTML = `<div class="list-item"><span><strong>AI Carousel Match:</strong> ${q} (${deck.slides.length} slides)</span><button id="applyAiDeckBtn" class="btn-sm">Load Deck →</button></div>`;
    box.querySelector("#applyAiDeckBtn").addEventListener("click", () => {
      slides = deck.slides.map((s) => ({ ...s, imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.92, note: "" }));
      if (deck.brandPatch) Object.assign(brand, deck.brandPatch);
      idx = 0; syncBrandInputs(); renderLiSwatches(); switchSub("studio"); showToast(`Loaded "${q}" carousel!`);
    });

    const cWww = document.createElement("div");
    cWww.id = "cWwwBrowserBar";
    cWww.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:6px;";
    cWww.innerHTML = `<span style="font-size:0.73rem;color:#38bdf8;font-weight:700;">🌐 Open in Chrome / WWW:</span>` +
      getWwwSearchLinks(q).map((lk) => `<a href="${lk.url}" target="_blank" rel="noopener noreferrer" class="btn-outline btn-sm" style="text-decoration:none;padding:3px 7px;font-size:0.71rem;">${lk.label}</a>`).join("");
    box.appendChild(cWww);

    const grid = root.querySelector("#cOnlineGrid");
    grid.innerHTML = `<p style="font-size:0.78rem;color:var(--muted);">Searching online images for "${q}"...</p>`;
    const online = await searchOnlineAssets(q);
    grid.innerHTML = "";
    if (!online.length) {
      grid.innerHTML = `<p style="font-size:0.76rem;color:var(--muted);">No public images returned — use the AI Carousel above or upload from PC.</p>`;
      return;
    }
    online.forEach((item) => {
      const card = document.createElement("div"); card.className = "online-card";
      card.innerHTML = `<img src="${item.thumb}" alt="" /><div class="online-card-title">${item.title}</div>`;
      const btn = document.createElement("button"); btn.className = "btn-outline btn-sm"; btn.textContent = "Use on Slide";
      btn.addEventListener("click", async () => { showToast("Preparing online photo..."); slides[idx].imgSrc = await loadEditableImageSrc(item.url); switchSub("studio"); showToast("Applied editable online photo to slide!"); });
      card.appendChild(btn); grid.appendChild(card);
    });
  }
  root.querySelector("#cAiSearchBtn").addEventListener("click", () => runCarouselAiSearch());
  root.querySelectorAll(".c-q-chip").forEach((b) => b.addEventListener("click", () => runCarouselAiSearch(b.dataset.q))); root.querySelector("#cLocalBizSel")?.addEventListener("change", (e) => { if (!e.target.value) return; runCarouselAiSearch(e.target.value); e.target.value = ""; });

  // Double-click directly on slide canvas to edit Tag, Headline, or Body inline + Undo/Redo shortcuts
  function cPushUndo() {
    cUndoStack.push(JSON.stringify({ slides, idx }));
    if (cUndoStack.length > 30) cUndoStack.shift();
    cRedoStack = [];
  }

  mainCanvas.addEventListener("dblclick", (e) => {
    const rect = mainCanvas.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;
    const field = relY < 0.17 ? "tag" : relY < 0.44 ? "title" : "body";
    const s = slides[idx];

    const box = document.createElement("textarea");
    box.className = "inline-canvas-editor";
    box.value = s[field] || "";
    box.style.left = `${rect.left + 16}px`;
    box.style.top = `${Math.max(12, e.clientY - 30)}px`;
    box.style.width = `${Math.max(200, rect.width - 32)}px`;
    box.style.height = field === "body" ? "110px" : "64px";
    box.style.fontSize = field === "title" ? "20px" : "15px";
    box.style.fontWeight = field === "body" ? "500" : "800";
    box.style.color = "#f8fafc";
    document.body.appendChild(box);
    box.focus(); box.select();

    const finish = (commit) => {
      if (commit && box.value !== s[field]) {
        cPushUndo();
        s[field] = box.value;
        renderAllPreviews();
        showToast(`Updated slide ${field}!`);
      }
      box.remove();
    };
    box.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Escape") { ev.preventDefault(); finish(false); }
      else if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); finish(true); }
    });
    box.addEventListener("blur", () => finish(true));
  });

  const cKeyHandler = (e) => {
    if (!document.body.contains(mainCanvas)) { window.removeEventListener("keydown", cKeyHandler); return; }
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && k === "s") { e.preventDefault(); saveWorkspace("carouselStudio_v1", { slides, brand, idx, cLangMode }); showToast("Carousel saved!"); return; }
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (mod && k === "z" && !e.shiftKey) {
      if (!cUndoStack.length) return;
      e.preventDefault(); cRedoStack.push(JSON.stringify({ slides, idx }));
      const prev = JSON.parse(cUndoStack.pop()); slides = prev.slides; idx = prev.idx; renderAllPreviews(); showToast("Undo");
      return;
    }
    if (mod && (k === "y" || (k === "z" && e.shiftKey))) {
      if (!cRedoStack.length) return;
      e.preventDefault(); cUndoStack.push(JSON.stringify({ slides, idx }));
      const next = JSON.parse(cRedoStack.pop()); slides = next.slides; idx = next.idx; renderAllPreviews(); showToast("Redo");
      return;
    }
    if (mod && k === "d") { e.preventDefault(); cPushUndo(); root.querySelector("#dupBtn")?.click(); return; }
    if (e.altKey && e.key === "ArrowLeft") { e.preventDefault(); root.querySelector("#prevBtn")?.click(); return; }
    if (e.altKey && e.key === "ArrowRight") { e.preventDefault(); root.querySelector("#nextBtn")?.click(); return; }
  };
  window.addEventListener("keydown", cKeyHandler);

  // Standard slide controls
  root.querySelector("#cAspect").addEventListener("change", (e) => { brand.aspect = e.target.value; renderAllPreviews(); });
  root.querySelector("#cFlow").addEventListener("change", (e) => { brand.flow = e.target.value; renderAllPreviews(); });
  root.querySelector("#cBgStyle").addEventListener("change", (e) => { brand.bgStyle = e.target.value; renderAllPreviews(); });
  root.querySelector("#cPad").addEventListener("input", (e) => { brand.pad = Number(e.target.value); renderAllPreviews(); });
  root.querySelector("#cGrainChk").addEventListener("change", (e) => { brand.grain = e.target.checked; renderAllPreviews(); });
  root.querySelector("#sRole").addEventListener("change", (e) => { slides[idx].role = e.target.value; renderAllPreviews(); });
  root.querySelector("#sTag").addEventListener("input", (e) => { slides[idx].tag = e.target.value; renderAllPreviews(); });
  root.querySelector("#sTitle").addEventListener("input", (e) => { slides[idx].title = e.target.value; renderAllPreviews(); });
  root.querySelector("#sBody").addEventListener("input", (e) => { slides[idx].body = e.target.value; renderAllPreviews(); });
  root.querySelector("#prevBtn").addEventListener("click", () => { idx = Math.max(0, idx - 1); renderAllPreviews(); });
  root.querySelector("#nextBtn").addEventListener("click", () => { idx = Math.min(slides.length - 1, idx + 1); renderAllPreviews(); });
  root.querySelector("#addPageBtn").addEventListener("click", () => { slides.splice(idx + 1, 0, { role: "content", tag: `0${idx + 1} • INSIGHT`, title: "New Slide Headline", body: "Add one clear, scannable point under 25 words.", imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.92, note: "" }); idx++; renderAllPreviews(); showToast("Added new page!"); });
  root.querySelector("#addMpesaSlideBtn")?.addEventListener("click", () => {
    const num = prompt("Enter Till / Paybill / Pochi Number:", "418 433") || "418 433";
    const conf = prompt("Name to Confirm (Registered Recipient):", brand.author || "OCHIENG'S SHOP") || "OCHIENG'S SHOP";
    const wa = prompt("WhatsApp Phone for Confirmation SMS QR (e.g. 0700000000):", "0700000000") || "0700000000";
    const normWa = normalizeKePhone(wa);
    const qrSrc = normWa
      ? generateQrDataUrl(`https://wa.me/${normWa}?text=${encodeURIComponent(`Hello ${conf}, here is my M-Pesa confirmation SMS for ${num}.`)}`, "#006837", "#FFFFFF")
      : generateQrDataUrl(`LIPA NA M-PESA: ${num} | ${conf}`, "#006837", "#FFFFFF");
    slides.splice(idx + 1, 0, {
      role: "cta",
      tag: "LIPA NA M-PESA • CASHLESS CHECKOUT",
      title: `Till / Paybill: ${num}`,
      body: `Name to Confirm: ${conf.toUpperCase()} • Airtel *222# / T-Kash *160# accepted. Scan QR to forward your M-Pesa SMS on WhatsApp!`,
      imgSrc: qrSrc, imgFlipH: false, imgFlipV: false, imgOp: 0.98, note: "M-Pesa payment & WhatsApp SMS confirmation slide"
    });
    idx++;
    renderAllPreviews();
    showToast("Inserted M-Pesa Payment + WhatsApp Confirmation QR slide!");
  });

  root.querySelector("#dupBtn").addEventListener("click", () => { slides.splice(idx + 1, 0, { ...slides[idx] }); idx++; renderAllPreviews(); });
  root.querySelector("#delBtn").addEventListener("click", () => { if (slides.length <= 1) return; slides.splice(idx, 1); idx = Math.max(0, idx - 1); renderAllPreviews(); });

  root.querySelector("#exportPdfBtn").addEventListener("click", async () => {
    if (!window.jspdf) { showToast("PDF engine offline."); return; }
    const [W, H] = brand.aspect.split("x").map(Number), { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: W === H ? "l" : "p", unit: "px", format: [W, H], hotfixes: ["px_scaling"] }), off = document.createElement("canvas");
    for (let i = 0; i < slides.length; i++) {
      await new Promise((r) => setTimeout(r, 0));
      if (i > 0) pdf.addPage([W, H], W === H ? "l" : "p");
      drawSlideToCanvas(off, i); pdf.addImage(off.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, W, H);
    }
    pdf.save(`${sanitizeFilename(slides[0].title, "linkedin-carousel")}.pdf`); showToast("LinkedIn PDF exported!");
  });
  root.querySelector("#exportPngBtn").addEventListener("click", () => { drawSlideToCanvas(mainCanvas, idx); const a = document.createElement("a"); a.href = mainCanvas.toDataURL("image/png"); a.download = `slide-${idx + 1}.png`; a.click(); });
  async function expAll(fmt) {
    const off = document.createElement("canvas"), base = sanitizeFilename(slides[0].title, "carousel");
    for (let i = 0; i < slides.length; i++) {
      drawSlideToCanvas(off, i); const a = document.createElement("a");
      a.href = fmt === "jpg" ? off.toDataURL("image/jpeg", 0.92) : off.toDataURL("image/png");
      a.download = `${base}-slide-${i + 1}.${fmt}`; a.click(); await new Promise((r) => setTimeout(r, 240));
    }
    showToast(`Exported ${slides.length} ${fmt.toUpperCase()} slides!`);
  }
  root.querySelector("#exportAllPngBtn").addEventListener("click", () => expAll("png"));
  root.querySelector("#exportAllJpgBtn").addEventListener("click", () => expAll("jpg"));
  root.querySelector("#bulkBtn").addEventListener("click", () => {
    const lines = root.querySelector("#bulkInput").value.split("\n").map((s) => s.trim()).filter(Boolean); if (!lines.length) return;
    slides = lines.map((l, i, a) => { const [t, ...r] = l.split("|"); return { role: i === 0 ? "cover" : i === a.length - 1 ? "cta" : "content", tag: i === 0 ? "SWIPE GUIDE" : `0${i} • TIP`, title: (t || "").trim(), body: r.join("|").trim(), imgSrc: "", imgFlipH: false, imgFlipV: false, imgOp: 0.92, note: "" }; });
    idx = 0; switchSub("studio");
  });

  [["cBg", "bg"], ["cCard", "card"], ["cText", "fg"], ["cAcc", "acc"], ["cFont", "font"], ["cAuthor", "author"], ["cBrand", "handle"]].forEach(([id, k]) =>
    root.querySelector(`#${id}`).addEventListener("input", (e) => { brand[k] = e.target.value; if (k === "font") loadGoogleFontOnDemand(brand.font, renderAllPreviews); renderAllPreviews(); })
  );
  root.querySelector("#cAvatar").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { brand.avatar = r.result; loadAvatar(brand.avatar, renderAllPreviews); showToast("Profile photo updated"); }; r.readAsDataURL(f);
  });
  root.querySelector("#clearAvatarBtn").addEventListener("click", () => { brand.avatar = ""; avatarImg = null; renderAllPreviews(); });
  root.querySelector("#saveKitBtn").addEventListener("click", () => {
    const nm = root.querySelector("#kitNameInput").value.trim(); if (!nm) return;
    savedKits.push({ id: "k_" + Date.now(), name: nm, bg: brand.bg, card: brand.card, fg: brand.fg, acc: brand.acc, font: brand.font, author: brand.author, handle: brand.handle, avatar: brand.avatar });
    root.querySelector("#kitNameInput").value = ""; renderKitsUI(); showToast(`Saved kit: ${nm}`);
  });

  root.querySelector("#cTranslateBtn")?.addEventListener("click", async (e) => {
    const target = root.querySelector("#cLangSel")?.value || "sw";
    const btn = e.target;
    btn.disabled = true; btn.textContent = "⏳...";
    try {
      cLangMode = target;
      for (const s of slides) {
        if (!s._enTitle) s._enTitle = s.title;
        if (!s._enBody) s._enBody = s.body;
        if (!s._enTag) s._enTag = s.tag;
        s.title = await translateTextOnline(s._enTitle, "auto", target);
        s.body = await translateTextOnline(s._enBody, "auto", target);
        s.tag = await translateTextOnline(s._enTag, "auto", target);
      }
      renderAllPreviews();
      showToast(`Translated carousel to ${getLangMeta(target).label}!`);
    } finally {
      btn.disabled = false; btn.textContent = "🌍 Translate";
    }
  });

  (async () => {
    const saved = await loadWorkspace("carouselStudio_v1");
    if (saved && Array.isArray(saved.slides) && saved.slides.length) {
      slides = saved.slides;
      if (saved.brand) brand = { ...brand, ...saved.brand };
      idx = Math.max(0, Math.min(slides.length - 1, Number(saved.idx) || 0));
      cLangMode = saved.cLangMode || "en";
      const swb = root.querySelector("#cLangSel"); if (swb && [...swb.options].some((o) => o.value === cLangMode)) swb.value = cLangMode; //
      if (swb) { swb.textContent = cLangMode === "sw" ? "🇰🇪 SW: ON" : "🇰🇪 SW: OFF"; swb.className = cLangMode === "sw" ? "btn-sm" : "btn-outline btn-sm"; }
    }
    loadGoogleFontOnDemand(brand.font, renderAllPreviews);
    syncBrandInputs(); renderLiSwatches(); renderKitsUI();
    loadAvatar(brand.avatar, () => { cHydrated = true; renderAllPreviews(); switchSub(activeSub); });
  })();
}






























