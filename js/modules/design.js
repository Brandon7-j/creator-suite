import { copyText, isValidHttpUrl, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=13";

const isHex = (h) => /^#[0-9a-f]{6}$/i.test(h);
function hexToRgb(hex) {
  if (!isHex(hex)) return { r: 0, g: 0, b: 0 };
  return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
}
function rgbToCmyk({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255, k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: Math.round(((1 - rn - k) / (1 - k)) * 100), m: Math.round(((1 - gn - k) / (1 - k)) * 100), y: Math.round(((1 - bn - k) / (1 - k)) * 100), k: Math.round(k * 100) };
}
function formatColorCodes(hex) {
  const rgb = hexToRgb(hex), cmyk = rgbToCmyk(rgb);
  return { hex: hex.toUpperCase(), rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, cmyk: `C${cmyk.c} M${cmyk.m} Y${cmyk.y} K${cmyk.k}` };
}
function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrastRatio(h1, h2) {
  const l1 = luminance(h1), l2 = luminance(h2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const FORMAT_SPECS = {
  igCarousel: { name: "Instagram / LinkedIn (4:5)", dims: "1080 × 1350 px", mode: "RGB", dpi: "72–150 PPI", type: "PNG / JPG / PDF", tip: "Keep 80px+ outer margins for mobile feeds." },
  logoMaster: { name: "Brand Logo Master Pack", dims: "Vector (1000 × 1000 px)", mode: "RGB + CMYK", dpi: "Vector", type: "SVG / PDF / Transparent PNG", tip: "Always keep a vector copy for signage." },
  printFlyer: { name: "A4 Print Flyer / Poster", dims: "2480 × 3508 px + 3mm Bleed", mode: "CMYK", dpi: "300 DPI Min", type: "Print-Ready PDF", tip: "Avoid ultra-bright RGB neons on print." },
  businessCard: { name: "Business Card", dims: "1050 × 600 px (3.5×2 in)", mode: "CMYK", dpi: "300 DPI", type: "Vector PDF (text ≥ 8pt)", tip: "Keep text 0.25 in inside the trim edge." }
};

const DESIGNER_HABITS = [
  { id: "h_typo", cat: "Creative", title: "Strong Typography Mastery", desc: "Max 2 paired fonts, clear headline-to-body ratio, comfortable line height." },
  { id: "h_color", cat: "Creative", title: "Smart Color Theory & Contrast", desc: "Balanced 60-30-10 palette passing WCAG contrast on screens & print." },
  { id: "h_space", cat: "Creative", title: "Clean Layout & White Space", desc: "Generous margins and tidy alignment guide the eye naturally." },
  { id: "h_format", cat: "Technical", title: "RGB vs. CMYK & 300 DPI Awareness", desc: "Crisp non-pixelated exports tailored to screen or print." },
  { id: "h_conv", cat: "Strategy", title: "Designs for Conversion, Not Decoration", desc: "Scroll-stopping hook + clear high-contrast CTA." },
  { id: "h_org", cat: "Habits", title: "Clean Layers, Brief & File Organization", desc: "Neatly labeled layers, editable source files & client-ready folders." }
];

const DUOTONE_FILTERS = {
  none: "",
  pop: "contrast(1.18) saturate(1.25)",
  warm: "sepia(0.32) saturate(1.25) brightness(1.06)",
  cool: "hue-rotate(185deg) saturate(1.2) contrast(1.08)",
  noir: "grayscale(1) contrast(1.3)",
  duotoneBlue: "grayscale(1) sepia(1) hue-rotate(185deg) saturate(3.2) contrast(1.15)",
  duotoneGold: "grayscale(1) sepia(1) hue-rotate(12deg) saturate(3.0) contrast(1.12)"
};

const FALLBACK_TEMPLATES = [
  {
    id: "fb_flyer", name: "Service Promo Flyer", category: "flyer", width: 1080, height: 1350, bg: "#eff6ff",
    layers: [
      { type: "shape", name: "Header", shape: "rect", x: 0, y: 0, w: 1080, h: 250, fill: "#1d4ed8", radius: 0 },
      { type: "text", name: "Title", text: "AQUALINE LAUNDRY SERVICES", x: 540, y: 130, fontSize: 58, font: "Impact, sans-serif", color: "#ffffff", align: "center", effect: "lift" },
      { type: "text", name: "Offer", text: "20% OFF FIRST ORDER — UPLOAD PHOTO", x: 540, y: 980, fontSize: 48, font: "system-ui, sans-serif", color: "#0f172a", align: "center", effect: "none" }
    ]
  }
];

export function renderDesign(root) {
  let activeSub = safeLoad("designSubTab", "studio");
  const savedHabits = safeLoad("designerHabits", {});
  const savedBrief = safeLoad("designBrief", {
    client: "Aqualine Laundry Services", goal: "Drive local walk-ins & WhatsApp pickup orders",
    audience: "Busy families & young professionals (IG / Facebook / Flyers)",
    deliverables: "Promo Flyer (1080x1350) + Business Card (1050x600)", cta: "WhatsApp for Same-Day Pickup",
    brandNotes: "Clean blue & white palette, crisp photos, high readability", deadline: "Friday, 5:00 PM"
  });

  // --- CANVA STUDIO STATE ---
  let templates = [];
  let activeCat = "all";
  let docW = 1080, docH = 1350, docBg = "#eff6ff", docName = "service-flyer";
  let layers = [];
  let selectedId = null;
  let showGuides = true, snapGrid = true, mockupMode = "none";
  const imgCache = new Map();

  root.innerHTML = `
    <h2 class="page-title">3. Graphic Design Studio, Templates & Photo Editor</h2>
    <p class="page-sub">Canva-style template launcher, photo upload & editing, smart alignment & layers (Graphic Design only), and multi-format export.</p>

    <div class="subtabs" id="dTabs">
      <button class="subtab-btn" data-sub="studio">1. Canva-Style Design & Photo Studio</button>
      <button class="subtab-btn" data-sub="brandKit">2. Brand Kit & WCAG</button>
      <button class="subtab-btn" data-sub="exportLab">3. RGB/CMYK & DPI Lab</button>
      <button class="subtab-btn" data-sub="briefHabits">4. Client Brief & Pro Habits</button>
    </div>

    <!-- SUBTAB 1: CANVA-STYLE TEMPLATE, PHOTO & ALIGNMENT STUDIO -->
    <div class="subpanel" data-panel="studio">
      <!-- TOP TEMPLATE BROWSER (Canva Home Style) -->
      <div class="card">
        <h3>
          Template Hub (Local Catalog + Load From Internet URL)
          <span id="tplCountBadge" class="pill pill-ok">Loading...</span>
        </h3>
        <div class="row" style="margin-top:0;">
          <input id="tplSearch" placeholder="Search templates (flyer, laundry, card, logo, banner)..." style="flex:2;" />
          <input id="remoteTplUrl" placeholder="Paste external .json template URL (GitHub raw / Gist)..." style="flex:2;" />
          <button id="loadRemoteTplBtn" class="btn-outline">Load Internet Pack</button>
        </div>
        <div class="row" id="catStrip">
          <button class="btn-sm cat-btn" data-cat="all">All</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="flyer">Flyer</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="business_card">Business Card</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="instagram">Instagram Post</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="presentation">Presentation</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="logo">Logo</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="banner">Banner</button>
          <button class="btn-outline btn-sm cat-btn" data-cat="doc">Doc Cover</button>
        </div>
        <div id="tplGrid" class="tpl-grid"></div>
      </div>

      <!-- MAIN EDITOR WORKSPACE -->
      <div class="studio-wrap">
        <div>
          <!-- ADD ELEMENTS & PHOTOS -->
          <div class="card">
            <h3>1. Add Photos, Text & Shapes</h3>
            <div class="row" style="margin-top:0;">
              <button id="addTextBtn" class="btn-sm">+ Heading</button>
              <button id="addRectBtn" class="btn-outline btn-sm">+ Box / CTA</button>
              <button id="addCircBtn" class="btn-outline btn-sm">+ Circle</button>
              <label style="margin:0;display:inline-block;">
                <span class="btn-sm" style="background:var(--success);color:#052e16;padding:6px 11px;border-radius:8px;cursor:pointer;display:inline-block;font-weight:800;">+ Upload Photo</span>
                <input type="file" id="uploadPhotoIn" accept="image/*" style="display:none;" />
              </label>
            </div>
            <div class="row">
              <input id="photoUrlIn" placeholder="Or paste internet image URL (Unsplash/Pexels HTTPS)..." style="flex:1;" />
              <button id="addPhotoUrlBtn" class="btn-outline btn-sm">Add URL</button>
            </div>
            <div class="row">
              <div style="flex:1;">
                <label>Magic Resize (Auto-Scales Layers)</label>
                <select id="magicResizeSel">
                  <option value="1080x1350">Flyer / Portrait (1080×1350)</option>
                  <option value="1080x1080">Instagram Post (1080×1080)</option>
                  <option value="1050x600">Business Card (1050×600)</option>
                  <option value="1280x720">Presentation 16:9 (1280×720)</option>
                  <option value="1000x1000">Logo Square (1000×1000)</option>
                  <option value="1584x396">LinkedIn Banner (1584×396)</option>
                </select>
              </div>
              <div style="width:82px;">
                <label>Canvas Bg</label>
                <input type="color" id="canvasBgIn" value="#eff6ff" />
              </div>
              <div style="width:82px;">
                <label>All Text</label>
                <input type="color" id="canvasTextIn" value="#0f172a" />
              </div>
            </div>
          </div>

          <!-- ALIGNMENT & GUIDES (GRAPHIC DESIGN ONLY) -->
          <div class="card">
            <h3>2. Smart Alignment, Tidy Up & Guides</h3>
            <div class="align-grid">
              <button class="btn-outline btn-sm al-btn" data-al="left">⇤ Left</button>
              <button class="btn-outline btn-sm al-btn" data-al="centerX">↔ Center X</button>
              <button class="btn-outline btn-sm al-btn" data-al="right">⇥ Right</button>
              <button class="btn-outline btn-sm al-btn" data-al="top">⤒ Top</button>
              <button class="btn-outline btn-sm al-btn" data-al="centerY">↕ Middle Y</button>
              <button class="btn-outline btn-sm al-btn" data-al="bottom">⤓ Bottom</button>
            </div>
            <div class="row">
              <button id="tidyVBtn" class="btn-outline btn-sm" style="flex:1;">Tidy Up Vertical</button>
              <button id="tidyHBtn" class="btn-outline btn-sm" style="flex:1;">Tidy Up Horizontal</button>
            </div>
            <div class="row">
              <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;">
                <input type="checkbox" id="guidesChk" checked style="width:auto;" /> Rulers & Safe Margins
              </label>
              <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;">
                <input type="checkbox" id="snapChk" checked style="width:auto;" /> Snap to Grid
              </label>
            </div>
          </div>

          <!-- SELECTED LAYER INSPECTOR (PHOTO + TEXT + SHAPE EDITOR) -->
          <div class="card">
            <h3>3. Selected Element & Photo Editor</h3>
            <div id="noSelHint" style="font-size:0.82rem;color:var(--muted);">Click any element on the canvas (or in Layers) to edit, drag, resize, or apply photo effects.</div>
            <div id="inspectorBox" style="display:none;">
              <div class="row" style="margin-top:0;">
                <div style="flex:1;"><label>Size / Width</label><input type="range" id="elSize" min="24" max="1500" /></div>
                <div style="flex:1;"><label>Rotation (°)</label><input type="range" id="elRot" min="-180" max="180" value="0" /></div>
              </div>
              <div class="row">
                <div style="flex:1;"><label>Opacity</label><input type="range" id="elOp" min="0.1" max="1" step="0.05" value="1" /></div>
                <div style="flex:1;">
                  <label>Shadow / Glow</label>
                  <select id="elShadow">
                    <option value="none">None</option>
                    <option value="lift">Soft Drop Shadow</option>
                    <option value="deep">Deep Angled Shadow</option>
                    <option value="neon">Neon Glow</option>
                  </select>
                </div>
              </div>

              <!-- TEXT-SPECIFIC CONTROLS -->
              <div id="textProps" style="display:none;">
                <label>Text Content</label>
                <input id="elText" />
                <div class="row">
                  <div style="flex:1;">
                    <label>Font</label>
                    <select id="elFont">
                      <option value="system-ui, sans-serif">Clean Sans</option>
                      <option value="Impact, sans-serif">Bold Impact</option>
                      <option value="Georgia, serif">Editorial Serif</option>
                      <option value="'Trebuchet MS', sans-serif">Modern Tech</option>
                      <option value="monospace">Monospace</option>
                    </select>
                  </div>
                  <div style="flex:1;">
                    <label>Text Effect</label>
                    <select id="elTextFx">
                      <option value="none">Normal</option>
                      <option value="lift">Lift Shadow</option>
                      <option value="hollow">Hollow Outline</option>
                      <option value="neon">Neon Glow</option>
                      <option value="curve">Curved Arc</option>
                    </select>
                  </div>
                  <div style="width:74px;"><label>Color</label><input type="color" id="elColor" /></div>
                </div>
              </div>

              <!-- SHAPE-SPECIFIC CONTROLS -->
              <div id="shapeProps" style="display:none;">
                <div class="row">
                  <div style="flex:1;"><label>Height (px)</label><input type="range" id="elH" min="10" max="1400" /></div>
                  <div style="flex:1;"><label>Corner Radius</label><input type="range" id="elRad" min="0" max="200" /></div>
                  <div style="width:74px;"><label>Fill</label><input type="color" id="elFill" /></div>
                </div>
              </div>

              <!-- PHOTO-SPECIFIC CONTROLS (Canva Photo Editor) -->
              <div id="photoProps" style="display:none;">
                <div class="row">
                  <button id="autoEnhBtn" class="btn-sm">✨ Auto-Enhance</button>
                  <button id="resetImgBtn" class="btn-outline btn-sm">Reset Photo</button>
                </div>
                <div class="row">
                  <div style="flex:1;">
                    <label>Frame Shape</label>
                    <select id="imgFrame">
                      <option value="rect">Rectangle</option>
                      <option value="rounded">Rounded Card</option>
                      <option value="circle">Circle Avatar Frame</option>
                    </select>
                  </div>
                  <div style="flex:1;">
                    <label>Duotone / Mood Filter</label>
                    <select id="imgDuo">
                      <option value="none">Original</option>
                      <option value="pop">Punchy Pop</option>
                      <option value="warm">Warm Gold</option>
                      <option value="cool">Cool Cyber</option>
                      <option value="noir">High-Contrast Noir</option>
                      <option value="duotoneBlue">Duotone Blue</option>
                      <option value="duotoneGold">Duotone Gold</option>
                    </select>
                  </div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Brightness</label><input type="range" id="imgBri" min="50" max="170" value="100" /></div>
                  <div style="flex:1;"><label>Contrast</label><input type="range" id="imgCon" min="50" max="180" value="100" /></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Saturation</label><input type="range" id="imgSat" min="0" max="200" value="100" /></div>
                  <div style="flex:1;"><label>Blur / Focus</label><input type="range" id="imgBlur" min="0" max="16" value="0" /></div>
                </div>
                <div class="row" style="border-top:1px solid var(--border);padding-top:8px;">
                  <div style="flex:1;">
                    <label>1-Click BG Knock-Out Tolerance: <span id="bgTolVal">38</span></label>
                    <input type="range" id="bgTol" min="10" max="110" value="38" />
                  </div>
                  <button id="rmBgBtn" class="btn-outline btn-sm" style="align-self:flex-end;">Remove Solid BG</button>
                </div>
              </div>
            </div>
          </div>

          <!-- LAYERS PANEL -->
          <div class="card">
            <h3>4. Layers Panel</h3>
            <div id="layersList"></div>
          </div>

          <!-- BULK CREATE -->
          <div class="card">
            <h3>5. Bulk Create (CSV / Lines → Batch PNGs)</h3>
            <p style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Replaces <code>{{TITLE}}</code> & <code>{{SUBTITLE}}</code> in your active template. Format: <code>Title | Subtitle</code></p>
            <textarea id="bulkDesignIn" style="min-height:70px;" placeholder="50% OFF SUIT CLEANING | Same-Day Nairobi Pickup&#10;FRESH DUVET WASH | Free Delivery Over KES 1,500"></textarea>
            <div class="row"><button id="runBulkDesignBtn" class="btn-outline btn-sm">Batch Export All PNGs</button></div>
          </div>
        </div>

        <!-- RIGHT LIVE INTERACTIVE CANVAS -->
        <div class="card" style="position:sticky;top:20px;">
          <h3>
            Live Interactive Canvas (Click & Drag Elements)
            <span id="studioDimPill" class="pill pill-ok">1080×1350</span>
          </h3>
          <div class="row" style="margin-top:0;margin-bottom:10px;">
            <select id="mockupSel" style="width:auto;">
              <option value="none">Normal Canvas View</option>
              <option value="phone">Smart Mockup: Phone Frame</option>
              <option value="laptop">Smart Mockup: Laptop Screen</option>
            </select>
            <button id="expPngBtn" class="btn-sm">PNG</button>
            <button id="expTransPngBtn" class="btn-outline btn-sm">Transparent PNG</button>
            <button id="expJpgBtn" class="btn-outline btn-sm">JPG</button>
            <button id="expPdfBtn" class="btn-outline btn-sm">Print PDF</button>
            <button id="expTplJsonBtn" class="btn-outline btn-sm">Save Template (.json)</button>
          </div>
          <div id="mockupFrame" style="padding:8px;border-radius:14px;background:#080d1a;transition:all 0.2s;">
            <canvas id="studioCanvas" width="1080" height="1350" style="max-height:620px;cursor:grab;touch-action:none;"></canvas>
          </div>
          <p style="font-size:0.76rem;color:var(--muted);margin-top:8px;text-align:center;">
            Tip: Drag elements directly on the canvas. Use <strong>Save Template (.json)</strong> to add new designs to your internet catalog.
          </p>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: BRAND KIT & WCAG -->
    <div class="subpanel" data-panel="brandKit">
      <div class="grid-2">
        <div class="card">
          <h3>60-30-10 Color System (RGB Digital + CMYK Print)</h3>
          <div class="row">
            <div style="flex:1;"><label>60% Bg</label><input type="color" id="d60" value="#f8fafc" /></div>
            <div style="flex:1;"><label>30% Primary</label><input type="color" id="d30" value="#0f172a" /></div>
            <div style="flex:1;"><label>10% Accent</label><input type="color" id="d10" value="#2563eb" /></div>
          </div>
          <div id="colorReadout" style="margin-top:10px;"></div>
          <div id="wcagOut" style="margin-top:10px;"></div>
          <div class="row" style="margin-top:12px;">
            <button id="applyBrandToStudioBtn">Apply Brand Kit to Studio Canvas</button>
            <button id="copyCssBtn" class="btn-outline">Copy CSS + CMYK</button>
          </div>
        </div>
        <div class="card">
          <h3>Canva Feature Coverage (Free Browser vs. Cloud AI)</h3>
          <div class="list-item"><span><strong>100% Free in Your Studio:</strong> Templates, Photo Upload, Auto-Enhance, Color/Light Sliders, Duotone, Blur, Shadows/Glows, Solid BG Remover, Frames, Smart Mockups, Text Effects (Curve/Neon/Hollow/Lift), Alignment & Tidy Up, Layers, Rulers/Guides, Magic Resize, Bulk Create, PNG/JPG/PDF/JSON Export.</span></div>
          <div class="list-item"><span><strong>Requires Paid Server GPU / Canva Pro:</strong> Generative AI Inpainting (Magic Edit / Magic Expand) and Text-to-Image generation.</span></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: RGB/CMYK & DPI LAB -->
    <div class="subpanel" data-panel="exportLab">
      <div class="grid-2">
        <div class="card">
          <h3>Digital vs. Print Spec Advisor</h3>
          <select id="specSelect">${Object.entries(FORMAT_SPECS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select>
          <div id="specOut" style="margin-top:10px;"></div>
        </div>
        <div class="card">
          <h3>Print Sharpness (DPI) Checker</h3>
          <div class="row">
            <div style="flex:1;"><label>Width (px)</label><input type="number" id="dpiPxW" value="2480" /></div>
            <div style="flex:1;"><label>Height (px)</label><input type="number" id="dpiPxH" value="3508" /></div>
          </div>
          <div class="row">
            <div style="flex:1;"><label>Print W (in)</label><input type="number" id="dpiInW" value="8.27" step="0.1" /></div>
            <div style="flex:1;"><label>Print H (in)</label><input type="number" id="dpiInH" value="11.69" step="0.1" /></div>
          </div>
          <div id="dpiOut" style="margin-top:12px;"></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 4: CLIENT BRIEF & HABITS -->
    <div class="subpanel" data-panel="briefHabits">
      <div class="grid-2">
        <div class="card">
          <h3>Client Design Brief</h3>
          <div class="row">
            <div style="flex:1;"><label>Client</label><input id="bClient" /></div>
            <div style="flex:1;"><label>Deadline</label><input id="bDeadline" /></div>
          </div>
          <label>Conversion Goal</label><input id="bGoal" />
          <label>Deliverables</label><input id="bDeliv" />
          <label>Primary CTA</label><input id="bCta" />
          <div class="row" style="margin-top:12px;"><button id="copyBriefBtn">Copy Client Brief</button></div>
        </div>
        <div class="card">
          <h3>Pro Designer Quality Checklist</h3>
          <div class="progress-bar"><div class="progress-fill" id="habBar"></div></div>
          <p id="habTxt" style="font-size:0.82rem;color:var(--muted);margin:8px 0;"></p>
          <div id="habList"></div>
        </div>
      </div>
    </div>
  `;

  // --- SUBTAB ROUTING ---
  function switchSub(name) {
    activeSub = name;
    safeSave("designSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  // =========================================================================
  // CANVA-STYLE CANVAS STUDIO ENGINE (ALIGNMENT STRICTLY IN GRAPHIC DESIGN)
  // =========================================================================
  const canvas = root.querySelector("#studioCanvas");
  const ctx = canvas.getContext("2d");

  function uid() { return "l_" + Math.random().toString(36).slice(2, 9); }

  function normalizeLayer(raw) {
    return {
      id: raw.id || uid(),
      type: raw.type || "text",
      name: raw.name || (raw.type === "image" ? "Photo" : raw.type === "shape" ? "Shape" : "Text"),
      x: Number(raw.x) || 100,
      y: Number(raw.y) || 100,
      w: Number(raw.w) || 320,
      h: Number(raw.h) || 200,
      rot: Number(raw.rot) || 0,
      opacity: raw.opacity ?? 1,
      shadow: raw.shadow || "none",
      locked: Boolean(raw.locked),
      hidden: Boolean(raw.hidden),
      // Text props
      text: raw.text ?? "New Headline",
      fontSize: Number(raw.fontSize) || 56,
      font: raw.font || "system-ui, sans-serif",
      color: raw.color || "#0f172a",
      align: raw.align || "center",
      effect: raw.effect || "none",
      // Shape props
      shape: raw.shape || "rect",
      fill: raw.fill || "#2563eb",
      radius: Number(raw.radius) || 0,
      // Photo props
      src: raw.src || "",
      origSrc: raw.origSrc || raw.src || "",
      frame: raw.frame || "rect",
      duo: raw.duo || "none",
      bri: raw.bri ?? 100,
      con: raw.con ?? 100,
      sat: raw.sat ?? 100,
      blur: raw.blur ?? 0
    };
  }

  function getImageObj(src, onReady) {
    if (!src) return null;
    if (imgCache.has(src)) return imgCache.get(src);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { imgCache.set(src, img); onReady?.(); };
    img.onerror = () => showToast("Could not load image URL (host may block hotlinking — upload file instead).");
    img.src = src;
    return null;
  }

  function getLayerBounds(el) {
    if (el.type === "text") {
      ctx.save();
      ctx.font = `800 ${el.fontSize}px ${el.font}`;
      const tw = Math.max(80, ctx.measureText(el.text || " ").width + 20);
      const th = Math.max(36, el.fontSize * 1.25);
      ctx.restore();
      const left = el.align === "center" ? el.x - tw / 2 : el.align === "right" ? el.x - tw : el.x;
      return { x: left, y: el.y - th * 0.8, w: tw, h: th };
    }
    return { x: el.x, y: el.y, w: el.w, h: el.h };
  }

  function drawCurvedText(c, text, cx, cy, fontSize, fontFam, color) {
    c.save();
    c.font = `800 ${fontSize}px ${fontFam}`;
    c.fillStyle = color;
    c.textAlign = "center";
    const radius = Math.max(180, fontSize * 5.2);
    const chars = [...text];
    const angleStep = (fontSize * 0.72) / radius;
    const totalAngle = angleStep * (chars.length - 1);
    c.translate(cx, cy + radius * 0.65);
    c.rotate(-totalAngle / 2);
    chars.forEach((ch) => {
      c.fillText(ch, 0, -radius * 0.65);
      c.rotate(angleStep);
    });
    c.restore();
  }

  function renderStudio(exporting = false, transparentBg = false, overrideVars = null) {
    if (canvas.width !== docW || canvas.height !== docH) { canvas.width = docW; canvas.height = docH; }
    ctx.clearRect(0, 0, docW, docH);
    if (!transparentBg) {
      ctx.fillStyle = docBg;
      ctx.fillRect(0, 0, docW, docH);
    }

    layers.forEach((el) => {
      if (el.hidden) return;
      ctx.save();
      ctx.globalAlpha = el.opacity;

      // Shadow / Glow
      if (el.shadow === "lift" || el.effect === "lift") {
        ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      } else if (el.shadow === "deep") {
        ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 28; ctx.shadowOffsetX = 12; ctx.shadowOffsetY = 16;
      } else if (el.shadow === "neon" || el.effect === "neon") {
        ctx.shadowColor = el.type === "text" ? el.color : "#38bdf8"; ctx.shadowBlur = 26;
      }

      const b = getLayerBounds(el);
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (el.rot) {
        ctx.translate(cx, cy);
        ctx.rotate((el.rot * Math.PI) / 180);
        ctx.translate(-cx, -cy);
      }

      if (el.type === "shape") {
        ctx.fillStyle = el.fill;
        ctx.beginPath();
        if (el.shape === "circle") {
          ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w / 2, el.h / 2, 0, 0, Math.PI * 2);
        } else {
          ctx.roundRect(el.x, el.y, el.w, el.h, el.radius || 0);
        }
        ctx.fill();
      } else if (el.type === "image") {
        const img = getImageObj(el.src, () => renderStudio(false));
        if (img) {
          ctx.save();
          ctx.beginPath();
          if (el.frame === "circle") ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w / 2, el.h / 2, 0, 0, Math.PI * 2);
          else if (el.frame === "rounded") ctx.roundRect(el.x, el.y, el.w, el.h, 36);
          else ctx.rect(el.x, el.y, el.w, el.h);
          ctx.clip();

          const baseFilter = `brightness(${el.bri}%) contrast(${el.con}%) saturate(${el.sat}%) blur(${el.blur}px)`;
          const duo = DUOTONE_FILTERS[el.duo] || "";
          ctx.filter = `${baseFilter} ${duo}`.trim();
          ctx.drawImage(img, el.x, el.y, el.w, el.h);
          ctx.restore();
        } else {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(el.x, el.y, el.w, el.h);
        }
      } else if (el.type === "text") {
        let txt = el.text || "";
        if (overrideVars) {
          txt = txt.replace(/\{\{TITLE\}\}/g, overrideVars.title).replace(/\{\{SUBTITLE\}\}/g, overrideVars.subtitle);
        }
        if (el.effect === "curve") {
          drawCurvedText(ctx, txt, el.x, el.y, el.fontSize, el.font, el.color);
        } else {
          ctx.font = `800 ${el.fontSize}px ${el.font}`;
          ctx.textAlign = el.align || "center";
          if (el.effect === "hollow") {
            ctx.strokeStyle = el.color;
            ctx.lineWidth = Math.max(2, el.fontSize * 0.05);
            ctx.strokeText(txt, el.x, el.y);
          } else {
            ctx.fillStyle = el.color;
            ctx.fillText(txt, el.x, el.y);
          }
          ctx.textAlign = "left";
        }
      }
      ctx.restore();
    });

    if (!exporting) {
      // Rulers, 3x3 Grid & Safe Margins (Graphic Design ONLY)
      if (showGuides) {
        ctx.save();
        ctx.strokeStyle = "rgba(56,189,248,0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        const m = Math.round(Math.min(docW, docH) * 0.06);
        ctx.strokeRect(m, m, docW - m * 2, docH - m * 2);
        // Center crosshairs
        ctx.strokeStyle = "rgba(34,197,94,0.35)";
        ctx.beginPath();
        ctx.moveTo(docW / 2, 0); ctx.lineTo(docW / 2, docH);
        ctx.moveTo(0, docH / 2); ctx.lineTo(docW, docH / 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Selection bounding box
      const sel = layers.find((l) => l.id === selectedId);
      if (sel && !sel.hidden) {
        const b = getLayerBounds(sel);
        ctx.save();
        ctx.strokeStyle = sel.locked ? "#f59e0b" : "#38bdf8";
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
  }

  function syncInspector() {
    const sel = layers.find((l) => l.id === selectedId);
    root.querySelector("#noSelHint").style.display = sel ? "none" : "block";
    root.querySelector("#inspectorBox").style.display = sel ? "block" : "none";
    if (!sel) return;

    root.querySelector("#elSize").value = sel.type === "text" ? sel.fontSize : sel.w;
    root.querySelector("#elRot").value = sel.rot;
    root.querySelector("#elOp").value = sel.opacity;
    root.querySelector("#elShadow").value = sel.shadow;

    root.querySelector("#textProps").style.display = sel.type === "text" ? "block" : "none";
    root.querySelector("#shapeProps").style.display = sel.type === "shape" ? "block" : "none";
    root.querySelector("#photoProps").style.display = sel.type === "image" ? "block" : "none";

    if (sel.type === "text") {
      root.querySelector("#elText").value = sel.text;
      root.querySelector("#elFont").value = sel.font;
      root.querySelector("#elTextFx").value = sel.effect;
      root.querySelector("#elColor").value = sel.color;
    } else if (sel.type === "shape") {
      root.querySelector("#elH").value = sel.h;
      root.querySelector("#elRad").value = sel.radius;
      root.querySelector("#elFill").value = sel.fill;
    } else if (sel.type === "image") {
      root.querySelector("#imgFrame").value = sel.frame;
      root.querySelector("#imgDuo").value = sel.duo;
      root.querySelector("#imgBri").value = sel.bri;
      root.querySelector("#imgCon").value = sel.con;
      root.querySelector("#imgSat").value = sel.sat;
      root.querySelector("#imgBlur").value = sel.blur;
    }
  }

  function renderLayersPanel() {
    const box = root.querySelector("#layersList");
    box.innerHTML = "";
    [...layers].reverse().forEach((el) => {
      const realIdx = layers.indexOf(el);
      const row = document.createElement("div");
      row.className = "list-item";
      if (el.id === selectedId) row.style.borderColor = "var(--accent)";
      const name = document.createElement("span");
      name.style.cssText = "cursor:pointer;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
      name.textContent = `${el.type === "image" ? "🖼" : el.type === "shape" ? "◼" : "T"} ${el.name}`;
      name.addEventListener("click", () => { selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });

      const btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:4px;";
      const mkBtn = (txt, title, fn, cls = "btn-outline btn-sm") => {
        const b = document.createElement("button"); b.className = cls; b.textContent = txt; b.title = title;
        b.style.padding = "3px 7px"; b.addEventListener("click", fn); return b;
      };
      btns.append(
        mkBtn("↑", "Bring Forward", () => {
          if (realIdx < layers.length - 1) { [layers[realIdx], layers[realIdx + 1]] = [layers[realIdx + 1], layers[realIdx]]; renderLayersPanel(); renderStudio(); }
        }),
        mkBtn("↓", "Send Backward", () => {
          if (realIdx > 0) { [layers[realIdx], layers[realIdx - 1]] = [layers[realIdx - 1], layers[realIdx]]; renderLayersPanel(); renderStudio(); }
        }),
        mkBtn(el.locked ? "🔒" : "🔓", "Lock/Unlock", () => { el.locked = !el.locked; renderLayersPanel(); renderStudio(); }),
        mkBtn(el.hidden ? "🚫" : "👁", "Show/Hide", () => { el.hidden = !el.hidden; renderLayersPanel(); renderStudio(); }),
        mkBtn("×", "Delete", () => {
          layers.splice(realIdx, 1);
          if (selectedId === el.id) selectedId = layers[layers.length - 1]?.id || null;
          syncInspector(); renderLayersPanel(); renderStudio();
        }, "btn-danger btn-sm")
      );
      row.append(name, btns);
      box.appendChild(row);
    });
  }

  function applyTemplate(tpl) {
    docW = Number(tpl.width) || 1080;
    docH = Number(tpl.height) || 1350;
    docBg = tpl.bg || "#ffffff";
    docName = sanitizeFilename(tpl.name, "design");
    layers = (tpl.layers || []).map(normalizeLayer);
    selectedId = layers[layers.length - 1]?.id || null;
    root.querySelector("#canvasBgIn").value = isHex(docBg) ? docBg : "#ffffff";
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    const sz = `${docW}x${docH}`;
    const sel = root.querySelector("#magicResizeSel");
    if ([...sel.options].some((o) => o.value === sz)) sel.value = sz;
    syncInspector();
    renderLayersPanel();
    renderStudio();
    showToast(`Loaded template: ${tpl.name}`);
  }

  function renderTemplateGrid() {
    const q = (root.querySelector("#tplSearch").value || "").toLowerCase().trim();
    const filtered = templates.filter((t) =>
      (activeCat === "all" || t.category === activeCat) &&
      (!q || (t.name + " " + t.category).toLowerCase().includes(q))
    );
    root.querySelector("#tplCountBadge").textContent = `${filtered.length} Templates Ready`;
    const grid = root.querySelector("#tplGrid");
    grid.innerHTML = "";
    filtered.forEach((tpl) => {
      const card = document.createElement("button");
      card.className = "tpl-card";
      const sw = document.createElement("div");
      sw.className = "tpl-swatch";
      sw.style.background = tpl.bg || "#0f172a";
      sw.style.color = luminance(tpl.bg || "#0f172a") > 0.5 ? "#0f172a" : "#f8fafc";
      sw.textContent = `${tpl.width}×${tpl.height}`;
      const nm = document.createElement("div");
      nm.style.cssText = "font-size:0.8rem;font-weight:700;color:var(--text);";
      nm.textContent = tpl.name;
      const cat = document.createElement("div");
      cat.style.cssText = "font-size:0.7rem;color:var(--muted);text-transform:uppercase;margin-top:2px;";
      cat.textContent = tpl.category.replace("_", " ");
      card.append(sw, nm, cat);
      card.addEventListener("click", () => applyTemplate(tpl));
      grid.appendChild(card);
    });
  }

  async function loadCatalog(url, append = false) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("Catalog must be a JSON array");
      templates = append ? [...data, ...templates] : data;
      renderTemplateGrid();
      if (!append && templates.length) applyTemplate(templates[0]);
      else showToast(`Loaded ${data.length} templates from internet!`);
    } catch {
      if (!append) {
        templates = FALLBACK_TEMPLATES;
        renderTemplateGrid();
        applyTemplate(templates[0]);
      } else {
        showToast("Failed to load remote JSON (check HTTPS URL & CORS).");
      }
    }
  }

  // --- POINTER DRAG ON CANVAS ---
  let dragging = false, dragOffX = 0, dragOffY = 0;
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * docW,
      y: ((e.clientY - rect.top) / rect.height) * docH
    };
  }
  canvas.addEventListener("pointerdown", (e) => {
    const pt = getCanvasCoords(e);
    let hit = null;
    for (let i = layers.length - 1; i >= 0; i--) {
      const el = layers[i];
      if (el.hidden) continue;
      const b = getLayerBounds(el);
      if (pt.x >= b.x - 10 && pt.x <= b.x + b.w + 10 && pt.y >= b.y - 10 && pt.y <= b.y + b.h + 10) {
        hit = el; break;
      }
    }
    selectedId = hit ? hit.id : null;
    syncInspector(); renderLayersPanel(); renderStudio();
    if (hit && !hit.locked) {
      dragging = true;
      dragOffX = pt.x - hit.x;
      dragOffY = pt.y - hit.y;
      canvas.setPointerCapture(e.pointerId);
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel || sel.locked) return;
    const pt = getCanvasCoords(e);
    let nx = pt.x - dragOffX, ny = pt.y - dragOffY;
    if (snapGrid) { nx = Math.round(nx / 10) * 10; ny = Math.round(ny / 10) * 10; }
    sel.x = nx; sel.y = ny;
    renderStudio();
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });

  // --- TEMPLATE CONTROLS ---
  root.querySelector("#tplSearch").addEventListener("input", renderTemplateGrid);
  root.querySelectorAll(".cat-btn").forEach((b) =>
    b.addEventListener("click", () => {
      activeCat = b.dataset.cat;
      root.querySelectorAll(".cat-btn").forEach((x) => { x.className = x === b ? "btn-sm cat-btn" : "btn-outline btn-sm cat-btn"; });
      renderTemplateGrid();
    })
  );
  root.querySelector("#loadRemoteTplBtn").addEventListener("click", () => {
    const url = root.querySelector("#remoteTplUrl").value.trim();
    if (!isValidHttpUrl(url)) { showToast("Enter a valid https:// JSON URL."); return; }
    loadCatalog(url, true);
  });

  // --- ADD ELEMENTS & PHOTOS ---
  root.querySelector("#addTextBtn").addEventListener("click", () => {
    const el = normalizeLayer({ type: "text", name: "Headline", text: "NEW HEADLINE", x: docW / 2, y: docH / 2, fontSize: 64, color: "#0f172a" });
    layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio();
  });
  root.querySelector("#addRectBtn").addEventListener("click", () => {
    const el = normalizeLayer({ type: "shape", name: "CTA Box", shape: "rect", x: docW / 2 - 200, y: docH / 2 - 55, w: 400, h: 110, fill: "#2563eb", radius: 18 });
    layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio();
  });
  root.querySelector("#addCircBtn").addEventListener("click", () => {
    const el = normalizeLayer({ type: "shape", name: "Circle Accent", shape: "circle", x: docW / 2 - 140, y: docH / 2 - 140, w: 280, h: 280, fill: "#38bdf8" });
    layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio();
  });

  function addPhotoLayer(src, label) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgCache.set(src, img);
      const targetW = Math.min(docW * 0.72, img.width);
      const targetH = (img.height / img.width) * targetW;
      const el = normalizeLayer({ type: "image", name: label, src, origSrc: src, x: (docW - targetW) / 2, y: (docH - targetH) / 2, w: Math.round(targetW), h: Math.round(targetH) });
      layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio();
      showToast("Photo added — drag or edit in panel!");
    };
    img.onerror = () => showToast("Could not load photo URL. Download and upload the file instead.");
    img.src = src;
  }

  root.querySelector("#uploadPhotoIn").addEventListener("change", (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => addPhotoLayer(reader.result, file.name.slice(0, 18));
    reader.readAsDataURL(file);
    e.target.value = "";
  });
  root.querySelector("#addPhotoUrlBtn").addEventListener("click", () => {
    const url = root.querySelector("#photoUrlIn").value.trim();
    if (!isValidHttpUrl(url)) { showToast("Enter a valid https:// image URL."); return; }
    addPhotoLayer(url, "Web Photo");
  });

  // --- MAGIC RESIZE & CANVAS BG ---
  root.querySelector("#magicResizeSel").addEventListener("change", (e) => {
    const [nw, nh] = e.target.value.split("x").map(Number);
    const sx = nw / docW, sy = nh / docH;
    layers.forEach((el) => {
      el.x = Math.round(el.x * sx);
      el.y = Math.round(el.y * sy);
      if (el.type === "text") el.fontSize = Math.max(16, Math.round(el.fontSize * Math.min(sx, sy)));
      else { el.w = Math.round(el.w * sx); el.h = Math.round(el.h * sy); }
    });
    docW = nw; docH = nh;
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    syncInspector(); renderStudio();
    showToast(`Magic Resized to ${docW}×${docH}`);
  });
  root.querySelector("#canvasBgIn").addEventListener("input", (e) => { docBg = e.target.value; renderStudio(); });
  root.querySelector("#canvasTextIn")?.addEventListener("input", (e) => {
    const col = e.target.value;
    layers.forEach((el) => { if (el.type === "text" && !el.locked) el.color = col; });
    syncInspector();
    renderStudio();
  });

  // --- SMART ALIGNMENT & TIDY UP (GRAPHIC DESIGN ONLY) ---
  root.querySelectorAll(".al-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.locked) { showToast("Select an unlocked layer to align."); return; }
      const b = getLayerBounds(sel);
      const margin = Math.round(Math.min(docW, docH) * 0.06);
      const al = btn.dataset.al;
      if (al === "left") sel.x += margin - b.x;
      if (al === "centerX") sel.x += docW / 2 - (b.x + b.w / 2);
      if (al === "right") sel.x += (docW - margin) - (b.x + b.w);
      if (al === "top") sel.y += margin - b.y;
      if (al === "centerY") sel.y += docH / 2 - (b.y + b.h / 2);
      if (al === "bottom") sel.y += (docH - margin) - (b.y + b.h);
      renderStudio();
    })
  );

  root.querySelector("#tidyVBtn").addEventListener("click", () => {
    const active = layers.filter((l) => !l.hidden && !l.locked);
    if (active.length < 2) return;
    active.sort((a, b) => a.y - b.y);
    const margin = Math.round(docH * 0.12);
    const step = (docH - margin * 2) / (active.length - 1);
    active.forEach((el, i) => { el.y = Math.round(margin + i * step); });
    renderStudio(); showToast("Tidied up layers vertically");
  });
  root.querySelector("#tidyHBtn").addEventListener("click", () => {
    const active = layers.filter((l) => !l.hidden && !l.locked);
    if (active.length < 2) return;
    active.sort((a, b) => a.x - b.x);
    const margin = Math.round(docW * 0.12);
    const step = (docW - margin * 2) / (active.length - 1);
    active.forEach((el, i) => { el.x = Math.round(margin + i * step); });
    renderStudio(); showToast("Tidied up layers horizontally");
  });

  root.querySelector("#guidesChk").addEventListener("change", (e) => { showGuides = e.target.checked; renderStudio(); });
  root.querySelector("#snapChk").addEventListener("change", (e) => { snapGrid = e.target.checked; });

  // --- INSPECTOR BINDINGS ---
  const onSel = (fn) => () => { const s = layers.find((l) => l.id === selectedId); if (s && !s.locked) { fn(s); renderStudio(); } };
  root.querySelector("#elSize").addEventListener("input", onSel((s) => {
    const v = Number(root.querySelector("#elSize").value);
    if (s.type === "text") s.fontSize = Math.min(260, v);
    else if (s.type === "image") { const ratio = s.h / Math.max(1, s.w); s.w = v; s.h = Math.round(v * ratio); }
    else s.w = v;
  }));
  root.querySelector("#elRot").addEventListener("input", onSel((s) => { s.rot = Number(root.querySelector("#elRot").value); }));
  root.querySelector("#elOp").addEventListener("input", onSel((s) => { s.opacity = Number(root.querySelector("#elOp").value); }));
  root.querySelector("#elShadow").addEventListener("change", onSel((s) => { s.shadow = root.querySelector("#elShadow").value; }));

  root.querySelector("#elText").addEventListener("input", onSel((s) => { s.text = root.querySelector("#elText").value; }));
  root.querySelector("#elFont").addEventListener("change", onSel((s) => { s.font = root.querySelector("#elFont").value; }));
  root.querySelector("#elTextFx").addEventListener("change", onSel((s) => { s.effect = root.querySelector("#elTextFx").value; }));
  root.querySelector("#elColor").addEventListener("input", onSel((s) => { s.color = root.querySelector("#elColor").value; }));

  root.querySelector("#elH").addEventListener("input", onSel((s) => { s.h = Number(root.querySelector("#elH").value); }));
  root.querySelector("#elRad").addEventListener("input", onSel((s) => { s.radius = Number(root.querySelector("#elRad").value); }));
  root.querySelector("#elFill").addEventListener("input", onSel((s) => { s.fill = root.querySelector("#elFill").value; }));

  // Photo Editor Controls
  root.querySelector("#imgFrame").addEventListener("change", onSel((s) => { s.frame = root.querySelector("#imgFrame").value; }));
  root.querySelector("#imgDuo").addEventListener("change", onSel((s) => { s.duo = root.querySelector("#imgDuo").value; }));
  root.querySelector("#imgBri").addEventListener("input", onSel((s) => { s.bri = Number(root.querySelector("#imgBri").value); }));
  root.querySelector("#imgCon").addEventListener("input", onSel((s) => { s.con = Number(root.querySelector("#imgCon").value); }));
  root.querySelector("#imgSat").addEventListener("input", onSel((s) => { s.sat = Number(root.querySelector("#imgSat").value); }));
  root.querySelector("#imgBlur").addEventListener("input", onSel((s) => { s.blur = Number(root.querySelector("#imgBlur").value); }));
  root.querySelector("#bgTol").addEventListener("input", (e) => { root.querySelector("#bgTolVal").textContent = e.target.value; });

  root.querySelector("#autoEnhBtn").addEventListener("click", onSel((s) => {
    s.bri = 108; s.con = 116; s.sat = 118; s.blur = 0; syncInspector(); showToast("Auto-Enhanced photo!");
  }));
  root.querySelector("#resetImgBtn").addEventListener("click", onSel((s) => {
    s.src = s.origSrc; s.bri = 100; s.con = 100; s.sat = 100; s.blur = 0; s.duo = "none"; s.frame = "rect"; syncInspector(); showToast("Photo reset to original");
  }));

  // 1-Click Solid/Studio Background Remover (Runs 100% Free Client-Side)
  root.querySelector("#rmBgBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId);
    if (!s || s.type !== "image") return;
    const img = imgCache.get(s.origSrc) || imgCache.get(s.src);
    if (!img) return;
    try {
      const off = document.createElement("canvas");
      off.width = img.width; off.height = img.height;
      const octx = off.getContext("2d");
      octx.drawImage(img, 0, 0);
      const idata = octx.getImageData(0, 0, off.width, off.height);
      const d = idata.data;
      const bgR = d[0], bgG = d[1], bgB = d[2];
      const tol = Number(root.querySelector("#bgTol").value) || 38;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - bgR, d[i + 1] - bgG, d[i + 2] - bgB);
        if (dist < tol) d[i + 3] = 0;
        else if (dist < tol + 18) d[i + 3] = Math.round(((dist - tol) / 18) * 255);
      }
      octx.putImageData(idata, 0, 0);
      const cleaned = off.toDataURL("image/png");
      const newImg = new Image();
      newImg.onload = () => { imgCache.set(cleaned, newImg); s.src = cleaned; renderStudio(); showToast("Removed solid background!"); };
      newImg.src = cleaned;
    } catch {
      showToast("Browser blocked pixels on external URL — upload the image from your PC to remove its background.");
    }
  });

  // --- SMART MOCKUP FRAME ---
  root.querySelector("#mockupSel").addEventListener("change", (e) => {
    mockupMode = e.target.value;
    const frame = root.querySelector("#mockupFrame");
    if (mockupMode === "phone") {
      frame.style.cssText = "max-width:340px;margin:0 auto;padding:24px 12px 28px;border-radius:36px;background:#020617;border:6px solid #475569;box-shadow:0 20px 40px rgba(0,0,0,0.5);";
    } else if (mockupMode === "laptop") {
      frame.style.cssText = "padding:16px 16px 26px;border-radius:16px 16px 4px 4px;background:#020617;border:6px solid #475569;border-bottom:18px solid #64748b;";
    } else {
      frame.style.cssText = "padding:8px;border-radius:14px;background:#080d1a;";
    }
  });

  // --- MULTI-FORMAT EXPORTS & BULK CREATE ---
  function downloadCanvas(format, transparent = false) {
    renderStudio(true, transparent);
    const mime = format === "jpg" ? "image/jpeg" : "image/png";
    const a = document.createElement("a");
    a.href = format === "jpg" ? canvas.toDataURL(mime, 0.92) : canvas.toDataURL(mime);
    a.download = `${docName}.${format}`;
    a.click();
    renderStudio(false);
    showToast(`Exported ${docName}.${format}`);
  }
  root.querySelector("#expPngBtn").addEventListener("click", () => downloadCanvas("png", false));
  root.querySelector("#expTransPngBtn").addEventListener("click", () => downloadCanvas("png", true));
  root.querySelector("#expJpgBtn").addEventListener("click", () => downloadCanvas("jpg", false));
  root.querySelector("#expPdfBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline."); return; }
    renderStudio(true, false);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: docW > docH ? "l" : "p", unit: "px", format: [docW, docH], hotfixes: ["px_scaling"] });
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, docW, docH);
    pdf.save(`${docName}-print.pdf`);
    renderStudio(false);
    showToast(`Exported ${docName}-print.pdf`);
  });
  root.querySelector("#expTplJsonBtn").addEventListener("click", () => {
    const tplObj = [{ id: "custom_" + Date.now(), name: docName, category: activeCat === "all" ? "flyer" : activeCat, width: docW, height: docH, bg: docBg, layers }];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(tplObj, null, 2)], { type: "application/json" }));
    a.download = `${docName}-template.json`;
    a.click();
    showToast("Saved reusable template JSON!");
  });

  root.querySelector("#runBulkDesignBtn").addEventListener("click", async () => {
    const lines = root.querySelector("#bulkDesignIn").value.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!lines.length) { showToast("Enter at least one 'Title | Subtitle' row."); return; }
    for (let i = 0; i < lines.length; i++) {
      const [t, ...rest] = lines[i].split("|");
      renderStudio(true, false, { title: (t || "").trim(), subtitle: rest.join("|").trim() });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${docName}-bulk-${i + 1}.png`;
      a.click();
      await new Promise((r) => setTimeout(r, 250));
    }
    renderStudio(false);
    showToast(`Batch exported ${lines.length} designs!`);
  });

  // --- SUBTAB 2, 3, 4 (BRAND KIT, DPI, BRIEF & HABITS) ---
  const badgeHtml = (label, ratio, target) => `<div class="list-item"><span>${label}</span><span class="pill ${ratio >= target ? "pill-ok" : "pill-miss"}">${ratio >= target ? "PASS" : "FAIL"} (${ratio.toFixed(2)}:1)</span></div>`;
  const updateBrand = () => {
    const c60 = root.querySelector("#d60").value, c30 = root.querySelector("#d30").value, c10 = root.querySelector("#d10").value;
    const codes = [["60% Bg", formatColorCodes(c60)], ["30% Text", formatColorCodes(c30)], ["10% CTA", formatColorCodes(c10)]];
    root.querySelector("#colorReadout").innerHTML = codes.map(([l, c]) => `<div class="list-item" style="font-size:0.78rem;"><strong>${l}</strong><span>${c.hex} | ${c.rgb} | ${c.cmyk}</span></div>`).join("");
    root.querySelector("#wcagOut").innerHTML = badgeHtml("Body (60/30)", contrastRatio(c60, c30), 4.5) + badgeHtml("CTA (60/10)", contrastRatio(c60, c10), 3.0);
  };
  ["d60", "d30", "d10"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateBrand));
  root.querySelector("#applyBrandToStudioBtn").addEventListener("click", () => {
    docBg = root.querySelector("#d60").value;
    const c30 = root.querySelector("#d30").value, c10 = root.querySelector("#d10").value;
    layers.forEach((el) => { if (el.type === "text") el.color = c30; if (el.type === "shape") el.fill = c10; });
    root.querySelector("#canvasBgIn").value = docBg;
    switchSub("studio"); renderStudio(); showToast("Brand Kit applied to canvas!");
  });
  root.querySelector("#copyCssBtn").addEventListener("click", () => {
    const c60 = formatColorCodes(root.querySelector("#d60").value), c30 = formatColorCodes(root.querySelector("#d30").value), c10 = formatColorCodes(root.querySelector("#d10").value);
    copyText(`:root {\n  --bg-60: ${c60.hex}; /* ${c60.cmyk} */\n  --primary-30: ${c30.hex}; /* ${c30.cmyk} */\n  --accent-10: ${c10.hex}; /* ${c10.cmyk} */\n}`, "CSS + CMYK copied");
  });

  const renderSpec = () => {
    const s = FORMAT_SPECS[root.querySelector("#specSelect").value];
    root.querySelector("#specOut").innerHTML = `<div class="list-item"><span><strong>Dimensions</strong></span><span>${s.dims}</span></div><div class="list-item"><span><strong>Mode / DPI</strong></span><span class="pill pill-ok">${s.mode} • ${s.dpi}</span></div><div class="list-item"><span><strong>Tip:</strong> ${s.tip}</span></div>`;
  };
  root.querySelector("#specSelect").addEventListener("change", renderSpec);

  const calcDpi = () => {
    const eff = Math.round(Math.min((+root.querySelector("#dpiPxW").value || 1) / (+root.querySelector("#dpiInW").value || 1), (+root.querySelector("#dpiPxH").value || 1) / (+root.querySelector("#dpiInH").value || 1)));
    root.querySelector("#dpiOut").innerHTML = `<div class="list-item"><span>Effective Print Density: <strong>${eff} DPI</strong></span><span class="pill ${eff >= 300 ? "pill-ok" : "pill-miss"}">${eff >= 300 ? "CRISP 300+ DPI" : "LOW RESOLUTION"}</span></div>`;
  };
  ["dpiPxW", "dpiPxH", "dpiInW", "dpiInH"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", calcDpi));

  [["bClient", "client"], ["bDeadline", "deadline"], ["bGoal", "goal"], ["bDeliv", "deliverables"], ["bCta", "cta"]].forEach(([id, k]) => {
    const el = root.querySelector(`#${id}`); el.value = savedBrief[k] || "";
    el.addEventListener("input", () => { savedBrief[k] = el.value; safeSave("designBrief", savedBrief); });
  });
  root.querySelector("#copyBriefBtn").addEventListener("click", () => copyText(`DESIGN BRIEF — ${savedBrief.client}\nGoal: ${savedBrief.goal}\nDeliverables: ${savedBrief.deliverables}\nCTA: ${savedBrief.cta}\nDeadline: ${savedBrief.deadline}`, "Client brief copied"));

  function renderHabits() {
    safeSave("designerHabits", savedHabits);
    const list = root.querySelector("#habList"); list.innerHTML = "";
    let cnt = 0;
    DESIGNER_HABITS.forEach((h) => {
      if (savedHabits[h.id]) cnt++;
      const row = document.createElement("label"); row.className = "list-item"; row.style.cssText = "cursor:pointer;justify-content:flex-start;color:var(--text);";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.style.width = "auto"; cb.checked = Boolean(savedHabits[h.id]);
      cb.addEventListener("change", () => { savedHabits[h.id] = cb.checked; renderHabits(); });
      const sp = document.createElement("span"); sp.innerHTML = `<strong>${h.title}</strong> — <span style="color:var(--muted);font-size:0.8rem;">${h.desc}</span>`;
      row.append(cb, sp); list.appendChild(row);
    });
    const pct = Math.round((cnt / DESIGNER_HABITS.length) * 100);
    root.querySelector("#habBar").style.width = `${pct}%`;
    root.querySelector("#habTxt").textContent = `Readiness: ${pct}% (${cnt}/${DESIGNER_HABITS.length})`;
  }

  // Init
  updateBrand(); renderSpec(); calcDpi(); renderHabits();
  loadCatalog("./templates/catalog.json?v=13", false);
  switchSub(activeSub);
}


