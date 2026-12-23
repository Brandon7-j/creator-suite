import { mountDirectTextControl } from "../utils/directTextControl.js?v=54";
import { getSafaricomLogoSvgDataUrl, getLipaNaMpesaHeaderSvgDataUrl } from "../utils/safaricomAssets.js?v=54";
import { smartPickLayer, isDecorOverlay, isCandidateDigitBox, findDigitBoxGroup, alignDigitBoxRow, addDigitBoxToRow, removeDigitBoxFromRow, fillDigitsIntoRow, createAlignedDigitRow, splitMpesaCardIntoLayers } from "../utils/boxAligner.js?v=54";
import { STAR_GLOW_50, BEST_3_STYLE_COMBOS, PRO_LUT_PRESETS, findStarGlowById, applyGlobalPostFx, applyHighPassSharpen, applyChromaticAberration, applySkinGlareSmooth, applyThreeSizeHierarchy } from "../utils/proGlowPack.js?v=54";
import { MPESA_THEMES, MPESA_TYPES, MPESA_STYLES, drawMpesaCardLayer, normalizeKePhone } from "../utils/mpesaCardWidget.js?v=54";
import { MAGIC_RESIZE_FORMATS, magicResizeLayers, upscaleAndSharpenImage, smartExpandPhotoCanvas, extractSmartPaletteFromImage, buildAiImageUrl, computeMagneticSnap, exportPrintReadyPdfWithMarks } from "../utils/proStudioSuite.js?v=54";
import { loadEditableImageSrc } from "../utils/photoBridge.js?v=54";
import { evaluatePosterQuality, autoFixPosterLayers, autoFixSinglePosterRule, buildPosterByType } from "../utils/posterAudit.js?v=54";
import { TOP_LANGUAGES, getLangMeta, translateTextOnline } from "../utils/multiLang.js?v=54";
import { toggleShortcutsModal } from "../utils/shortcutsModal.js?v=54";
import { saveWorkspace, loadWorkspace, clearWorkspace } from "../utils/studioStore.js?v=54";
import { ICON_QUICK_CHIPS, searchIconifyIcons, getIconifyPreviewUrl, fetchIconSvgDataUrl } from "../utils/iconifySearch.js?v=54";
import { translateTextBetweenEnSw } from "../utils/kiswahiliHelper.js?v=54";
import { CANVAS_BG_STYLES, MASTER_STYLE_PRESETS, drawCanvasBackground } from "../utils/pageThemes.js?v=54";
import { getGrainPattern, drawSpecialShape, createRimGlowDataUrl, knockOutSolidBg, eraseTransparentAtPoint, magicPatchAtPoint, sampleRegionEdgeColor, smartPatchPhotoRect } from "../utils/designProTricks.js?v=54";
import { TOP_20_FONTS, STICKER_LIBRARY, STYLE_PALETTES, loadGoogleFontOnDemand, buildPromptTemplate, generateQrDataUrl, drawChartLayer } from "../utils/designTemplates.js?v=54";
import { LOCAL_BUSINESS_PRESETS, MPESA_CHROME_CHIPS, getWwwSearchLinks, generateAiTemplatesForQuery, searchOnlineAssets } from "../utils/aiTemplateSearch.js?v=54";
import { copyText, isValidHttpUrl, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=54";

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

const DUOTONE_FILTERS = {
  none: "", pop: "contrast(1.18) saturate(1.25)", warm: "sepia(0.32) saturate(1.25) brightness(1.06)",
  cool: "hue-rotate(185deg) saturate(1.2) contrast(1.08)", noir: "grayscale(1) contrast(1.3)",
  duotoneBlue: "grayscale(1) sepia(1) hue-rotate(185deg) saturate(3.2) contrast(1.15)",
  duotoneGold: "grayscale(1) sepia(1) hue-rotate(12deg) saturate(3.0) contrast(1.12)"
};

const FORMAT_SPECS = {
  igCarousel: { name: "Instagram / LinkedIn (4:5)", dims: "1080 × 1350 px", mode: "RGB", dpi: "72–150 PPI", tip: "Keep 80px+ outer margins for mobile feeds." },
  logoMaster: { name: "Brand Logo Master Pack", dims: "Vector (1000 × 1000 px)", mode: "RGB + CMYK", dpi: "Vector SVG", tip: "Export SVG + Transparent PNG for signage." },
  printFlyer: { name: "A4 Print Flyer / Lipa na M-Pesa Stand", dims: "2480 × 3508 px + 3mm Bleed", mode: "CMYK", dpi: "300 DPI Min", tip: "Turn on Print Bleed guides before exporting PDF." },
  businessCard: { name: "Business Card", dims: "1050 × 600 px (3.5×2 in)", mode: "CMYK", dpi: "300 DPI", tip: "Keep text 0.25 in inside the trim edge." }
};

export function renderDesign(root) {
  let activeSub = safeLoad("designSubTab", "studio");
  let templates = [];
  let pages = [];
  let pageIdx = 0;
  let docW = 1080, docH = 1350, docBg = "#FFFFFF", docBgStyle = "subtle_paper", docName = "lipa-na-mpesa";
  let layers = [];
  let selectedId = null;
  let showGuides = true, showBleed = false, snapGrid = true, grainOverlay = false, freeSqueeze = true, sideLayoutIdx = 0, studioPostFx = { lut: "none", vignette: false, cmykSafe: false };
  let copiedStyle = null, savedVersions = safeLoad("designVersions", []);
  let paletteIdx = 0;
  let drawMode = false, drawBrush = "pen", drawColor = "#06B6D4", drawSize = 10;
  let eraserMode = false, eraserType = "patch", eraserSize = 36, activeEraseCanvas = null, photoToolMode = "none", boxDragStart = null, boxDragCur = null;
  let undoStack = [], redoStack = [], dragBadgeText = "", magneticLines = [], reviewComments = safeLoad("designComments", []), savedBrandKits = safeLoad("designBrandKits", []);
  let timerSec = 0, timerHandle = null, isHydrated = false, autoSaveTimer = null, posterAuditTimer = null, langMode = "en", copiedLayer = null, editingTextId = null;
  const imgCache = new Map();

  root.innerHTML = `
    <h2 class="page-title">3. Pro Graphic Design Studio (AI Online Template Search & Full Canva Toolbar)</h2>
    <p class="page-sub">Search online templates (Lipa na M-Pesa, Laundry, Crusade, Cyber Café), replace/erase/flip/crop/delete elements, add pages, and export multi-page PDFs.</p>

    <div class="subtabs" id="dTabs">
      <button class="subtab-btn" data-sub="studio">1. Pro Design Studio</button>
      <button class="subtab-btn" data-sub="brandKit">2. Brand Kit & WCAG</button>
      <button class="subtab-btn" data-sub="exportLab">3. RGB/CMYK & DPI Lab</button>
    </div>

    <!-- SUBTAB 1: PRO STUDIO -->
    <div class="subpanel" data-panel="studio">
      <!-- AI ONLINE TEMPLATE & PHOTO SEARCH BAR -->
      <div class="card">
        <h3>
          🤖 AI Online Template & Photo Search (Lipa na M-Pesa, Laundry, Crusade & More)
          <span id="tplCountBadge" class="pill pill-ok">Online Ready</span>
        </h3>
        <div class="row" style="margin-top:0;">
          <input id="promptTplInput" placeholder="Search online templates: e.g. Lipa na M-Pesa template, Aqualine Laundry, Cyber Cafe Price List..." value="Lipa na M-Pesa template" style="flex:3;" />
          <select id="promptSizeSel" style="flex:1;">
            <option value="1080x1350">Flyer / Poster (1080×1350)</option>
            <option value="1080x1080">Square Post (1080×1080)</option>
            <option value="1280x720">Banner 16:9 (1280×720)</option>
            <option value="1050x600">Business Card (1050×600)</option>
            <option value="1584x396">LinkedIn Cover (1584×396)</option>
          </select>
          <button id="aiSearchOnlineBtn">🔍 AI Search Online</button>
        </div>
        <div class="row">
          <select id="localBizSel" style="width:auto;padding:5px 8px;font-size:0.76rem;font-weight:700;">
            <option value="">🇰🇪 All Matatu, Sacco & Local Business Templates (23)...</option>
            ${LOCAL_BUSINESS_PRESETS.map((p) => `<option value="${p.query}">${p.label}</option>`).join("")}
          </select>
          <span style="font-size:0.75rem;color:var(--muted);">Quick:</span>
          <button class="btn-outline btn-sm qgen-btn" data-q="Matatu Route & Fare Poster">Matatu Route</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Sacco Savings & Loans">Sacco</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Hotel & Restaurant Menu">Hotel Menu</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Lipa na M-Pesa template">Lipa na M-Pesa</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="M-Pesa Agent Float">M-Pesa Agent Float</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Royal Kinyozi & Salon Price List">Kinyozi / Salon</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Prime 50x100 Plots Ruiru">Real Estate Plots</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Aqualine Laundry Services">Laundry Flyer</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Cyber Cafe Price List">Cyber Price List</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Great Gospel Crusade Campaign">Crusade Campaign</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Weekend Mega Sale Promo">Business Promo</button>
          <button class="btn-outline btn-sm qgen-btn" data-q="Custom Brand Announcement">Others</button>
          <button id="shuffleStyleBtn" class="btn-outline btn-sm">🎨 Shuffle</button>
          <select id="masterPresetSel" style="width:auto;padding:5px 8px;font-size:0.76rem;">
            <option value="">★ Master Font & Color Guide...</option>
            ${MASTER_STYLE_PRESETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}
          </select>
        </div>

        <div class="row" style="margin-top:6px;gap:5px;">
          <span style="font-size:0.73rem;color:#4ade80;font-weight:800;">💚 M-Pesa Filters:</span>
          ${MPESA_CHROME_CHIPS.map((c) => `<button class="btn-outline btn-sm qgen-btn mpesa-chrome-chip" data-q="${c.q}" style="padding:3px 8px;font-size:0.72rem;">${c.label}</button>`).join("")}
        </div>

        <!-- Live AI Template Matches & Internet Photos -->
        <div id="aiTplMatches" style="margin-top:8px;"></div>
        <div id="onlinePhotoResults" class="online-res-grid" style="display:none;"></div>

        <details style="margin-top:8px;">
          <summary style="cursor:pointer;font-size:0.8rem;color:var(--accent);font-weight:700;">Browse Saved Catalog & Import External JSON Template Pack ▾</summary>
          <div class="row">
            <input id="tplSearch" placeholder="Filter catalog..." style="flex:1;" />
            <input id="remoteTplUrl" placeholder="Paste external HTTPS .json pack URL..." style="flex:2;" />
            <button id="loadRemoteTplBtn" class="btn-outline btn-sm">Load URL</button>
          </div>
          <div id="tplGrid" class="tpl-grid"></div>
        </details>
      </div>

      <div class="studio-wrap">
        <!-- LEFT TOOL SIDEBAR -->
        <div>
          <!-- 0. 10/10 POSTER QUALITY COACH & TYPE STARTER -->
          <div class="card" id="posterAuditCard" style="border-color:var(--accent);">
            <h3>🎯 10/10 Poster Coach <span id="posterScorePill" class="pill pill-ok">--/100</span></h3>
            <label style="margin-top:0;">Start a 10/10 Poster by Type (30–40% White Space + 2 Fonts + CTA/QR):</label>
            <div class="row" style="margin-top:4px;">
              <button class="btn-outline btn-sm poster-type-btn" data-ptype="event">🎉 Event Poster</button>
              <button class="btn-outline btn-sm poster-type-btn" data-ptype="business">🛍 Business Promo</button>
              <button class="btn-outline btn-sm poster-type-btn" data-ptype="school">🎓 School Project</button>
            </div>
            <div class="row" style="margin-top:8px;">
              <button id="posterNextProbBtn" class="btn-sm" style="background:#ef4444;color:#fff;" title="Jump to next poster problem">👉 Next</button><button id="posterAutoFixBtn" class="btn-sm" style="flex:1;background:#22c55e;color:#052e16;">✨ Auto-Fix All</button>
              <button id="posterAddCtaBtn" class="btn-outline btn-sm">+ Add CTA & QR</button>
            </div>
            <div id="posterAuditSummary" style="font-size:0.75rem;color:var(--muted);margin:8px 0 6px;">Analyzing layout, typography, contrast & CTA...</div>
            <details open>
              <summary style="cursor:pointer;font-size:0.76rem;color:var(--accent);font-weight:700;margin-bottom:6px;">4-Pillar Quality Checklist (12 Click-to-Fix Rules) ▾</summary>
              <div id="posterChecksList"></div>
            </details>
          </div>
          <div class="card">
            <h3>1. Elements, Uploads, QR, Charts & Draw</h3>
            <div class="row" style="margin-top:0;">
              <button id="addTextBtn" class="btn-sm">+ Text</button>
              <button id="addRectBtn" class="btn-outline btn-sm">+ Box</button>
              <button id="addCircBtn" class="btn-outline btn-sm">+ Circle</button>
              <button id="addArrowBtn" class="btn-outline btn-sm">+ Arrow</button>
              <button id="addChartBtn" class="btn-outline btn-sm">+ Chart</button><button id="addMpesaCardBtn" class="btn-sm" style="background:#00A651;color:#ffffff;" title="Insert a free-resizable Lipa na M-Pesa card that squeezes into any space">💚 + M-Pesa Card</button>
              <label style="margin:0;display:inline-block;">
                <span class="btn-sm" style="background:var(--success);color:#052e16;padding:6px 10px;border-radius:8px;cursor:pointer;display:inline-block;font-weight:800;">+ Upload</span>
                <input type="file" id="uploadPhotoIn" accept="image/*" style="display:none;" />
              </label>
            </div>
            <div class="row">
              <select id="stickerSel" style="flex:1;">
                <option value="">-- Vector Icon / Sticker --</option>
                ${STICKER_LIBRARY.map((s) => `<option value="${s.glyph}">${s.glyph} ${s.label}</option>`).join("")}
              </select>
              <button id="addStickerBtn" class="btn-outline btn-sm">Insert</button>
            </div>
            <!-- Online Vector SVG Icon Search (Iconify) -->
            <div style="border-top:1px solid var(--border);margin-top:8px;padding-top:8px;">
              <label style="margin:0 0 4px;color:var(--accent);">✨ Online Vector SVG Icons (Transparent)</label>
              <div class="row" style="margin-top:0;">
                <input id="svgIconSearchIn" placeholder="Search SVG icon (whatsapp, bus, phone, cross)..." value="whatsapp" style="flex:1;" />
                <input type="color" id="svgIconColorIn" value="#ffffff" style="width:38px;height:32px;" title="SVG Icon Color" />
                <button id="svgIconSearchBtn" class="btn-outline btn-sm">Find SVG</button>
              </div>
              <div class="row" style="margin-top:4px;gap:4px;">
                ${ICON_QUICK_CHIPS.slice(0, 8).map((c) => `<button class="btn-outline btn-sm svg-q-chip" data-q="${c.q}" style="padding:3px 6px;font-size:0.7rem;">${c.label}</button>`).join("")}
              </div>
              <div id="svgIconGrid" class="svg-icon-grid" style="display:none;"></div>
            </div>
            <div class="row">
              <input id="qrInput" placeholder="QR URL / Till / Phone..." value="M-PESA TILL: 123456" style="flex:1;" />
              <button id="addQrBtn" class="btn-outline btn-sm">+ QR Code</button>
            </div>
            <div class="row">
              <input id="photoUrlIn" placeholder="Paste HTTPS photo URL..." style="flex:1;" />
              <button id="addPhotoUrlBtn" class="btn-outline btn-sm">Add URL</button>
            </div>

            <!-- Freehand Draw -->
            <div class="row" style="border-top:1px solid var(--border);padding-top:8px;">
              <button id="toggleDrawBtn" class="btn-outline btn-sm">✏ Draw: OFF</button>
              <select id="drawBrushSel" style="width:98px;"><option value="pen">Pen</option><option value="marker">Marker</option><option value="highlighter">Highlighter</option></select>
              <input type="color" id="drawColorIn" value="#06B6D4" style="width:38px;height:30px;" />
              <input type="range" id="drawSizeIn" min="2" max="42" value="10" style="width:70px;" />
            </div>

            <!-- Pro Depth, Lighting & Secret Elements -->
            <div style="border-top:1px solid var(--border);margin-top:8px;padding-top:8px;">
              <label style="margin:0 0 4px;color:var(--accent);">✨ Pro Depth, Lighting & Secret Elements</label>
              <div class="row" style="margin-top:0;">
                <button id="trickBehindBtn" class="btn-outline btn-sm">Text Behind Subject</button>
                <button id="trickRimBtn" class="btn-outline btn-sm">Rim Glow</button>
                <button id="trickShadowBtn" class="btn-outline btn-sm">+ Floor Shadow</button>
                <button id="trickScrimBtn" class="btn-outline btn-sm">+ Dark Scrim</button>
                <button id="trickSpotBtn" class="btn-outline btn-sm">+ Spotlight</button>
                <button id="trickGlassBtn" class="btn-outline btn-sm">+ Glass Card</button>
                <button id="trickBlobBtn" class="btn-outline btn-sm">+ Blob</button>
                <button id="trickTearBtn" class="btn-outline btn-sm">+ Paper Tear</button>
                <button id="trickMicroBtn" class="btn-outline btn-sm">+ Micro Pair</button>
                <button id="trickGrainBtn" class="btn-outline btn-sm">Grain: OFF</button>
              </div>
              <label style="margin:8px 0 4px;color:#fbbf24;">✨ Add Glowing & Campaign Design Stuff</label>
              <div class="row" style="margin-top:0;">
                                                                                                                              </div>
                            <div style="border-top:1px solid var(--border);margin-top:8px;padding-top:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <label style="margin:0;color:#fbbf24;">✨ Top 50 Star &amp; Glowing Design Styles</label>
                  <span id="glowCountPill" class="pill pill-ok" style="font-size:0.68rem;">0/3 ideal</span>
                </div>
                <div class="row" style="margin:0 0 6px;gap:4px;">
                  <button id="glowSparkleBtn" class="btn-sm" style="background:#f59e0b;color:#0f172a;font-weight:800;" title="Your signature golden star scatter box (resizable & customizable)">🌟 Sparkles Box</button>
                  <button id="glowFrameBtn" class="btn-outline btn-sm" title="Glowing neon rounded border frame">🔲 Neon Frame</button>
                  <button id="glowTickBtn" class="btn-outline btn-sm" title="Glowing green ballot checkmark box">☑ Ballot Tick</button>
                  <button id="glowFlareBtn" class="btn-outline btn-sm">✨ Flare</button>
                  <button id="glowRingBtn" class="btn-outline btn-sm">⭕ Ring</button>
                  <button id="glowBeamBtn" class="btn-outline btn-sm">⚡ Beam</button>
                  <button id="glowSealBtn" class="btn-outline btn-sm">🏅 Seal</button>
                  <button id="glowKenyaBtn" class="btn-outline btn-sm">🇰🇪 Ribbon</button>
                  <button id="glowSafaricomBtn" class="btn-sm" style="background:#00A651;color:#fff;font-weight:800;" title="Insert crisp vector Safaricom icon onto any poster">🟢 Safaricom Icon</button>
                  <button id="glowMpesaWordmarkBtn" class="btn-outline btn-sm" title="Insert crisp Lipa na M-Pesa phone wordmark">📱 M-Pesa Logo</button>
                </div>
                <div class="row" style="margin-top:0;">
                  <select id="starGlow50Sel" style="flex:1;font-size:0.75rem;">
                    <option value="">Pick From 50 Star &amp; Glow Styles (5 Categories)...</option>
                    ${Object.values(STAR_GLOW_50).map((cat) => `<optgroup label="${cat.group}">${cat.items.map((it) => `<option value="${it.id}">${it.label}</option>`).join("")}</optgroup>`).join("")}
                  </select>
                </div>
                <div class="row" style="margin-top:5px;">
                  <select id="starCombo3Sel" style="flex:1;font-size:0.74rem;">
                    <option value="">⚡ Apply Clean 3-Style Combo (No Clutter)...</option>
                    ${Object.entries(BEST_3_STYLE_COMBOS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
                  </select>
                  <button id="clearGlowsBtn" class="btn-outline btn-sm" title="Remove all glow layers to start fresh">Clear FX</button>
                </div>
                <div class="row" style="margin-top:6px;">
                  <select id="studioLutSel" style="flex:1;font-size:0.74rem;">
                    ${Object.entries(PRO_LUT_PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
                  </select>
                  <button id="studioVigBtn" class="btn-outline btn-sm">Vignette: OFF</button>
                </div>
                <div class="row" style="margin-top:5px;">
                  <button id="studioCmykBtn" class="btn-outline btn-sm">🖨 CMYK Check: OFF</button>
                  <button id="studio3SizeBtn" class="btn-outline btn-sm">Aa 3-Size Rule</button>
                </div>
              </div>
            </div>

            <!-- 1-Click Magic Resize -->
            <div class="row" style="border-top:1px solid var(--border);padding-top:8px;">
              <select id="magicResizeSel" style="flex:1;">
                <option value="">🪄 1-Click Magic Resize (Story, A4, Square, Banner)...</option>
                ${MAGIC_RESIZE_FORMATS.map((f) => `<option value="${f.id}">${f.label}</option>`).join("")}
              </select>
            </div>
            <!-- Generative AI Text-to-Image -->
            <div style="border-top:1px solid var(--border);margin-top:8px;padding-top:8px;">
              <label style="margin:0 0 4px;color:#c084fc;">✨ Generative AI Text-to-Image (Free)</label>
              <div class="row" style="margin-top:0;">
                <input id="aiGenPromptIn" placeholder="Describe an image (e.g. modern Nairobi tech background)..." style="flex:1;" />
                <button id="aiGenImgBtn" class="btn-sm" style="background:#9333ea;color:#ffffff;">Generate</button>
              </div>
            </div>
            <!-- Resize & Canvas Bg -->
            <div class="row" style="border-top:1px solid var(--border);padding-top:8px;">
              <div style="width:70px;"><label>W</label><input type="number" id="custW" value="1080" min="100" /></div>
              <div style="width:70px;"><label>H</label><input type="number" id="custH" value="1350" min="100" /></div>
              <div style="width:62px;"><label>Unit</label><select id="custUnit"><option value="px">px</option><option value="in">in</option><option value="mm">mm</option></select></div>
              <button id="applyDimBtn" class="btn-outline btn-sm" style="align-self:flex-end;">Resize</button>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Canvas Bg</label><input type="color" id="canvasBgIn" value="#FFFFFF" /></div>
              <div style="flex:1;"><label>All Text</label><input type="color" id="canvasTextIn" value="#0F172A" /></div>
            </div>
            <label>Canvas Background Style</label>
            <select id="canvasBgStyleSel">${CANVAS_BG_STYLES.map((b) => `<option value="${b.id}">${b.label}</option>`).join("")}</select>
          </div>

          <!-- 2. ALIGNMENT & GUIDES (GRAPHIC DESIGN ONLY) -->
          <div class="card">
            <h3>2. Position, Alignment & Guides</h3>
            <div class="align-grid">
              <button class="btn-outline btn-sm al-btn" data-al="left">⇤ Left</button>
              <button class="btn-outline btn-sm al-btn" data-al="centerX">↔ Center X</button>
              <button class="btn-outline btn-sm al-btn" data-al="right">⇥ Right</button>
              <button class="btn-outline btn-sm al-btn" data-al="top">⤒ Top</button>
              <button class="btn-outline btn-sm al-btn" data-al="centerY">↕ Middle Y</button>
              <button class="btn-outline btn-sm al-btn" data-al="bottom">⤓ Bottom</button>
            </div>
            <div class="row">
              <button id="tidyVBtn" class="btn-outline btn-sm" style="flex:1;">Tidy Vertical</button>
              <button id="tidyHBtn" class="btn-outline btn-sm" style="flex:1;">Tidy Horizontal</button>
            </div>
            <div class="row">
              <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="guidesChk" checked style="width:auto;" /> Guides</label>
              <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="bleedChk" style="width:auto;" /> Print Bleed</label>
              <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="snapChk" checked style="width:auto;" /> Snap</label>
            </div>
          </div>

          <!-- 3. INSPECTOR -->
          <div class="card">
            <h3>3. Selected Element Inspector</h3>
            <div id="noSelHint" style="font-size:0.8rem;color:var(--muted);">Click any element on canvas to edit, replace, flip, erase, or press <strong>Delete</strong> to remove.</div>
            <div id="inspectorBox" style="display:none;">
              <div class="row" style="margin-top:0;">
                <div style="flex:1;"><label>X</label><input type="number" id="elX" /></div>
                <div style="flex:1;"><label>Y</label><input type="number" id="elY" /></div>
                <div style="flex:1;"><label>Size/W</label><input type="number" id="elSize" /></div>
                <div style="flex:1;"><label>Rot°</label><input type="number" id="elRot" /></div>
              </div>
              <div class="row">
                <div style="flex:1;"><label>Shadow / Glow</label><select id="elShadow"><option value="none">None</option><option value="lift">Soft Lift</option><option value="colored">Colored Deep Shadow</option><option value="deep">Deep Angled</option><option value="neon">Neon Glow</option></select></div>
                <div style="flex:1;"><label>Eraser Size: <span id="erVal">36px</span></label><input type="range" id="eraserSizeIn" min="8" max="90" value="36" /></div>
              </div>
              <div class="row">
                <div style="width:58px;"><label>Glow</label><input type="color" id="elGlowCol" value="#38bdf8" /></div>
                <div style="flex:1;"><label>Glow Power: <span id="glowVal">0px</span></label><input type="range" id="elGlowBlur" min="0" max="60" value="0" /></div>
                <div style="width:58px;"><label>Ring</label><input type="color" id="elRingCol" value="#f59e0b" /></div>
                <div style="flex:1;"><label>Ring px</label><input type="range" id="elRingW" min="0" max="24" value="0" /></div>
              </div>

              <div id="textProps" style="display:none;">
                <label>Text Copy</label><input id="elText" />
                <div class="row">
                  <select id="elFont" style="flex:1;">
                    <optgroup label="Top 22 On-Demand Fonts">
                      ${TOP_20_FONTS.map((f) => `<option value="${f.name}">${f.name} — ${f.category}</option>`).join("")}
                    </optgroup>
                    <optgroup label="System">
                      <option value="system-ui, sans-serif">System Sans</option>
                      <option value="Georgia, serif">Georgia Serif</option>
                      <option value="Impact, sans-serif">Impact</option>
                    </optgroup>
                  </select>
                  <label style="margin:0;"><span class="btn-outline btn-sm" style="padding:6px 8px;border-radius:7px;cursor:pointer;display:inline-block;">+.TTF</span><input type="file" id="uploadFontIn" accept=".ttf,.otf,.woff,.woff2" style="display:none;" /></label>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Weight: <span id="fwVal">800</span></label><input type="range" id="elWeight" min="100" max="900" step="100" value="800" /></div>
                  <div style="flex:1;"><label>Stroke: <span id="stVal">0px</span></label><input type="range" id="elStrokeW" min="0" max="16" value="0" /></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Spacing</label><input type="range" id="elTrack" min="-4" max="24" value="0" /></div>
                  <div style="flex:1;"><label>Effect</label><select id="elTextFx"><option value="none">Normal</option><option value="lift">Lift</option><option value="hollow">Hollow</option><option value="neon">Neon</option><option value="extrude3d">3D Extruded Block</option><option value="glitch">Glitch</option><option value="splice">Splice</option><option value="echo">Echo</option><option value="curve">Curved</option></select></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Color</label><input type="color" id="elColor" /></div>
                  <div style="flex:1;"><label>Stroke</label><input type="color" id="elStrokeCol" value="#000000" /></div>
                  <div style="flex:1;"><label>Align</label><select id="elAlign"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Line Height: <span id="lhVal">1.25</span></label><input type="range" id="elLineH" min="0.85" max="2.2" step="0.05" value="1.25" /></div>
                  <label style="display:flex;align-items:center;gap:5px;margin:14px 0 0;cursor:pointer;"><input type="checkbox" id="elTextBgOn" style="width:auto;" /> Highlight BG</label>
                  <div style="width:52px;"><label>BG</label><input type="color" id="elTextBgCol" value="#0f172a" /></div>
                </div>
              </div>

              <div id="shapeProps" style="display:none;">
                <div class="row">
                  <div style="flex:1;"><label>Height</label><input type="range" id="elH" min="8" max="1400" /></div>
                  <div style="flex:1;"><label>Corners</label><input type="range" id="elRad" min="0" max="200" /></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Border px</label><input type="range" id="elShapeBW" min="0" max="24" value="0" /></div>
                  <div style="width:66px;"><label>Fill</label><input type="color" id="elFill" /></div>
                  <div style="width:66px;"><label>Border</label><input type="color" id="elShapeBC" value="#ffffff" /></div>
                </div>
              </div>

              <div id="chartProps" style="display:none;">
                <div class="row">
                  <select id="chType" style="flex:1;"><option value="bar">Bar Chart</option><option value="pie">Pie Chart</option><option value="donut">Donut Chart</option></select>
                  <input type="color" id="chColor" value="#38bdf8" style="width:64px;" />
                </div>
                <label>Data (Label:Value)</label><input id="chData" value="Q1:40,Q2:68,Q3:95,Q4:130" />
              </div>

              <div id="sparklesProps" style="display:none;border-top:1px solid var(--border);margin-top:8px;padding-top:8px;">
                <label style="margin-top:0;color:#fbbf24;">🌟 Gold Sparkles Box Controls (Drag Any Edge to Squeeze!)</label>
                <div class="row" style="margin-top:4px;">
                  <div style="flex:1;"><label>Star Style</label>
                    <select id="spStyleSel">
                      <option value="classic">Classic Gold &amp; White 4-Pt (Original)</option>
                      <option value="all_gold">All Metallic Gold 4-Pt</option>
                      <option value="five_gold">5-Point Metallic Gold Stars</option>
                      <option value="mixed_gold">Mixed 4-Pt &amp; 5-Pt Gold</option>
                      <option value="shooting">Shooting Gold Stars</option>
                      <option value="gold_bokeh">Gold Stars + Bokeh</option>
                    </select>
                  </div>
                  <div style="flex:1;"><label>Box Frame</label>
                    <select id="spBorderSel">
                      <option value="none">Borderless (Floating Stars)</option>
                      <option value="gold_glow">Gold Glow Border</option>
                      <option value="double_gold">Double Gold Frame</option>
                      <option value="frosted">Frosted Gold Card</option>
                    </select>
                  </div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Stars: <span id="spCountVal">12</span></label><input type="range" id="spCountIn" min="4" max="40" value="12" /></div>
                  <div style="flex:1;"><label>Size: <span id="spScaleVal">1.0×</span></label><input type="range" id="spScaleIn" min="0.5" max="2.2" step="0.1" value="1.0" /></div>
                  <button id="spShuffleBtn" class="btn-outline btn-sm" style="margin-top:14px;" title="Scatter stars to new positions inside the box">🎲 Shuffle</button>
                </div>
              </div>
              <div id="mpesaProps" style="display:none;border-top:1px solid var(--border);margin-top:8px;padding-top:8px;">
                <label style="margin-top:0;color:#4ade80;">💚 20-Feature Lipa na M-Pesa Generator (Live Preview)</label>
                <!-- 1. Service, Bank Theme & Design Style -->
                <div class="row" style="margin-top:4px;">
                  <div style="flex:1;"><label>Service Type</label><select id="mpTypeSel"><option value="till">Buy Goods (Till)</option><option value="paybill">Paybill + Account</option><option value="pochi">Pochi la Biashara</option><option value="agent">M-Pesa Agent</option><option value="send_money">Send Money</option></select></div>
                  <div style="flex:1;"><label>Bank / Color Preset</label><select id="mpThemeSel">${Object.entries(MPESA_THEMES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Design Style Theme</label><select id="mpStyleSel">${Object.entries(MPESA_STYLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
                  <label style="display:flex;align-items:center;gap:4px;margin:16px 0 0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpUseCustomColChk" style="width:auto;" /> Custom</label>
                  <div style="width:46px;"><label>Hex</label><input type="color" id="mpCustomColIn" value="#00A651" /></div>
                </div>

                <!-- 2. Number, Account & Verification Fields -->
                <div class="row">
                  <div style="flex:1;"><label>Main Number (Auto-Scales Boxes)</label><input id="mpNumIn" placeholder="418433" /></div>
                  <div style="flex:1;"><label>Account / Store No.</label><input id="mpAccIn" placeholder="INVOICE 01" /></div>
                </div>
                <div class="row" style="gap:8px;">
                  <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpDividedChk" checked style="width:auto;" /> Divided Digit Boxes</label>
                  <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpBlankAccChk" style="width:auto;" /> Blank Write-In Acc</label>
                  <input type="number" id="mpBlankAccCount" value="7" min="4" max="12" style="width:52px;padding:3px 5px;" title="Number of blank write-in boxes" />
                </div>

                <!-- 3. Business Name, Case Control & Name to Confirm -->
                <div class="row">
                  <div style="flex:1;"><label>Business / Shop Name (Auto-Fits)</label><input id="mpMerchIn" placeholder="Ochieng's Shop" /></div>
                  <label style="display:flex;align-items:center;gap:4px;margin:16px 0 0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpUpperChk" checked style="width:auto;" /> ALL CAPS</label>
                </div>
                <label>Name to Confirm (Registered Recipient Before PIN)</label>
                <input id="mpConfirmIn" placeholder="e.g. BRANDON OCHIENG ENTERPRISES" />

                <!-- 4. Dual Logos Upload & Size Slider -->
                <div class="row" style="align-items:center;">
                  <label style="margin:0;cursor:pointer;"><span class="btn-outline btn-sm" style="padding:4px 7px;border-radius:6px;display:inline-block;">+ Shop Logo</span><input type="file" id="mpLogo1File" accept="image/*" style="display:none;" /></label>
                  <label style="margin:0;cursor:pointer;"><span class="btn-outline btn-sm" style="padding:4px 7px;border-radius:6px;display:inline-block;">+ Partner/Bank Logo</span><input type="file" id="mpLogo2File" accept="image/*" style="display:none;" /></label>
                  <button id="mpClearLogosBtn" class="btn-outline btn-sm" style="padding:4px 7px;">Clear</button>
                  <div style="flex:1;"><label style="margin:0;font-size:0.7rem;">Logo Size</label><input type="range" id="mpLogoSizeIn" min="26" max="120" value="58" /></div>
                </div>

                <!-- 5. Scan-to-Pay QR, WhatsApp Confirmation QR, Steps & Cross-Network USSD -->
                <div class="row">
                  <div style="flex:1;"><label>WhatsApp SMS Confirm Phone</label><input id="mpWaPhoneIn" placeholder="0700 000 000" /></div>
                  <label style="display:flex;align-items:center;gap:4px;margin:16px 0 0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpWaQrChk" style="width:auto;" /> WA QR</label>
                  <label style="display:flex;align-items:center;gap:4px;margin:16px 0 0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpQrChk" checked style="width:auto;" /> Pay QR</label>
                </div>
                <div class="row" style="gap:8px;align-items:center;">
                  <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpStepsChk" checked style="width:auto;" /> How-to-Pay Steps</label>
                  <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mpCrossNetChk" checked style="width:auto;" /> Airtel/T-Kash USSD</label>
                  <label style="margin:0;cursor:pointer;"><span class="btn-outline btn-sm" style="padding:3px 7px;border-radius:6px;display:inline-block;">+ Official QR</span><input type="file" id="mpCustomQrFile" accept="image/*" style="display:none;" /></label>
                </div>

                <label>Custom Footer / Wi-Fi / CTA Banner</label>
                <input id="mpFootIn" placeholder="Fast • Cashless • Free Wi-Fi: SHOP2026" />

                <!-- 6. Paper Sizes, Portrait/Landscape, 1200x1200 Square & Side-by-Side Fitting -->
                <div class="row" style="margin-top:8px;">
                  <select id="mpPaperSizeSel" style="flex:1;font-size:0.74rem;">
                    <option value="">📐 Paper / Social Size...</option>
                    <option value="2480x3508">A4 Counter Poster (Portrait)</option>
                    <option value="3508x2480">A4 Counter Banner (Landscape)</option>
                    <option value="1748x2480">A5 Tabletop Stand (Portrait)</option>
                    <option value="2480x1748">A5 Tabletop Stand (Landscape)</option>
                    <option value="1240x1748">A6 Small Till Sticker</option>
                    <option value="2800x3960">A3 Wall / Window Poster</option>
                    <option value="1200x1200">1200×1200 WhatsApp / Social Square</option>
                  </select>
                  <button id="mpFlipOrientBtn" class="btn-outline btn-sm">⇄ Flip Orient</button>
                </div>
                <div class="row" style="margin-top:6px;">
                  <button class="btn-outline btn-sm mp-fit-btn" data-pos="right">◨ Right</button>
                  <button class="btn-outline btn-sm mp-fit-btn" data-pos="left">◧ Left</button>
                  <button class="btn-outline btn-sm mp-fit-btn" data-pos="bottom">⬓ Bottom</button>
                  <button class="btn-outline btn-sm mp-fit-btn" data-pos="corner">◰ Corner</button>
                  <button id="mpDualExportBtn" class="btn-sm" style="background:#00A651;color:#fff;">🖨+🖼 PDF+PNG</button>
                </div>
              </div>
              <div id="photoProps" style="display:none;">
                <div class="row">
                  <button id="autoEnhBtn" class="btn-sm">✨ Auto-Enhance</button>
                  <button id="upscaleImgBtn" class="btn-outline btn-sm" title="Double resolution & sharpen for crisp printing">🔍 2× Upscale</button>
                  <button id="expandImgBtn" class="btn-outline btn-sm" title="Smoothly expand photo edges outward">↔ Expand BG</button>
                  <button id="extractPalBtn" class="btn-outline btn-sm" title="Extract 5 matching brand colors from this photo">🎨 Colors</button>
                  <button id="highPassImgBtn" class="btn-outline btn-sm" title="High-Pass face & print sharpening (#6 Pro Secret)">⚡ High-Pass</button>
                  <button id="rgbSplitImgBtn" class="btn-outline btn-sm" title="Subtle RGB chromatic aberration split (#8 Pro Secret)">🌈 RGB Split</button>
                  <button id="skinSmoothImgBtn" class="btn-outline btn-sm" title="Reduce outdoor rally sweat glare on skin (#12 Pro Secret)">✨ Smooth Glare</button>
                  <button id="resetImgBtn" class="btn-outline btn-sm">Reset</button>
                </div>
                <div id="extractedPaletteRow" class="swatch-row" style="margin-top:6px;"></div>
                <div class="row">
                  <div style="flex:1;"><label>Shadows</label><input type="range" id="imgShadows" min="0" max="60" value="0" /></div>
                  <div style="flex:1;"><label>Soft Edge</label><input type="range" id="imgFeather" min="0" max="45" value="0" /></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Frame</label><select id="imgFrame"><option value="rect">Rect</option><option value="rounded">Rounded</option><option value="circle">Circle</option></select></div><div style="flex:1;"><label>Fit</label><select id="imgFitMode"><option value="cover">Auto-Cover (No Stretch)</option><option value="stretch">Free Squeeze (Stretch)</option><option value="contain">Fit Inside</option></select></div><div style="flex:1;"><label>Blend</label><select id="imgBlend"><option value="source-over">Normal</option><option value="multiply">Multiply</option><option value="screen">Screen</option><option value="overlay">Overlay</option><option value="soft-light">Soft Light</option></select></div>
                  <div style="flex:1;"><label>Filter</label><select id="imgDuo"><option value="none">Original</option><option value="pop">Pop</option><option value="warm">Warm</option><option value="cool">Cool</option><option value="noir">Noir</option><option value="duotoneBlue">Duotone Blue</option><option value="duotoneGold">Duotone Gold</option></select></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Bright</label><input type="range" id="imgBri" min="50" max="170" value="100" /></div>
                  <div style="flex:1;"><label>Contrast</label><input type="range" id="imgCon" min="50" max="180" value="100" /></div>
                  <div style="flex:1;"><label>Saturate</label><input type="range" id="imgSat" min="0" max="200" value="100" /></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>Temp</label><input type="range" id="imgWarm" min="0" max="60" value="0" /></div>
                  <div style="flex:1;"><label>Tint</label><input type="range" id="imgTint" min="-45" max="45" value="0" /></div>
                  <div style="flex:1;"><label>Blur</label><input type="range" id="imgBlur" min="0" max="16" value="0" /></div>
                </div>
                <div class="row">
                  <div style="flex:1;"><label>BG Tol: <span id="bgTolVal">38</span></label><input type="range" id="bgTol" min="10" max="110" value="38" /></div>
                  <div style="flex:1;"><label>Vignette</label><input type="range" id="imgVig" min="0" max="80" value="0" /></div>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <h3>4. Layers Panel <span style="display:flex;gap:4px;"><button id="groupLayersBtn" class="btn-outline btn-sm" title="Group selected with layer below">🔗 Group</button><button id="ungroupLayersBtn" class="btn-outline btn-sm" title="Ungroup selected">⛓ Ungroup</button></span></h3>
            <div id="layersList"></div>
          </div>

          <div class="card">
            <h3>5. Bulk Create (Batch PNGs)</h3>
            <textarea id="bulkDesignIn" style="min-height:60px;" placeholder="Title 1 | Subtitle 1&#10;Title 2 | Subtitle 2"></textarea>
            <div class="row"><button id="runBulkDesignBtn" class="btn-outline btn-sm">Batch Export PNGs</button></div>
          </div>
        </div>

        <!-- RIGHT CANVA-STYLE WORKSPACE (TOP TOOLBAR + FLOATING PILL + CANVAS + BOTTOM PAGE BAR) -->
        <div class="card" style="position:sticky;top:12px;">
          <!-- FILE / UNDO / EXPORT STRIP -->
          <div class="row" style="margin:0 0 8px;justify-content:space-between;">
            <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
              <button id="undoBtn" class="btn-outline btn-sm" title="Ctrl+Z">↶</button>
              <button id="redoBtn" class="btn-outline btn-sm" title="Ctrl+Y">↷</button>
              <button id="saveVerBtn" class="btn-outline btn-sm">💾 Ver</button>
              <select id="verHistorySel" style="width:86px;padding:4px;"><option value="">Versions</option></select>
              <select id="mockupSel" style="width:auto;padding:4px 6px;">
                <option value="none">Flat Canvas</option><option value="phone">Phone</option><option value="laptop">Laptop</option><option value="billboard">Billboard</option>
              </select>
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
              <button id="posterScoreBadge" class="pill pill-ok" style="cursor:pointer;border:none;font-weight:800;" title="Click to open 10/10 Poster Quality Coach">🎯 Poster: --</button><span id="autoSavePill" class="pill pill-ok" title="Changes auto-save automatically">💾 Saved</span><button id="resetStudioWsBtn" class="btn-outline btn-sm" title="Start fresh canvas">↺ Reset</button><span id="studioDimPill" class="pill pill-ok">1080×1350</span>
              <button id="expPngBtn" class="btn-sm">PNG</button>
              <button id="expTransPngBtn" class="btn-outline btn-sm">Trans PNG</button>
              <button id="expJpgBtn" class="btn-outline btn-sm">JPG</button>
              <button id="expPdfBtn" class="btn-outline btn-sm">PDF</button><button id="expPrintPdfBtn" class="btn-outline btn-sm" title="300 DPI Print PDF with 3mm Bleed & Crop Marks">🖨 300DPI</button><button id="expDualPdfPngBtn" class="btn-sm" style="background:#00A651;color:#fff;" title="Download both Print PDF and Digital PNG at once">🖨+🖼 Dual</button>
              <button id="expSvgBtn" class="btn-outline btn-sm">SVG</button>
              <button id="expTplJsonBtn" class="btn-outline btn-sm">JSON</button>
            </div>
          </div>

          <!-- CANVA CONTEXTUAL TOP TOOLBAR (EXACT FEATURES FROM SCREENSHOT) -->
          <div class="canva-topbar">
            <button id="tbEditBtn" class="btn-outline">Edit</button>
            <label style="margin:0;cursor:pointer;">
              <span class="btn-outline" style="padding:5px 9px;font-size:0.76rem;border-radius:7px;display:inline-block;">Replace</span>
              <input type="file" id="tbReplaceFile" accept="image/*" style="display:none;" />
            </label>
            <button id="rmBgBtn" class="btn-outline">BG Remover</button>
            <button id="tbPatchBtn" class="btn-outline" title="Brush over unwanted objects inside an uploaded photo to delete & blend">🧹 Magic Delete</button><button id="tbEraserBtn" class="btn-outline" title="Erase photo pixels to transparent">✂ Eraser</button>
            <span class="canva-sep"></span>
            <button class="canva-dot tb-swatch" data-c="#1D4ED8" style="background:#1D4ED8;" title="Royal Blue"></button>
            <button class="canva-dot tb-swatch" data-c="#00A651" style="background:#00A651;" title="M-Pesa Green"></button>
            <button class="canva-dot tb-swatch" data-c="#F59E0B" style="background:#F59E0B;" title="Gold"></button>
            <button class="canva-dot tb-swatch" data-c="#FFFFFF" style="background:#FFFFFF;" title="White"></button>
            <span class="canva-sep"></span>
            <button id="tbFreeSqueezeBtn" class="btn-sm" title="Allow free squeezing in any direction (width & height independently)">🔓 Squeeze: ON</button><button id="fitBesidePhotoBtn" class="btn-outline" title="Auto-fit selected M-Pesa card or element neatly beside your photo">◫ Fit Beside Photo</button><button id="tbFlipOrientBtn" class="btn-outline" title="Flip Canvas between Portrait & Landscape">⇄ Portrait/Land</button><button id="tbAlignBoxesBtn" class="btn-sm" style="background:#00A651;color:#fff;" title="Align Till, Paybill, Pochi or Send Money digit boxes in 1 click">⊞ Align Boxes</button><button id="tbCropBtn" class="btn-outline" title="Cycle Crop / Zoom Fit">⌌ Crop</button>
            <button id="tbFlipHBtn" class="btn-outline" title="Flip Horizontal">⇄ Flip H</button>
            <button id="tbFlipVBtn" class="btn-outline" title="Flip Vertical">⇅ Flip V</button>
            <span title="Transparency" style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:var(--muted);">
              🏁<input type="range" id="elOp" min="0.1" max="1" step="0.05" value="1" style="width:58px;" />
            </span>
            <span class="canva-sep"></span>
            <select id="tbAnimSel" style="width:94px;">
              <option value="none">✨ Animate</option>
              <option value="fade">Fade In</option>
              <option value="rise">Rise Up</option>
              <option value="pop">Pop Scale</option>
              <option value="slide">Slide In</option>
            </select>
            <button id="tbPosFrontBtn" class="btn-outline" title="Bring Forward">↑ Front</button>
            <button id="tbPosBackBtn" class="btn-outline" title="Send Backward">↓ Back</button>
            <button id="copyStyleBtn" class="btn-outline" title="Ctrl+Alt+C">🖌 Style</button>
            <button id="pasteStyleBtn" class="btn-outline" title="Ctrl+Alt+V">Paste</button><span class="canva-sep"></span><select id="tbLangSel" style="width:118px;" title="Choose Kiswahili or Top 15 Languages">${TOP_LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}</select><button id="tbTranslateBtn" class="btn-outline" title="Translate canvas text to selected language">🌍 Translate</button>
          </div>

                    <!-- ADD, EDIT MESSAGE & DELETE PHOTOS DIRECTLY INSIDE AN UPLOADED PHOTO -->
          <div id="photoEditBar" class="canva-topbar" style="border-color:#22c55e;background:rgba(20,83,45,0.22);margin-top:-4px;">
            <span style="font-size:0.72rem;font-weight:800;color:#4ade80;">📷 Photo Editor:</span>
            <label style="margin:0;cursor:pointer;">
              <span class="btn-sm" style="background:#0ea5e9;color:#082f49;padding:5px 9px;font-size:0.76rem;border-radius:7px;display:inline-block;font-weight:800;" title="Open a downloaded photo to edit & add other photos inside it">📂 Open Photo</span>
              <input type="file" id="openBasePhotoFile" accept="image/*" style="display:none;" />
            </label>
            <button id="editTextInPhotoBtn" class="btn-outline" title="Drag a box over any flat text in your uploaded photo to erase & type new text">✏ Edit Text in Photo</button>
            <button id="eraseBoxInPhotoBtn" class="btn-outline" title="Drag a box over any logo/object inside your photo to delete & fill it">▭ Erase Box</button>
            <label style="margin:0;cursor:pointer;">
              <span class="btn-outline" style="padding:5px 9px;font-size:0.76rem;border-radius:7px;display:inline-block;" title="Add a photo inside a glowing gold circle (great for Candidate Photo)">⭕ + Photo in Circle</span>
              <input type="file" id="inPhotoCircleFile" accept="image/*" style="display:none;" />
            </label>
            <label style="margin:0;cursor:pointer;">
              <span class="btn-outline" style="padding:5px 9px;font-size:0.76rem;border-radius:7px;display:inline-block;" title="Add another photo or logo inside the photo">🖼 + Add Photo</span>
              <input type="file" id="inPhotoOverlayFile" accept="image/*" style="display:none;" />
            </label>
            <button id="inPhotoTextBtn" class="btn-outline">+ Text</button>
            <button id="inPhotoBadgeBtn" class="btn-outline">+ Badge</button>
            <button id="inPhotoStickerBtn" class="btn-outline">+ Icon</button>
            <button id="clipToPhotoBtn" class="btn-outline" title="Clip or unclip selected element strictly inside the base photo">📌 Clip Inside</button><button id="delSubPhotoBtn" class="btn-danger" title="Delete selected added photo or patch">🗑 Del Photo</button>
            <button id="bakePhotoBtn" class="btn-sm" style="background:#22c55e;color:#052e16;" title="Flatten overlays into base photo">🔗 Merge</button>
            <button id="restoreBasePhotoBtn" class="btn-outline" title="Restore original uploaded photo">↺ Restore</button>
          </div>

          <!-- ⊞ DIGIT-BOX ALIGNER & INDIVIDUAL ELEMENT ACTION BAR -->
          <div id="boxAlignBar" class="canva-topbar" style="display:none;border-color:#00A651;background:rgba(0,166,81,0.14);margin-top:-4px;gap:5px;">
            <span style="font-size:0.72rem;font-weight:800;color:#4ade80;">⊞ Boxes:</span>
            <button id="baAutoAlignBtn" class="btn-sm" style="background:#00A651;color:#fff;" title="Straighten row, equalize box sizes, space evenly & center">⊞ Auto-Align Row</button>
            <button class="btn-outline btn-sm ba-gap-btn" data-gap="8" title="Tight spacing">Tight</button>
            <button class="btn-outline btn-sm ba-gap-btn" data-gap="14" title="Normal spacing">Normal</button>
            <button class="btn-outline btn-sm ba-gap-btn" data-gap="22" title="Wide spacing">Wide</button>
            <button class="btn-outline btn-sm ba-pos-btn" data-align="left" title="Align row left">⬅</button>
            <button class="btn-outline btn-sm ba-pos-btn" data-align="center" title="Center row on poster">↔</button>
            <button class="btn-outline btn-sm ba-pos-btn" data-align="right" title="Align row right">➡</button>
            <button id="baAddBoxBtn" class="btn-outline btn-sm" title="Add another box to this row & re-align">+ Box</button>
            <button id="baDelBoxBtn" class="btn-outline btn-sm" title="Remove 1 box & re-align">− Box</button>
            <input id="baDigitsIn" placeholder="0742790442 / 418433" style="width:136px;padding:4px 7px;font-size:0.74rem;" />
            <button id="baFillBtn" class="btn-outline btn-sm" title="Put these digits inside the aligned boxes">🔢 Fill</button>
            <button id="baBlankBtn" class="btn-outline btn-sm" title="Clear digits to blank write-in boxes">☐ Blank</button>
            <select id="baInsertRowSel" style="width:168px;padding:4px 6px;font-size:0.73rem;">
              <option value="">+ Insert Aligned Boxes...</option>
              <option value="pochi">10-Box Pochi la Biashara</option>
              <option value="till">6-Box Buy Goods Till</option>
              <option value="paybill">6-Box Paybill Number</option>
              <option value="send_money">10-Box Send Money</option>
            </select>
          </div>

          <!-- FLOATING ELEMENT ACTION PILL (Replace / Lock / Duplicate / Delete — like Canva screenshot) -->
          <div id="floatingBar" class="canva-float-pill" style="display:none;">
            <span id="floatSelName" style="font-size:0.74rem;color:#94a3b8;font-weight:700;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Element</span>
            <button id="flReplaceBtn" class="btn-outline" title="Replace Photo or Text">⇄ Replace</button>
            <button id="flLockBtn" class="btn-outline" title="Lock / Unlock">🔓</button>
            <button id="flSwBtn" class="btn-outline" title="Translate Selected Text">🌍 Translate</button><button id="flDupBtn" class="btn-outline" title="Duplicate Element">⧉</button>
            <button id="flDelBtn" class="btn-danger" title="Delete (Del Key)">🗑 Delete</button>
          </div>

          <!-- LIVE CANVAS -->
          <div id="mockupFrame" style="padding:8px;border-radius:14px;background:#080d1a;transition:all 0.2s;">
            <canvas id="studioCanvas" width="1080" height="1350" style="max-height:610px;cursor:default;touch-action:none;"></canvas>
          </div>

          <!-- + ADD PAGE BUTTON (matching Canva screenshot) -->
          <button id="addPageStudioBtn" class="add-page-btn">+ Add page</button>

          <!-- BOTTOM BAR (Notes, Timer, Page Nav, Zoom Slider) -->
          <div class="canva-bottombar">
            <div style="display:flex;gap:6px;align-items:center;">
              <button id="dNotesBtn" class="btn-outline btn-sm">📝 Notes</button><button id="commentsBtn" class="btn-outline btn-sm">💬 Review</button><button id="shareSyncBtn" class="btn-outline btn-sm" title="Export or import cross-device sync file">☁ Sync</button><input type="file" id="importSyncFile" accept=".json,.ochieng" style="display:none;" />
              <button id="dTimerBtn" class="btn-outline btn-sm">⏱ Timer</button><button id="dShortcutsBtn" class="btn-outline btn-sm" title="View Keyboard Shortcuts (?)">⌨ Shortcuts</button><button id="dDistanceViewBtn" class="btn-outline btn-sm" title="Simulate reading poster from 6 feet away">👁 6ft View</button>
              <span id="dTimerTxt" style="color:var(--accent);font-weight:700;"></span>
            </div>
            <div style="display:flex;gap:5px;align-items:center;">
              <button id="prevPageBtn" class="btn-outline btn-sm">←</button>
              <span id="pagesCountLbl" style="font-weight:700;">Pages 1/1</span>
              <button id="nextPageBtn" class="btn-outline btn-sm">→</button>
              <button id="dupPageBtn" class="btn-outline btn-sm" title="Duplicate Page">⧉</button>
              <button id="delPageBtn" class="btn-danger btn-sm" title="Delete Page">🗑</button>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="range" id="dZoomRange" min="150" max="760" value="540" style="width:86px;" />
              <span id="dZoomPct">100%</span>
            </div>
          </div>
                    <textarea id="dPageNoteBox" style="display:none;margin-top:8px;min-height:58px;" placeholder="Notes for this design page..."></textarea>
          <div id="commentsPanel" style="display:none;margin-top:8px;padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--panel-alt);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:0.78rem;color:var(--accent);">💬 Client & Team Review Notes (Saved in Project Sync)</strong>
              <button id="importSyncBtn" class="btn-outline btn-sm">📥 Load Sync File</button>
            </div>
            <div class="row" style="margin-top:0;">
              <input id="commentIn" placeholder="Leave feedback (e.g. Make Till number bigger)..." style="flex:1;" />
              <button id="addCommentBtn" class="btn-sm">Post</button>
            </div>
            <div id="commentsList" style="margin-top:6px;"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: BRAND KIT & WCAG -->
    <div class="subpanel" data-panel="brandKit">
      <div class="grid-2">
        <div class="card">
          <h3>60-30-10 Brand Color System (RGB + CMYK)</h3>
          <div class="row">
            <div style="flex:1;"><label>60% Bg</label><input type="color" id="d60" value="#FFFFFF" /></div>
            <div style="flex:1;"><label>30% Primary</label><input type="color" id="d30" value="#0F172A" /></div>
            <div style="flex:1;"><label>10% Accent</label><input type="color" id="d10" value="#00A651" /></div>
          </div>
          <div id="colorReadout" style="margin-top:10px;"></div>
          <div id="wcagOut" style="margin-top:10px;"></div>
                    <div class="row" style="margin-top:12px;">
            <button id="applyBrandToStudioBtn">Apply Brand Kit to Canvas</button>
            <button id="copyCssBtn" class="btn-outline">Copy CSS + CMYK</button>
          </div>
          <div style="border-top:1px solid var(--border);margin-top:12px;padding-top:10px;">
            <label style="margin-top:0;">Save Reusable Brand Kit (Colors + Fonts + Logo)</label>
            <div class="row" style="margin-top:4px;">
              <input id="designBrandNameIn" placeholder="Brand Kit Name (e.g. Ochieng Dev)" style="flex:1;" />
              <select id="designBrandFontIn" style="width:140px;">
                <option value="Montserrat">Montserrat</option>
                <option value="Space Grotesk">Space Grotesk</option>
                <option value="Poppins">Poppins</option>
                <option value="Oswald">Oswald</option>
                <option value="Cinzel">Cinzel</option>
              </select>
              <label style="margin:0;cursor:pointer;"><span class="btn-outline btn-sm" style="padding:6px 8px;border-radius:7px;display:inline-block;">+ Logo</span><input type="file" id="brandLogoFile" accept="image/*" style="display:none;" /></label>
              <button id="saveDesignBrandBtn" class="btn-sm">Save Kit</button>
            </div>
            <div id="designBrandKitsList" style="margin-top:8px;"></div>
          </div>
        </div>
        <div class="card">
          <h3>Canva Pro Controls Built In</h3>
          <div class="list-item"><span><strong>AI Online Search:</strong> Generates Lipa na M-Pesa, Laundry, Cyber & Campaign templates + fetches live internet photos.</span></div>
          <div class="list-item"><span><strong>Element Actions:</strong> Replace, BG Remover, Interactive Pixel Eraser, Flip H/V, Crop Zoom, Animate, Lock, Duplicate & Delete.</span></div>
          <div class="list-item"><span><strong>Multi-Page Workspace:</strong> Add/duplicate/delete pages, zoom slider, sprint timer, page notes & multi-page PDF export.</span></div>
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
  `;

  function switchSub(name) {
    activeSub = name; safeSave("designSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  const canvas = root.querySelector("#studioCanvas");
  const ctx = canvas.getContext("2d");
  function uid() { return "l_" + Math.random().toString(36).slice(2, 9); }

  function syncActivePageToArray() {
    if (!pages[pageIdx]) pages[pageIdx] = { note: "" };
    pages[pageIdx] = { ...pages[pageIdx], w: docW, h: docH, bg: docBg, bgStyle: docBgStyle, layers };
  }
  function loadPageFromArray(newIdx) {
    syncActivePageToArray();
    pageIdx = Math.max(0, Math.min(pages.length - 1, newIdx));
    const p = pages[pageIdx];
    docW = p.w; docH = p.h; docBg = p.bg; docBgStyle = p.bgStyle || "solid"; layers = p.layers;
    selectedId = layers[layers.length - 1]?.id || null;
    root.querySelector("#canvasBgIn").value = isHex(docBg) ? docBg : "#FFFFFF";
    root.querySelector("#canvasBgStyleSel").value = docBgStyle;
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    root.querySelector("#pagesCountLbl").textContent = `Pages ${pageIdx + 1}/${pages.length}`;
    root.querySelector("#dPageNoteBox").value = p.note || "";
    syncInspector(); renderLayersPanel(); renderStudio();
  }

  function pushHistory() {
    undoStack.push(JSON.stringify({ docW, docH, docBg, docBgStyle, layers }));
    if (undoStack.length > 60) undoStack.shift();
    redoStack = [];
  }
  function restoreSnapshot(snapStr) {
    const s = JSON.parse(snapStr);
    docW = s.docW; docH = s.docH; docBg = s.docBg; docBgStyle = s.docBgStyle || "solid"; layers = s.layers;
    syncActivePageToArray();
    root.querySelector("#canvasBgIn").value = isHex(docBg) ? docBg : "#FFFFFF";
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    syncInspector(); renderLayersPanel(); renderStudio();
  }

  function normalizeLayer(raw) {
    return {
      id: raw.id || uid(),
      type: raw.type || "text",
      name: raw.name || (raw.type === "image" ? "Photo" : raw.type === "shape" ? "Shape" : raw.type === "chart" ? "Chart" : raw.type === "draw" ? "Drawing" : "Text"),
      x: Number(raw.x) || 100, y: Number(raw.y) || 100,
      w: Number(raw.w) || 320, h: Number(raw.h) || 200,
      rot: Number(raw.rot) || 0, opacity: raw.opacity ?? 1,
      flipH: Boolean(raw.flipH), flipV: Boolean(raw.flipV), cropZoom: Number(raw.cropZoom) || 1,
      shadow: raw.shadow || "none", clipToId: raw.clipToId || "", isGlowStyle: Boolean(raw.isGlowStyle), isDigitBox: Boolean(raw.isDigitBox), starCount: Number(raw.starCount) || 12, starStyle: raw.starStyle || "classic", starScale: Number(raw.starScale) || 1, starSeed: Number(raw.starSeed) || 77, starBorder: raw.starBorder || "none", blendMode: raw.blendMode || "source-over", glowColor: raw.glowColor || "", glowBlur: Number(raw.glowBlur) || 0, borderWidth: Number(raw.borderWidth) || 0, borderColor: raw.borderColor || "#F59E0B", locked: Boolean(raw.locked), hidden: Boolean(raw.hidden),
      text: raw.text ?? "NEW HEADING", fontSize: Number(raw.fontSize) || 64,
      font: raw.font || "Montserrat", fontWeight: Number(raw.fontWeight) || 800,
      strokeWidth: Number(raw.strokeWidth) || 0, strokeColor: raw.strokeColor || "#000000",
      letterSpacing: Number(raw.letterSpacing) || 0, lineHeight: Number(raw.lineHeight) || 1.25, textBgOn: Boolean(raw.textBgOn), textBgColor: raw.textBgColor || "#0F172A", groupId: raw.groupId || "",
      color: raw.color || "#0F172A", align: raw.align || "center", effect: raw.effect || "none",
      shape: raw.shape || "rect", fill: raw.fill || "#2563EB", radius: Number(raw.radius) || 0,
      src: raw.src || "", origSrc: raw.origSrc || raw.src || "",
      frame: raw.frame || "rect", duo: raw.duo || "none",
      bri: raw.bri ?? 100, shadows: Number(raw.shadows) || 0, feather: Number(raw.feather) || 0, con: raw.con ?? 100, sat: raw.sat ?? 100, warm: raw.warm ?? 0, tint: raw.tint ?? 0, vig: raw.vig ?? 0, blur: raw.blur ?? 0,
      chartType: raw.chartType || "bar", chartData: raw.chartData || "Q1:40,Q2:68,Q3:95,Q4:130", fitMode: raw.fitMode || "cover", mpesaType: raw.mpesaType || "till", mpesaTheme: raw.mpesaTheme || "safaricom", mpesaTitle: raw.mpesaTitle || "", mpesaNumber: raw.mpesaNumber || "123 456", mpesaAccount: raw.mpesaAccount || "YOUR SHOP", mpesaMerchant: raw.mpesaMerchant || "OCHIENG'S SHOP", mpesaFooter: raw.mpesaFooter || "FAST • CASHLESS • INSTANT", mpesaShowQr: raw.mpesaShowQr !== false, mpesaSub: raw.mpesaSub ?? "", mpesaSubScale: Number(raw.mpesaSubScale) || 1, mpesaHideSub: Boolean(raw.mpesaHideSub), mpesaDividedBoxes: raw.mpesaDividedBoxes !== false, mpesaBlankAccBoxes: Boolean(raw.mpesaBlankAccBoxes), mpesaBlankAccCount: Number(raw.mpesaBlankAccCount) || 7, mpesaStyle: raw.mpesaStyle || "classic", mpesaUseCustomColor: Boolean(raw.mpesaUseCustomColor), mpesaCustomColor: raw.mpesaCustomColor || "#00A651", mpesaUpperCase: raw.mpesaUpperCase !== false, mpesaConfirmName: raw.mpesaConfirmName || "", mpesaWaPhone: raw.mpesaWaPhone || "", mpesaShowWaQr: Boolean(raw.mpesaShowWaQr), mpesaCustomQr: raw.mpesaCustomQr || "", mpesaShowSteps: raw.mpesaShowSteps !== false, mpesaCrossNet: raw.mpesaCrossNet !== false, mpesaLogo1: raw.mpesaLogo1 || "", mpesaLogo2: raw.mpesaLogo2 || "", mpesaLogoSize: Number(raw.mpesaLogoSize) || 58,
      points: Array.isArray(raw.points) ? raw.points : [], brush: raw.brush || "pen", iconifyName: raw.iconifyName || "", iconColor: raw.iconColor || "", _enText: raw._enText ?? null
    };
  }

  function getImageObj(src, onReady) {
    if (!src) return null;
    if (imgCache.has(src)) return imgCache.get(src);
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => { imgCache.set(src, img); onReady?.(); };
    img.src = src;
    return null;
  }

  function getFontString(el) {
    const fam = el.font.includes(",") ? el.font : `"${el.font}", system-ui, sans-serif`;
    return `${el.fontWeight || 800} ${el.fontSize}px ${fam}`;
  }
  function measureTrackedWidth(c, text, track) {
    const chars = [...(text || " ")];
    if (!track) return c.measureText(text || " ").width;
    return chars.reduce((s, ch) => s + c.measureText(ch).width + track, 0) - track;
  }
  function drawTrackedText(c, text, x, y, align, track, strokeOnly = false, doStroke = false, lineH = null) {
    const lines = String(text || "").split("\n");
    const stepY = lineH || (parseInt((c.font.match(/(\d+)px/) || [])[1], 10) || 40) * 1.25;
    lines.forEach((line, li) => {
      const ly = y + li * stepY;
      if (!track) {
        c.textAlign = align || "center";
        if (!strokeOnly) c.fillText(line, x, ly);
        if (strokeOnly || doStroke) c.strokeText(line, x, ly);
        c.textAlign = "left";
      } else {
        const chars = [...line], totalW = measureTrackedWidth(c, line, track);
        let curX = align === "center" ? x - totalW / 2 : align === "right" ? x - totalW : x;
        c.textAlign = "left";
        for (const ch of chars) {
          if (!strokeOnly) c.fillText(ch, curX, ly);
          if (strokeOnly || doStroke) c.strokeText(ch, curX, ly);
          curX += c.measureText(ch).width + track;
        }
      }
    });
  }
  function getLayerBounds(el) {
    if (el.type === "text") {
      ctx.save(); ctx.font = getFontString(el);
      const lines = String(el.text || " ").split("\n");
      const maxLineW = Math.max(...lines.map((ln) => measureTrackedWidth(ctx, ln || " ", el.letterSpacing || 0)));
      const tw = Math.max(90, maxLineW + 24);
      const lineH = Math.max(20, el.fontSize * (el.lineHeight || 1.25));
      const th = lineH * lines.length;
      ctx.restore();
      const left = el.align === "center" ? el.x - tw / 2 : el.align === "right" ? el.x - tw : el.x;
      return { x: left, y: el.y - lineH * 0.78, w: tw, h: th };
    }
    if (el.type === "draw" && el.points.length) {
      const xs = el.points.map((p) => p.x + el.x), ys = el.points.map((p) => p.y + el.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      return { x: minX - 10, y: minY - 10, w: Math.max(40, maxX - minX + 20), h: Math.max(40, maxY - minY + 20) };
    }
    return { x: el.x, y: el.y, w: el.w, h: el.h };
  }
  function getHandles(b) {
    return {
      nw: { x: b.x, y: b.y },
      n:  { x: b.x + b.w / 2, y: b.y },
      ne: { x: b.x + b.w, y: b.y },
      w:  { x: b.x, y: b.y + b.h / 2 },
      thicken: { x: b.x + b.w, y: b.y + b.h / 2 },
      sw: { x: b.x, y: b.y + b.h },
      s:  { x: b.x + b.w / 2, y: b.y + b.h },
      resize: { x: b.x + b.w, y: b.y + b.h },
      rotate: { x: b.x + b.w / 2, y: b.y - 36 }
    };
  }
  function drawCurvedText(c, el, txt) {
    c.save(); c.font = getFontString(el); c.fillStyle = el.color; c.textAlign = "center";
    const r = Math.max(200, el.fontSize * 5.0), chars = [...txt], step = ((el.fontSize * 0.7) + (el.letterSpacing || 0)) / r;
    c.translate(el.x, el.y + r * 0.65); c.rotate(-(step * (chars.length - 1)) / 2);
    chars.forEach((ch) => { c.fillText(ch, 0, -r * 0.65); c.rotate(step); });
    c.restore();
  }

  function renderStudio(exporting = false, transparentBg = false, overrideVars = null, animState = null) {
    if (canvas.width !== docW || canvas.height !== docH) { canvas.width = docW; canvas.height = docH; }
    ctx.clearRect(0, 0, docW, docH);
    if (!transparentBg) {
      drawCanvasBackground(ctx, docW, docH, docBg, "#06B6D4", docBgStyle);
      applyGlobalPostFx(ctx, docW, docH, studioPostFx);
    if (grainOverlay) { ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = getGrainPattern(ctx); ctx.fillRect(0, 0, docW, docH); ctx.restore(); }
    }

    layers.forEach((el) => {
      if (el.hidden || el.id === editingTextId) return;
      ctx.save();
      if (el.clipToId) {
        const parentPh = layers.find((p) => p.id === el.clipToId && !p.hidden);
        if (parentPh) {
          ctx.beginPath();
          if (parentPh.frame === "circle") ctx.ellipse(parentPh.x + parentPh.w / 2, parentPh.y + parentPh.h / 2, parentPh.w / 2, parentPh.h / 2, 0, 0, Math.PI * 2);
          else if (parentPh.frame === "rounded") ctx.roundRect(parentPh.x, parentPh.y, parentPh.w, parentPh.h, 32);
          else ctx.rect(parentPh.x, parentPh.y, parentPh.w, parentPh.h);
          ctx.clip();
        }
      }
      if (el.blendMode && el.blendMode !== "source-over") ctx.globalCompositeOperation = el.blendMode;
      let aOp = el.opacity;
      let aDx = 0, aDy = 0, aSc = 1;
      if (animState) {
        const t = animState.t;
        if (animState.type === "fade") aOp *= t;
        else if (animState.type === "rise") { aOp *= t; aDy = Math.round((1 - t) * 70); }
        else if (animState.type === "slide") { aOp *= t; aDx = Math.round((1 - t) * -90); }
        else if (animState.type === "pop") { aOp *= t; aSc = 0.72 + t * 0.28; }
      }
      ctx.globalAlpha = aOp;

      if (el.shadow === "lift" || el.effect === "lift") { ctx.shadowColor = "rgba(0,0,0,0.38)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; }
      else if (el.shadow === "deep") { ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 28; ctx.shadowOffsetX = 12; ctx.shadowOffsetY = 16; }
      else if (el.shadow === "neon" || el.effect === "neon") { ctx.shadowColor = el.glowColor || (el.type === "text" ? el.color : "#38bdf8"); ctx.shadowBlur = 26; }
      else if (el.shadow === "colored") { ctx.shadowColor = isHex(el.glowColor) ? el.glowColor : "#052e16"; ctx.shadowBlur = 24; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 12; }
      if (el.glowBlur > 0) { ctx.shadowColor = el.glowColor || "#38bdf8"; ctx.shadowBlur = el.glowBlur; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }

      const b = getLayerBounds(el);
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (aDx || aDy) ctx.translate(aDx, aDy);
      if (el.rot || el.flipH || el.flipV || aSc !== 1) {
        ctx.translate(cx, cy);
        if (el.rot) ctx.rotate((el.rot * Math.PI) / 180);
        ctx.scale((el.flipH ? -1 : 1) * aSc, (el.flipV ? -1 : 1) * aSc);
        ctx.translate(-cx, -cy);
      }

      if (el.type === "shape") {
        if (drawSpecialShape(ctx, el)) { ctx.restore(); return; }
        ctx.fillStyle = el.fill;
        ctx.beginPath();
        if (el.shape === "circle") { ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w / 2, el.h / 2, 0, 0, Math.PI * 2); ctx.fill(); }
        else if (el.shape === "arrow") {
          const midY = el.y + el.h / 2, hw = Math.min(el.w * 0.35, 70);
          ctx.moveTo(el.x, midY - el.h * 0.22); ctx.lineTo(el.x + el.w - hw, midY - el.h * 0.22);
          ctx.lineTo(el.x + el.w - hw, el.y); ctx.lineTo(el.x + el.w, midY);
          ctx.lineTo(el.x + el.w - hw, el.y + el.h); ctx.lineTo(el.x + el.w - hw, midY + el.h * 0.22);
          ctx.lineTo(el.x, midY + el.h * 0.22); ctx.closePath(); ctx.fill();
        } else { ctx.roundRect(el.x, el.y, el.w, el.h, el.radius || 0); ctx.fill(); }
        if (el.strokeWidth > 0) { ctx.strokeStyle = el.strokeColor || "#ffffff"; ctx.lineWidth = el.strokeWidth; ctx.stroke(); }
      } else if (el.type === "mpesa_card") {
        drawMpesaCardLayer(ctx, el, () => renderStudio(false));
      } else if (el.type === "chart") {
        drawChartLayer(ctx, el);
      } else if (el.type === "draw" && el.points.length > 1) {
        ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = el.color; ctx.lineWidth = el.strokeWidth || 10;
        if (el.brush === "highlighter") ctx.globalAlpha = aOp * 0.42;
        ctx.beginPath(); ctx.moveTo(el.points[0].x + el.x, el.points[0].y + el.y);
        for (let i = 1; i < el.points.length; i++) ctx.lineTo(el.points[i].x + el.x, el.points[i].y + el.y);
        ctx.stroke();
      } else if (el.type === "image") {
        const img = getImageObj(el.src, () => renderStudio(false));
        if (img) {
          ctx.save(); ctx.beginPath();
          if (el.frame === "circle") ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w / 2, el.h / 2, 0, 0, Math.PI * 2);
          else if (el.frame === "rounded") ctx.roundRect(el.x, el.y, el.w, el.h, 32);
          else ctx.rect(el.x, el.y, el.w, el.h);
          ctx.clip();
          const warmF = el.warm > 0 ? `sepia(${el.warm / 100})` : "", tintF = el.tint ? `hue-rotate(${el.tint}deg)` : "";
          const shBri = (el.bri || 100) + Math.round((el.shadows || 0) * 0.45); const shCon = Math.max(60, (el.con || 100) - Math.round((el.shadows || 0) * 0.2)); ctx.filter = `brightness(${shBri}%) contrast(${shCon}%) saturate(${el.sat}%) blur(${el.blur}px) ${warmF} ${tintF} ${DUOTONE_FILTERS[el.duo] || ""}`.trim();
          const z = el.cropZoom || 1;
          const mode = el.fitMode || "cover";
          if (mode === "stretch" || !img.naturalWidth || !img.naturalHeight) {
            const dw = el.w * z, dh = el.h * z;
            ctx.drawImage(img, el.x - (dw - el.w) / 2, el.y - (dh - el.h) / 2, dw, dh);
          } else {
            const imgR = img.naturalWidth / img.naturalHeight;
            const boxR = el.w / Math.max(1, el.h);
            let dw, dh;
            if ((mode === "cover" && imgR > boxR) || (mode === "contain" && imgR < boxR)) {
              dh = el.h * z; dw = dh * imgR;
            } else {
              dw = el.w * z; dh = dw / imgR;
            }
            ctx.drawImage(img, el.x + (el.w - dw) / 2, el.y + (el.h - dh) / 2, dw, dh);
          }
          ctx.filter = "none";
          if (el.feather > 0) {
            ctx.save();
            ctx.globalCompositeOperation = "destination-in";
            const cxF = el.x + el.w / 2, cyF = el.y + el.h / 2;
            const maxR = Math.max(el.w, el.h) * 0.56;
            const innerR = Math.max(4, maxR * (1 - el.feather / 70));
            const fg = ctx.createRadialGradient(cxF, cyF, innerR, cxF, cyF, maxR);
            fg.addColorStop(0, "rgba(0,0,0,1)");
            fg.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = fg;
            ctx.fillRect(el.x, el.y, el.w, el.h);
            ctx.restore();
          }
          if (el.vig > 0) {
            const g = ctx.createRadialGradient(el.x + el.w / 2, el.y + el.h / 2, Math.min(el.w, el.h) * 0.25, el.x + el.w / 2, el.y + el.h / 2, Math.max(el.w, el.h) * 0.72);
            g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${el.vig / 100})`);
            ctx.fillStyle = g; ctx.fillRect(el.x, el.y, el.w, el.h);
          }
          ctx.restore();
          if (el.borderWidth > 0) {
            ctx.save();
            ctx.strokeStyle = el.borderColor || "#F59E0B";
            ctx.lineWidth = el.borderWidth;
            if (el.glowBlur > 0) { ctx.shadowColor = el.glowColor || el.borderColor || "#F59E0B"; ctx.shadowBlur = el.glowBlur; }
            ctx.beginPath();
            if (el.frame === "circle") ctx.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w / 2, el.h / 2, 0, 0, Math.PI * 2);
            else if (el.frame === "rounded") ctx.roundRect(el.x, el.y, el.w, el.h, 32);
            else ctx.rect(el.x, el.y, el.w, el.h);
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (el.type === "text") {
        let txt = el.text || "";
        if (overrideVars) txt = txt.replace(/\{\{TITLE\}\}/g, overrideVars.title).replace(/\{\{SUBTITLE\}\}/g, overrideVars.subtitle);
        if (el.effect === "curve") drawCurvedText(ctx, el, txt);
        else {
          ctx.font = getFontString(el); ctx.lineJoin = "round"; const tr = el.letterSpacing || 0; const lhPx = el.fontSize * (el.lineHeight || 1.25);
          if (el.effect === "extrude3d") { ctx.save(); ctx.fillStyle = isHex(el.glowColor) ? el.glowColor : "#0F172A"; for (let d3 = 8; d3 >= 1; d3--) drawTrackedText(ctx, txt, el.x + d3 * 1.4, el.y + d3 * 1.6, el.align, tr, false, false, lhPx); ctx.restore(); }
          if (el.textBgOn) { const tb = getLayerBounds(el); ctx.save(); ctx.fillStyle = el.textBgColor || "#0F172A"; ctx.beginPath(); ctx.roundRect(tb.x - 10, tb.y - 6, tb.w + 20, tb.h + 12, 14); ctx.fill(); ctx.restore(); }
          if (el.effect === "glitch") {
            ctx.fillStyle = "#06b6d4"; drawTrackedText(ctx, txt, el.x - 5, el.y - 2, el.align, tr);
            ctx.fillStyle = "#ec4899"; drawTrackedText(ctx, txt, el.x + 5, el.y + 2, el.align, tr);
            ctx.fillStyle = el.color; drawTrackedText(ctx, txt, el.x, el.y, el.align, tr);
          } else if (el.effect === "echo") {
            ctx.fillStyle = el.color; ctx.globalAlpha = aOp * 0.25; drawTrackedText(ctx, txt, el.x + 12, el.y + 12, el.align, tr);
            ctx.globalAlpha = aOp * 0.5; drawTrackedText(ctx, txt, el.x + 6, el.y + 6, el.align, tr);
            ctx.globalAlpha = aOp; drawTrackedText(ctx, txt, el.x, el.y, el.align, tr);
          } else if (el.effect === "splice") {
            ctx.fillStyle = "#f59e0b"; drawTrackedText(ctx, txt, el.x + 6, el.y + 6, el.align, tr);
            ctx.strokeStyle = el.color; ctx.lineWidth = Math.max(3, el.strokeWidth || 3); drawTrackedText(ctx, txt, el.x, el.y, el.align, tr, true, false, lhPx);
          } else if (el.effect === "hollow") {
            ctx.strokeStyle = el.color; ctx.lineWidth = Math.max(3, el.strokeWidth || Math.round(el.fontSize * 0.05)); drawTrackedText(ctx, txt, el.x, el.y, el.align, tr, true, false, lhPx);
          } else {
            ctx.fillStyle = el.color;
            if (el.strokeWidth > 0) { ctx.strokeStyle = el.strokeColor || el.color; ctx.lineWidth = el.strokeWidth; drawTrackedText(ctx, txt, el.x, el.y, el.align, tr, false, true, lhPx); }
            else drawTrackedText(ctx, txt, el.x, el.y, el.align, tr, false, false, lhPx);
          }
        }
      }
      ctx.restore();
    });

    if (!exporting && !animState) {
      if (showGuides) {
        ctx.save(); ctx.strokeStyle = "rgba(56,189,248,0.4)"; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        const m = Math.round(Math.min(docW, docH) * 0.06); ctx.strokeRect(m, m, docW - m * 2, docH - m * 2);
        ctx.strokeStyle = "rgba(34,197,94,0.28)"; ctx.beginPath(); ctx.moveTo(docW / 2, 0); ctx.lineTo(docW / 2, docH); ctx.moveTo(0, docH / 2); ctx.lineTo(docW, docH / 2); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      if (showBleed) {
        ctx.save(); ctx.strokeStyle = "rgba(239,68,68,0.8)"; ctx.lineWidth = 3; ctx.setLineDash([14, 6]);
        ctx.strokeRect(24, 24, docW - 48, docH - 48); ctx.setLineDash([]); ctx.restore();
      }
      const sel = layers.find((l) => l.id === selectedId);
      if (isHydrated) { scheduleAutoSave(); schedulePosterAudit(); }
      if (boxDragStart && boxDragCur) {
        const bx = Math.min(boxDragStart.x, boxDragCur.x), by = Math.min(boxDragStart.y, boxDragCur.y);
        const bw = Math.abs(boxDragCur.x - boxDragStart.x), bh = Math.abs(boxDragCur.y - boxDragStart.y);
        ctx.save();
        ctx.fillStyle = photoToolMode === "boxErase" ? "rgba(239,68,68,0.22)" : "rgba(56,189,248,0.22)";
        ctx.strokeStyle = photoToolMode === "boxErase" ? "#ef4444" : "#38bdf8";
        ctx.lineWidth = 4; ctx.setLineDash([10, 6]);
        ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);
        ctx.font = "800 22px system-ui";
        const lbl = photoToolMode === "boxErase" ? "▭ Release to Erase & Fill" : "✏ Release to Replace Text";
        ctx.fillStyle = "#0f172a"; ctx.fillRect(bx, Math.max(8, by - 36), ctx.measureText(lbl).width + 20, 30);
        ctx.fillStyle = "#ffffff"; ctx.fillText(lbl, bx + 10, Math.max(30, by - 14));
        ctx.restore();
      }
      if (magneticLines.length) {
        ctx.save();
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 5]);
        magneticLines.forEach((ln) => {
          ctx.beginPath();
          if (ln.type === "v") { ctx.moveTo(ln.pos, 0); ctx.lineTo(ln.pos, docH); }
          else { ctx.moveTo(0, ln.pos); ctx.lineTo(docW, ln.pos); }
          ctx.stroke();
        });
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (sel && !sel.hidden && !drawMode) {
        const b = getLayerBounds(sel), h = getHandles(b);
        ctx.save();
        ctx.strokeStyle = eraserMode ? "#ef4444" : sel.locked ? "#f59e0b" : "#8b5cf6";
        ctx.lineWidth = 4;
        ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
        if (!sel.locked && !eraserMode) {
          ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + b.w / 2, b.y - 4); ctx.lineTo(h.rotate.x, h.rotate.y); ctx.stroke();
          ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(h.rotate.x, h.rotate.y, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#0b1120"; ctx.lineWidth = 3;
          // 4 Corner resize/squeeze handles
          [h.nw, h.ne, h.sw, h.resize].forEach((pt) => {
            ctx.fillRect(pt.x - 11, pt.y - 11, 22, 22);
            ctx.strokeRect(pt.x - 11, pt.y - 11, 22, 22);
          });
          if (sel.type === "text") {
            ctx.fillStyle = "#f59e0b"; ctx.beginPath();
            ctx.moveTo(h.thicken.x, h.thicken.y - 14); ctx.lineTo(h.thicken.x + 14, h.thicken.y);
            ctx.lineTo(h.thicken.x, h.thicken.y + 14); ctx.lineTo(h.thicken.x - 14, h.thicken.y);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          } else {
            // 4 Side edge free-squeeze pills (Top, Bottom, Left, Right)
            ctx.fillStyle = "#f59e0b";
            ctx.beginPath(); ctx.roundRect(h.n.x - 20, h.n.y - 7, 40, 14, 7); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(h.s.x - 20, h.s.y - 7, 40, 14, 7); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(h.w.x - 7, h.w.y - 20, 14, 40, 7); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(h.thicken.x - 7, h.thicken.y - 20, 14, 40, 7); ctx.fill(); ctx.stroke();
          }
        }
        if (dragBadgeText) {
          ctx.font = "800 22px system-ui"; const tw = ctx.measureText(dragBadgeText).width + 24;
          ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.roundRect(b.x, Math.max(10, b.y - 44), tw, 34, 8); ctx.fill();
          ctx.fillStyle = "#38bdf8"; ctx.fillText(dragBadgeText, b.x + 12, Math.max(34, b.y - 20));
        }
        ctx.restore();
      }
    }
  }

  function syncInspector() {
    const sel = layers.find((l) => l.id === selectedId);
    root.querySelector("#noSelHint").style.display = sel ? "none" : "block";
    root.querySelector("#inspectorBox").style.display = sel ? "block" : "none";
    const fbar = root.querySelector("#floatingBar");
    fbar.style.display = sel ? "flex" : "none";
    if (!sel) return;

    root.querySelector("#floatSelName").textContent = sel.name;
    root.querySelector("#flLockBtn").textContent = sel.locked ? "🔒" : "🔓"; const cb = root.querySelector("#clipToPhotoBtn"); if (cb) { cb.textContent = sel.clipToId ? "📌 Clipped: ON" : "📌 Clip Inside"; cb.className = sel.clipToId ? "btn-sm" : "btn-outline"; }
    root.querySelector("#elX").value = Math.round(sel.x);
    root.querySelector("#elY").value = Math.round(sel.y);
    root.querySelector("#elSize").value = Math.round(sel.type === "text" ? sel.fontSize : sel.w);
    root.querySelector("#elRot").value = Math.round(sel.rot);
    root.querySelector("#elOp").value = sel.opacity;
    root.querySelector("#elShadow").value = sel.shadow;
    if (root.querySelector("#elGlowCol")) root.querySelector("#elGlowCol").value = isHex(sel.glowColor) ? sel.glowColor : "#38bdf8";
    if (root.querySelector("#elGlowBlur")) { root.querySelector("#elGlowBlur").value = sel.glowBlur || 0; root.querySelector("#glowVal").textContent = `${sel.glowBlur || 0}px`; }
    if (root.querySelector("#elRingCol")) root.querySelector("#elRingCol").value = isHex(sel.borderColor) ? sel.borderColor : "#f59e0b";
    if (root.querySelector("#elRingW")) root.querySelector("#elRingW").value = sel.borderWidth || 0;

    root.querySelector("#textProps").style.display = sel.type === "text" ? "block" : "none";
    root.querySelector("#shapeProps").style.display = sel.type === "shape" ? "block" : "none";
    root.querySelector("#photoProps").style.display = sel.type === "image" ? "block" : "none";
    root.querySelector("#chartProps").style.display = sel.type === "chart" ? "block" : "none";     if (root.querySelector("#sparklesProps")) {
      const isSp = sel.type === "shape" && sel.shape === "sparkles";
      root.querySelector("#sparklesProps").style.display = isSp ? "block" : "none";
      if (isSp) {
        root.querySelector("#spStyleSel").value = sel.starStyle || "classic";
        root.querySelector("#spBorderSel").value = sel.starBorder || "none";
        root.querySelector("#spCountIn").value = sel.starCount || 12;
        root.querySelector("#spCountVal").textContent = String(sel.starCount || 12);
        root.querySelector("#spScaleIn").value = sel.starScale || 1;
        root.querySelector("#spScaleVal").textContent = `${(sel.starScale || 1).toFixed(1)}×`;
      }
    }
    if (root.querySelector("#mpesaProps")) root.querySelector("#mpesaProps").style.display = sel.type === "mpesa_card" ? "block" : "none";

    if (sel.type === "text") {
      root.querySelector("#elText").value = sel.text;
      const fSel = root.querySelector("#elFont");
      if ([...fSel.options].some((o) => o.value === sel.font)) fSel.value = sel.font;
      root.querySelector("#elWeight").value = sel.fontWeight || 800; root.querySelector("#fwVal").textContent = sel.fontWeight || 800;
      root.querySelector("#elStrokeW").value = sel.strokeWidth || 0; root.querySelector("#stVal").textContent = `${sel.strokeWidth || 0}px`;
      root.querySelector("#elTrack").value = sel.letterSpacing || 0; if (root.querySelector("#elLineH")) { root.querySelector("#elLineH").value = sel.lineHeight || 1.25; root.querySelector("#lhVal").textContent = (sel.lineHeight || 1.25).toFixed(2); } if (root.querySelector("#elTextBgOn")) root.querySelector("#elTextBgOn").checked = Boolean(sel.textBgOn); if (root.querySelector("#elTextBgCol")) root.querySelector("#elTextBgCol").value = isHex(sel.textBgColor) ? sel.textBgColor : "#0f172a";
      root.querySelector("#elTextFx").value = sel.effect || "none";
      root.querySelector("#elColor").value = isHex(sel.color) ? sel.color : "#0F172A";
      root.querySelector("#elStrokeCol").value = isHex(sel.strokeColor) ? sel.strokeColor : "#000000";
      root.querySelector("#elAlign").value = sel.align || "center";
    } else if (sel.type === "shape") {
      root.querySelector("#elH").value = sel.h; root.querySelector("#elRad").value = sel.radius;
      root.querySelector("#elShapeBW").value = sel.strokeWidth || 0;
      root.querySelector("#elFill").value = isHex(sel.fill) ? sel.fill : "#2563EB";
      root.querySelector("#elShapeBC").value = isHex(sel.strokeColor) ? sel.strokeColor : "#FFFFFF";
    } else if (sel.type === "chart") {
      root.querySelector("#chType").value = sel.chartType; root.querySelector("#chData").value = sel.chartData;
      root.querySelector("#chColor").value = isHex(sel.fill) ? sel.fill : "#38bdf8";
    } else if (sel.type === "mpesa_card") {
      const setV = (id, v) => { const n = root.querySelector(id); if (n) n.value = v; };
      const setC = (id, v) => { const n = root.querySelector(id); if (n) n.checked = Boolean(v); };
      setV("#mpTypeSel", sel.mpesaType || "till");
      setV("#mpThemeSel", sel.mpesaTheme || "safaricom");
      setV("#mpStyleSel", sel.mpesaStyle || "classic");
      setC("#mpUseCustomColChk", sel.mpesaUseCustomColor);
      setV("#mpCustomColIn", isHex(sel.mpesaCustomColor) ? sel.mpesaCustomColor : "#00A651");
      setV("#mpNumIn", sel.mpesaNumber || "");
      setV("#mpAccIn", sel.mpesaAccount || "");
      setC("#mpDividedChk", sel.mpesaDividedBoxes !== false);
      setC("#mpBlankAccChk", sel.mpesaBlankAccBoxes);
      setV("#mpBlankAccCount", sel.mpesaBlankAccCount || 7);
      setV("#mpMerchIn", sel.mpesaMerchant || "");
      setC("#mpUpperChk", sel.mpesaUpperCase !== false);
      setV("#mpConfirmIn", sel.mpesaConfirmName || "");
      setV("#mpLogoSizeIn", sel.mpesaLogoSize || 58);
      setV("#mpWaPhoneIn", sel.mpesaWaPhone || "");
      setC("#mpWaQrChk", sel.mpesaShowWaQr);
      setC("#mpQrChk", sel.mpesaShowQr !== false);
      setC("#mpStepsChk", sel.mpesaShowSteps !== false);
      setC("#mpCrossNetChk", sel.mpesaCrossNet !== false);
      setV("#mpFootIn", sel.mpesaFooter || "");
    } else if (sel.type === "image") {
      if (root.querySelector("#imgFitMode")) root.querySelector("#imgFitMode").value = sel.fitMode || "cover";
      root.querySelector("#imgFrame").value = sel.frame; if (root.querySelector("#imgBlend")) root.querySelector("#imgBlend").value = sel.blendMode || "source-over"; root.querySelector("#imgDuo").value = sel.duo;
      root.querySelector("#imgBri").value = sel.bri; root.querySelector("#imgCon").value = sel.con;
      root.querySelector("#imgSat").value = sel.sat; root.querySelector("#imgWarm").value = sel.warm || 0;
      root.querySelector("#imgTint").value = sel.tint || 0; root.querySelector("#imgVig").value = sel.vig || 0; root.querySelector("#imgBlur").value = sel.blur; if (root.querySelector("#imgShadows")) root.querySelector("#imgShadows").value = sel.shadows || 0; if (root.querySelector("#imgFeather")) root.querySelector("#imgFeather").value = sel.feather || 0;
    }
  }

  function renderLayersPanel() {
    const box = root.querySelector("#layersList"); box.innerHTML = "";
    [...layers].reverse().forEach((el) => {
      const realIdx = layers.indexOf(el);
      const row = document.createElement("div"); row.className = "list-item";
      if (el.id === selectedId) row.style.borderColor = "var(--accent)";
      const name = document.createElement("span"); name.style.cssText = "cursor:pointer;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:0.79rem;";
      const ico = el.type === "mpesa_card" ? "💚" : el.type === "image" ? "🖼" : el.type === "shape" ? "◼" : el.type === "chart" ? "📊" : el.type === "draw" ? "✏" : "T";
      name.textContent = `${el.groupId ? "🔗 " : ""}${ico} ${el.name}`;
      name.addEventListener("click", () => { selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
      const btns = document.createElement("div"); btns.style.cssText = "display:flex;gap:3px;";
      const mk = (t, title, fn, cls = "btn-outline btn-sm") => { const b = document.createElement("button"); b.className = cls; b.textContent = t; b.title = title; b.style.padding = "2px 6px"; b.addEventListener("click", fn); return b; };
      btns.append(
        mk("↑", "Forward", () => { if (realIdx < layers.length - 1) { pushHistory(); [layers[realIdx], layers[realIdx + 1]] = [layers[realIdx + 1], layers[realIdx]]; renderLayersPanel(); renderStudio(); } }),
        mk("↓", "Back", () => { if (realIdx > 0) { pushHistory(); [layers[realIdx], layers[realIdx - 1]] = [layers[realIdx - 1], layers[realIdx]]; renderLayersPanel(); renderStudio(); } }),
        mk("⧉", "Dup", () => { pushHistory(); const c = normalizeLayer({ ...el, id: uid(), x: el.x + 25, y: el.y + 25, name: el.name + " Copy" }); layers.push(c); selectedId = c.id; syncInspector(); renderLayersPanel(); renderStudio(); }),
        mk(el.locked ? "🔒" : "🔓", "Lock", () => { el.locked = !el.locked; syncInspector(); renderLayersPanel(); renderStudio(); }),
        mk(el.hidden ? "🚫" : "👁", "Hide", () => { el.hidden = !el.hidden; renderLayersPanel(); renderStudio(); }),
        mk("×", "Delete", () => { pushHistory(); layers.splice(realIdx, 1); if (selectedId === el.id) selectedId = layers[layers.length - 1]?.id || null; syncInspector(); renderLayersPanel(); renderStudio(); }, "btn-danger btn-sm")
      );
      row.append(name, btns); box.appendChild(row);
    });
  }

  function applyTemplate(tpl, recordUndo = true) {
    if (recordUndo && layers.length) pushHistory();
    docW = Number(tpl.width) || 1080; docH = Number(tpl.height) || 1350;
    docBg = tpl.bg || "#FFFFFF"; docBgStyle = tpl.bgStyle || "solid";
    docName = sanitizeFilename(tpl.name, "design");
    layers = (tpl.layers || []).map(normalizeLayer);
    if (!pages.length) pages = [{ w: docW, h: docH, bg: docBg, bgStyle: docBgStyle, layers, note: "" }];
    else pages[pageIdx] = { ...pages[pageIdx], w: docW, h: docH, bg: docBg, bgStyle: docBgStyle, layers };
    selectedId = layers.find((l) => l.type === "image" || l.type === "text")?.id || layers[layers.length - 1]?.id || null;
    root.querySelector("#canvasBgIn").value = isHex(docBg) ? docBg : "#FFFFFF";
    root.querySelector("#canvasBgStyleSel").value = docBgStyle;
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    root.querySelector("#pagesCountLbl").textContent = `Pages ${pageIdx + 1}/${pages.length}`;
    root.querySelector("#custW").value = docW; root.querySelector("#custH").value = docH;
    layers.forEach((l) => { if (l.type === "text") loadGoogleFontOnDemand(l.font, () => renderStudio()); });
    syncInspector(); renderLayersPanel(); renderStudio();
    showToast(`Loaded: ${tpl.name}`);
  }

  function getBasePhotoForInsert() {
    const sel = layers.find((l) => l.id === selectedId);
    if (sel && sel.type === "image" && !sel.iconifyName) {
      if (sel.clipToId) {
        const parent = layers.find((p) => p.id === sel.clipToId && !p.hidden);
        if (parent) return parent;
      }
      return sel;
    }
    const candidates = layers.filter((l) => l.type === "image" && !l.hidden && !l.iconifyName && !l.clipToId);
    if (candidates.length) return [...candidates].sort((a, b) => (b.w * b.h) - (a.w * a.h))[0];
    return [...layers].reverse().find((l) => l.type === "image" && !l.hidden && !l.iconifyName) || null;
  }

  async function replaceSelectedPhoto(rawSrc, label = "Replaced Photo") {
    const sel = layers.find((l) => l.id === selectedId);
    const isRemote = /^https?:\/\//i.test(rawSrc || "");
    if (isRemote) showToast("Preparing online photo for full editing...");
    const src = isRemote ? await loadEditableImageSrc(rawSrc) : rawSrc;
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => {
      pushHistory();
      imgCache.set(src, img);
      if (sel && sel.type === "image") {
        sel.src = src; sel.origSrc = src; sel.name = label; sel.cropZoom = 1;
        syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
        showToast("Photo ready — edit text, erase, or add photos inside!");
      } else if (sel && sel.type === "shape") {
        const idx = layers.indexOf(sel);
        const newImgLayer = normalizeLayer({ type: "image", name: label, src, origSrc: src, x: sel.x, y: sel.y, w: sel.w, h: sel.h, frame: sel.shape === "circle" ? "circle" : sel.radius > 8 ? "rounded" : "rect" });
        layers.splice(idx, 1, newImgLayer);
        selectedId = newImgLayer.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
        showToast("Replaced frame with editable photo!");
      } else {
        const tw = Math.min(docW * 0.86, img.width), th = (img.height / Math.max(1, img.width)) * tw;
        const el = normalizeLayer({ type: "image", name: label, src, origSrc: src, x: Math.round((docW - tw) / 2), y: Math.round((docH - th) / 2), w: Math.round(tw), h: Math.round(th) });
        layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
        showToast("Added editable photo to canvas!");
      }
    };
    img.onerror = () => showToast("Could not load that image URL — download it and click Open Photo.");
    img.src = src;
  }

  async function openDownloadedPhotoAsBase(rawSrc, label = "Edited Photo") {
    const isRemote = /^https?:\/\//i.test(rawSrc || "");
    const src = isRemote ? await loadEditableImageSrc(rawSrc) : rawSrc;
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => {
      pushHistory();
      imgCache.set(src, img);
      // Fit canvas cleanly to photo proportions (clamped to crisp max 1400px)
      const scale = Math.min(1, 1350 / Math.max(img.width, img.height));
      docW = Math.max(480, Math.round(img.width * scale));
      docH = Math.max(480, Math.round(img.height * scale));
      docBg = "#0F172A"; docBgStyle = "solid";
      docName = sanitizeFilename(label, "edited-photo");
      const baseLayer = normalizeLayer({ type: "image", name: label, src, origSrc: src, x: 0, y: 0, w: docW, h: docH, frame: "rect" });
      layers = [baseLayer];
      syncActivePageToArray();
      selectedId = baseLayer.id;
      root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
      root.querySelector("#custW").value = docW; root.querySelector("#custH").value = docH;
      syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
      showToast("Photo opened! Now add more photos, edit text, or erase inside it.");
    };
    img.onerror = () => showToast("Could not open photo.");
    img.src = src;
  }

  async function addPhotoInsideBasePhoto(rawSrc, label = "Inner Photo", frameType = "rounded") {
    const ph = getBasePhotoForInsert();
    const isRemote = /^https?:\/\//i.test(rawSrc || "");
    if (isRemote) showToast("Preparing online photo to place inside...");
    const src = isRemote ? await loadEditableImageSrc(rawSrc) : rawSrc;
    const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => {
      pushHistory();
      imgCache.set(src, im);
      const isCircle = frameType === "circle";
      const tw = isCircle
        ? (ph ? Math.round(Math.min(ph.w, ph.h) * 0.36) : 320)
        : (ph ? Math.round(ph.w * 0.42) : Math.round(docW * 0.42));
      const th = isCircle ? tw : Math.round((im.height / Math.max(1, im.width)) * tw);
      const ox = ph ? Math.round(ph.x + (ph.w - tw) / 2) : Math.round((docW - tw) / 2);
      const oy = ph ? Math.round(ph.y + (ph.h - th) / 2) : Math.round((docH - th) / 2);
      const el = normalizeLayer({
        type: "image",
        name: `Inside: ${label.slice(0, 16)}`,
        src, origSrc: src,
        x: ox, y: oy, w: tw, h: th,
        frame: frameType,
        clipToId: ph ? ph.id : "",
        borderWidth: isCircle ? 10 : 4,
        borderColor: isCircle ? "#F59E0B" : "#FFFFFF",
        glowColor: isCircle ? "#F59E0B" : "",
        glowBlur: isCircle ? 18 : 0,
        shadow: "lift"
      });
      const insertAt = ph ? layers.indexOf(ph) + 1 : layers.length;
      layers.splice(insertAt, 0, el);
      selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
      showToast(ph ? "Photo added INSIDE your photo! Drag, resize, BG Remove, or click Merge." : "Added photo to canvas!");
    };
    im.onerror = () => showToast("Could not load that online photo — try another or upload from PC.");
    im.src = src;
  }

  // --- INTERACTIVE POINTER ENGINE (MOVE, RESIZE, THICKEN, ROTATE, FREEHAND DRAW, PIXEL ERASER) ---
  let dragAction = null, startPt = null, startState = null, activeDrawLayer = null;
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * docW, y: ((e.clientY - rect.top) / rect.height) * docH };
  }
  const near = (pt, h, r = 24) => Math.hypot(pt.x - h.x, pt.y - h.y) <= r;

  function eraseAtPoint(sel, pt) {
    if (!activeEraseCanvas) return;
    const relX = ((pt.x - sel.x) / sel.w) * activeEraseCanvas.width;
    const relY = ((pt.y - sel.y) / sel.h) * activeEraseCanvas.height;
    const r = (eraserSize / sel.w) * activeEraseCanvas.width;
    if (eraserType === "patch") magicPatchAtPoint(activeEraseCanvas, relX, relY, r);
    else eraseTransparentAtPoint(activeEraseCanvas, relX, relY, r);
    const url = activeEraseCanvas.toDataURL("image/png");
    const ni = new Image();
    ni.onload = () => { imgCache.set(url, ni); sel.src = url; renderStudio(); };
    ni.src = url;
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pt = getCanvasCoords(e);
    if (photoToolMode === "editText" || photoToolMode === "boxErase") {
      dragAction = photoToolMode; boxDragStart = pt; boxDragCur = pt; canvas.setPointerCapture(e.pointerId); renderStudio(); return;
    }
    if (eraserMode) {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "image") { showToast("Select an uploaded photo first to erase."); return; }
      const img = imgCache.get(sel.src); if (!img) return;
      try {
        pushHistory();
        const off = document.createElement("canvas"); off.width = img.width; off.height = img.height;
        off.getContext("2d").drawImage(img, 0, 0);
        off.getContext("2d").getImageData(0, 0, 1, 1); // verify non-tainted
        activeEraseCanvas = off; dragAction = "erase"; canvas.setPointerCapture(e.pointerId);
        eraseAtPoint(sel, pt);
      } catch { showToast("Eraser works on uploaded photos from PC (external URLs are protected)."); }
      return;
    }

    if (drawMode) {
      pushHistory();
      activeDrawLayer = normalizeLayer({ type: "draw", name: `Sketch (${drawBrush})`, x: 0, y: 0, color: drawColor, strokeWidth: drawSize, brush: drawBrush, points: [pt] });
      layers.push(activeDrawLayer); selectedId = activeDrawLayer.id; dragAction = "draw";
      canvas.setPointerCapture(e.pointerId); renderStudio(); return;
    }

    const curSel = layers.find((l) => l.id === selectedId);
    if (curSel && !curSel.hidden && !curSel.locked) {
      const h = getHandles(getLayerBounds(curSel));
      if (near(pt, h.rotate, 26)) { pushHistory(); dragAction = "rotate"; startPt = pt; startState = { ...curSel, b: getLayerBounds(curSel) }; canvas.setPointerCapture(e.pointerId); return; }
      if (near(pt, h.resize, 26)) { pushHistory(); dragAction = "resize_se"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
      if (near(pt, h.nw, 26)) { pushHistory(); dragAction = "resize_nw"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
      if (near(pt, h.ne, 26)) { pushHistory(); dragAction = "resize_ne"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
      if (near(pt, h.sw, 26)) { pushHistory(); dragAction = "resize_sw"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
      if (near(pt, h.thicken, 26)) { pushHistory(); dragAction = curSel.type === "text" ? "thicken" : "squeeze_e"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
      if (curSel.type !== "text") {
        if (near(pt, h.w, 26)) { pushHistory(); dragAction = "squeeze_w"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
        if (near(pt, h.n, 26)) { pushHistory(); dragAction = "squeeze_n"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
        if (near(pt, h.s, 26)) { pushHistory(); dragAction = "squeeze_s"; startPt = pt; startState = { ...curSel }; canvas.setPointerCapture(e.pointerId); return; }
      }
    }

    const hits = [];
    for (let i = layers.length - 1; i >= 0; i--) {
      const el = layers[i]; if (el.hidden) continue;
      const b = getLayerBounds(el);
      if (pt.x >= b.x - 10 && pt.x <= b.x + b.w + 10 && pt.y >= b.y - 10 && pt.y <= b.y + b.h + 10) hits.push(el);
    }
    let hit = hits[0] || null;
    if ((e.ctrlKey || e.metaKey) && hits.length > 1) {
      hit = hits[(hits.findIndex((h) => h.id === selectedId) + 1) % hits.length];
      showToast(`Buried layer: ${hit.name}`);
    }
    selectedId = hit ? hit.id : null;
    syncInspector(); renderLayersPanel(); renderStudio();
    if (hit && !hit.locked) { pushHistory(); dragAction = "move"; startPt = pt; const groupStarts = hit.groupId ? layers.filter((g) => g.groupId === hit.groupId).map((g) => ({ id: g.id, x: g.x, y: g.y })) : null; startState = { x: hit.x, y: hit.y, groupStarts }; canvas.setPointerCapture(e.pointerId); }
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = getCanvasCoords(e);
    if (!dragAction) {
      if (drawMode || eraserMode || photoToolMode !== "none") { canvas.style.cursor = "crosshair"; return; }
      const sel = layers.find((l) => l.id === selectedId);
      if (sel && !sel.locked && !sel.hidden) {
        const h = getHandles(getLayerBounds(sel));
        if (near(pt, h.rotate, 26)) { canvas.style.cursor = "grab"; return; }
        if (near(pt, h.resize, 26) || near(pt, h.nw, 26)) { canvas.style.cursor = "nwse-resize"; return; }
        if (near(pt, h.ne, 26) || near(pt, h.sw, 26)) { canvas.style.cursor = "nesw-resize"; return; }
        if (near(pt, h.thicken, 26) || (sel.type !== "text" && near(pt, h.w, 26))) { canvas.style.cursor = "ew-resize"; return; }
        if (sel.type !== "text" && (near(pt, h.n, 26) || near(pt, h.s, 26))) { canvas.style.cursor = "ns-resize"; return; }
      }
      canvas.style.cursor = "move"; return;
    }
    if (dragAction === "editText" || dragAction === "boxErase") { boxDragCur = pt; renderStudio(); return; }
    if (dragAction === "erase") { const sel = layers.find((l) => l.id === selectedId); if (sel) eraseAtPoint(sel, pt); return; }
    if (dragAction === "draw" && activeDrawLayer) { activeDrawLayer.points.push(pt); renderStudio(); return; }
    const sel = layers.find((l) => l.id === selectedId); if (!sel || sel.locked) return;
    const dx = pt.x - startPt.x, dy = pt.y - startPt.y;
    if (dragAction === "move") {
      let nx = startState.x + dx, ny = startState.y + dy;
      magneticLines = [];
      if (snapGrid) {
        const snapped = computeMagneticSnap(sel, nx, ny, docW, docH, layers, getLayerBounds);
        nx = snapped.x; ny = snapped.y; magneticLines = snapped.lines;
      }
      const adx = nx - startState.x, ady = ny - startState.y;
      if (startState.groupStarts) {
        startState.groupStarts.forEach((gs) => {
          const member = layers.find((l) => l.id === gs.id);
          if (member && !member.locked) { member.x = Math.round(gs.x + adx); member.y = Math.round(gs.y + ady); }
        });
      } else {
        sel.x = nx; sel.y = ny;
      }
      dragBadgeText = `X:${Math.round(nx)} Y:${Math.round(ny)}${magneticLines.length ? " 🧲" : ""}`;
    } else if (dragAction && dragAction.startsWith("resize_")) {
      if (sel.type === "text") {
        const sign = (dragAction === "resize_nw" || dragAction === "resize_sw") ? -1 : 1;
        sel.fontSize = Math.max(16, Math.min(280, Math.round(startState.fontSize + (dx * sign + dy) * 0.25)));
        dragBadgeText = `Size: ${sel.fontSize}px`;
      } else {
        const lockRatio = !freeSqueeze && !e.shiftKey && sel.type === "image";
        const ratio = startState.h / Math.max(1, startState.w);
        const minW = sel.type === "mpesa_card" ? 120 : 30;
        const minH = sel.type === "mpesa_card" ? 90 : 24;
        let nx = startState.x, ny = startState.y, nw = startState.w, nh = startState.h;
        if (dragAction === "resize_se") {
          nw = Math.max(minW, Math.round(startState.w + dx));
          nh = lockRatio ? Math.round(nw * ratio) : Math.max(minH, Math.round(startState.h + dy));
        } else if (dragAction === "resize_nw") {
          nw = Math.max(minW, Math.round(startState.w - dx));
          nh = lockRatio ? Math.round(nw * ratio) : Math.max(minH, Math.round(startState.h - dy));
          nx = startState.x + (startState.w - nw);
          ny = startState.y + (startState.h - nh);
        } else if (dragAction === "resize_ne") {
          nw = Math.max(minW, Math.round(startState.w + dx));
          nh = lockRatio ? Math.round(nw * ratio) : Math.max(minH, Math.round(startState.h - dy));
          ny = startState.y + (startState.h - nh);
        } else if (dragAction === "resize_sw") {
          nw = Math.max(minW, Math.round(startState.w - dx));
          nh = lockRatio ? Math.round(nw * ratio) : Math.max(minH, Math.round(startState.h + dy));
          nx = startState.x + (startState.w - nw);
        }
        sel.x = nx; sel.y = ny; sel.w = nw; sel.h = nh;
        dragBadgeText = `${sel.w}×${sel.h}`;
      }
    } else if (dragAction && dragAction.startsWith("squeeze_")) {
      const minW = sel.type === "mpesa_card" ? 120 : 24;
      const minH = sel.type === "mpesa_card" ? 90 : 20;
      if (dragAction === "squeeze_e") {
        sel.w = Math.max(minW, Math.round(startState.w + dx));
      } else if (dragAction === "squeeze_w") {
        const nw = Math.max(minW, Math.round(startState.w - dx));
        sel.x = startState.x + (startState.w - nw); sel.w = nw;
      } else if (dragAction === "squeeze_s") {
        sel.h = Math.max(minH, Math.round(startState.h + dy));
      } else if (dragAction === "squeeze_n") {
        const nh = Math.max(minH, Math.round(startState.h - dy));
        sel.y = startState.y + (startState.h - nh); sel.h = nh;
      }
      dragBadgeText = `Squeeze ${sel.w}×${sel.h}`;
    } else if (dragAction === "thicken") {
      if (sel.type === "text") {
        const ws = [100, 300, 400, 600, 700, 800, 900];
        const nextIdx = Math.max(0, Math.min(ws.length - 1, Math.max(0, ws.indexOf(startState.fontWeight || 700)) + Math.round(dx / 24)));
        sel.fontWeight = ws[nextIdx];
        sel.strokeWidth = Math.max(0, Math.min(16, dx > 45 ? Math.round((dx - 45) / 14) : (startState.strokeWidth || 0) + Math.round(dx / 25)));
        dragBadgeText = `Weight:${sel.fontWeight} Stroke:${sel.strokeWidth}px`;
      } else { sel.w = Math.max(20, Math.round(startState.w + dx)); dragBadgeText = `W:${sel.w}px`; }
    } else if (dragAction === "rotate") {
      const cx = startState.b.x + startState.b.w / 2, cy = startState.b.y + startState.b.h / 2;
      const ang = Math.atan2(pt.y - cy, pt.x - cx) * (180 / Math.PI) + 90;
      sel.rot = snapGrid ? Math.round(ang / 5) * 5 : Math.round(ang); dragBadgeText = `${sel.rot}°`;
    }
    syncInspector(); renderStudio();
  });
  canvas.addEventListener("pointerup", () => { if ((dragAction === "editText" || dragAction === "boxErase") && boxDragStart && boxDragCur) { finishPhotoBoxAction(dragAction, boxDragStart, boxDragCur); } if (dragAction === "draw") renderLayersPanel(); dragAction = null; boxDragStart = null; boxDragCur = null; activeDrawLayer = null; activeEraseCanvas = null; dragBadgeText = ""; magneticLines = []; magneticLines = []; renderStudio(); flushAutoSave(); });

    // --- DOUBLE-CLICK INLINE TEXT EDITOR DIRECTLY ON CANVAS ---
  let activeInlineEditor = null;
  function closeInlineEditor(commit = true) {
    if (!activeInlineEditor) return;
    const { el, box, orig } = activeInlineEditor;
    activeInlineEditor = null;
    editingTextId = null;
    if (commit && box.value !== orig) {
      pushHistory();
      el.text = box.value;
      el._enText = null;
      syncInspector();
      flushAutoSave();
    }
    box.remove();
    renderStudio();
  }

  function openInlineTextEditor(el) {
    if (!el || el.type !== "text") return;
    if (el.locked) { showToast("Unlock this text element first (Ctrl + L) to edit."); return; }
    closeInlineEditor(true);

    const rect = canvas.getBoundingClientRect();
    const b = getLayerBounds(el);
    const sx = rect.width / docW, sy = rect.height / docH;

    editingTextId = el.id;
    renderStudio();

    const box = document.createElement("textarea");
    box.className = "inline-canvas-editor";
    box.value = el.text || "";
    const cssFontSize = Math.max(14, Math.round(el.fontSize * sy));
    const fam = el.font.includes(",") ? el.font : `"${el.font}", system-ui, sans-serif`;
    box.style.left = `${Math.max(8, rect.left + b.x * sx - 8)}px`;
    box.style.top = `${Math.max(8, rect.top + b.y * sy - 6)}px`;
    box.style.width = `${Math.min(window.innerWidth - 24, Math.max(160, b.w * sx + 36))}px`;
    box.style.height = `${Math.max(44, b.h * sy + 20)}px`;
    box.style.fontFamily = fam;
    box.style.fontSize = `${cssFontSize}px`;
    box.style.fontWeight = String(el.fontWeight || 800);
    box.style.color = isHex(el.color) ? el.color : "#ffffff";
    box.style.textAlign = el.align || "center";
    if (luminance(el.color) < 0.25) box.style.background = "rgba(248, 250, 252, 0.94)";

    activeInlineEditor = { el, box, orig: el.text || "" };
    document.body.appendChild(box);
    box.focus();
    box.select();

    box.addEventListener("input", () => {
      box.style.height = "auto";
      box.style.height = `${Math.max(44, box.scrollHeight + 4)}px`;
    });
    box.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Escape") { ev.preventDefault(); closeInlineEditor(false); }
      else if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); closeInlineEditor(true); }
    });
    box.addEventListener("blur", () => closeInlineEditor(true));
  }

  canvas.addEventListener("dblclick", (e) => {
    if (drawMode || eraserMode) return;
    const pt = getCanvasCoords(e);
    for (let i = layers.length - 1; i >= 0; i--) {
      const el = layers[i];
      if (el.hidden) continue;
      const b = getLayerBounds(el);
      if (pt.x >= b.x - 10 && pt.x <= b.x + b.w + 10 && pt.y >= b.y - 10 && pt.y <= b.y + b.h + 10) {
        selectedId = el.id;
        syncInspector(); renderLayersPanel();
        if (el.type === "text") { openInlineTextEditor(el); }
        else if (el.type === "shape") { showToast("Tip: Click 'Replace' to drop a photo into this frame, or press T for text."); }
        return;
      }
    }
  });

  root.querySelector("#dShortcutsBtn")?.addEventListener("click", () => toggleShortcutsModal());

  // --- COMPLETE PRO KEYBOARD SHORTCUTS (Undo, Redo Ctrl+Y / Ctrl+Shift+Z, Copy/Cut/Paste/Dup, Layers, Bold, Size, Zoom, Save) ---
  const keyHandler = (e) => {
    if (!document.body.contains(canvas)) { window.removeEventListener("keydown", keyHandler); return; }
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();

    // Always allow Ctrl+S to force-save & Esc to close shortcut modal
    if (mod && k === "s") { e.preventDefault(); flushAutoSave(); showToast("Design saved to browser!"); return; }
    if (e.key === "Escape") {
      const m = document.getElementById("ochiengShortcutsModal");
      if (m) { m.remove(); return; }
      if (activeInlineEditor) { closeInlineEditor(false); return; }
      if (drawMode) { root.querySelector("#toggleDrawBtn")?.click(); return; }
      if (eraserMode) { eraserMode = false; const pb = root.querySelector("#tbPatchBtn"); if (pb) { pb.textContent = "🧹 Magic Delete"; pb.className = "btn-outline"; } const eb = root.querySelector("#tbEraserBtn"); if (eb) { eb.textContent = "✂ Eraser"; eb.className = "btn-outline"; } renderStudio(); return; }
      if (!["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { selectedId = null; syncInspector(); renderLayersPanel(); renderStudio(); }
      return;
    }

    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

    // Help modal (?)
    if (e.key === "?") { e.preventDefault(); toggleShortcutsModal(); return; }

    // Undo (Ctrl+Z) & Redo (Ctrl+Y or Ctrl+Shift+Z)
    if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); root.querySelector("#undoBtn").click(); return; }
    if (mod && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); root.querySelector("#redoBtn").click(); return; }

    // Copy / Paste Style (Ctrl+Alt+C / V)
    if (mod && e.altKey && k === "c") { e.preventDefault(); root.querySelector("#copyStyleBtn").click(); return; }
    if (mod && e.altKey && k === "v") { e.preventDefault(); root.querySelector("#pasteStyleBtn").click(); return; }

    // Copy / Cut / Paste / Duplicate element
    if (mod && !e.altKey && k === "c") {
      const s = layers.find((l) => l.id === selectedId);
      if (s) { e.preventDefault(); copiedLayer = JSON.parse(JSON.stringify(s)); showToast(`Copied: ${s.name}`); }
      return;
    }
    if (mod && !e.altKey && k === "x") {
      const s = layers.find((l) => l.id === selectedId);
      if (s && !s.locked) { e.preventDefault(); copiedLayer = JSON.parse(JSON.stringify(s)); root.querySelector("#flDelBtn").click(); showToast(`Cut: ${s.name}`); }
      return;
    }
    if (mod && !e.altKey && k === "v") {
      if (copiedLayer) {
        e.preventDefault(); pushHistory();
        const pasted = normalizeLayer({ ...JSON.parse(JSON.stringify(copiedLayer)), id: uid(), x: copiedLayer.x + 24, y: copiedLayer.y + 24, name: copiedLayer.name + " Copy" });
        layers.push(pasted); selectedId = pasted.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
        showToast("Pasted element!");
      }
      return;
    }
    if (mod && !e.altKey && k === "d") { e.preventDefault(); root.querySelector("#flDupBtn").click(); return; }

    // Guides toggle (Ctrl + ;)
    if (mod && (e.key === ";" || e.key === "'")) {
      e.preventDefault(); showGuides = !showGuides;
      const g = root.querySelector("#guidesChk"); if (g) g.checked = showGuides;
      renderStudio(); showToast(showGuides ? "Guides ON" : "Guides OFF"); return;
    }

    // Zoom shortcuts (+, -, 0)
    if (!mod && !e.altKey && (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "0")) {
      const zr = root.querySelector("#dZoomRange");
      if (zr) {
        e.preventDefault();
        const cur = Number(zr.value) || 540;
        zr.value = e.key === "0" ? 540 : Math.max(150, Math.min(760, cur + (e.key === "-" ? -60 : 60)));
        zr.dispatchEvent(new Event("input"));
      }
      return;
    }

    // Quick-add & Tool shortcuts (single keys)
    if (!mod && !e.altKey) {
      if (k === "t") { e.preventDefault(); root.querySelector("#addTextBtn").click(); return; }
      if (k === "r") { e.preventDefault(); root.querySelector("#addRectBtn").click(); return; }
      if (k === "c") { e.preventDefault(); root.querySelector("#addCircBtn").click(); return; }
      if (k === "l") { e.preventDefault(); pushHistory(); const ln = normalizeLayer({ type: "shape", name: "Line", shape: "line", x: docW / 2 - 200, y: docH / 2, w: 400, h: 6, fill: "#06B6D4" }); layers.push(ln); selectedId = ln.id; syncInspector(); renderLayersPanel(); renderStudio(); return; }
      if (k === "p") { e.preventDefault(); root.querySelector("#toggleDrawBtn")?.click(); return; }
      if (k === "e") { e.preventDefault(); root.querySelector("#tbPatchBtn")?.click(); return; }
    }

    const sel = layers.find((l) => l.id === selectedId);
    if (!sel) return;

    // Lock (Ctrl+L) & Hide (Ctrl+H)
    if (mod && k === "l") { e.preventDefault(); root.querySelector("#flLockBtn").click(); return; }
    if (mod && k === "h") { e.preventDefault(); sel.hidden = !sel.hidden; renderLayersPanel(); renderStudio(); return; }

    if (sel.locked) return;

    // Enter -> Inline Edit Text
    if (e.key === "Enter" && sel.type === "text") { e.preventDefault(); openInlineTextEditor(sel); return; }

    // Bold toggle (Ctrl+B) & Size grow/shrink (Ctrl+Shift+. / ,)
    if (mod && k === "b" && sel.type === "text") {
      e.preventDefault(); pushHistory();
      sel.fontWeight = (sel.fontWeight || 800) >= 700 ? 400 : 800;
      syncInspector(); renderStudio(); showToast(`Weight: ${sel.fontWeight}`); return;
    }
    if (mod && e.shiftKey && (e.key === ">" || e.key === "." || e.key === "<" || e.key === ",")) {
      e.preventDefault(); pushHistory();
      const delta = (e.key === ">" || e.key === ".") ? 6 : -6;
      if (sel.type === "text") sel.fontSize = Math.max(14, Math.min(300, sel.fontSize + delta));
      else { const r = sel.h / Math.max(1, sel.w); sel.w = Math.max(24, sel.w + delta * 4); sel.h = Math.round(sel.w * r); }
      syncInspector(); renderStudio(); return;
    }

    // Layer Order ([ / ] and Ctrl+[ / Ctrl+])
    if (e.key === "]" || e.key === "[") {
      e.preventDefault();
      const idx = layers.indexOf(sel);
      if (idx < 0) return;
      pushHistory();
      if (mod && e.key === "]") { layers.splice(idx, 1); layers.push(sel); }
      else if (mod && e.key === "[") { layers.splice(idx, 1); layers.unshift(sel); }
      else if (e.key === "]" && idx < layers.length - 1) { [layers[idx], layers[idx + 1]] = [layers[idx + 1], layers[idx]]; }
      else if (e.key === "[" && idx > 0) { [layers[idx], layers[idx - 1]] = [layers[idx - 1], layers[idx]]; }
      renderLayersPanel(); renderStudio(); return;
    }

    // Delete & Precision Nudge (1px / 10px)
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); root.querySelector("#flDelBtn").click(); return; }
    const step = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowLeft") { e.preventDefault(); sel.x -= step; renderStudio(); syncInspector(); }
    if (e.key === "ArrowRight") { e.preventDefault(); sel.x += step; renderStudio(); syncInspector(); }
    if (e.key === "ArrowUp") { e.preventDefault(); sel.y -= step; renderStudio(); syncInspector(); }
    if (e.key === "ArrowDown") { e.preventDefault(); sel.y += step; renderStudio(); syncInspector(); }
  };
  window.addEventListener("keydown", keyHandler);

  // --- AI ONLINE TEMPLATE & PHOTO SEARCH ---
  async function runOnlineSearch(customQ = null) {
    const q = (customQ || root.querySelector("#promptTplInput").value || "").trim() || "Lipa na M-Pesa template";
    root.querySelector("#promptTplInput").value = q;
    const [w, h] = root.querySelector("#promptSizeSel").value.split("x").map(Number);
    const aiTpls = generateAiTemplatesForQuery(q, w, h);

    // Immediately load the best AI template onto canvas + display all generated matches
    applyTemplate(aiTpls[0], true);
    const matchBox = root.querySelector("#aiTplMatches");
    matchBox.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;"><span style="font-size:0.74rem;color:var(--accent);font-weight:700;">AI Templates:</span></div>`;
    const wrap = matchBox.firstChild;
    aiTpls.forEach((t) => {
      const b = document.createElement("button"); b.className = "btn-outline btn-sm"; b.textContent = `✨ ${t.name.slice(0, 34)}`;
      b.addEventListener("click", () => applyTemplate(t, true));
      wrap.appendChild(b);
    });

    // Live WWW / Chrome Browser Search Launcher (works for M-Pesa AND any other search query!)
    const wwwLinks = getWwwSearchLinks(q);
    const wwwBar = document.createElement("div");
    wwwBar.id = "wwwBrowserBar";
    wwwBar.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:8px;padding:7px 9px;border-radius:9px;background:var(--panel-alt);border:1px solid var(--border);";
    wwwBar.innerHTML = `<span style="font-size:0.73rem;color:#38bdf8;font-weight:800;">🌐 Open "${q.slice(0, 26)}" in Chrome / WWW:</span>`;
    wwwLinks.forEach((lk) => {
      const a = document.createElement("a");
      a.href = lk.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.className = lk.primary ? "btn-sm" : "btn-outline btn-sm";
      a.style.cssText = "text-decoration:none;display:inline-block;padding:4px 8px;font-size:0.72rem;border-radius:7px;";
      a.textContent = lk.label;
      wwwBar.appendChild(a);
    });
    const pasteChromeBtn = document.createElement("button");
    pasteChromeBtn.className = "btn-sm";
    pasteChromeBtn.style.cssText = "background:#22c55e;color:#052e16;padding:4px 9px;font-size:0.72rem;";
    pasteChromeBtn.textContent = "📋 Paste Template From Chrome";
    pasteChromeBtn.title = "Right-click 'Copy image' or 'Copy image address' in Chrome, then click here (or press Ctrl+V)";
    pasteChromeBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard?.read) {
          const items = await navigator.clipboard.read();
          for (const it of items) {
            const imgType = it.types.find((t) => t.startsWith("image/"));
            if (imgType) {
              const blob = await it.getType(imgType);
              const r = new FileReader();
              r.onload = () => openDownloadedPhotoAsBase(r.result, `${q.slice(0, 18)} (Chrome)`);
              r.readAsDataURL(blob);
              return;
            }
          }
        }
        const txt = await navigator.clipboard.readText();
        if (/^https?:\/\//i.test((txt || "").trim())) {
          await openDownloadedPhotoAsBase(txt.trim(), `${q.slice(0, 18)} (WWW)`);
          return;
        }
      } catch {}
      showToast("Copy an image in Chrome (Right-click → Copy image), then press Ctrl+V directly on the canvas!");
    });
    wwwBar.appendChild(pasteChromeBtn);
    matchBox.appendChild(wwwBar);

    // Live online asset search via Openverse & Wikimedia Commons
    const grid = root.querySelector("#onlinePhotoResults");
    grid.style.display = "grid";
    grid.innerHTML = `<p style="font-size:0.76rem;color:var(--muted);">Searching online images for "${q}"...</p>`;
    const assets = await searchOnlineAssets(q);
    grid.innerHTML = "";
    if (!assets.length) {
      grid.innerHTML = `<p style="font-size:0.75rem;color:var(--muted);">No online photos matched "${q}". Use the AI template above or click + Upload.</p>`;
      return;
    }
    assets.forEach((a) => {
      const card = document.createElement("div"); card.className = "online-card";
      card.innerHTML = `<img src="${a.thumb}" alt="" /><div class="online-card-title">${a.title}</div>`;
      const row = document.createElement("div"); row.style.cssText = "display:flex;gap:4px;";
      const addB = document.createElement("button"); addB.className = "btn-outline btn-sm"; addB.style.flex = "1"; addB.textContent = "+ Add";
      addB.addEventListener("click", () => { selectedId = null; replaceSelectedPhoto(a.url, a.title); });
      const repB = document.createElement("button"); repB.className = "btn-sm"; repB.style.flex = "1"; repB.textContent = "⇄ Replace";
      repB.addEventListener("click", () => replaceSelectedPhoto(a.url, a.title));
      const inB = document.createElement("button"); inB.className = "btn-outline btn-sm"; inB.style.flex = "1"; inB.textContent = "+ Inside"; inB.title = "Insert this online photo inside your current photo"; inB.addEventListener("click", () => addPhotoInsideBasePhoto(a.url, a.title, "rounded")); const editB = document.createElement("button"); editB.className = "btn-sm"; editB.style.cssText = "flex:1;background:#0ea5e9;color:#082f49;"; editB.textContent = "📂 Edit"; editB.title = "Open this online template full-size to double-click & edit text inside it"; editB.addEventListener("click", () => openDownloadedPhotoAsBase(a.url, a.title)); row.append(editB, inB, repB); card.appendChild(row); grid.appendChild(card);
    });
  }
  root.querySelector("#aiSearchOnlineBtn").addEventListener("click", () => runOnlineSearch());
  root.querySelector("#promptTplInput").addEventListener("keydown", (e) => { if (e.key === "Enter") runOnlineSearch(); });
  root.querySelectorAll(".qgen-btn").forEach((b) => b.addEventListener("click", () => runOnlineSearch(b.dataset.q)));

  // --- CANVA TOP TOOLBAR & FLOATING PILL EVENTS ---
  root.querySelector("#tbEditBtn").addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel) { showToast("Click an element on the canvas first."); return; }
    if (sel.type === "text") { root.querySelector("#elText").focus(); root.querySelector("#elText").select(); }
    else root.querySelector("#inspectorBox").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  root.querySelector("#tbReplaceFile").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => replaceSelectedPhoto(r.result, f.name.slice(0, 18)); r.readAsDataURL(f); e.target.value = "";
  });
  root.querySelector("#flReplaceBtn").addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (sel && sel.type === "text") { root.querySelector("#elText").focus(); root.querySelector("#elText").select(); }
    else root.querySelector("#tbReplaceFile").click();
  });
  root.querySelector("#tbEraserBtn").addEventListener("click", (e) => {
    eraserMode = !eraserMode;
    if (eraserMode) { drawMode = false; root.querySelector("#toggleDrawBtn").textContent = "✏ Draw: OFF"; }
    e.target.textContent = eraserMode ? "Eraser: ON" : "Eraser";
    e.target.className = eraserMode ? "btn-sm" : "btn-outline";
    renderStudio();
    if (eraserMode) showToast("Eraser ON — drag over a selected uploaded photo to erase pixels.");
  });
  root.querySelector("#eraserSizeIn").addEventListener("input", (e) => { eraserSize = Number(e.target.value); root.querySelector("#erVal").textContent = `${eraserSize}px`; });
  root.querySelectorAll(".tb-swatch").forEach((b) =>
    b.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId); if (!sel || sel.locked) return;
      pushHistory();
      if (sel.type === "text") sel.color = b.dataset.c;
      else if (sel.type === "image" && sel.iconifyName) {
        sel.iconColor = b.dataset.c;
        fetchIconSvgDataUrl(sel.iconifyName, b.dataset.c).then((url) => {
          if (!url) return;
          const ni = new Image(); ni.onload = () => { imgCache.set(url, ni); sel.src = url; sel.origSrc = url; renderStudio(); }; ni.src = url;
        });
      }
      else if (sel.type === "shape" || sel.type === "chart") sel.fill = b.dataset.c;
      else docBg = b.dataset.c;
      syncInspector(); renderStudio();
    })
  );
  root.querySelector("#tbCropBtn").addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel || sel.type !== "image") { showToast("Select a photo to crop/zoom."); return; }
    pushHistory();
    const steps = [1, 1.25, 1.5, 1.85];
    sel.cropZoom = steps[(steps.indexOf(sel.cropZoom || 1) + 1) % steps.length];
    renderStudio(); showToast(`Photo crop zoom: ${Math.round(sel.cropZoom * 100)}%`);
  });
  root.querySelector("#tbFlipHBtn").addEventListener("click", () => { const s = layers.find((l) => l.id === selectedId); if (!s || s.locked) return; pushHistory(); s.flipH = !s.flipH; renderStudio(); });
  root.querySelector("#tbFlipVBtn").addEventListener("click", () => { const s = layers.find((l) => l.id === selectedId); if (!s || s.locked) return; pushHistory(); s.flipV = !s.flipV; renderStudio(); });
  root.querySelector("#tbAnimSel").addEventListener("change", (e) => {
    const type = e.target.value; if (type === "none") return;
    let frame = 0;
    const step = () => {
      frame++; const t = Math.min(1, frame / 22);
      renderStudio(false, false, null, { type, t });
      if (t < 1) requestAnimationFrame(step); else renderStudio(false);
    };
    requestAnimationFrame(step);
  });
  root.querySelector("#tbPosFrontBtn").addEventListener("click", () => {
    const i = layers.findIndex((l) => l.id === selectedId);
    if (i >= 0 && i < layers.length - 1) { pushHistory(); [layers[i], layers[i + 1]] = [layers[i + 1], layers[i]]; renderLayersPanel(); renderStudio(); }
  });
  root.querySelector("#tbPosBackBtn").addEventListener("click", () => {
    const i = layers.findIndex((l) => l.id === selectedId);
    if (i > 0) { pushHistory(); [layers[i], layers[i - 1]] = [layers[i - 1], layers[i]]; renderLayersPanel(); renderStudio(); }
  });
  root.querySelector("#flLockBtn").addEventListener("click", () => { const s = layers.find((l) => l.id === selectedId); if (!s) return; s.locked = !s.locked; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#flDupBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId); if (!s) return;
    pushHistory(); const c = normalizeLayer({ ...s, id: uid(), x: s.x + 28, y: s.y + 28, name: s.name + " Copy" });
    layers.push(c); selectedId = c.id; syncInspector(); renderLayersPanel(); renderStudio();
  });
  root.querySelector("#flDelBtn").addEventListener("click", () => {
    const i = layers.findIndex((l) => l.id === selectedId); if (i < 0) return;
    if (layers[i].locked) { showToast("Unlock element before deleting."); return; }
    pushHistory(); layers.splice(i, 1); selectedId = layers[layers.length - 1]?.id || null;
    syncInspector(); renderLayersPanel(); renderStudio(); showToast("Element deleted");
  });

  // --- MULTI-PAGE BAR (+ Add Page, Prev/Next, Dup, Delete, Zoom, Notes, Timer) ---
  root.querySelector("#addPageStudioBtn").addEventListener("click", () => {
    syncActivePageToArray();
    pages.splice(pageIdx + 1, 0, {
      w: docW, h: docH, bg: docBg, bgStyle: docBgStyle, note: "",
      layers: [normalizeLayer({ type: "text", name: "Page Headline", text: `PAGE ${pages.length + 1} HEADLINE`, x: docW / 2, y: docH / 2, fontSize: 68, font: "Montserrat", color: luminance(docBg) > 0.5 ? "#0F172A" : "#FFFFFF" })]
    });
    loadPageFromArray(pageIdx + 1); showToast(`Added Page ${pageIdx + 1}`);
  });
  root.querySelector("#prevPageBtn").addEventListener("click", () => { if (pageIdx > 0) loadPageFromArray(pageIdx - 1); });
  root.querySelector("#nextPageBtn").addEventListener("click", () => { if (pageIdx < pages.length - 1) loadPageFromArray(pageIdx + 1); });
  root.querySelector("#dupPageBtn").addEventListener("click", () => {
    syncActivePageToArray();
    const clone = JSON.parse(JSON.stringify(pages[pageIdx]));
    pages.splice(pageIdx + 1, 0, clone);
    loadPageFromArray(pageIdx + 1); showToast("Duplicated page");
  });
  root.querySelector("#delPageBtn").addEventListener("click", () => {
    if (pages.length <= 1) { showToast("Cannot delete the only page."); return; }
    pages.splice(pageIdx, 1);
    loadPageFromArray(Math.max(0, pageIdx - 1)); showToast("Deleted page");
  });
  root.querySelector("#dZoomRange").addEventListener("input", (e) => {
    const px = Number(e.target.value);
    canvas.style.maxHeight = `${px}px`;
    root.querySelector("#dZoomPct").textContent = `${Math.round((px / 540) * 100)}%`;
  });
  root.querySelector("#dNotesBtn").addEventListener("click", () => {
    const b = root.querySelector("#dPageNoteBox"); b.style.display = b.style.display === "none" ? "block" : "none";
  });
  root.querySelector("#dPageNoteBox").addEventListener("input", (e) => { if (pages[pageIdx]) pages[pageIdx].note = e.target.value; });
  root.querySelector("#dTimerBtn").addEventListener("click", () => {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; root.querySelector("#dTimerTxt").textContent = ""; return; }
    timerSec = 300;
    const tick = () => {
      const m = Math.floor(timerSec / 60), s = String(timerSec % 60).padStart(2, "0");
      root.querySelector("#dTimerTxt").textContent = `${m}:${s}`;
      if (timerSec <= 0) { clearInterval(timerHandle); timerHandle = null; showToast("Sprint timer done!"); }
      timerSec--;
    };
    tick(); timerHandle = setInterval(tick, 1000);
  });

  // --- SHUFFLE, MASTER PRESETS & CATALOG ---
  root.querySelector("#shuffleStyleBtn").addEventListener("click", () => {
    pushHistory(); paletteIdx = (paletteIdx + 1) % STYLE_PALETTES.length; const p = STYLE_PALETTES[paletteIdx];
    docBg = p.bg; root.querySelector("#canvasBgIn").value = p.bg;
    layers.forEach((el, i) => {
      if (el.type === "text") { el.color = i % 2 === 0 ? p.text : p.muted; el.font = i < 3 ? p.headFont : p.bodyFont; loadGoogleFontOnDemand(el.font, () => renderStudio()); }
      else if (el.type === "shape") el.fill = i % 2 === 0 ? p.panel : p.accent;
    });
    syncInspector(); renderStudio(); showToast(`Style: ${p.name}`);
  });
  root.querySelector("#masterPresetSel").addEventListener("change", (e) => {
    const p = MASTER_STYLE_PRESETS.find((x) => x.id === e.target.value); if (!p) return;
    pushHistory(); docBg = p.bg; docBgStyle = p.bgStyle;
    root.querySelector("#canvasBgIn").value = p.bg; root.querySelector("#canvasBgStyleSel").value = p.bgStyle;
    layers.forEach((el, i) => {
      if (el.type === "text") { el.color = i === 0 ? p.accent : p.text; el.font = i < 2 ? p.headFont : p.bodyFont; loadGoogleFontOnDemand(el.font, () => renderStudio()); }
      else if (el.type === "shape") el.fill = i % 2 === 0 ? p.card : p.accent;
    });
    syncInspector(); renderStudio(); showToast(`Master Guide: ${p.name}`); e.target.value = "";
  });

  function renderTemplateGrid() {
    const q = (root.querySelector("#tplSearch").value || "").toLowerCase().trim();
    const list = templates.filter((t) => !q || (t.name + " " + t.category).toLowerCase().includes(q));
    root.querySelector("#tplCountBadge").textContent = `${list.length} Saved + Online AI`;
    const grid = root.querySelector("#tplGrid"); grid.innerHTML = "";
    list.forEach((tpl) => {
      const card = document.createElement("button"); card.className = "tpl-card";
      const sw = document.createElement("div"); sw.className = "tpl-swatch"; sw.style.background = tpl.bg || "#0f172a"; sw.style.color = luminance(tpl.bg || "#0f172a") > 0.5 ? "#0f172a" : "#f8fafc"; sw.textContent = `${tpl.width}×${tpl.height}`;
      const nm = document.createElement("div"); nm.style.cssText = "font-size:0.78rem;font-weight:700;color:var(--text);"; nm.textContent = tpl.name;
      card.append(sw, nm); card.addEventListener("click", () => applyTemplate(tpl, true)); grid.appendChild(card);
    });
  }
  async function loadCatalog(url, append = false) {
    try {
      const res = await fetch(url); if (!res.ok) throw new Error();
      const data = await res.json(); if (!Array.isArray(data)) throw new Error();
      templates = append ? [...data, ...templates] : data; renderTemplateGrid();
      if (append) showToast(`Loaded ${data.length} remote templates!`);
    } catch { if (append) showToast("Could not load remote JSON URL."); }
  }
  root.querySelector("#tplSearch").addEventListener("input", renderTemplateGrid);
  root.querySelector("#loadRemoteTplBtn").addEventListener("click", () => {
    const u = root.querySelector("#remoteTplUrl").value.trim(); if (!isValidHttpUrl(u)) { showToast("Enter a valid https:// JSON URL."); return; }
    loadCatalog(u, true);
  });

  // --- ADD ELEMENTS, PHOTOS, DRAW, TRICKS, ALIGNMENT & INSPECTOR ---
  root.querySelector("#addTextBtn").addEventListener("click", () => { pushHistory(); const el = normalizeLayer({ type: "text", name: "Heading", text: "BOLD HEADING", x: docW / 2, y: docH / 2, fontSize: 72, font: "Montserrat", color: luminance(docBg) > 0.5 ? "#0F172A" : "#FFFFFF" }); loadGoogleFontOnDemand(el.font, () => renderStudio()); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#addRectBtn").addEventListener("click", () => { pushHistory(); const el = normalizeLayer({ type: "shape", name: "Box / CTA", shape: "rect", x: docW / 2 - 200, y: docH / 2 - 55, w: 400, h: 110, fill: "#2563EB", radius: 20 }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#addCircBtn").addEventListener("click", () => { pushHistory(); const el = normalizeLayer({ type: "shape", name: "Circle", shape: "circle", x: docW / 2 - 130, y: docH / 2 - 130, w: 260, h: 260, fill: "#00A651" }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#addArrowBtn").addEventListener("click", () => { pushHistory(); const el = normalizeLayer({ type: "shape", name: "Arrow", shape: "arrow", x: docW / 2 - 140, y: docH / 2 - 40, w: 280, h: 80, fill: "#38bdf8" }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#addChartBtn").addEventListener("click", () => { pushHistory(); const el = normalizeLayer({ type: "chart", name: "Chart", x: 140, y: Math.round(docH * 0.35), w: Math.min(760, docW - 200), h: 360 }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#addStickerBtn").addEventListener("click", () => { const g = root.querySelector("#stickerSel").value; if (!g) return; pushHistory(); const el = normalizeLayer({ type: "text", name: `Icon ${g}`, text: g, x: docW / 2, y: docH / 2, fontSize: 110, font: "system-ui, sans-serif", color: "#F59E0B" }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#addQrBtn").addEventListener("click", () => {
    const qrSrc = generateQrDataUrl(root.querySelector("#qrInput").value);
    const img = new Image(); img.onload = () => { pushHistory(); imgCache.set(qrSrc, img); const el = normalizeLayer({ type: "image", name: "QR Code", src: qrSrc, origSrc: qrSrc, x: docW - 260, y: docH - 260, w: 200, h: 200, frame: "rounded" }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); showToast("Scannable QR added!"); }; img.src = qrSrc;
  });
  root.querySelector("#uploadPhotoIn").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { selectedId = null; replaceSelectedPhoto(r.result, f.name.slice(0, 16)); }; r.readAsDataURL(f); e.target.value = "";
  });
  root.querySelector("#addPhotoUrlBtn").addEventListener("click", () => {
    const u = root.querySelector("#photoUrlIn").value.trim(); if (!isValidHttpUrl(u)) { showToast("Enter a valid https:// URL."); return; }
    selectedId = null; replaceSelectedPhoto(u, "Web Photo");
  });

  root.querySelector("#toggleDrawBtn").addEventListener("click", (e) => {
    drawMode = !drawMode; if (drawMode) { eraserMode = false; root.querySelector("#tbEraserBtn").textContent = "Eraser"; }
    e.target.textContent = drawMode ? "✏ Draw: ON" : "✏ Draw: OFF"; e.target.className = drawMode ? "btn-sm" : "btn-outline btn-sm"; renderStudio();
  });
  root.querySelector("#drawBrushSel").addEventListener("change", (e) => { drawBrush = e.target.value; });
  root.querySelector("#drawColorIn").addEventListener("input", (e) => { drawColor = e.target.value; });
  root.querySelector("#drawSizeIn").addEventListener("input", (e) => { drawSize = Number(e.target.value); });

  root.querySelector("#applyDimBtn").addEventListener("click", () => {
    pushHistory(); const u = root.querySelector("#custUnit").value, mul = u === "in" ? 300 : u === "mm" ? 300 / 25.4 : 1;
    const nw = Math.max(100, Math.min(4000, Math.round((+root.querySelector("#custW").value || 1080) * mul)));
    const nh = Math.max(100, Math.min(4000, Math.round((+root.querySelector("#custH").value || 1350) * mul)));
    const sx = nw / docW, sy = nh / docH;
    layers.forEach((el) => { el.x = Math.round(el.x * sx); el.y = Math.round(el.y * sy); if (el.type === "text") el.fontSize = Math.max(14, Math.round(el.fontSize * Math.min(sx, sy))); else { el.w = Math.round(el.w * sx); el.h = Math.round(el.h * sy); } });
    docW = nw; docH = nh; root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`; syncInspector(); renderStudio();
  });
  root.querySelector("#canvasBgIn").addEventListener("input", (e) => { docBg = e.target.value; renderStudio(); });
  root.querySelector("#canvasTextIn").addEventListener("input", (e) => { layers.forEach((el) => { if (el.type === "text" && !el.locked) el.color = e.target.value; }); syncInspector(); renderStudio(); });
  root.querySelector("#canvasBgStyleSel").addEventListener("change", (e) => { docBgStyle = e.target.value; renderStudio(); });

  root.querySelector("#undoBtn").addEventListener("click", () => { if (!undoStack.length) return; redoStack.push(JSON.stringify({ docW, docH, docBg, docBgStyle, layers })); restoreSnapshot(undoStack.pop()); });
  root.querySelector("#redoBtn").addEventListener("click", () => { if (!redoStack.length) return; undoStack.push(JSON.stringify({ docW, docH, docBg, docBgStyle, layers })); restoreSnapshot(redoStack.pop()); });

  root.querySelectorAll(".al-btn").forEach((btn) => btn.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId); if (!sel || sel.locked) return;
    pushHistory(); const b = getLayerBounds(sel), m = Math.round(Math.min(docW, docH) * 0.06), al = btn.dataset.al;
    if (al === "left") sel.x += m - b.x; if (al === "centerX") sel.x += docW / 2 - (b.x + b.w / 2); if (al === "right") sel.x += (docW - m) - (b.x + b.w);
    if (al === "top") sel.y += m - b.y; if (al === "centerY") sel.y += docH / 2 - (b.y + b.h / 2); if (al === "bottom") sel.y += (docH - m) - (b.y + b.h);
    syncInspector(); renderStudio();
  }));
  root.querySelector("#tidyVBtn").addEventListener("click", () => { const a = layers.filter((l) => !l.hidden && !l.locked); if (a.length < 2) return; pushHistory(); a.sort((x, y) => x.y - y.y); const m = Math.round(docH * 0.1), s = (docH - m * 2) / (a.length - 1); a.forEach((el, i) => { el.y = Math.round(m + i * s); }); renderStudio(); });
  root.querySelector("#tidyHBtn").addEventListener("click", () => { const a = layers.filter((l) => !l.hidden && !l.locked); if (a.length < 2) return; pushHistory(); a.sort((x, y) => x.x - y.x); const m = Math.round(docW * 0.1), s = (docW - m * 2) / (a.length - 1); a.forEach((el, i) => { el.x = Math.round(m + i * s); }); renderStudio(); });
  root.querySelector("#guidesChk").addEventListener("change", (e) => { showGuides = e.target.checked; renderStudio(); });
  root.querySelector("#bleedChk").addEventListener("change", (e) => { showBleed = e.target.checked; renderStudio(); });
  root.querySelector("#snapChk").addEventListener("change", (e) => { snapGrid = e.target.checked; });

  root.querySelector("#uploadFontIn").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const fName = f.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9 _-]/g, "");
      const face = new FontFace(fName, await f.arrayBuffer()); await face.load(); document.fonts.add(face);
      const opt = document.createElement("option"); opt.value = fName; opt.textContent = `${fName} (Uploaded)`;
      root.querySelector("#elFont").prepend(opt);
      const sel = layers.find((l) => l.id === selectedId); if (sel && sel.type === "text") { sel.font = fName; syncInspector(); renderStudio(); }
      showToast(`Loaded font: ${fName}`);
    } catch { showToast("Could not load font."); }
    e.target.value = "";
  });

  const onSel = (fn) => () => { const s = layers.find((l) => l.id === selectedId); if (s && !s.locked) { fn(s); renderStudio(); } };
  root.querySelector("#elX").addEventListener("input", onSel((s) => { s.x = Number(root.querySelector("#elX").value) || 0; }));
  root.querySelector("#elY").addEventListener("input", onSel((s) => { s.y = Number(root.querySelector("#elY").value) || 0; }));
  root.querySelector("#elSize").addEventListener("input", onSel((s) => { const v = Math.max(12, Number(root.querySelector("#elSize").value) || 40); if (s.type === "text") s.fontSize = Math.min(300, v); else if (s.type === "image") { const r = s.h / Math.max(1, s.w); s.w = v; s.h = Math.round(v * r); } else s.w = v; }));
  root.querySelector("#elRot").addEventListener("input", onSel((s) => { s.rot = Number(root.querySelector("#elRot").value) || 0; }));
  root.querySelector("#elOp").addEventListener("input", onSel((s) => { s.opacity = Number(root.querySelector("#elOp").value); }));
  root.querySelector("#elShadow").addEventListener("change", onSel((s) => { s.shadow = root.querySelector("#elShadow").value; }));
  root.querySelector("#elText").addEventListener("input", onSel((s) => { s.text = root.querySelector("#elText").value; }));
  root.querySelector("#elFont").addEventListener("change", onSel((s) => { s.font = root.querySelector("#elFont").value; loadGoogleFontOnDemand(s.font, () => renderStudio()); }));
  root.querySelector("#elWeight").addEventListener("input", onSel((s) => { s.fontWeight = Number(root.querySelector("#elWeight").value); root.querySelector("#fwVal").textContent = s.fontWeight; }));
  root.querySelector("#elStrokeW").addEventListener("input", onSel((s) => { s.strokeWidth = Number(root.querySelector("#elStrokeW").value); root.querySelector("#stVal").textContent = `${s.strokeWidth}px`; }));
  root.querySelector("#elTrack").addEventListener("input", onSel((s) => { s.letterSpacing = Number(root.querySelector("#elTrack").value); }));
  root.querySelector("#elTextFx").addEventListener("change", onSel((s) => { s.effect = root.querySelector("#elTextFx").value; }));
  root.querySelector("#elColor").addEventListener("input", onSel((s) => { s.color = root.querySelector("#elColor").value; }));
  root.querySelector("#elStrokeCol").addEventListener("input", onSel((s) => { s.strokeColor = root.querySelector("#elStrokeCol").value; }));
  root.querySelector("#elAlign").addEventListener("change", onSel((s) => { s.align = root.querySelector("#elAlign").value; }));
  root.querySelector("#elH").addEventListener("input", onSel((s) => { s.h = Number(root.querySelector("#elH").value); }));
  root.querySelector("#elRad").addEventListener("input", onSel((s) => { s.radius = Number(root.querySelector("#elRad").value); }));
  root.querySelector("#elShapeBW").addEventListener("input", onSel((s) => { s.strokeWidth = Number(root.querySelector("#elShapeBW").value); }));
  root.querySelector("#elFill").addEventListener("input", onSel((s) => { s.fill = root.querySelector("#elFill").value; }));
  root.querySelector("#elShapeBC").addEventListener("input", onSel((s) => { s.strokeColor = root.querySelector("#elShapeBC").value; }));
  root.querySelector("#chType").addEventListener("change", onSel((s) => { s.chartType = root.querySelector("#chType").value; }));
  root.querySelector("#chData").addEventListener("input", onSel((s) => { s.chartData = root.querySelector("#chData").value; }));
  root.querySelector("#chColor").addEventListener("input", onSel((s) => { s.fill = root.querySelector("#chColor").value; }));
  root.querySelector("#imgFrame").addEventListener("change", onSel((s) => { s.frame = root.querySelector("#imgFrame").value; }));
  root.querySelector("#imgDuo").addEventListener("change", onSel((s) => { s.duo = root.querySelector("#imgDuo").value; }));
  root.querySelector("#imgBri").addEventListener("input", onSel((s) => { s.bri = Number(root.querySelector("#imgBri").value); }));
  root.querySelector("#imgCon").addEventListener("input", onSel((s) => { s.con = Number(root.querySelector("#imgCon").value); }));
  root.querySelector("#imgSat").addEventListener("input", onSel((s) => { s.sat = Number(root.querySelector("#imgSat").value); }));
  root.querySelector("#imgWarm").addEventListener("input", onSel((s) => { s.warm = Number(root.querySelector("#imgWarm").value); }));
  root.querySelector("#imgTint").addEventListener("input", onSel((s) => { s.tint = Number(root.querySelector("#imgTint").value); }));
  root.querySelector("#imgVig").addEventListener("input", onSel((s) => { s.vig = Number(root.querySelector("#imgVig").value); }));
  root.querySelector("#imgBlur").addEventListener("input", onSel((s) => { s.blur = Number(root.querySelector("#imgBlur").value); }));
  root.querySelector("#bgTol").addEventListener("input", (e) => { root.querySelector("#bgTolVal").textContent = e.target.value; });
  root.querySelector("#autoEnhBtn").addEventListener("click", onSel((s) => { s.bri = 108; s.con = 116; s.sat = 118; s.blur = 0; syncInspector(); showToast("Auto-Enhanced!"); }));
  root.querySelector("#resetImgBtn").addEventListener("click", onSel((s) => { s.src = s.origSrc; s.bri = 100; s.con = 100; s.sat = 100; s.warm = 0; s.tint = 0; s.vig = 0; s.blur = 0; s.duo = "none"; s.frame = "rect"; s.cropZoom = 1; s.flipH = false; s.flipV = false; syncInspector(); }));

  root.querySelector("#rmBgBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId); if (!s || s.type !== "image") { showToast("Select a photo first for BG Remover."); return; }
    const img = imgCache.get(s.origSrc) || imgCache.get(s.src); if (!img) return;
    try {
      pushHistory();
      const cleaned = knockOutSolidBg(img, Number(root.querySelector("#bgTol").value) || 38);
      const ni = new Image(); ni.onload = () => { imgCache.set(cleaned, ni); s.src = cleaned; renderStudio(); showToast("Background removed!"); }; ni.src = cleaned;
    } catch { showToast("Upload photo from PC to remove its background."); }
  });

  // Copy/Paste Style & Pro Tricks
  root.querySelector("#copyStyleBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId); if (!s) return;
    copiedStyle = { font: s.font, fontSize: s.fontSize, fontWeight: s.fontWeight, color: s.color, strokeWidth: s.strokeWidth, strokeColor: s.strokeColor, effect: s.effect, shadow: s.shadow, opacity: s.opacity, fill: s.fill, radius: s.radius };
    showToast("Style copied!");
  });
  root.querySelector("#pasteStyleBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId); if (!s || s.locked || !copiedStyle) return;
    pushHistory();
    if (s.type === "text") Object.assign(s, { font: copiedStyle.font, fontSize: copiedStyle.fontSize, fontWeight: copiedStyle.fontWeight, color: copiedStyle.color, strokeWidth: copiedStyle.strokeWidth, strokeColor: copiedStyle.strokeColor, effect: copiedStyle.effect, shadow: copiedStyle.shadow, opacity: copiedStyle.opacity });
    else if (s.type === "shape") Object.assign(s, { fill: copiedStyle.fill, radius: copiedStyle.radius, shadow: copiedStyle.shadow, opacity: copiedStyle.opacity });
    else Object.assign(s, { shadow: copiedStyle.shadow, opacity: copiedStyle.opacity });
    syncInspector(); renderStudio(); showToast("Style pasted!");
  });
  root.querySelector("#trickBehindBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId); if (!s || s.type !== "image") { showToast("Select an uploaded photo first."); return; }
    const img = imgCache.get(s.origSrc) || imgCache.get(s.src); if (!img) return;
    try {
      pushHistory(); const cut = knockOutSolidBg(img, Number(root.querySelector("#bgTol").value) || 40);
      const ci = new Image(); ci.onload = () => {
        imgCache.set(cut, ci); const pos = layers.indexOf(s);
        const txt = normalizeLayer({ type: "text", name: "Behind Subject Text", text: "BOLD TITLE", x: s.x + s.w / 2, y: s.y + s.h * 0.45, fontSize: Math.round(docW * 0.13), font: "Bebas Neue", color: "#06B6D4", effect: "lift" });
        const top = normalizeLayer({ ...s, id: uid(), name: s.name + " (Cutout)", src: cut });
        loadGoogleFontOnDemand("Bebas Neue", () => renderStudio());
        layers.splice(pos + 1, 0, txt, top); selectedId = txt.id; syncInspector(); renderLayersPanel(); renderStudio();
      }; ci.src = cut;
    } catch { showToast("Upload photo from PC first."); }
  });
  root.querySelector("#trickRimBtn").addEventListener("click", () => {
    const s = layers.find((l) => l.id === selectedId); if (!s || s.type !== "image") return;
    const img = imgCache.get(s.src); if (!img) return;
    try {
      pushHistory(); const glow = createRimGlowDataUrl(img, "#06B6D4");
      const gi = new Image(); gi.onload = () => { imgCache.set(glow, gi); layers.splice(layers.indexOf(s), 0, normalizeLayer({ type: "image", name: s.name + " (Rim)", src: glow, origSrc: glow, x: s.x - 14, y: s.y - 14, w: s.w + 28, h: s.h + 28, opacity: 0.85 })); renderLayersPanel(); renderStudio(); }; gi.src = glow;
    } catch { showToast("Upload cutout PNG from PC first."); }
  });
  const addSp = (cfg) => { pushHistory(); const el = normalizeLayer({ type: "shape", ...cfg }); layers.push(el); selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); };
  root.querySelector("#trickShadowBtn").addEventListener("click", () => addSp({ name: "Floor Shadow", shape: "floor_shadow", x: docW / 2 - 220, y: docH * 0.78, w: 440, h: 72, opacity: 0.45 }));
  root.querySelector("#trickScrimBtn").addEventListener("click", () => addSp({ name: "Dark Scrim", shape: "scrim", x: 0, y: Math.round(docH * 0.42), w: docW, h: Math.round(docH * 0.58), opacity: 0.92 }));
  root.querySelector("#trickSpotBtn").addEventListener("click", () => addSp({ name: "Spotlight", shape: "spotlight", x: docW / 2 - 340, y: docH / 2 - 340, w: 680, h: 680, fill: "#06B6D4", opacity: 0.32 }));
  root.querySelector("#trickGlassBtn").addEventListener("click", () => addSp({ name: "Glass Card", shape: "glass", x: Math.round(docW * 0.1), y: Math.round(docH * 0.34), w: Math.round(docW * 0.8), h: Math.round(docH * 0.3), radius: 28, shadow: "lift" }));
  root.querySelector("#trickBlobBtn").addEventListener("click", () => addSp({ name: "Organic Blob", shape: "blob", x: docW - 420, y: -60, w: 500, h: 460, fill: "#7C3AED", opacity: 0.35 }));
  root.querySelector("#trickTearBtn").addEventListener("click", () => addSp({ name: "Paper Tear", shape: "paper_tear", x: 0, y: Math.round(docH * 0.66), w: docW, h: Math.round(docH * 0.34), fill: "#F8FAFC" }));
  root.querySelector("#trickMicroBtn").addEventListener("click", () => { pushHistory(); const t1 = normalizeLayer({ type: "text", name: "Micro Tag", text: "FEATURED", x: docW / 2, y: Math.round(docH * 0.28), fontSize: 22, font: "Montserrat", letterSpacing: 10, color: "#06B6D4" }); const t2 = normalizeLayer({ type: "text", name: "Hero Title", text: "STOP THE SCROLL", x: docW / 2, y: Math.round(docH * 0.36), fontSize: 76, font: "Montserrat", fontWeight: 900, color: luminance(docBg) > 0.5 ? "#0F172A" : "#F8FAFC" }); layers.push(t1, t2); selectedId = t2.id; syncInspector(); renderLayersPanel(); renderStudio(); });
  root.querySelector("#trickGrainBtn").addEventListener("click", (e) => { grainOverlay = !grainOverlay; e.target.textContent = grainOverlay ? "Grain: ON" : "Grain: OFF"; e.target.className = grainOverlay ? "btn-sm" : "btn-outline btn-sm"; renderStudio(); });

  // Versions & Mockups
  function refreshVer() { const sel = root.querySelector("#verHistorySel"); sel.innerHTML = `<option value="">Ver (${savedVersions.length})</option>` + savedVersions.map((v, i) => `<option value="${i}">${v.label}</option>`).join(""); }
  root.querySelector("#saveVerBtn").addEventListener("click", () => { savedVersions.unshift({ label: `${docName.slice(0, 8)} ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`, snap: JSON.stringify({ docW, docH, docBg, docBgStyle, layers }) }); savedVersions = savedVersions.slice(0, 8); safeSave("designVersions", savedVersions); refreshVer(); showToast("Version saved!"); });
  root.querySelector("#verHistorySel").addEventListener("change", (e) => { const i = Number(e.target.value); if (!Number.isNaN(i) && savedVersions[i]) { pushHistory(); restoreSnapshot(savedVersions[i].snap); } e.target.value = ""; });
  refreshVer();

  root.querySelector("#mockupSel").addEventListener("change", (e) => {
    const f = root.querySelector("#mockupFrame"), m = e.target.value;
    if (m === "phone") f.style.cssText = "max-width:340px;margin:0 auto;padding:24px 12px 28px;border-radius:36px;background:#020617;border:6px solid #475569;";
    else if (m === "laptop") f.style.cssText = "padding:14px 14px 24px;border-radius:16px 16px 4px 4px;background:#020617;border:6px solid #475569;border-bottom:18px solid #64748b;";
    else if (m === "billboard") f.style.cssText = "padding:18px;border-radius:6px;background:#1e293b;border:12px solid #94a3b8;";
    else f.style.cssText = "padding:8px;border-radius:14px;background:#080d1a;";
  });

  // Exports (Multi-Page PDF, PNG, Trans PNG, JPG, SVG, JSON, Bulk)
  function downloadCanvas(fmt, trans = false) { renderStudio(true, trans); const a = document.createElement("a"); a.href = fmt === "jpg" ? canvas.toDataURL("image/jpeg", 0.93) : canvas.toDataURL("image/png"); a.download = `${docName}-p${pageIdx + 1}.${fmt}`; a.click(); renderStudio(false); showToast(`Exported ${docName}.${fmt}`); }
  root.querySelector("#expPngBtn").addEventListener("click", () => downloadCanvas("png", false));
  root.querySelector("#expTransPngBtn").addEventListener("click", () => downloadCanvas("png", true));
  root.querySelector("#expJpgBtn").addEventListener("click", () => downloadCanvas("jpg", false));
  root.querySelector("#expPdfBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline."); return; }
    syncActivePageToArray();
    const origIdx = pageIdx, { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: pages[0].w > pages[0].h ? "l" : "p", unit: "px", format: [pages[0].w, pages[0].h], hotfixes: ["px_scaling"] });
    pages.forEach((p, i) => {
      if (i > 0) pdf.addPage([p.w, p.h], p.w > p.h ? "l" : "p");
      docW = p.w; docH = p.h; docBg = p.bg; docBgStyle = p.bgStyle || "solid"; layers = p.layers;
      renderStudio(true, false);
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, p.w, p.h);
    });
    pdf.save(`${docName}-all-pages.pdf`);
    loadPageFromArray(origIdx); showToast(`Exported ${pages.length}-page PDF!`);
  });
  root.querySelector("#expSvgBtn").addEventListener("click", () => {
    const esc = (s) => (s || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
    const body = layers.filter((l) => !l.hidden).map((el) => {
      if (el.type === "shape") return el.shape === "circle" ? `<ellipse cx="${el.x + el.w / 2}" cy="${el.y + el.h / 2}" rx="${el.w / 2}" ry="${el.h / 2}" fill="${el.fill}" opacity="${el.opacity}" />` : `<rect x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" rx="${el.radius || 0}" fill="${el.fill}" opacity="${el.opacity}" />`;
      if (el.type === "text") return `<text x="${el.x}" y="${el.y}" font-family="${esc(el.font)}, sans-serif" font-size="${el.fontSize}" font-weight="${el.fontWeight}" fill="${el.color}" text-anchor="${el.align === "center" ? "middle" : el.align === "right" ? "end" : "start"}">${esc(el.text)}</text>`;
      if (el.type === "image" && el.src.startsWith("data:")) return `<image href="${el.src}" x="${el.x}" y="${el.y}" width="${el.w}" height="${el.h}" />`;
      return "";
    }).join("\n  ");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${docW} ${docH}" width="${docW}" height="${docH}"><rect width="100%" height="100%" fill="${docBg}" />${body}</svg>`;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); a.download = `${docName}.svg`; a.click();
  });
  root.querySelector("#expTplJsonBtn").addEventListener("click", () => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify([{ id: "c_" + Date.now(), name: docName, category: "custom", width: docW, height: docH, bg: docBg, bgStyle: docBgStyle, layers }], null, 2)], { type: "application/json" })); a.download = `${docName}-template.json`; a.click();
  });
  root.querySelector("#runBulkDesignBtn").addEventListener("click", async () => {
    const lines = root.querySelector("#bulkDesignIn").value.split("\n").map((s) => s.trim()).filter(Boolean); if (!lines.length) return;
    for (let i = 0; i < lines.length; i++) {
      const [t, ...r] = lines[i].split("|"); renderStudio(true, false, { title: (t || "").trim(), subtitle: r.join("|").trim() });
      const a = document.createElement("a"); a.href = canvas.toDataURL("image/png"); a.download = `${docName}-bulk-${i + 1}.png`; a.click(); await new Promise((res) => setTimeout(res, 220));
    }
    renderStudio(false); showToast(`Exported ${lines.length} bulk graphics!`);
  });

  // Brand Kit & DPI Lab
  const badgeHtml = (l, r, t) => `<div class="list-item"><span>${l}</span><span class="pill ${r >= t ? "pill-ok" : "pill-miss"}">${r >= t ? "PASS" : "FAIL"} (${r.toFixed(2)}:1)</span></div>`;
  const updateBrand = () => {
    const c60 = root.querySelector("#d60").value, c30 = root.querySelector("#d30").value, c10 = root.querySelector("#d10").value;
    root.querySelector("#colorReadout").innerHTML = [["60% Bg", formatColorCodes(c60)], ["30% Text", formatColorCodes(c30)], ["10% CTA", formatColorCodes(c10)]].map(([l, c]) => `<div class="list-item" style="font-size:0.78rem;"><strong>${l}</strong><span>${c.hex} | ${c.rgb} | ${c.cmyk}</span></div>`).join("");
    root.querySelector("#wcagOut").innerHTML = badgeHtml("Body (60/30)", contrastRatio(c60, c30), 4.5) + badgeHtml("CTA (60/10)", contrastRatio(c60, c10), 3.0);
  };
  ["d60", "d30", "d10"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateBrand));
  root.querySelector("#applyBrandToStudioBtn").addEventListener("click", () => { pushHistory(); docBg = root.querySelector("#d60").value; layers.forEach((el) => { if (el.type === "text") el.color = root.querySelector("#d30").value; if (el.type === "shape") el.fill = root.querySelector("#d10").value; }); root.querySelector("#canvasBgIn").value = docBg; switchSub("studio"); renderStudio(); });
  root.querySelector("#copyCssBtn").addEventListener("click", () => copyText(`:root{--bg:${root.querySelector("#d60").value};--fg:${root.querySelector("#d30").value};--acc:${root.querySelector("#d10").value};}`, "CSS copied"));
  const renderSpec = () => { const s = FORMAT_SPECS[root.querySelector("#specSelect").value]; root.querySelector("#specOut").innerHTML = `<div class="list-item"><strong>${s.dims}</strong><span class="pill pill-ok">${s.mode} • ${s.dpi}</span></div><div class="list-item"><span>${s.tip}</span></div>`; };
  root.querySelector("#specSelect").addEventListener("change", renderSpec);
  const calcDpi = () => { const eff = Math.round(Math.min((+root.querySelector("#dpiPxW").value || 1) / (+root.querySelector("#dpiInW").value || 1), (+root.querySelector("#dpiPxH").value || 1) / (+root.querySelector("#dpiInH").value || 1))); root.querySelector("#dpiOut").innerHTML = `<div class="list-item"><span>Effective: <strong>${eff} DPI</strong></span><span class="pill ${eff >= 300 ? "pill-ok" : "pill-miss"}">${eff >= 300 ? "300+ CRISP" : "LOW RES"}</span></div>`; };
  ["dpiPxW", "dpiPxH", "dpiInW", "dpiInH"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", calcDpi));

  // --- IN-PHOTO TEXT REPLACER, BOX ERASER, MULTI-PHOTO ADDER/DELETER & GLOW FX ---
  function clearPhotoToolModes() {
    photoToolMode = "none";
    const eb = root.querySelector("#editTextInPhotoBtn");
    if (eb) { eb.textContent = "✏ Edit Text in Photo"; eb.className = "btn-outline"; }
    const xb = root.querySelector("#eraseBoxInPhotoBtn");
    if (xb) { xb.textContent = "▭ Erase Box"; xb.className = "btn-outline"; }
  }

  function finishPhotoBoxAction(mode, a, b) {
    const rx = Math.min(a.x, b.x), ry = Math.min(a.y, b.y);
    const rw = Math.abs(b.x - a.x), rh = Math.abs(b.y - a.y);
    clearPhotoToolModes();
    if (rw < 14 || rh < 12) { showToast("Drag a wider box over the text or object inside the photo."); return; }

    // Find photo underneath dragged box center, or fallback to latest photo
    const cx = rx + rw / 2, cy = ry + rh / 2;
    const hitPhoto = [...layers].reverse().find((l) => l.type === "image" && !l.hidden && cx >= l.x && cx <= l.x + l.w && cy >= l.y && cy <= l.y + l.h) || getTargetPhotoLayer();

    // Sample surrounding background color cleanly from canvas (without guides/selection)
    renderStudio(true, false);
    const bgHex = sampleRegionEdgeColor(canvas, rx, ry, rw, rh);

    if (mode === "boxErase") {
      pushHistory();
      if (hitPhoto && !hitPhoto.iconifyName) {
        const im = imgCache.get(hitPhoto.src);
        if (im) {
          try {
            const relX = ((rx - hitPhoto.x) / hitPhoto.w) * im.width;
            const relY = ((ry - hitPhoto.y) / hitPhoto.h) * im.height;
            const relW = (rw / hitPhoto.w) * im.width;
            const relH = (rh / hitPhoto.h) * im.height;
            const patched = smartPatchPhotoRect(im, relX, relY, relW, relH);
            const ni = new Image();
            ni.onload = () => { imgCache.set(patched.dataUrl, ni); hitPhoto.src = patched.dataUrl; renderStudio(); flushAutoSave(); };
            ni.src = patched.dataUrl;
            showToast("Erased & color-matched area inside photo!");
            return;
          } catch {}
        }
      }
      const patch = normalizeLayer({ type: "shape", name: "Photo Erase Patch", shape: "rect", x: Math.round(rx - 2), y: Math.round(ry - 2), w: Math.round(rw + 4), h: Math.round(rh + 4), fill: bgHex, radius: 6 });
      const insertAt = hitPhoto ? layers.indexOf(hitPhoto) + 1 : layers.length;
      layers.splice(insertAt, 0, patch); selectedId = patch.id; syncInspector(); renderLayersPanel(); renderStudio();
      showToast("Erased & patched box inside photo!");
      return;
    }

    if (mode === "editText") {
      pushHistory();
      const patch = normalizeLayer({
        type: "shape", name: "Text Cover Patch", shape: "rect",
        x: Math.round(rx - 3), y: Math.round(ry - 3), w: Math.round(rw + 6), h: Math.round(rh + 6),
        fill: bgHex, radius: 6
      });
      const txtCol = luminance(bgHex) > 0.5 ? "#0F172A" : "#FFFFFF";
      const fSize = Math.max(18, Math.min(110, Math.round(rh * 0.68)));
      const txtLayer = normalizeLayer({
        type: "text", name: "Edited Photo Message", text: "TYPE NEW TEXT",
        x: Math.round(rx + rw / 2), y: Math.round(ry + rh * 0.74),
        fontSize: fSize, font: "Montserrat", fontWeight: 800, color: txtCol, align: "center"
      });
      loadGoogleFontOnDemand("Montserrat", () => renderStudio());
      const insertAt = hitPhoto ? layers.indexOf(hitPhoto) + 1 : layers.length;
      layers.splice(insertAt, 0, patch, txtLayer);
      selectedId = txtLayer.id;
      syncInspector(); renderLayersPanel(); renderStudio();
      setTimeout(() => openInlineTextEditor(txtLayer), 30);
      showToast("Type your new message & press Enter!");
    }
  }

  root.querySelector("#editTextInPhotoBtn")?.addEventListener("click", (e) => {
    const next = photoToolMode === "editText" ? "none" : "editText";
    clearPhotoToolModes();
    eraserMode = false; drawMode = false;
    photoToolMode = next;
    if (photoToolMode === "editText") {
      e.target.textContent = "✏ Drag Over Text...";
      e.target.className = "btn-sm";
      showToast("Drag a box directly over any text in the photo to replace it!");
    }
    renderStudio();
  });

  root.querySelector("#eraseBoxInPhotoBtn")?.addEventListener("click", (e) => {
    const next = photoToolMode === "boxErase" ? "none" : "boxErase";
    clearPhotoToolModes();
    eraserMode = false; drawMode = false;
    photoToolMode = next;
    if (photoToolMode === "boxErase") {
      e.target.textContent = "▭ Drag Box to Erase...";
      e.target.className = "btn-sm";
      showToast("Drag a box over any logo, face, or item inside the photo to erase it!");
    }
    renderStudio();
  });

  root.querySelector("#inPhotoCircleFile")?.addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => addPhotoInsideBasePhoto(r.result, f.name.replace(/\.[^.]+$/, ""), "circle");
    r.readAsDataURL(f);
    e.target.value = "";
  });

  root.querySelector("#delSubPhotoBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel) { showToast("Click any photo or patch you want to delete first."); return; }
    if (sel.locked) { showToast("Unlock element (Ctrl+L) before deleting."); return; }
    pushHistory();
    layers = layers.filter((l) => l.id !== sel.id);
    selectedId = layers[layers.length - 1]?.id || null;
    syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
    showToast(`Deleted: ${sel.name}`);
  });

  root.querySelector("#restoreBasePhotoBtn")?.addEventListener("click", () => {
    const ph = getTargetPhotoLayer();
    if (!ph || !ph.origSrc) { showToast("No uploaded photo to restore."); return; }
    pushHistory();
    ph.src = ph.origSrc;
    const ni = new Image();
    ni.onload = () => { imgCache.set(ph.origSrc, ni); syncInspector(); renderStudio(); flushAutoSave(); showToast("Restored original uploaded photo!"); };
    ni.src = ph.origSrc;
  });

  // Inspector Custom Glow & Photo Ring Border bindings
  root.querySelector("#elGlowCol")?.addEventListener("input", onSel((s) => { s.glowColor = root.querySelector("#elGlowCol").value; if (!s.glowBlur) { s.glowBlur = 24; root.querySelector("#elGlowBlur").value = 24; root.querySelector("#glowVal").textContent = "24px"; } }));
  root.querySelector("#elGlowBlur")?.addEventListener("input", onSel((s) => { s.glowBlur = Number(root.querySelector("#elGlowBlur").value); root.querySelector("#glowVal").textContent = `${s.glowBlur}px`; if (!s.glowColor) s.glowColor = root.querySelector("#elGlowCol").value || "#38bdf8"; }));
  root.querySelector("#elRingCol")?.addEventListener("input", onSel((s) => { s.borderColor = root.querySelector("#elRingCol").value; if (!s.borderWidth) { s.borderWidth = 8; root.querySelector("#elRingW").value = 8; } }));
  root.querySelector("#elRingW")?.addEventListener("input", onSel((s) => { s.borderWidth = Number(root.querySelector("#elRingW").value); }));

  // Glowing & Campaign Design Stuff Pack buttons
  root.querySelector("#glowFlareBtn")?.addEventListener("click", () => addSp({ name: "✨ Lens Flare", shape: "lens_flare", x: docW / 2 - 190, y: 120, w: 380, h: 380, fill: "#FACC15", glowColor: "#FACC15", glowBlur: 28 }));
  root.querySelector("#glowRingBtn")?.addEventListener("click", () => addSp({ name: "⭕ Glow Ring", shape: "neon_ring", x: Math.round(docW * 0.25), y: Math.round(docH * 0.28), w: 420, h: 420, fill: "#F59E0B", strokeWidth: 10, glowColor: "#F59E0B", glowBlur: 32 }));
  root.querySelector("#glowSparkleBtn")?.addEventListener("click", () => addSp({ name: "🌟 Sparkles", shape: "sparkles", x: 60, y: 60, w: docW - 120, h: Math.round(docH * 0.55), fill: "#FDE047", glowColor: "#FDE047", glowBlur: 18 }));
  root.querySelector("#glowBeamBtn")?.addEventListener("click", () => addSp({ name: "⚡ Light Beam", shape: "light_beam", x: -80, y: Math.round(docH * 0.35), w: docW + 160, h: 160, fill: "#38BDF8", rot: -18, opacity: 0.72 }));
  root.querySelector("#glowFrameBtn")?.addEventListener("click", () => addSp({ name: "🔲 Neon Frame", shape: "neon_frame", x: 24, y: 24, w: docW - 48, h: docH - 48, fill: "#38BDF8", strokeWidth: 8, radius: 28, glowColor: "#38BDF8", glowBlur: 30 }));
  root.querySelector("#glowSealBtn")?.addEventListener("click", () => addSp({ name: "🏅 Glow Seal", shape: "seal_badge", x: docW / 2 - 95, y: docH - 360, w: 190, h: 190, fill: "#F59E0B", glowColor: "#F59E0B", glowBlur: 22 }));
  root.querySelector("#glowKenyaBtn")?.addEventListener("click", () => addSp({ name: "🇰🇪 Flag Ribbon", shape: "kenya_ribbon", x: 0, y: 230, w: docW, h: 36 }));

  // --- OPEN DOWNLOADED PHOTO, CLIP TO PHOTO, BLEND MODE, DRAG-DROP & CTRL+V IMAGE PASTE ---
  root.querySelector("#openBasePhotoFile")?.addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => openDownloadedPhotoAsBase(r.result, f.name.replace(/\.[^.]+$/, ""));
    r.readAsDataURL(f);
    e.target.value = "";
  });

  root.querySelector("#clipToPhotoBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel) { showToast("Select an element first to clip it inside the base photo."); return; }
    const base = getBasePhotoForInsert();
    if (!base || base.id === sel.id) { showToast("Add another photo, text, or element on top of your base photo first."); return; }
    pushHistory();
    sel.clipToId = sel.clipToId ? "" : base.id;
    syncInspector(); renderStudio(); flushAutoSave();
    showToast(sel.clipToId ? `Clipped "${sel.name}" inside "${base.name}"!` : `Unclipped "${sel.name}"`);
  });

  root.querySelector("#imgBlend")?.addEventListener("change", onSel((s) => { s.blendMode = root.querySelector("#imgBlend").value; }));

  // Drag & Drop any downloaded photo straight onto the canvas
  canvas.addEventListener("dragover", (e) => { e.preventDefault(); canvas.style.outline = "3px dashed #38bdf8"; });
  canvas.addEventListener("dragleave", () => { canvas.style.outline = ""; });
  canvas.addEventListener("drop", (e) => {
    e.preventDefault(); canvas.style.outline = "";
    const file = [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith("image/"));
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      const existingBase = getBasePhotoForInsert();
      if (existingBase) addPhotoInsideBasePhoto(r.result, file.name.replace(/\.[^.]+$/, ""), "rounded");
      else openDownloadedPhotoAsBase(r.result, file.name.replace(/\.[^.]+$/, ""));
    };
    r.readAsDataURL(file);
  });

  // Paste any copied online photo with Ctrl+V directly inside your photo (or onto canvas)
  const onPasteImage = (e) => {
    if (!document.body.contains(canvas)) { window.removeEventListener("paste", onPasteImage); return; }
    if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    const items = [...(e.clipboardData?.items || [])];
    const imgItem = items.find((it) => it.type.startsWith("image/"));
    if (!imgItem) return;
    const blob = imgItem.getAsFile();
    if (!blob) return;
    e.preventDefault();
    const r = new FileReader();
    r.onload = () => {
      const existingBase = getBasePhotoForInsert();
      if (existingBase) addPhotoInsideBasePhoto(r.result, "Pasted Photo", "rounded");
      else openDownloadedPhotoAsBase(r.result, "Pasted Photo");
    };
    r.readAsDataURL(blob);
  };
  window.addEventListener("paste", onPasteImage);

  // --- RESIZABLE M-PESA CARD, FREE SQUEEZE & 1-CLICK FIT IMAGE BESIDE IT ---
  function placeElementBesidePhoto(targetEl, pos = "right") {
    const ph = [...layers].filter((l) => l.type === "image" && !l.hidden && !l.iconifyName && l.id !== targetEl.id)
      .sort((a, b) => (b.w * b.h) - (a.w * a.h))[0];
    const pad = Math.round(Math.min(docW, docH) * 0.04);
    const gap = Math.round(pad * 0.65);

    pushHistory();
    if (pos === "right" || pos === "left") {
      const halfW = Math.round((docW - pad * 2 - gap) / 2);
      const fullH = docH - pad * 2;
      if (pos === "right") {
        if (ph) { ph.x = pad; ph.y = pad; ph.w = halfW; ph.h = fullH; ph.fitMode = "cover"; ph.frame = "rounded"; }
        targetEl.x = pad + halfW + gap; targetEl.y = pad; targetEl.w = halfW; targetEl.h = fullH;
      } else {
        targetEl.x = pad; targetEl.y = pad; targetEl.w = halfW; targetEl.h = fullH;
        if (ph) { ph.x = pad + halfW + gap; ph.y = pad; ph.w = halfW; ph.h = fullH; ph.fitMode = "cover"; ph.frame = "rounded"; }
      }
      targetEl.clipToId = "";
    } else if (pos === "bottom") {
      const stripH = Math.round(docH * 0.27);
      const photoH = docH - pad * 2 - gap - stripH;
      if (ph) { ph.x = pad; ph.y = pad; ph.w = docW - pad * 2; ph.h = photoH; ph.fitMode = "cover"; ph.frame = "rounded"; }
      targetEl.x = pad; targetEl.y = pad + photoH + gap; targetEl.w = docW - pad * 2; targetEl.h = stripH;
      targetEl.clipToId = "";
    } else if (pos === "corner") {
      const cw = Math.round(docW * 0.40), ch = Math.round(docH * 0.44);
      if (ph) { ph.x = 0; ph.y = 0; ph.w = docW; ph.h = docH; ph.fitMode = "cover"; ph.frame = "rect"; }
      targetEl.x = docW - cw - pad; targetEl.y = docH - ch - pad; targetEl.w = cw; targetEl.h = ch;
      targetEl.clipToId = "";
    }
    selectedId = targetEl.id;
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(`Fitted cleanly (${pos})! Drag any amber edge handle to squeeze further.`);
  }

  root.querySelector("#addMpesaCardBtn")?.addEventListener("click", () => {
    const ph = getBasePhotoForInsert();
    const pad = Math.round(Math.min(docW, docH) * 0.045);
    const cardW = Math.round(docW * 0.44), cardH = Math.round(docH * 0.56);
    pushHistory();
    const card = normalizeLayer({
      type: "mpesa_card",
      name: "Resizable Lipa na M-Pesa",
      x: docW - cardW - pad,
      y: Math.round((docH - cardH) / 2),
      w: cardW,
      h: cardH,
      mpesaType: "till",
      mpesaTheme: "safaricom",
      mpesaTitle: "LIPA NA M-PESA",
      mpesaNumber: "123 456",
      mpesaAccount: "YOUR SHOP",
      mpesaMerchant: "OCHIENG'S SHOP",
      mpesaFooter: "FAST • CASHLESS • INSTANT",
      mpesaShowQr: true,
      shadow: "lift"
    });
    layers.push(card);
    selectedId = card.id;
    if (ph) {
      // Automatically position neatly beside the existing photo!
      placeElementBesidePhoto(card, "right");
    } else {
      syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
      showToast("Added Resizable Lipa na M-Pesa Card! Drag any side handle to squeeze or click Fit Beside Photo.");
    }
  });

  root.querySelector("#tbFreeSqueezeBtn")?.addEventListener("click", (e) => {
    freeSqueeze = !freeSqueeze;
    e.target.textContent = freeSqueeze ? "🔓 Squeeze: ON" : "🔒 Ratio Lock";
    e.target.className = freeSqueeze ? "btn-sm" : "btn-outline";
    showToast(freeSqueeze ? "Free Squeeze ON — drag any side or corner handle to squeeze into any shape!" : "Corner aspect ratio locked (side handles still squeeze freely).");
  });

  root.querySelector("#fitBesidePhotoBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    const target = (sel && sel.type === "mpesa_card")
      ? sel
      : layers.find((l) => l.type === "mpesa_card" && !l.hidden) || sel;
    if (!target) {
      root.querySelector("#addMpesaCardBtn")?.click();
      return;
    }
    const positions = ["right", "left", "bottom", "corner"];
    const pos = positions[sideLayoutIdx % positions.length];
    sideLayoutIdx++;
    placeElementBesidePhoto(target, pos);
  });

  root.querySelectorAll(".mp-fit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (sel) placeElementBesidePhoto(sel, btn.dataset.pos);
    });
  });

  root.querySelector("#imgFitMode")?.addEventListener("change", onSel((s) => { s.fitMode = root.querySelector("#imgFitMode").value; }));
  root.querySelector("#mpTypeSel")?.addEventListener("change", onSel((s) => {
    s.mpesaType = root.querySelector("#mpTypeSel").value;
    const spec = MPESA_TYPES[s.mpesaType];
    if (spec) { s.mpesaTitle = spec.title; s.mpesaNumber = spec.defNum; s.mpesaAccount = spec.defAcc; }
    syncInspector();
  }));
  root.querySelector("#mpThemeSel")?.addEventListener("change", onSel((s) => { s.mpesaTheme = root.querySelector("#mpThemeSel").value; }));
  root.querySelector("#mpNumIn")?.addEventListener("input", onSel((s) => { s.mpesaNumber = root.querySelector("#mpNumIn").value; }));
  root.querySelector("#mpAccIn")?.addEventListener("input", onSel((s) => { s.mpesaAccount = root.querySelector("#mpAccIn").value; }));
  root.querySelector("#mpMerchIn")?.addEventListener("input", onSel((s) => { s.mpesaMerchant = root.querySelector("#mpMerchIn").value; }));
  root.querySelector("#mpFootIn")?.addEventListener("input", onSel((s) => { s.mpesaFooter = root.querySelector("#mpFootIn").value; }));
  root.querySelector("#mpQrChk")?.addEventListener("change", onSel((s) => { s.mpesaShowQr = root.querySelector("#mpQrChk").checked; }));

  root.querySelector("#mpStyleSel")?.addEventListener("change", onSel((s) => { s.mpesaStyle = root.querySelector("#mpStyleSel").value; }));
  root.querySelector("#mpUseCustomColChk")?.addEventListener("change", onSel((s) => { s.mpesaUseCustomColor = root.querySelector("#mpUseCustomColChk").checked; }));
  root.querySelector("#mpCustomColIn")?.addEventListener("input", onSel((s) => { s.mpesaCustomColor = root.querySelector("#mpCustomColIn").value; s.mpesaUseCustomColor = true; if (root.querySelector("#mpUseCustomColChk")) root.querySelector("#mpUseCustomColChk").checked = true; }));
  root.querySelector("#mpDividedChk")?.addEventListener("change", onSel((s) => { s.mpesaDividedBoxes = root.querySelector("#mpDividedChk").checked; }));
  root.querySelector("#mpBlankAccChk")?.addEventListener("change", onSel((s) => { s.mpesaBlankAccBoxes = root.querySelector("#mpBlankAccChk").checked; }));
  root.querySelector("#mpBlankAccCount")?.addEventListener("input", onSel((s) => { s.mpesaBlankAccCount = Math.max(4, Math.min(12, Number(root.querySelector("#mpBlankAccCount").value) || 7)); }));
  root.querySelector("#mpUpperChk")?.addEventListener("change", onSel((s) => { s.mpesaUpperCase = root.querySelector("#mpUpperChk").checked; }));
  root.querySelector("#mpConfirmIn")?.addEventListener("input", onSel((s) => { s.mpesaConfirmName = root.querySelector("#mpConfirmIn").value; }));
  root.querySelector("#mpLogoSizeIn")?.addEventListener("input", onSel((s) => { s.mpesaLogoSize = Number(root.querySelector("#mpLogoSizeIn").value) || 58; }));
  root.querySelector("#mpWaPhoneIn")?.addEventListener("input", onSel((s) => {
    s.mpesaWaPhone = root.querySelector("#mpWaPhoneIn").value;
    if (normalizeKePhone(s.mpesaWaPhone) && !s.mpesaShowWaQr) {
      s.mpesaShowWaQr = true;
      if (root.querySelector("#mpWaQrChk")) root.querySelector("#mpWaQrChk").checked = true;
    }
  }));
  root.querySelector("#mpWaQrChk")?.addEventListener("change", onSel((s) => { s.mpesaShowWaQr = root.querySelector("#mpWaQrChk").checked; }));
  root.querySelector("#mpStepsChk")?.addEventListener("change", onSel((s) => { s.mpesaShowSteps = root.querySelector("#mpStepsChk").checked; }));
  root.querySelector("#mpCrossNetChk")?.addEventListener("change", onSel((s) => { s.mpesaCrossNet = root.querySelector("#mpCrossNetChk").checked; }));

  // Dual Business Logo Uploads + Official Scan-to-Pay QR Upload
  const wireMpesaFile = (inputId, propKey, msg) => {
    root.querySelector(inputId)?.addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "mpesa_card") { showToast("Select your M-Pesa Card first."); return; }
      const r = new FileReader();
      r.onload = () => { pushHistory(); sel[propKey] = r.result; renderStudio(); flushAutoSave(); showToast(msg); };
      r.readAsDataURL(f); e.target.value = "";
    });
  };
  wireMpesaFile("#mpLogo1File", "mpesaLogo1", "Uploaded Primary Shop Logo onto M-Pesa card!");
  wireMpesaFile("#mpLogo2File", "mpesaLogo2", "Uploaded Secondary Partner/Bank Logo onto M-Pesa card!");
  wireMpesaFile("#mpCustomQrFile", "mpesaCustomQr", "Embedded Official Scan-to-Pay QR onto M-Pesa card!");
  root.querySelector("#mpClearLogosBtn")?.addEventListener("click", onSel((s) => { s.mpesaLogo1 = ""; s.mpesaLogo2 = ""; s.mpesaCustomQr = ""; showToast("Cleared uploaded M-Pesa logos & custom QR"); }));

  // Paper Size Switcher (A3, A4, A5, A6, Landscape & 1200x1200 Social Square)
  root.querySelector("#mpPaperSizeSel")?.addEventListener("change", (e) => {
    if (!e.target.value) return;
    const [nw, nh] = e.target.value.split("x").map(Number);
    pushHistory();
    magicResizeLayers(layers, docW, docH, nw, nh);
    docW = nw; docH = nh; syncActivePageToArray();
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    root.querySelector("#custW").value = docW; root.querySelector("#custH").value = docH;
    syncInspector(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(`Formatted canvas to ${nw}×${nh} px!`);
    e.target.value = "";
  });

  // 1-Click Portrait <-> Landscape Orientation Switch
  const flipOrientation = () => {
    pushHistory();
    const nw = docH, nh = docW;
    magicResizeLayers(layers, docW, docH, nw, nh);
    docW = nw; docH = nh; syncActivePageToArray();
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    root.querySelector("#custW").value = docW; root.querySelector("#custH").value = docH;
    syncInspector(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(docW > docH ? `Switched to Landscape (${docW}×${docH})` : `Switched to Portrait (${docW}×${docH})`);
  };
  root.querySelector("#mpFlipOrientBtn")?.addEventListener("click", flipOrientation);
  root.querySelector("#tbFlipOrientBtn")?.addEventListener("click", flipOrientation);

  // Dual High-Res Export (Print PDF + Digital PNG in 1 click)
  const runDualExport = () => {
    downloadCanvas("png", false);
    setTimeout(() => { root.querySelector("#expPrintPdfBtn")?.click(); }, 250);
    showToast("Exporting BOTH Print-Ready PDF & Digital PNG!");
  };
  root.querySelector("#mpDualExportBtn")?.addEventListener("click", runDualExport);
  root.querySelector("#expDualPdfPngBtn")?.addEventListener("click", runDualExport);

  // --- ⊞ DIGIT-BOX ALIGNER & CONTEXTUAL FLOATING PILL ICONS ---
  let curBoxGap = 14, curBoxAlign = "center";

  // Dynamically add 1-click contextual icon buttons directly onto the floating element action pill
  const flAnchor = root.querySelector("#flLockBtn");
  const flBar = flAnchor?.parentElement || null;
  let flEditTxtBtn = null, flRepTxtBtn = null, flAlignBoxBtn = null, flSplitCardBtn = null, flSendBehindBtn = null;
  if (flBar && !flBar.querySelector("#flEditTxtBtn")) {
    const mkPillBtn = (id, label, title, bgStyle = "") => {
      const b = document.createElement("button");
      b.id = id; b.type = "button"; b.textContent = label; b.title = title;
      b.className = bgStyle ? "btn-sm" : "btn-outline btn-sm";
      if (bgStyle) b.style.cssText = bgStyle;
      b.style.display = "none";
      flBar.insertBefore(b, flAnchor);
      return b;
    };
    flEditTxtBtn    = mkPillBtn("flEditTxtBtn", "✏ Edit", "Edit this text inline immediately", "background:#0ea5e9;color:#082f49;padding:3px 8px;font-size:0.74rem;");
    flRepTxtBtn     = mkPillBtn("flRepTxtBtn", "⇄ Replace", "Replace this text quickly");
    const flGrowTxtBtn = mkPillBtn("flGrowTxtBtn", "A+", "Enlarge text", "background:#22c55e;color:#052e16;padding:3px 7px;font-size:0.74rem;font-weight:900;");
    const flShrinkTxtBtn = mkPillBtn("flShrinkTxtBtn", "A−", "Shrink text");
    flGrowTxtBtn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "text") return;
      pushHistory(); sel.fontSize = Math.min(280, (Number(sel.fontSize) || 36) + 8);
      syncInspector(); renderStudio(); flushAutoSave(); directTextCtl?.refreshBar();
    });
    flShrinkTxtBtn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "text") return;
      pushHistory(); sel.fontSize = Math.max(12, (Number(sel.fontSize) || 36) - 6);
      syncInspector(); renderStudio(); flushAutoSave(); directTextCtl?.refreshBar();
    });
    flAlignBoxBtn   = mkPillBtn("flAlignBoxBtn", "⊞ Align", "Auto-align all Till / Paybill / Pochi digit boxes in this row", "background:#00A651;color:#fff;padding:3px 8px;font-size:0.74rem;");
    flSplitCardBtn  = mkPillBtn("flSplitCardBtn", "✂ Parts", "Break M-Pesa card into individually clickable text & boxes", "background:#f59e0b;color:#0f172a;padding:3px 8px;font-size:0.74rem;");
    flSendBehindBtn = mkPillBtn("flSendBehindBtn", "⬇ Behind Text", "Send glow/sparkles behind text & boxes");

    flEditTxtBtn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (sel && sel.type === "text") openInlineTextEditor(sel);
    });
    flRepTxtBtn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "text") return;
      const next = prompt("Replace text:", sel.text || "");
      if (next !== null && next.trim() !== "") {
        pushHistory(); sel.text = next; sel._enText = null;
        syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
        showToast("Replaced text!");
      }
    });
    flAlignBoxBtn.addEventListener("click", () => {
      const bar = root.querySelector("#boxAlignBar"); if (bar) bar.style.display = "flex";
      const sel = layers.find((l) => l.id === selectedId);
      pushHistory();
      const res = alignDigitBoxRow(layers, docW, sel, { gap: curBoxGap, align: curBoxAlign, fitFullWidth: true });
      if (res) {
        syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
        showToast(`Aligned ${res.count} digit boxes evenly (${res.targetW}×${res.targetH}px, gap ${res.gap}px)!`);
      } else {
        showToast("No row of 2+ digit boxes found — pick a row from '+ Insert Aligned Boxes...' above!");
      }
    });
    flSplitCardBtn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "mpesa_card") return;
      pushHistory();
      const idx = layers.indexOf(sel);
      const parts = splitMpesaCardIntoLayers(sel, normalizeLayer);
      layers.splice(idx, 1, ...parts);
      selectedId = parts[3]?.id || parts[0]?.id || null;
      parts.forEach((p) => { if (p.type === "text") loadGoogleFontOnDemand(p.font, () => renderStudio()); });
      syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
      showToast("Split M-Pesa card! Click 'POCHI LA BIASHARA' or any digit box individually to edit or delete.");
    });
    flSendBehindBtn.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel) return;
      pushHistory();
      const curIdx = layers.indexOf(sel);
      if (curIdx >= 0) {
        layers.splice(curIdx, 1);
        const firstTextIdx = layers.findIndex((l) => l.type === "text" || isCandidateDigitBox(l, docW));
        layers.splice(firstTextIdx >= 0 ? firstTextIdx : 0, 0, sel);
        renderLayersPanel(); renderStudio(); flushAutoSave();
        showToast(`Moved "${sel.name}" behind text & boxes!`);
      }
    });
  }

  function syncFloatingQuickIcons(sel) {
    if (!sel) return;
    const isTxt = sel.type === "text";
    const isCard = sel.type === "mpesa_card";
    const isBox = isCandidateDigitBox(sel, docW) || Boolean(findDigitBoxGroup(layers, sel, docW));
    const isFx = isDecorOverlay(sel);
    if (flEditTxtBtn) flEditTxtBtn.style.display = isTxt ? "inline-block" : "none";
    if (flRepTxtBtn) flRepTxtBtn.style.display = isTxt ? "inline-block" : "none"; const gB = root.querySelector("#flGrowTxtBtn"); const sB = root.querySelector("#flShrinkTxtBtn"); if (gB) gB.style.display = isTxt ? "inline-block" : "none"; if (sB) sB.style.display = isTxt ? "inline-block" : "none";
    if (flAlignBoxBtn) flAlignBoxBtn.style.display = (isBox && !isFx) ? "inline-block" : "none";
    if (flSplitCardBtn) flSplitCardBtn.style.display = isCard ? "inline-block" : "none";
    if (flSendBehindBtn) flSendBehindBtn.style.display = isFx ? "inline-block" : "none";
    // Auto-reveal the Box Aligner bar when a digit box is clicked
    const bar = root.querySelector("#boxAlignBar");
    if (bar && isCandidateDigitBox(sel, docW)) bar.style.display = "flex";
  }

  root.querySelector("#tbAlignBoxesBtn")?.addEventListener("click", () => {
    const bar = root.querySelector("#boxAlignBar");
    if (!bar) return;
    const opening = bar.style.display === "none";
    bar.style.display = opening ? "flex" : "none";
    if (opening) {
      const sel = layers.find((l) => l.id === selectedId);
      if (findDigitBoxGroup(layers, sel, docW)) {
        pushHistory();
        const res = alignDigitBoxRow(layers, docW, sel, { gap: curBoxGap, align: curBoxAlign, fitFullWidth: true });
        if (res) {
          syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
          showToast(`Auto-aligned ${res.count} boxes! Use the green bar to adjust spacing, add/remove boxes, or fill digits.`);
        }
      } else {
        showToast("Box Aligner open — insert a 6-box Till/Paybill or 10-box Pochi/Send Money row!");
      }
    }
  });

  root.querySelector("#baAutoAlignBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    pushHistory();
    const res = alignDigitBoxRow(layers, docW, sel, { gap: curBoxGap, align: curBoxAlign, fitFullWidth: true });
    if (!res) { showToast("No row of 2+ boxes found yet — pick a row from '+ Insert Aligned Boxes...'."); return; }
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(`Aligned ${res.count} boxes cleanly!`);
  });

  root.querySelectorAll(".ba-gap-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      curBoxGap = Number(btn.dataset.gap) || 14;
      const sel = layers.find((l) => l.id === selectedId);
      pushHistory();
      const res = alignDigitBoxRow(layers, docW, sel, { gap: curBoxGap, align: curBoxAlign, fitFullWidth: true });
      if (res) { renderStudio(); flushAutoSave(); showToast(`Box gap set to ${curBoxGap}px`); }
    });
  });

  root.querySelectorAll(".ba-pos-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      curBoxAlign = btn.dataset.align || "center";
      const sel = layers.find((l) => l.id === selectedId);
      pushHistory();
      const res = alignDigitBoxRow(layers, docW, sel, { gap: curBoxGap, align: curBoxAlign, fitFullWidth: false });
      if (res) { renderStudio(); flushAutoSave(); showToast(`Aligned box row: ${curBoxAlign}`); }
    });
  });

  root.querySelector("#baAddBoxBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    pushHistory();
    const added = addDigitBoxToRow(layers, docW, sel, normalizeLayer);
    if (!added) { showToast("Select or insert a digit-box row first (max 14 boxes)."); return; }
    selectedId = added.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
    showToast("Added box & re-aligned row!");
  });

  root.querySelector("#baDelBoxBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    pushHistory();
    const keep = removeDigitBoxFromRow(layers, docW, sel);
    if (!keep) { showToast("Need at least 2 boxes in the row."); return; }
    selectedId = keep.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
    showToast("Removed box & re-aligned row!");
  });

  root.querySelector("#baFillBtn")?.addEventListener("click", () => {
    const val = (root.querySelector("#baDigitsIn")?.value || "").trim();
    const sel = layers.find((l) => l.id === selectedId);
    pushHistory();
    const res = fillDigitsIntoRow(layers, docW, sel, val, normalizeLayer);
    if (!res) { showToast("No digit-box row found — insert one first!"); return; }
    loadGoogleFontOnDemand("Anton", () => renderStudio());
    renderLayersPanel(); renderStudio(); flushAutoSave();
    showToast(val ? `Filled ${res.filled}/${res.count} digit boxes!` : "Cleared digits!");
  });

  root.querySelector("#baBlankBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    pushHistory();
    const res = fillDigitsIntoRow(layers, docW, sel, "", normalizeLayer);
    if (!res) { showToast("No digit-box row found."); return; }
    if (root.querySelector("#baDigitsIn")) root.querySelector("#baDigitsIn").value = "";
    renderLayersPanel(); renderStudio(); flushAutoSave();
    showToast(`Cleared all ${res.count} boxes for write-in!`);
  });

  root.querySelector("#baInsertRowSel")?.addEventListener("change", (e) => {
    if (!e.target.value) return;
    pushHistory();
    const created = createAlignedDigitRow(e.target.value, docW, docH, normalizeLayer);
    layers.push(...created);
    selectedId = created[0].id;
    loadGoogleFontOnDemand("Montserrat", () => renderStudio());
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(`Inserted aligned ${created[0].text} row — click title or any box to edit!`);
    e.target.value = "";
  });

  // 1-Click Vector Safaricom Icon & Lipa na M-Pesa Phone Wordmark
  const addVectorLogoLayer = (name, src, wRatio, aspect, posYRatio) => {
    pushHistory();
    const lw = Math.round(docW * wRatio);
    const lh = Math.round(lw * aspect);
    const layer = normalizeLayer({
      type: "image", name, src, origSrc: src,
      x: Math.round(posYRatio > 0.7 ? docW - lw - docW * 0.06 : (docW - lw) / 2),
      y: Math.round(docH * posYRatio),
      w: lw, h: lh
    });
    const im = new Image();
    im.onload = () => { imgCache.set(src, im); renderStudio(); };
    im.src = src;
    layers.push(layer);
    selectedId = layer.id;
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(`Added crisp vector ${name}! Drag corners to resize.`);
  };
  root.querySelector("#glowSafaricomBtn")?.addEventListener("click", () => {
    addVectorLogoLayer("Safaricom Icon", getSafaricomLogoSvgDataUrl(), 0.24, 68 / 268, 0.88);
  });
  root.querySelector("#glowMpesaWordmarkBtn")?.addEventListener("click", () => {
    addVectorLogoLayer("Lipa na M-Pesa Logo", getLipaNaMpesaHeaderSvgDataUrl(), 0.56, 96 / 580, 0.06);
  });

  // --- DIRECT CLICK-THROUGH TEXT CONTROL (EDIT, ENLARGE/CORNER-RESIZE, MOVE & DELETE ABOVE ANY STYLE) ---
  const directTextCtl = mountDirectTextControl({
    root,
    canvas,
    getLayers: () => layers,
    setLayers: (next) => { layers = next; },
    getSelectedId: () => selectedId,
    setSelectedId: (id) => { selectedId = id; },
    getDocSize: () => ({ w: docW, h: docH }),
    getCanvasCoords,
    getLayerBounds,
    isToolBusy: () => (drawMode || eraserMode || photoToolMode !== "none"),
    normalizeLayer,
    openInlineTextEditor,
    loadFont: loadGoogleFontOnDemand,
    pushHistory,
    syncAll: () => { syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); },
    renderStudio,
    flushAutoSave,
    splitCard: splitMpesaCardIntoLayers
  });

  // Live Sparkles Box Controls + Ballot Tick Button
  root.querySelector("#glowTickBtn")?.addEventListener("click", () => addSp({
    name: "☑ Glowing Ballot Tick", shape: "glowing_ballot_tick",
    x: Math.round(docW * 0.62), y: Math.round(docH * 0.80), w: 180, h: 180,
    fill: "#00A651", glowColor: "#00A651", glowBlur: 22, isGlowStyle: true
  }));
  root.querySelector("#spStyleSel")?.addEventListener("change", onSel((s) => { s.starStyle = root.querySelector("#spStyleSel").value; }));
  root.querySelector("#spBorderSel")?.addEventListener("change", onSel((s) => { s.starBorder = root.querySelector("#spBorderSel").value; }));
  root.querySelector("#spCountIn")?.addEventListener("input", onSel((s) => {
    s.starCount = Number(root.querySelector("#spCountIn").value) || 12;
    root.querySelector("#spCountVal").textContent = String(s.starCount);
  }));
  root.querySelector("#spScaleIn")?.addEventListener("input", onSel((s) => {
    s.starScale = Number(root.querySelector("#spScaleIn").value) || 1;
    root.querySelector("#spScaleVal").textContent = `${s.starScale.toFixed(1)}×`;
  }));
  root.querySelector("#spShuffleBtn")?.addEventListener("click", onSel((s) => {
    s.starSeed = Math.floor(Math.random() * 90000) + 100;
    showToast("Shuffled golden stars inside box!");
  }));

  // --- TOP 50 STAR & GLOWING STYLES + 3-STYLE COMBOS + 2-3 STYLE CLUTTER GUARD ---
  function updateGlowCounter() {
    const cnt = layers.filter((l) => !l.hidden && l.isGlowStyle).length;
    const p = root.querySelector("#glowCountPill");
    if (p) {
      p.textContent = `${cnt}/3 ideal`;
      p.className = cnt <= 3 ? "pill pill-ok" : "pill pill-warn";
    }
    return cnt;
  }

  function insertStarGlowStyle(id, silent = false) {
    const spec = findStarGlowById(id);
    if (!spec) return;
    if (spec.isTextPreset) {
      pushHistory();
      const t = normalizeLayer({
        type: "text", name: spec.label, text: "LIPA NA M-PESA",
        x: Math.round(docW / 2), y: Math.round(docH * 0.24),
        fontSize: Math.round(docW * 0.088), font: "Montserrat", fontWeight: 900,
        color: "#FFFFFF", glowColor: spec.fill2 || "#0F172A",
        effect: "extrude3d", align: "center", isGlowStyle: true
      });
      loadGoogleFontOnDemand("Montserrat", () => renderStudio());
      layers.push(t); selectedId = t.id;
      syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
      updateGlowCounter();
      if (!silent) showToast("Added 3D Extruded Light-Box Text!");
      return;
    }

    const nw = Math.round(docW * spec.w), nh = Math.round(docH * spec.h);
    const nx = Math.round((docW - nw) / 2);
    const ny = (id === "flag_ribbon_gloss" || id === "backlit_papercut" || id === "sunrise_dawn" || id === "laser_grid")
      ? docH - nh
      : (id === "glitter_cascade" || id === "stadium_floodlight" || id === "aurora_borealis" || id === "deep_space_starfield")
        ? 0
        : Math.round((docH - nh) / 2);

    addSp({
      name: spec.label, shape: id,
      x: nx, y: ny, w: nw, h: nh,
      fill: spec.fill, opacity: spec.op ?? 0.9,
      blendMode: spec.blend || "source-over",
      glowColor: spec.fill, glowBlur: 18,
      isGlowStyle: true
    });
    const total = updateGlowCounter();
    if (!silent && total > 3) {
      showToast(`Tip: You have ${total} glow styles — keep 2–3 per poster so phone numbers stay crisp!`);
    }
  }

  root.querySelector("#starGlow50Sel")?.addEventListener("change", (e) => {
    if (!e.target.value) return;
    insertStarGlowStyle(e.target.value, false);
    e.target.value = "";
  });

  root.querySelector("#starCombo3Sel")?.addEventListener("change", (e) => {
    const combo = BEST_3_STYLE_COMBOS[e.target.value];
    if (!combo) return;
    pushHistory();
    // Clear older glow layers first so the combo stays strictly at 3 clean styles
    layers = layers.filter((l) => !l.isGlowStyle);
    combo.ids.forEach((id) => insertStarGlowStyle(id, true));
    updateGlowCounter();
    showToast(`Applied clean 3-style combo: ${combo.label}`);
    e.target.value = "";
  });

  root.querySelector("#clearGlowsBtn")?.addEventListener("click", () => {
    const before = layers.length;
    pushHistory();
    layers = layers.filter((l) => !l.isGlowStyle);
    updateGlowCounter();
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(before !== layers.length ? "Cleared glow FX layers!" : "No glow FX layers to clear.");
  });

  root.querySelector("#studioLutSel")?.addEventListener("change", (e) => {
    studioPostFx.lut = e.target.value;
    renderStudio(); flushAutoSave();
    showToast(`Applied ${PRO_LUT_PRESETS[studioPostFx.lut]?.label || "LUT"}`);
  });

  root.querySelector("#studioVigBtn")?.addEventListener("click", (e) => {
    studioPostFx.vignette = !studioPostFx.vignette;
    e.target.textContent = studioPostFx.vignette ? "Vignette: ON" : "Vignette: OFF";
    e.target.className = studioPostFx.vignette ? "btn-sm" : "btn-outline btn-sm";
    renderStudio(); flushAutoSave();
  });

  root.querySelector("#studioCmykBtn")?.addEventListener("click", (e) => {
    studioPostFx.cmykSafe = !studioPostFx.cmykSafe;
    e.target.textContent = studioPostFx.cmykSafe ? "🖨 CMYK Check: ON" : "🖨 CMYK Check: OFF";
    e.target.className = studioPostFx.cmykSafe ? "btn-sm" : "btn-outline btn-sm";
    renderStudio(); flushAutoSave();
    showToast(studioPostFx.cmykSafe ? "CMYK Print Preview ON — check neon colors before printing!" : "Restored vibrant RGB screen view.");
  });

  root.querySelector("#studio3SizeBtn")?.addEventListener("click", () => {
    pushHistory();
    const n = applyThreeSizeHierarchy(layers, docW);
    syncInspector(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(n ? `Applied 3-Size Typography Rule across ${n} text layers (Massive / Medium / Small)!` : "Add at least 2 text layers first.");
  });

  const wirePhotoSecret = (btnId, fn, label) => {
    root.querySelector(btnId)?.addEventListener("click", () => {
      const sel = layers.find((l) => l.id === selectedId);
      if (!sel || sel.type !== "image") { showToast("Select a photo first."); return; }
      const im = imgCache.get(sel.src); if (!im) return;
      try {
        pushHistory();
        const url = fn(im);
        const ni = new Image();
        ni.onload = () => { imgCache.set(url, ni); sel.src = url; renderStudio(); flushAutoSave(); showToast(label); };
        ni.src = url;
      } catch { showToast("Click Open Photo or upload from PC to apply this pro filter."); }
    });
  };
  wirePhotoSecret("#highPassImgBtn", applyHighPassSharpen, "Applied High-Pass Print Sharpening!");
  wirePhotoSecret("#rgbSplitImgBtn", (im) => applyChromaticAberration(im, 3), "Applied subtle RGB Chromatic Split!");
  wirePhotoSecret("#skinSmoothImgBtn", applySkinGlareSmooth, "Softened outdoor rally sweat glare on skin!");

  // --- 20/20 PRO PHOTO & POSTER MAKER HANDLERS ---
  root.querySelector("#magicResizeSel")?.addEventListener("change", (e) => {
    const fmt = MAGIC_RESIZE_FORMATS.find((f) => f.id === e.target.value);
    if (!fmt) return;
    pushHistory();
    magicResizeLayers(layers, docW, docH, fmt.w, fmt.h);
    docW = fmt.w; docH = fmt.h;
    syncActivePageToArray();
    root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
    root.querySelector("#custW").value = docW; root.querySelector("#custH").value = docH;
    syncInspector(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(`Magic Resized to ${fmt.label}!`);
    e.target.value = "";
  });

  // Generative AI Text-to-Image
  root.querySelector("#aiGenImgBtn")?.addEventListener("click", async (e) => {
    const prompt = (root.querySelector("#aiGenPromptIn")?.value || "").trim();
    if (!prompt) { showToast("Describe what you want the AI image to generate."); return; }
    const btn = e.target;
    btn.disabled = true; btn.textContent = "⏳ AI...";
    showToast("Generating AI visual (takes ~4–8s)...");
    try {
      const url = buildAiImageUrl(prompt, 1024, 1024);
      const editable = await loadEditableImageSrc(url);
      if (getBasePhotoForInsert()) await addPhotoInsideBasePhoto(editable, `AI: ${prompt.slice(0, 14)}`, "rounded");
      else await replaceSelectedPhoto(editable, `AI: ${prompt.slice(0, 14)}`);
    } catch {
      showToast("AI image generator is busy — try again in a moment.");
    } finally {
      btn.disabled = false; btn.textContent = "Generate";
    }
  });

  // 2x Photo Upscaler & Sharpener
  root.querySelector("#upscaleImgBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel || sel.type !== "image") { showToast("Select a photo first to upscale & sharpen."); return; }
    const im = imgCache.get(sel.src); if (!im) return;
    try {
      pushHistory();
      const up = upscaleAndSharpenImage(im, 2);
      const ni = new Image();
      ni.onload = () => { imgCache.set(up.dataUrl, ni); sel.src = up.dataUrl; sel.origSrc = up.dataUrl; renderStudio(); runPosterAudit(); flushAutoSave(); showToast(`Upscaled & sharpened to ${up.width}×${up.height}px!`); };
      ni.src = up.dataUrl;
    } catch { showToast("Click Open Photo or upload from PC to upscale."); }
  });

  // Smart Background Expander
  root.querySelector("#expandImgBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel || sel.type !== "image") { showToast("Select a photo first to expand its background."); return; }
    const im = imgCache.get(sel.src); if (!im) return;
    try {
      pushHistory();
      const expanded = smartExpandPhotoCanvas(im, 0.16);
      const ni = new Image();
      ni.onload = () => { imgCache.set(expanded, ni); sel.src = expanded; renderStudio(); flushAutoSave(); showToast("Expanded photo background edges smoothly!"); };
      ni.src = expanded;
    } catch { showToast("Upload photo from PC to expand its background."); }
  });

  // Smart Color Palette Extractor from Photo
  root.querySelector("#extractPalBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId) || getTargetPhotoLayer();
    if (!sel || sel.type !== "image") { showToast("Select an uploaded photo to extract colors."); return; }
    const im = imgCache.get(sel.src); if (!im) return;
    try {
      const hexes = extractSmartPaletteFromImage(im, 5);
      const box = root.querySelector("#extractedPaletteRow");
      if (!box) return;
      box.innerHTML = "";
      hexes.forEach((hx) => {
        const sw = document.createElement("button");
        sw.className = "swatch-dot"; sw.style.background = hx; sw.title = `Apply ${hx} to Canvas Bg (Shift+Click for Text)`;
        sw.addEventListener("click", (ev) => {
          pushHistory();
          if (ev.shiftKey) layers.forEach((l) => { if (l.type === "text" && !l.locked) l.color = hx; });
          else { docBg = hx; root.querySelector("#canvasBgIn").value = hx; }
          renderStudio(); runPosterAudit(); flushAutoSave();
          showToast(`Applied extracted color ${hx}!`);
        });
        box.appendChild(sw);
      });
      showToast("Extracted 5 matching colors from photo! Click any swatch to apply.");
    } catch { showToast("Upload photo from PC to extract its palette."); }
  });

  // Line Height, Text Highlight BG, Shadows & Soft Edge Inspector listeners
  root.querySelector("#elLineH")?.addEventListener("input", onSel((s) => { s.lineHeight = Number(root.querySelector("#elLineH").value); root.querySelector("#lhVal").textContent = s.lineHeight.toFixed(2); }));
  root.querySelector("#elTextBgOn")?.addEventListener("change", onSel((s) => { s.textBgOn = root.querySelector("#elTextBgOn").checked; }));
  root.querySelector("#elTextBgCol")?.addEventListener("input", onSel((s) => { s.textBgColor = root.querySelector("#elTextBgCol").value; s.textBgOn = true; if (root.querySelector("#elTextBgOn")) root.querySelector("#elTextBgOn").checked = true; }));
  root.querySelector("#imgShadows")?.addEventListener("input", onSel((s) => { s.shadows = Number(root.querySelector("#imgShadows").value); }));
  root.querySelector("#imgFeather")?.addEventListener("input", onSel((s) => { s.feather = Number(root.querySelector("#imgFeather").value); }));

  // Layer Grouping / Ungrouping
  root.querySelector("#groupLayersBtn")?.addEventListener("click", () => {
    const i = layers.findIndex((l) => l.id === selectedId);
    if (i <= 0) { showToast("Select a layer above another layer to group them together."); return; }
    pushHistory();
    const gid = layers[i].groupId || layers[i - 1].groupId || ("grp_" + Date.now());
    layers[i].groupId = gid; layers[i - 1].groupId = gid;
    renderLayersPanel(); flushAutoSave();
    showToast(`Grouped "${layers[i].name}" with "${layers[i - 1].name}" — drag together!`);
  });
  root.querySelector("#ungroupLayersBtn")?.addEventListener("click", () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel || !sel.groupId) { showToast("Selected layer is not in a group."); return; }
    pushHistory();
    const gid = sel.groupId;
    layers.forEach((l) => { if (l.groupId === gid) l.groupId = ""; });
    renderLayersPanel(); flushAutoSave();
    showToast("Ungrouped layers!");
  });

  // 300 DPI Print-Ready PDF with 3mm Bleed & Crop Marks
  root.querySelector("#expPrintPdfBtn")?.addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline."); return; }
    syncActivePageToArray();
    const origIdx = pageIdx;
    exportPrintReadyPdfWithMarks({
      pages,
      docName,
      jsPDF: window.jspdf.jsPDF,
      renderPageToCanvas: (p) => {
        docW = p.w; docH = p.h; docBg = p.bg; docBgStyle = p.bgStyle || "solid"; layers = p.layers;
        renderStudio(true, false);
        return canvas;
      }
    });
    loadPageFromArray(origIdx);
    showToast("Exported 300 DPI Print-Ready PDF with 3mm bleed & crop marks!");
  });

  // Saved Brand Kits (Logo + Colors + Fonts) inside Graphic Design
  let pendingBrandLogo = "";
  root.querySelector("#brandLogoFile")?.addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { pendingBrandLogo = r.result; showToast("Brand logo attached — click Save Kit!"); }; r.readAsDataURL(f);
  });
  function renderDesignBrandKits() {
    safeSave("designBrandKits", savedBrandKits);
    const box = root.querySelector("#designBrandKitsList"); if (!box) return;
    box.innerHTML = "";
    if (!savedBrandKits.length) { box.innerHTML = `<p style="font-size:0.75rem;color:var(--muted);">No saved kits yet — pick colors above and click Save Kit.</p>`; return; }
    savedBrandKits.forEach((k, idx) => {
      const row = document.createElement("div"); row.className = "list-item";
      row.innerHTML = `<span style="font-size:0.78rem;"><strong>${k.name}</strong> (${k.font}) <span style="display:inline-block;width:12px;height:12px;border-radius:99px;background:${k.c60};border:1px solid #fff;"></span> <span style="display:inline-block;width:12px;height:12px;border-radius:99px;background:${k.c30};"></span> <span style="display:inline-block;width:12px;height:12px;border-radius:99px;background:${k.c10};"></span></span>`;
      const wrap = document.createElement("div"); wrap.style.cssText = "display:flex;gap:4px;";
      const appBtn = document.createElement("button"); appBtn.className = "btn-outline btn-sm"; appBtn.textContent = "Apply";
      appBtn.addEventListener("click", () => {
        pushHistory();
        docBg = k.c60; root.querySelector("#canvasBgIn").value = k.c60;
        layers.forEach((l) => {
          if (l.type === "text" && !l.locked) { l.color = k.c30; l.font = k.font; loadGoogleFontOnDemand(k.font, () => renderStudio()); }
          else if (l.type === "shape" && !l.locked) l.fill = k.c10;
        });
        if (k.logo) {
          const li = new Image();
          li.onload = () => {
            imgCache.set(k.logo, li);
            layers.push(normalizeLayer({ type: "image", name: `${k.name} Logo`, src: k.logo, origSrc: k.logo, x: docW - 190, y: 48, w: 130, h: Math.round((li.height / Math.max(1, li.width)) * 130) }));
            renderLayersPanel(); renderStudio();
          };
          li.src = k.logo;
        }
        switchSub("studio"); syncInspector(); renderStudio(); flushAutoSave();
        showToast(`Applied Brand Kit: ${k.name}!`);
      });
      const delBtn = document.createElement("button"); delBtn.className = "btn-danger btn-sm"; delBtn.textContent = "×";
      delBtn.addEventListener("click", () => { savedBrandKits.splice(idx, 1); renderDesignBrandKits(); });
      wrap.append(appBtn, delBtn); row.appendChild(wrap); box.appendChild(row);
    });
  }
  root.querySelector("#saveDesignBrandBtn")?.addEventListener("click", () => {
    const nm = (root.querySelector("#designBrandNameIn")?.value || "").trim() || `Brand Kit ${savedBrandKits.length + 1}`;
    savedBrandKits.unshift({
      name: nm,
      c60: root.querySelector("#d60").value,
      c30: root.querySelector("#d30").value,
      c10: root.querySelector("#d10").value,
      font: root.querySelector("#designBrandFontIn")?.value || "Montserrat",
      logo: pendingBrandLogo
    });
    pendingBrandLogo = "";
    if (root.querySelector("#designBrandNameIn")) root.querySelector("#designBrandNameIn").value = "";
    renderDesignBrandKits();
    showToast(`Saved Brand Kit: ${nm}!`);
  });
  renderDesignBrandKits();

  // Cross-Device Sync File + Client Review Comments
  function renderComments() {
    safeSave("designComments", reviewComments);
    const box = root.querySelector("#commentsList"); if (!box) return;
    if (!reviewComments.length) { box.innerHTML = `<p style="font-size:0.74rem;color:var(--muted);">No review comments yet.</p>`; return; }
    box.innerHTML = "";
    reviewComments.forEach((c, idx) => {
      const row = document.createElement("div"); row.className = "list-item"; row.style.fontSize = "0.75rem";
      row.innerHTML = `<span><strong>Page ${c.page}:</strong> ${c.text} <em style="color:var(--muted);">(${c.time})</em></span>`;
      const db = document.createElement("button"); db.className = "btn-outline btn-sm"; db.textContent = "✓";
      db.addEventListener("click", () => { reviewComments.splice(idx, 1); renderComments(); });
      row.appendChild(db); box.appendChild(row);
    });
  }
  root.querySelector("#commentsBtn")?.addEventListener("click", () => {
    const p = root.querySelector("#commentsPanel");
    if (p) { p.style.display = p.style.display === "none" ? "block" : "none"; renderComments(); }
  });
  root.querySelector("#addCommentBtn")?.addEventListener("click", () => {
    const inp = root.querySelector("#commentIn");
    const txt = (inp?.value || "").trim(); if (!txt) return;
    reviewComments.unshift({ page: pageIdx + 1, text: txt, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
    inp.value = ""; renderComments();
  });
  root.querySelector("#shareSyncBtn")?.addEventListener("click", () => {
    const payload = { ...buildWorkspacePayload(), reviewComments };
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${docName}-sync.ochieng.json`; a.click();
    showToast("Downloaded cross-device sync file! Send via WhatsApp/Drive and click Load Sync File on any device.");
  });
  root.querySelector("#importSyncBtn")?.addEventListener("click", () => root.querySelector("#importSyncFile")?.click());
  root.querySelector("#importSyncFile")?.addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.pages) || !data.pages.length) throw new Error();
      pages = data.pages.map((p) => ({ ...p, layers: (p.layers || []).map(normalizeLayer) }));
      if (Array.isArray(data.reviewComments)) { reviewComments = data.reviewComments; renderComments(); }
      loadPageFromArray(Number(data.pageIdx) || 0);
      flushAutoSave();
      showToast("Loaded synced project & review comments!");
    } catch { showToast("Invalid .ochieng.json sync file."); }
    e.target.value = "";
  });

  // --- 10/10 POSTER QUALITY COACH, AUTO-FIX, 6FT DISTANCE VIEW & POSTER-TYPE STARTERS ---
  let latestPosterChecks = [], posterNextIdx = 0;

  function runSinglePosterRuleFix(chk) {
    if (!chk) return;
    if (chk.id === "p_cta") {
      root.querySelector("#posterAddCtaBtn")?.click();
      return;
    }
    pushHistory();
    const changes = autoFixSinglePosterRule({
      ruleId: chk.id,
      docW, docH, docBg, layers, imgCache,
      getBounds: getLayerBounds,
      addCtaFn: () => root.querySelector("#posterAddCtaBtn")?.click(),
      upscaleLayerFn: (imgLayer) => {
        const im = imgCache.get(imgLayer.src);
        if (!im) return;
        const up = upscaleAndSharpenImage(im, 2);
        const ni = new Image();
        ni.onload = () => { imgCache.set(up.dataUrl, ni); imgLayer.src = up.dataUrl; imgLayer.origSrc = up.dataUrl; renderStudio(); runPosterAudit(); flushAutoSave(); };
        ni.src = up.dataUrl;
      }
    });
    layers.forEach((l) => { if (l.type === "text") loadGoogleFontOnDemand(l.font, () => renderStudio()); });
    if (chk.targetId && layers.some((l) => l.id === chk.targetId)) selectedId = chk.targetId;
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(changes.length ? `Fixed (${chk.name}): ${changes.join(" • ")}` : `Checked "${chk.name}" — already clean!`);
  }

  function locatePosterProblem(chk) {
    if (!chk) return;
    if (chk.targetId && layers.some((l) => l.id === chk.targetId)) {
      selectedId = chk.targetId;
      syncInspector(); renderLayersPanel(); renderStudio();
      canvas.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast(`Selected "${layers.find((l) => l.id === chk.targetId)?.name}" — click ✨ Fix on "${chk.name}" to correct automatically!`);
    } else if (!chk.pass) {
      runSinglePosterRuleFix(chk);
    } else {
      showToast(`✅ ${chk.name}: ${chk.detail}`);
    }
  }

  function runPosterAudit() {
    const res = evaluatePosterQuality({ docW, docH, docBg, layers, imgCache, getBounds: getLayerBounds });
    latestPosterChecks = res.checks;
    const cls = res.score >= 85 ? "pill pill-ok" : res.score >= 60 ? "pill pill-warn" : "pill pill-miss";
    const badge = root.querySelector("#posterScoreBadge");
    const pill = root.querySelector("#posterScorePill");
    if (badge) { badge.className = cls; badge.textContent = `🎯 ${res.score}/100`; }
    if (pill) { pill.className = cls; pill.textContent = `${res.score}/100 (${res.passed}/${res.total})`; }

    const issues = res.checks.filter((c) => !c.pass);
    const nBtn = root.querySelector("#posterNextProbBtn");
    if (nBtn) {
      nBtn.textContent = issues.length ? `👉 Next (${issues.length})` : "✅ Clean";
      nBtn.style.background = issues.length ? "#ef4444" : "#16a34a";
    }

    const sum = root.querySelector("#posterAuditSummary");
    if (sum) sum.innerHTML = `White space: <strong>${res.whiteSpacePct}%</strong> (ideal 30–40%) • Click any rule to select or <strong>✨ Fix</strong> automatically (Ctrl+Z undoes).`;

    const list = root.querySelector("#posterChecksList");
    if (list) {
      list.innerHTML = res.checks.map((c, idx) => {
        const ico = c.status === "ok" ? "✅" : c.status === "warn" ? "⚠️" : "❌";
        const rightCtrl = c.pass
          ? `<span class="pill pill-ok">${c.pillar}</span>`
          : `<button type="button" class="dash-fix-btn" data-pfix="${idx}" title="Automatically fix ${c.name}">✨ Fix</button>`;
        return `<div class="poster-check-row clickable-issue" data-pidx="${idx}" title="Click to select element on canvas • Click ✨ Fix to auto-correct"><div><strong>${ico} ${c.name}</strong><div class="poster-check-note">${c.detail}</div></div>${rightCtrl}</div>`;
      }).join("");

      list.querySelectorAll("[data-pidx]").forEach((row) => {
        row.addEventListener("click", () => {
          const chk = latestPosterChecks[Number(row.dataset.pidx)];
          if (chk) locatePosterProblem(chk);
        });
      });
      list.querySelectorAll("[data-pfix]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const chk = latestPosterChecks[Number(btn.dataset.pfix)];
          if (chk) runSinglePosterRuleFix(chk);
        });
      });
    }
  }
  function schedulePosterAudit() {
    clearTimeout(posterAuditTimer);
    posterAuditTimer = setTimeout(runPosterAudit, 240);
  }

  root.querySelector("#posterNextProbBtn")?.addEventListener("click", () => {
    const issues = latestPosterChecks.filter((c) => !c.pass);
    if (!issues.length) { showToast("Your poster passes all 12 quality rules!"); return; }
    const target = issues[posterNextIdx % issues.length];
    posterNextIdx++;
    locatePosterProblem(target);
  });

  root.querySelector("#posterScoreBadge")?.addEventListener("click", () => {
    runPosterAudit();
    root.querySelector("#posterAuditCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  root.querySelectorAll(".poster-type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [w, h] = (root.querySelector("#promptSizeSel")?.value || "1080x1350").split("x").map(Number);
      const tpl = buildPosterByType(btn.dataset.ptype, w, h);
      applyTemplate(tpl, true);
      setTimeout(runPosterAudit, 120);
      flushAutoSave();
    });
  });

  root.querySelector("#posterAutoFixBtn")?.addEventListener("click", () => {
    pushHistory();
    const changes = autoFixPosterLayers({ docW, docH, docBg, layers, getBounds: getLayerBounds });
    layers.forEach((l) => { if (l.type === "text") loadGoogleFontOnDemand(l.font, () => renderStudio()); });
    syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
    showToast(changes.length ? `Auto-Fixed: ${changes.join(" • ")}` : "Your poster already passes core layout & typography rules!");
  });

  root.querySelector("#posterAddCtaBtn")?.addEventListener("click", () => {
    pushHistory();
    const pad = Math.round(docW * 0.075);
    const pillW = Math.min(650, docW - pad * 2 - 190);
    const pillY = docH - 175;
    const qrSrc = generateQrDataUrl(root.querySelector("#qrInput")?.value || "https://brandon7-j.github.io/creator-suite/", "#0F172A", "#FFFFFF");
    const ctaPill = normalizeLayer({ type: "shape", name: "CTA Pill", shape: "rect", x: pad, y: pillY, w: pillW, h: 104, fill: "#F59E0B", radius: 52, shadow: "lift" });
    const ctaTxt = normalizeLayer({ type: "text", name: "CTA Action Copy", text: "CALL / WHATSAPP: 0700 000 000", x: Math.round(pad + pillW / 2), y: Math.round(pillY + 64), fontSize: 30, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" });
    loadGoogleFontOnDemand("Montserrat", () => renderStudio());
    layers.push(ctaPill, ctaTxt);
    const qi = new Image();
    qi.onload = () => {
      imgCache.set(qrSrc, qi);
      const qrLayer = normalizeLayer({ type: "image", name: "CTA QR Code", src: qrSrc, origSrc: qrSrc, x: docW - pad - 168, y: docH - 206, w: 168, h: 168, frame: "rounded" });
      layers.push(qrLayer);
      selectedId = ctaTxt.id;
      syncInspector(); renderLayersPanel(); renderStudio(); runPosterAudit(); flushAutoSave();
      showToast("Added high-contrast CTA pill & scannable QR code!");
    };
    qi.src = qrSrc;
  });

  root.querySelector("#dDistanceViewBtn")?.addEventListener("click", (e) => {
    const on = canvas.classList.toggle("distance-view-6ft");
    e.target.textContent = on ? "👁 100% Close-Up" : "👁 6ft View";
    e.target.className = on ? "btn-sm" : "btn-outline btn-sm";
    if (on) showToast("6-Foot Distance View: Check if your headline & CTA are instantly readable!");
  });

  // --- RELOAD-SAFE AUTO-SAVE ENGINE (IndexedDB) ---
  function buildWorkspacePayload() {
    syncActivePageToArray();
    return { pages, pageIdx, docW, docH, docBg, docBgStyle, docName, grainOverlay, studioPostFx, selectedId, langMode, savedAt: Date.now() };
  }
  async function flushAutoSave() {
    if (!isHydrated) return;
    clearTimeout(autoSaveTimer);
    const pill = root.querySelector("#autoSavePill");
    if (pill) pill.textContent = "💾 Saving...";
    const ok = await saveWorkspace("designStudio_v1", buildWorkspacePayload());
    if (pill) pill.textContent = ok ? "💾 Saved" : "⚠ Save Full";
  }
  function scheduleAutoSave() {
    if (!isHydrated) return;
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => { flushAutoSave(); }, 350);
  }
  const onLeavePage = () => { if (document.body.contains(canvas)) flushAutoSave(); };
  window.addEventListener("pagehide", onLeavePage);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") onLeavePage(); });

  root.querySelector("#resetStudioWsBtn")?.addEventListener("click", async () => {
    if (!confirm("Reset canvas to a fresh template and clear auto-saved draft?")) return;
    await clearWorkspace("designStudio_v1");
    pages = []; pageIdx = 0; langMode = "en";
    updateSwButtonUi();
    applyTemplate(generateAiTemplatesForQuery("Lipa na M-Pesa template", 1080, 1350)[0], false);
    flushAutoSave();
    showToast("Workspace reset!");
  });

  // --- ONLINE VECTOR SVG ICON SEARCH (ICONIFY) ---
  async function runSvgIconSearch(customQ = null) {
    const q = (customQ || root.querySelector("#svgIconSearchIn").value || "").trim();
    if (!q) return;
    root.querySelector("#svgIconSearchIn").value = q;
    const col = root.querySelector("#svgIconColorIn").value || "#ffffff";
    const grid = root.querySelector("#svgIconGrid");
    grid.style.display = "grid";
    grid.innerHTML = `<span style="font-size:0.74rem;color:var(--muted);grid-column:1/-1;">Searching SVG icons for "${q}"...</span>`;
    const icons = await searchIconifyIcons(q, 18);
    grid.innerHTML = "";
    if (!icons.length) {
      grid.innerHTML = `<span style="font-size:0.74rem;color:var(--muted);grid-column:1/-1;">No icons found for "${q}". Try whatsapp, phone, bus, food, cross.</span>`;
      return;
    }
    icons.forEach((iconName) => {
      const btn = document.createElement("button");
      btn.className = "svg-icon-btn";
      btn.title = `Insert ${iconName}`;
      btn.innerHTML = `<img src="${getIconifyPreviewUrl(iconName, "#f8fafc")}" alt="${iconName}" />`;
      btn.addEventListener("click", async () => {
        const chosenColor = root.querySelector("#svgIconColorIn").value || "#ffffff";
        const dataUrl = await fetchIconSvgDataUrl(iconName, chosenColor);
        if (!dataUrl) { showToast("Could not load SVG icon right now."); return; }
        const im = new Image();
        im.onload = () => {
          pushHistory();
          imgCache.set(dataUrl, im);
          const sel = layers.find((l) => l.id === selectedId);
          const onPhoto = sel && sel.type === "image" && !sel.iconifyName;
          const sz = onPhoto ? Math.round(Math.min(sel.w, sel.h) * 0.28) : 180;
          const ix = onPhoto ? Math.round(sel.x + sel.w / 2 - sz / 2) : Math.round(docW / 2 - sz / 2);
          const iy = onPhoto ? Math.round(sel.y + sel.h / 2 - sz / 2) : Math.round(docH / 2 - sz / 2);
          const el = normalizeLayer({
            type: "image", name: `SVG: ${iconName.split(":")[1] || iconName}`,
            src: dataUrl, origSrc: dataUrl, iconifyName: iconName, iconColor: chosenColor,
            x: ix, y: iy, w: sz, h: sz
          });
          const insertAt = onPhoto ? layers.indexOf(sel) + 1 : layers.length;
          layers.splice(insertAt, 0, el);
          selectedId = el.id; syncInspector(); renderLayersPanel(); renderStudio(); flushAutoSave();
          showToast(`Inserted SVG icon (${iconName.split(":")[1]})!`);
        };
        im.src = dataUrl;
      });
      grid.appendChild(btn);
    });
  }
  root.querySelector("#svgIconSearchBtn")?.addEventListener("click", () => runSvgIconSearch());
  root.querySelector("#svgIconSearchIn")?.addEventListener("keydown", (e) => { if (e.key === "Enter") runSvgIconSearch(); });
  root.querySelectorAll(".svg-q-chip").forEach((b) => b.addEventListener("click", () => runSvgIconSearch(b.dataset.q)));

    // --- TOP 15 LANGUAGES + KISWAHILI TRANSLATION ---
  function updateSwButtonUi() {
    const sel = root.querySelector("#tbLangSel");
    if (sel && [...sel.options].some((o) => o.value === langMode)) sel.value = langMode;
  }
  root.querySelector("#tbTranslateBtn")?.addEventListener("click", async (e) => {
    const target = root.querySelector("#tbLangSel")?.value || "sw";
    const btn = e.target;
    btn.disabled = true; btn.textContent = "⏳...";
    try {
      pushHistory();
      for (const el of layers) {
        if (el.type !== "text" || el.locked) continue;
        if (el._enText === null || el._enText === undefined) el._enText = el.text;
        el.text = await translateTextOnline(el._enText, "auto", target);
      }
      langMode = target;
      updateSwButtonUi(); syncInspector(); renderStudio(); flushAutoSave();
      showToast(`Translated poster to ${getLangMeta(target).label}!`);
    } finally {
      btn.disabled = false; btn.textContent = "🌍 Translate";
    }
  });
  root.querySelector("#flSwBtn")?.addEventListener("click", async () => {
    const sel = layers.find((l) => l.id === selectedId);
    if (!sel || sel.type !== "text") { showToast("Select a text element to translate."); return; }
    const target = root.querySelector("#tbLangSel")?.value || "sw";
    pushHistory();
    if (sel._enText === null || sel._enText === undefined) sel._enText = sel.text;
    sel.text = await translateTextOnline(sel.text, "auto", target);
    syncInspector(); renderStudio(); flushAutoSave();
    showToast(`Translated element to ${getLangMeta(target).label}!`);
  });

  // Initialize: restore auto-saved workspace first so reloading NEVER erases changes!
  updateBrand(); renderSpec(); calcDpi();
  loadCatalog("./templates/catalog.json?v=54", false);
  switchSub(activeSub);

  (async () => {
    const saved = await loadWorkspace("designStudio_v1");
    if (saved && Array.isArray(saved.pages) && saved.pages.length) {
      pages = saved.pages.map((p) => ({ ...p, layers: (p.layers || []).map(normalizeLayer) }));
      pageIdx = Math.max(0, Math.min(pages.length - 1, Number(saved.pageIdx) || 0));
      const p = pages[pageIdx];
      docW = Number(p.w) || 1080; docH = Number(p.h) || 1350;
      docBg = p.bg || "#FFFFFF"; docBgStyle = p.bgStyle || "solid";
      docName = saved.docName || "design";
      grainOverlay = Boolean(saved.grainOverlay); if (saved.studioPostFx) { studioPostFx = { ...studioPostFx, ...saved.studioPostFx }; const ls = root.querySelector("#studioLutSel"); if (ls) ls.value = studioPostFx.lut || "none"; }
      langMode = saved.langMode || "en";
      layers = p.layers;
      selectedId = saved.selectedId || layers[layers.length - 1]?.id || null;

      root.querySelector("#canvasBgIn").value = isHex(docBg) ? docBg : "#FFFFFF";
      root.querySelector("#canvasBgStyleSel").value = docBgStyle;
      root.querySelector("#studioDimPill").textContent = `${docW}×${docH}`;
      root.querySelector("#pagesCountLbl").textContent = `Pages ${pageIdx + 1}/${pages.length}`;
      root.querySelector("#custW").value = docW; root.querySelector("#custH").value = docH;
      root.querySelector("#dPageNoteBox").value = p.note || "";
      const gBtn = root.querySelector("#trickGrainBtn");
      if (gBtn) { gBtn.textContent = grainOverlay ? "Grain: ON" : "Grain: OFF"; gBtn.className = grainOverlay ? "btn-sm" : "btn-outline btn-sm"; }
      updateSwButtonUi();
      layers.forEach((l) => { if (l.type === "text") loadGoogleFontOnDemand(l.font, () => renderStudio()); });
      syncInspector(); renderLayersPanel(); renderStudio();
      isHydrated = true;
      showToast("Restored your unsaved design automatically!");
    } else {
      const starter = generateAiTemplatesForQuery("Lipa na M-Pesa template", 1080, 1350)[0];
      applyTemplate(starter, false);
      isHydrated = true;
      flushAutoSave();
    }
  })();
}






























