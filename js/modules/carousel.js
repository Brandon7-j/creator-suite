import { CANVAS_BG_STYLES, drawCanvasBackground } from "../utils/pageThemes.js?v=20";
import { loadGoogleFontOnDemand } from "../utils/designTemplates.js?v=20";
import { safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=20";
import { LINKEDIN_BG_COLORS, LINKEDIN_ACCENT_COLORS, LINKEDIN_CARD_COLORS } from "../utils/colorPalettes.js?v=20";

const DEFAULT_SLIDES = [
  { role: "cover", tag: "TECH & GROWTH SYSTEM", title: "7 Rules for High-Converting LinkedIn Carousels", body: "Stop wasting hours dragging text boxes. Swipe for the mobile-first 60-30-10 blueprint →" },
  { role: "content", tag: "01 • FORMAT", title: "Design at 4:5 Portrait (1080×1350)", body: "Vertical slides occupy 25% more phone screen real estate on LinkedIn and Instagram feeds." },
  { role: "content", tag: "02 • SEAMLESS FLOW", title: "Use Bridge Elements Across Borders", body: "Arrows, waves, and split circles crossing the edge pull the reader naturally into the next swipe." },
  { role: "content", tag: "03 • COLOR RULE", title: "Stick to 60–30–10 Contrast", body: "60% neutral background (#121212 or #F8FAFC), 30% card tone, 10% scroll-stopping accent." },
  { role: "cta", tag: "NEXT STEP", title: "Want This Swipeable System?", body: "Save this post, follow @brandonochiengtech for daily tech workflows, and comment 'KIT'." }
];

const BUILTIN_KITS = [
  { id: "brandon_dark", name: "@brandonochiengtech Dark", bg: "#121212", card: "#1E293B", fg: "#F8FAFC", acc: "#06B6D4", font: "system-ui, sans-serif", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" },
  { id: "dm_light", name: "Marketing Clean Light", bg: "#F8FAFC", card: "#EFF6FF", fg: "#0F172A", acc: "#2563EB", font: "system-ui, sans-serif", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" },
  { id: "li_navy", name: "LinkedIn Navy Emerald", bg: "#0F172A", card: "#1E293B", fg: "#F8FAFC", acc: "#10B981", font: "system-ui, sans-serif", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" },
  { id: "cream_amber", name: "Editorial Cream Gold", bg: "#FAF8F5", card: "#EFF6FF", fg: "#0F172A", acc: "#F59E0B", font: "Georgia, serif", author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "" }
];

const HOOK_TEMPLATES = {
  blueprint: { tag: "STEP-BY-STEP PLAYBOOK", title: "The 5-Step [Topic] Blueprint Nobody Talks About", body: "Save 5+ hours a week without sacrificing quality. Swipe to steal the exact workflow →" },
  mistake: { tag: "STOP DOING THIS", title: "Stop Doing [Topic] the Slow Way", body: "It silently kills your reach and conversions. Here is what top performers do instead →" },
  stat: { tag: "CASE STUDY", title: "How We 3×'d Qualified Leads in 60 Days", body: "No paid ads. Just a repeatable 60-30-10 content system broken down slide by slide →" }
};
const CTA_TEMPLATES = {
  comment: { tag: "FREE RESOURCE", title: "Want the Full Free Checklist?", body: "Comment 'SYSTEM' below and follow so I can send it straight to your inbox." },
  save: { tag: "BOOKMARK THIS", title: "Found This Useful? Save It Now.", body: "Hit save for your next design sprint and repost to help your network grow." }
};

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
    title: s.title || "", body: s.body || ""
  }));
  let brand = {
    bg: "#121212", card: "#1E293B", fg: "#F8FAFC", acc: "#06B6D4", font: "system-ui, sans-serif",
    author: "Brandon Ochieng", handle: "@brandonochiengtech", avatar: "",
    aspect: "1080x1350", flow: "bridge", bgStyle: "dark_tech_grid", pad: 80, grain: true,
    ...safeLoad("carouselBrand", {})
  };
  let savedKits = safeLoad("carouselBrandKits", BUILTIN_KITS);
  if (!savedKits.some((k) => k.id === "brandon_dark")) savedKits = [...BUILTIN_KITS, ...savedKits.filter((k) => !BUILTIN_KITS.some((b) => b.id === k.id))];
  let idx = 0, avatarImg = null;
  const grainTile = makeGrainCanvas();

  function loadAvatar(url, cb) {
    if (!url) { avatarImg = null; cb?.(); return; }
    const im = new Image(); im.onload = () => { avatarImg = im; cb?.(); }; im.onerror = () => { avatarImg = null; cb?.(); }; im.src = url;
  }

  root.innerHTML = `
    <h2 class="page-title">2. 10/10 Carousel Studio (Top 15 LinkedIn Colors & Seamless Bridges)</h2>
    <p class="page-sub">60-30-10 LinkedIn palettes, Micro-Contrast typography, tactile grain finish, seamless slide bridges, and PDF/PNG/JPG exports.</p>

    <div class="subtabs" id="cTabs">
      <button class="subtab-btn" data-sub="studio">1. Studio & LinkedIn Color Swatches</button>
      <button class="subtab-btn" data-sub="generator">2. Text-to-Carousel Generator</button>
      <button class="subtab-btn" data-sub="brandKit">3. Brand Kits (@brandonochiengtech)</button>
    </div>

    <div class="subpanel" data-panel="studio">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Format, Bridge Flow & Top 15 LinkedIn Colors</h3>
            <div class="row">
              <div style="flex:1;"><label>Aspect Ratio</label><select id="cAspect"><option value="1080x1350">4:5 Portrait (1080×1350)</option><option value="1080x1080">1:1 Square (1080×1080)</option></select></div>
              <div style="flex:1;"><label>Seamless Flow</label><select id="cFlow"><option value="bridge">Bridge Arrow Cue (Edge Cut)</option><option value="wave">Flowing Ribbon Wave</option><option value="circles">Split Border Circles</option><option value="clean">Minimal Clean</option></select></div>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Padding: <span id="cPadVal">80px</span></label><input type="range" id="cPad" min="56" max="120" step="4" value="80" /></div>
              <label style="display:flex;align-items:center;gap:6px;margin:14px 0 0;cursor:pointer;"><input type="checkbox" id="cGrainChk" checked style="width:auto;" /> Tactile Grain (12%)</label>
            </div>
            <label>Recommended Canvas Background Style</label><select id="cBgStyle">${CANVAS_BG_STYLES.map((b) => `<option value="${b.id}">${b.label}</option>`).join("")}</select><label>60% Backgrounds (Click to Apply)</label><div id="liBgSwatches" class="swatch-row"></div>
            <label>10% Scroll-Stopping Accents</label><div id="liAccSwatches" class="swatch-row"></div>
            <label>30% Supporting Card / Border Tones</label><div id="liCardSwatches" class="swatch-row"></div>
            <div class="row" style="margin-top:10px;"><div id="quickKitBtns" style="display:flex;gap:6px;flex-wrap:wrap;"></div></div>
          </div>

          <div class="card">
            <h3>Slide Editor <span id="slideCounter" style="color:var(--muted);font-size:0.84rem;"></span></h3>
            <div class="row" style="margin-top:0;">
              <button class="btn-outline btn-sm" id="prevBtn">← Prev</button>
              <button class="btn-outline btn-sm" id="nextBtn">Next →</button>
              <button class="btn-outline btn-sm" id="addBtn">+ Slide</button>
              <button class="btn-outline btn-sm" id="dupBtn">Dup</button>
              <button class="btn-danger btn-sm" id="delBtn">Del</button>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Slide Role</label><select id="sRole"><option value="cover">Cover Hook</option><option value="content">Value Slide</option><option value="cta">Closing CTA</option></select></div>
              <div style="flex:1;"><label>Micro-Contrast Tag (+150 spacing)</label><input id="sTag" placeholder="e.g., 01 • TECH TIP" /></div>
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

        <div class="card" style="position:sticky;top:20px;">
          <h3>Live Preview <span><button id="cMobileZoomBtn" class="btn-outline btn-sm" style="margin-right:6px;">25% Mobile Check</button><span id="dimBadge" class="pill pill-ok">1080×1350</span></span></h3>
          <canvas id="slideCanvas" width="1080" height="1350" style="max-width:390px;"></canvas>
          <p style="font-size:0.76rem;color:var(--muted);margin:10px 0 4px;text-align:center;"><strong>Seamless Bridge Seam Check</strong> (Slide → Next Slide)</p>
          <canvas id="seamCanvas" width="760" height="475" style="max-width:390px;border-radius:8px;"></canvas>
        </div>
      </div>
    </div>

    <div class="subpanel" data-panel="generator">
      <div class="grid-2">
        <div class="card">
          <h3>Text / Topic-to-Carousel Generator</h3>
          <textarea id="genRawInput" style="min-height:150px;" placeholder="Type a short topic (e.g., 'Top 5 Free AI & Dev Tools') OR paste a long LinkedIn post..."></textarea>
          <div class="row">
            <select id="genCount" style="flex:1;"><option value="5">5 Slides</option><option value="7" selected>7 Slides</option><option value="9">9 Slides</option></select>
            <select id="genHook" style="flex:1;"><option value="blueprint">Blueprint Hook</option><option value="mistake">Mistake Hook</option><option value="stat">Case Study Hook</option></select>
            <select id="genCta" style="flex:1;"><option value="comment">Comment CTA</option><option value="save">Save & Follow CTA</option></select>
          </div>
          <div class="row"><button id="runGenBtn">Generate Carousel →</button></div>
        </div>
        <div class="card">
          <h3>Bulk Line-by-Line Importer</h3>
          <textarea id="bulkInput" style="min-height:190px;" placeholder="Headline 1 | Body 1&#10;Headline 2 | Body 2"></textarea>
          <div class="row"><button id="bulkBtn" class="btn-outline">Import Bulk Slides →</button></div>
        </div>
      </div>
    </div>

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
          <label>Font</label><select id="cFont"><option value="Poppins">Poppins (LinkedIn Recommended)</option><option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern B2B)</option><option value="Space Grotesk">Space Grotesk (Ochieng Dev Tech)</option><option value="Inter">Inter (Clean Mobile Sans)</option><option value="Montserrat">Montserrat (Bold Authority)</option><option value="Georgia, serif">Executive Serif</option></select>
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
          <h3>3 Ready-to-Use Brand Palettes</h3>
          <div class="list-item"><span><strong>@brandonochiengtech (Dark Tech):</strong> #121212 Bg + #06B6D4 Cyan + #F8FAFC Text</span></div>
          <div class="list-item"><span><strong>Digital Marketing (Clean Light):</strong> #F8FAFC Bg + #2563EB Blue + #0F172A Text</span></div>
          <div class="list-item"><span><strong>Executive Resume (Tab 1):</strong> #1B365D Navy + #222222 Body + #FFFFFF Page</span></div>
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
          showToast(`${c.name} (${c.hex})`);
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
    while (size >= minF) { ctx.font = `${weight} ${size}px ${fontFam}`; lines = breakLines(ctx, text, maxW); if (lines.length * (size * 1.28) <= maxH) break; size -= 4; }
    const lh = Math.round(size * 1.28); ctx.textAlign = align;
    let y = startY;
    for (const l of lines) { if (y > startY + maxH) break; ctx.fillText(l, x, y); y += lh; }
    ctx.textAlign = "left"; return y;
  }

  function drawTrackedTag(ctx, txt, x, y, fontFam, color) {
    ctx.save(); ctx.font = `800 22px ${fontFam}`; ctx.fillStyle = color;
    let cx = x;
    for (const ch of [...(txt || "").toUpperCase()]) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + 6; }
    ctx.restore();
  }

  function drawSlideToCanvas(target, i) {
    const [W, H] = (brand.aspect || "1080x1350").split("x").map(Number);
    if (target.width !== W || target.height !== H) { target.width = W; target.height = H; }
    const ctx = target.getContext("2d"), s = slides[i], pad = Number(brand.pad) || 80, maxW = W - pad * 2;
    const { bg, card, fg, acc, font, author, handle, flow } = brand;

    drawCanvasBackground(ctx, W, H, bg, acc, brand.bgStyle || "solid");

    // Optional Tactile Grain Overlay (12% opacity)
    if (brand.grain) {
      ctx.save(); ctx.globalAlpha = 0.45;
      const pat = ctx.createPattern(grainTile, "repeat");
      ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 30% Supporting Card Panel behind content slides
    if (s.role === "content" || s.role === "cta") {
      ctx.save(); ctx.fillStyle = card || "#1E293B"; ctx.globalAlpha = bg === "#F8FAFC" || bg === "#FAF8F5" ? 0.9 : 0.65;
      ctx.beginPath(); ctx.roundRect(pad - 24, H * 0.16, maxW + 48, H * 0.62, 28); ctx.fill();
      ctx.strokeStyle = "#CBD5E1"; ctx.globalAlpha = 0.22; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    // Seamless Slide-to-Slide Bridge / Flow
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

    // Micro-Contrast Uppercase Category Tag + Counter
    drawTrackedTag(ctx, s.tag || (s.role === "cover" ? "SWIPE GUIDE" : `0${i} • INSIGHT`), pad, pad + 26, font, acc);
    ctx.fillStyle = acc; ctx.font = `800 28px ${font}`; ctx.textAlign = "right";
    ctx.fillText(`${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`, W - pad, pad + 28);
    ctx.textAlign = "left";

    const isSq = H === 1080;
    const tStart = s.role === "cover" ? (isSq ? 260 : 330) : (isSq ? 250 : 300);
    ctx.fillStyle = fg;
    const nextY = drawAutoFit(ctx, s.title, pad, tStart, maxW, isSq ? 260 : 340, s.role === "cover" ? 80 : 68, 36, 800, font, "left");
    ctx.globalAlpha = 0.86;
    drawAutoFit(ctx, s.body, pad, Math.max(nextY + 40, isSq ? 490 : 590), maxW, isSq ? 230 : 340, 40, 26, 400, font, "left");
    ctx.globalAlpha = 1;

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
    ctx.fillStyle = fg; ctx.font = `700 28px ${font}`; ctx.fillText(author || "Creator", tx, fy + 14);
    ctx.fillStyle = acc; ctx.font = `700 24px ${font}`; ctx.fillText(handle || "@handle", tx, fy + 44);
    if (i < slides.length - 1) { ctx.textAlign = "right"; ctx.fillStyle = acc; ctx.font = `800 26px ${font}`; ctx.fillText("SWIPE →", W - pad, fy + 30); ctx.textAlign = "left"; }
  }

  function renderAllPreviews() {
    safeSave("carouselSlides", slides); safeSave("carouselBrand", brand);
    const s = slides[idx];
    root.querySelector("#sRole").value = s.role; root.querySelector("#sTag").value = s.tag || "";
    root.querySelector("#sTitle").value = s.title; root.querySelector("#sBody").value = s.body;
    root.querySelector("#slideCounter").textContent = `Slide ${idx + 1} / ${slides.length}`;
    root.querySelector("#dimBadge").textContent = brand.aspect.replace("x", "×");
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
    root.querySelector("#cFont").value = brand.font; root.querySelector("#cAuthor").value = brand.author;
    root.querySelector("#cBrand").value = brand.handle; root.querySelector("#cAspect").value = brand.aspect;
    root.querySelector("#cFlow").value = brand.flow; if (root.querySelector("#cBgStyle")) root.querySelector("#cBgStyle").value = brand.bgStyle || "solid"; root.querySelector("#cPad").value = brand.pad;
    root.querySelector("#cGrainChk").checked = Boolean(brand.grain);
  }

  function applyKit(k) {
    brand = { ...brand, bg: k.bg, card: k.card || "#1E293B", fg: k.fg, acc: k.acc, font: k.font, author: k.author, handle: k.handle, avatar: k.avatar ?? brand.avatar };
    syncBrandInputs(); renderLiSwatches(); loadAvatar(brand.avatar, renderAllPreviews); showToast(`Applied: ${k.name}`);
  }

  function renderKitsUI() {
    safeSave("carouselBrandKits", savedKits);
    const q = root.querySelector("#quickKitBtns"), l = root.querySelector("#savedKitsList"); q.innerHTML = ""; l.innerHTML = "";
    savedKits.forEach((k, i) => {
      const qb = document.createElement("button"); qb.className = "btn-outline btn-sm"; qb.textContent = k.name; qb.addEventListener("click", () => applyKit(k)); q.appendChild(qb);
      const row = document.createElement("div"); row.className = "list-item";
      const sp = document.createElement("strong"); sp.textContent = `${k.name} (${k.bg} / ${k.acc})`;
      const btn = document.createElement("button"); btn.className = "btn-outline btn-sm"; btn.textContent = "Apply"; btn.addEventListener("click", () => { applyKit(k); switchSub("studio"); });
      row.append(sp, btn); l.appendChild(row);
    });
  }

  root.querySelector("#cAspect").addEventListener("change", (e) => { brand.aspect = e.target.value; renderAllPreviews(); });
  root.querySelector("#cFlow").addEventListener("change", (e) => { brand.flow = e.target.value; renderAllPreviews(); }); root.querySelector("#cBgStyle")?.addEventListener("change", (e) => { brand.bgStyle = e.target.value; renderAllPreviews(); }); root.querySelector("#cMobileZoomBtn")?.addEventListener("click", (e) => { const on = mainCanvas.classList.toggle("mobile-zoom-25"); e.target.textContent = on ? "100% Full Size" : "25% Mobile Check"; });
  root.querySelector("#cPad").addEventListener("input", (e) => { brand.pad = Number(e.target.value); renderAllPreviews(); });
  root.querySelector("#cGrainChk").addEventListener("change", (e) => { brand.grain = e.target.checked; renderAllPreviews(); });
  root.querySelector("#sRole").addEventListener("change", (e) => { slides[idx].role = e.target.value; renderAllPreviews(); });
  root.querySelector("#sTag").addEventListener("input", (e) => { slides[idx].tag = e.target.value; renderAllPreviews(); });
  root.querySelector("#sTitle").addEventListener("input", (e) => { slides[idx].title = e.target.value; renderAllPreviews(); });
  root.querySelector("#sBody").addEventListener("input", (e) => { slides[idx].body = e.target.value; renderAllPreviews(); });
  root.querySelector("#prevBtn").addEventListener("click", () => { idx = Math.max(0, idx - 1); renderAllPreviews(); });
  root.querySelector("#nextBtn").addEventListener("click", () => { idx = Math.min(slides.length - 1, idx + 1); renderAllPreviews(); });
  root.querySelector("#addBtn").addEventListener("click", () => { slides.splice(idx + 1, 0, { role: "content", tag: `0${idx + 1} • INSIGHT`, title: "New Key Takeaway", body: "One crisp point under 25 words." }); idx++; renderAllPreviews(); });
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

  root.querySelector("#runGenBtn").addEventListener("click", () => {
    const raw = root.querySelector("#genRawInput").value.trim(); if (!raw) return;
    const count = Number(root.querySelector("#genCount").value) || 7;
    const hk = HOOK_TEMPLATES[root.querySelector("#genHook").value] || HOOK_TEMPLATES.blueprint;
    const ct = CTA_TEMPLATES[root.querySelector("#genCta").value] || CTA_TEMPLATES.comment;
    let chunks = raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    if (chunks.length < 3) chunks = raw.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    const out = [{ role: "cover", tag: hk.tag, title: chunks.length === 1 ? hk.title.replace("[Topic]", chunks[0]) : chunks[0].slice(0, 72), body: hk.body }];
    const bodySlots = count - 2;
    for (let i = 0; i < bodySlots; i++) {
      const txt = chunks[i + 1] || `Actionable step ${i + 1} for ${chunks[0]} — keep execution simple and measurable.`;
      out.push({ role: "content", tag: `0${i + 1} • STEP`, title: `${i + 1}. ${txt.split(" ").slice(0, 6).join(" ")}`, body: txt });
    }
    out.push({ role: "cta", tag: ct.tag, title: ct.title, body: ct.body });
    slides = out; idx = 0; switchSub("studio"); showToast(`Generated ${slides.length} slides!`);
  });
  root.querySelector("#bulkBtn").addEventListener("click", () => {
    const lines = root.querySelector("#bulkInput").value.split("\n").map((s) => s.trim()).filter(Boolean); if (!lines.length) return;
    slides = lines.map((l, i, a) => { const [t, ...r] = l.split("|"); return { role: i === 0 ? "cover" : i === a.length - 1 ? "cta" : "content", tag: i === 0 ? "SWIPE GUIDE" : `0${i} • TIP`, title: (t || "").trim(), body: r.join("|").trim() }; });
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

  syncBrandInputs(); renderLiSwatches(); renderKitsUI(); loadAvatar(brand.avatar, () => { renderAllPreviews(); switchSub(activeSub); });
}



