import { copyText, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=10";

const isHex = (h) => /^#[0-9a-f]{6}$/i.test(h);

function hexToRgb(hex) {
  if (!isHex(hex)) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16)
  };
}

function rgbToCmyk({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100)
  };
}

function formatColorCodes(hex) {
  const rgb = hexToRgb(hex);
  const cmyk = rgbToCmyk(rgb);
  return {
    hex: hex.toUpperCase(),
    rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    cmyk: `C${cmyk.c} M${cmyk.m} Y${cmyk.y} K${cmyk.k}`
  };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(h1, h2) {
  const l1 = luminance(h1), l2 = luminance(h2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function hexToHsl(hex) {
  let { r, g, b } = hexToRgb(hex);
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, "0");
  return `#${f(0)}${f(8)}${f(4)}`;
}

const AUDIENCE_PRESETS = {
  corporate: {
    tag: "B2B GROWTH STRATEGY",
    title: "Predictable Lead Systems for Modern Teams",
    body: "Clean typography, generous white space, and high contrast build instant executive trust on LinkedIn.",
    cta: "Book Strategy Audit →"
  },
  social: {
    tag: "LIMITED DROP • 48H ONLY",
    title: "Stop Scrolling. Upgrade Your Everyday Gear.",
    body: "Bold hierarchy and punchy contrast grab mobile shoppers in under 2 seconds on Instagram & TikTok.",
    cta: "Shop the Drop Now →"
  },
  print: {
    tag: "LOCAL EVENT & PRINT FLYER",
    title: "Grand Opening Weekend — 25% Off All Services",
    body: "Designed with CMYK-ready colors, 300 DPI clarity, and clear scan-first hierarchy for flyers & banners.",
    cta: "Scan QR or Call Today"
  }
};

const FORMAT_SPECS = {
  igCarousel: {
    name: "Instagram / LinkedIn Carousel (4:5)",
    dims: "1080 × 1350 px",
    mode: "RGB (sRGB)",
    dpi: "72–150 PPI (Screen)",
    type: "Raster (PNG / High-Quality JPG) or PDF for LinkedIn",
    tip: "Keep 80px+ outer margins so mobile UI never clips your headline."
  },
  logoMaster: {
    name: "Brand Logo Master Pack",
    dims: "Infinitely Scalable (Artboard 1000 × 1000 px)",
    mode: "Both RGB (Web) & CMYK (Print)",
    dpi: "Vector (Resolution-Independent)",
    type: "Vector (SVG, EPS, AI, PDF) + Transparent PNG exports",
    tip: "Never design a primary logo in raster-only mode—it will pixelate on signage."
  },
  printFlyer: {
    name: "A4 / US Letter Print Flyer or Poster",
    dims: "2480 × 3508 px (A4) + 3mm Bleed",
    mode: "CMYK (Print Profile)",
    dpi: "300 DPI Minimum",
    type: "Print-Ready PDF (with crop marks & outlined fonts)",
    tip: "Avoid ultra-bright RGB neons—they shift duller when converted to CMYK ink."
  },
  businessCard: {
    name: "Standard Business Card",
    dims: "3.5 × 2 in (1050 × 600 px + 0.125 in bleed)",
    mode: "CMYK",
    dpi: "300 DPI",
    type: "Vector PDF / AI (keep body text ≥ 8pt)",
    tip: "Keep logos and text at least 0.25 in inside the trim edge."
  },
  webHero: {
    name: "Website Hero Banner / Landing Page",
    dims: "1920 × 1080 px (or responsive container)",
    mode: "RGB (sRGB)",
    dpi: "72 PPI (Export @2x for Retina if needed)",
    type: "WebP / Optimized JPG (< 250 KB) + SVG for icons",
    tip: "Use CSS/Figma text layers instead of baking body text into flat images for SEO."
  },
  adCreative: {
    name: "Meta / Google Display Ad Creative",
    dims: "1080 × 1080 px (Feed) & 1080 × 1920 px (Story)",
    mode: "RGB (sRGB)",
    dpi: "72–150 PPI",
    type: "Raster PNG / JPG (< 1 MB)",
    tip: "Design for conversion: 1 bold hook, 1 clear visual, 1 high-contrast CTA button."
  }
};

const DESIGNER_HABITS = [
  { id: "h_typo", cat: "Creative", title: "Strong Typography Mastery", desc: "Max 2 paired fonts, clear headline-to-body ratio, comfortable line height (1.3–1.5x)." },
  { id: "h_color", cat: "Creative", title: "Smart Color Theory & Contrast", desc: "Balanced 60-30-10 palette passing WCAG contrast on both mobile screens and print." },
  { id: "h_space", cat: "Creative", title: "Clean Layout & White Space", desc: "Zero clutter—generous margins and padding guide the eye naturally to the core message." },
  { id: "h_consist", cat: "Creative", title: "Visual Consistency", desc: "Uniform logos, fonts, icons, and colors across social posts, flyers, websites, and decks." },
  { id: "h_tools", cat: "Technical", title: "Industry + Cloud Tool Stack", desc: "Right tool for the job: Adobe CC (Ps/Ai/Id) for deep craft; Canva & Figma for fast social/UI." },
  { id: "h_format", cat: "Technical", title: "Format & Resolution Awareness", desc: "RGB for screens, CMYK + 300 DPI for print, vector for logos/icons, crisp non-pixelated exports." },
  { id: "h_ai", cat: "Technical", title: "AI-Assisted Workflow (Originality Intact)", desc: "Uses Firefly or Canva Magic Studio for background cuts, mockups & ideation without generic output." },
  { id: "h_conv", cat: "Strategy", title: "Designs for Conversion, Not Decoration", desc: "Every ad, carousel, or landing asset drives a clear action with a prominent CTA." },
  { id: "h_aud", cat: "Strategy", title: "Audience Empathy", desc: "Visual tone matches the buyer—corporate LinkedIn polish vs. high-energy IG/TikTok." },
  { id: "h_brief", cat: "Habits", title: "Active Listening & Brief Interpretation", desc: "Clarifies the business objective, audience, and specs before opening any design tool." },
  { id: "h_feed", cat: "Habits", title: "Openness to Constructive Feedback", desc: "Takes client revisions professionally without ego and iterates rapidly." },
  { id: "h_org", cat: "Habits", title: "Time Management & File Organization", desc: "Delivers on deadline with cleanly labeled layers, editable source files, and structured folders." }
];

export function renderDesign(root) {
  let activeSub = safeLoad("designSubTab", "brandKit");
  const savedHabits = safeLoad("designerHabits", {});
  const savedBrief = safeLoad("designBrief", {
    client: "Acme Brand",
    goal: "Generate 30+ qualified inquiries via LinkedIn & Instagram ads",
    audience: "Corporate B2B Founders (LinkedIn)",
    deliverables: "7-slide LinkedIn carousel PDF + 3 Meta ad creatives (1080x1350)",
    cta: "Book a Free 15-Min Audit",
    brandNotes: "Use existing logo, 60-30-10 clean layout, no cluttered stock graphics",
    deadline: "Friday, 5:00 PM"
  });

  root.innerHTML = `
    <h2 class="page-title">3. Graphic Design Strategy, Brand System & Production Suite</h2>
    <p class="page-sub">Combine visual creativity with conversion strategy, print/digital precision, and client-ready handoff habits.</p>

    <div class="subtabs" id="dTabs">
      <button class="subtab-btn" data-sub="brandKit">1. Visual & Hierarchy Studio</button>
      <button class="subtab-btn" data-sub="exportLab">2. RGB/CMYK, DPI & Tool Lab</button>
      <button class="subtab-btn" data-sub="clientBrief">3. Client Brief & Conversion</button>
      <button class="subtab-btn" data-sub="habits">4. Pro Habits & File Organizer</button>
    </div>

    <!-- SUBTAB 1: VISUAL & HIERARCHY STUDIO -->
    <div class="subpanel" data-panel="brandKit">
      <div class="grid-2">
        <div class="card">
          <h3>60-30-10 Color, Typography & White Space</h3>
          <div class="row">
            <button id="genLightBtn" class="btn-outline btn-sm">Auto Light Kit (from 10%)</button>
            <button id="genDarkBtn" class="btn-outline btn-sm">Auto Dark Kit (from 10%)</button>
          </div>
          <div class="row">
            <div style="flex:1;"><label>60% Background</label><input type="color" id="d60" value="#f8fafc" /></div>
            <div style="flex:1;"><label>30% Primary / Text</label><input type="color" id="d30" value="#0f172a" /></div>
            <div style="flex:1;"><label>10% CTA Accent</label><input type="color" id="d10" value="#2563eb" /></div>
          </div>

          <div id="colorReadout" style="margin-top:10px;"></div>

          <label>Typography Pairing (Max 2 Fonts)</label>
          <select id="dFont">
            <option value="Georgia, serif|system-ui, sans-serif">Editorial Authority (Georgia + System Sans)</option>
            <option value="'Trebuchet MS', sans-serif|system-ui, sans-serif">Modern Tech (Trebuchet + System Sans)</option>
            <option value="Impact, sans-serif|'Segoe UI', sans-serif">Bold Ad Poster (Impact + Segoe UI)</option>
          </select>

          <div class="row">
            <div style="flex:1;">
              <label>White Space / Padding: <span id="padVal">28px</span></label>
              <input type="range" id="dPad" min="12" max="54" value="28" />
            </div>
            <div style="flex:1;">
              <label>Body Line Height: <span id="lhVal">1.45</span></label>
              <input type="range" id="dLh" min="1.15" max="1.85" step="0.05" value="1.45" />
            </div>
          </div>

          <div id="wcagOut" style="margin-top:12px;"></div>

          <div class="row" style="margin-top:14px;">
            <button id="copyCssBtn" class="btn-outline">Copy CSS + RGB/CMYK</button>
            <button id="dlCardBtn">Download Brand Spec PNG</button>
          </div>
        </div>

        <div class="card" style="position:sticky;top:20px;">
          <h3>
            Audience Empathy & Squint Test
            <button id="squintBtn" class="btn-outline btn-sm">Toggle Squint Test</button>
          </h3>
          <div class="row" style="margin-top:0;margin-bottom:12px;">
            <button class="btn-outline btn-sm aud-btn" data-aud="corporate">Corporate LinkedIn</button>
            <button class="btn-outline btn-sm aud-btn" data-aud="social">Energetic IG / TikTok</button>
            <button class="btn-outline btn-sm aud-btn" data-aud="print">Print Flyer</button>
          </div>
          <div style="display:flex;height:20px;border-radius:8px;overflow:hidden;margin-bottom:14px;border:1px solid var(--border);">
            <div id="bar60" style="width:60%;"></div>
            <div id="bar30" style="width:30%;"></div>
            <div id="bar10" style="width:10%;"></div>
          </div>
          <div id="designMock" style="border-radius:12px;border:1px solid #334155;transition:padding 0.15s;">
            <span id="mockTag" style="display:inline-block;font-size:0.75rem;font-weight:800;letter-spacing:0.08em;margin-bottom:8px;"></span>
            <h2 id="mockH" style="font-size:1.75rem;line-height:1.18;margin-bottom:10px;"></h2>
            <p id="mockP" style="margin-bottom:18px;opacity:0.88;"></p>
            <span id="mockBtn" style="display:inline-block;padding:11px 20px;border-radius:8px;font-weight:800;"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: RGB/CMYK, DPI & TOOL LAB -->
    <div class="subpanel" data-panel="exportLab">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Format & Resolution Advisor (Digital vs. Print)</h3>
            <label>Choose Project Deliverable</label>
            <select id="specSelect">
              ${Object.entries(FORMAT_SPECS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}
            </select>
            <div id="specOut" style="margin-top:12px;"></div>
          </div>

          <div class="card">
            <h3>Print Sharpness & Pixelation Checker (DPI)</h3>
            <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Check whether a raster image will print crisp or pixelated before sending to a printer.</p>
            <div class="row">
              <div style="flex:1;"><label>Image Width (px)</label><input type="number" id="dpiPxW" value="2480" min="1" /></div>
              <div style="flex:1;"><label>Image Height (px)</label><input type="number" id="dpiPxH" value="3508" min="1" /></div>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Print Width (inches)</label><input type="number" id="dpiInW" value="8.27" min="0.5" step="0.1" /></div>
              <div style="flex:1;"><label>Print Height (inches)</label><input type="number" id="dpiInH" value="11.69" min="0.5" step="0.1" /></div>
            </div>
            <div id="dpiOut" style="margin-top:12px;"></div>
          </div>
        </div>

        <div>
          <div class="card">
            <h3>Industry Tool Stack & When to Use Each</h3>
            <div class="list-item"><span><strong>Adobe Photoshop:</strong> Photo retouching, composites, lighting, and high-impact raster ad creatives.</span></div>
            <div class="list-item"><span><strong>Adobe Illustrator:</strong> Vector logos, custom icons, packaging dielines, and scalable brand marks.</span></div>
            <div class="list-item"><span><strong>Adobe InDesign:</strong> Multi-page print brochures, company profiles, proposals, and books.</span></div>
            <div class="list-item"><span><strong>Figma:</strong> Web/app UI design, responsive landing pages, reusable design systems, and live dev handoff.</span></div>
            <div class="list-item"><span><strong>Canva:</strong> Fast social media carousels, Bulk Create campaigns, and editable client template kits.</span></div>
          </div>

          <div class="card">
            <h3>AI-Assisted Workflow (Speed Without Losing Originality)</h3>
            <div class="list-item"><span><strong>Adobe Firefly:</strong> Generative fill/expand for fixing tight aspect ratios, custom textures, and commercial-safe concept art.</span></div>
            <div class="list-item"><span><strong>Canva Magic Studio:</strong> 1-click background removal, smart Magic Resize across platforms, and rapid product mockups.</span></div>
            <div class="list-item"><span><strong>Golden Rule:</strong> Use AI for heavy lifting (cutouts, mockups, rough concepts), then finish typography, layout, and brand consistency manually.</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: CLIENT BRIEF & CONVERSION BUILDER -->
    <div class="subpanel" data-panel="clientBrief">
      <div class="grid-2">
        <div class="card">
          <h3>Active Listening Client Design Brief</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:6px;">Align on the business goal before opening Photoshop, Figma, or Canva.</p>
          <div class="row">
            <div style="flex:1;"><label>Client / Brand Name</label><input id="bClient" /></div>
            <div style="flex:1;"><label>Deadline</label><input id="bDeadline" /></div>
          </div>
          <label>Core Business Goal (Conversion, Not Just Decoration)</label>
          <input id="bGoal" />
          <label>Target Audience & Channel</label>
          <input id="bAudience" />
          <label>Required Deliverables & Formats (RGB / CMYK)</label>
          <textarea id="bDeliv" style="min-height:70px;"></textarea>
          <label>Primary Call-to-Action (CTA)</label>
          <input id="bCta" />
          <label>Brand Assets, Constraints & Feedback Rules</label>
          <textarea id="bNotes" style="min-height:70px;"></textarea>
          <div class="row" style="margin-top:14px;">
            <button id="copyBriefBtn">Copy Brief (WhatsApp / Email)</button>
            <button id="pdfBriefBtn" class="btn-outline">Download Client Brief (.PDF)</button>
          </div>
        </div>

        <div class="card">
          <h3>Live Brief Summary Preview</h3>
          <div id="briefPreview" class="preview-box" style="background:#080d1a;color:#f8fafc;border-color:var(--border);"></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 4: PRO HABITS & FILE ORGANIZER -->
    <div class="subpanel" data-panel="habits">
      <div class="grid-2">
        <div class="card">
          <h3>12-Point Pro Graphic Designer Quality Audit</h3>
          <div class="progress-bar"><div class="progress-fill" id="habBar"></div></div>
          <p id="habTxt" style="font-size:0.84rem;color:var(--muted);margin:8px 0 10px;"></p>
          <div id="habList"></div>
        </div>

        <div class="card" style="position:sticky;top:20px;">
          <h3>Client Handoff Folder & File Naming Generator</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Stop sending <code>final_final_v2.png</code>. Generate clean, agency-grade handoff names.</p>
          <div class="row">
            <div style="flex:1;"><label>Client Name</label><input id="fClient" value="KazzyGrid" /></div>
            <div style="flex:1;"><label>Campaign / Project</label><input id="fProj" value="Q1Launch" /></div>
          </div>
          <div class="row">
            <div style="flex:1;">
              <label>Asset Type</label>
              <select id="fType">
                <option value="Carousel">LinkedIn Carousel</option>
                <option value="Logo">Brand Logo</option>
                <option value="AdCreative">Social Ad Creative</option>
                <option value="Flyer">Print Flyer</option>
                <option value="UIKit">Figma UI Kit</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Color Mode</label>
              <select id="fMode">
                <option value="RGB">RGB (Digital Screen)</option>
                <option value="CMYK">CMYK (300 DPI Print)</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Version</label>
              <input id="fVer" value="v1.0" />
            </div>
          </div>
          <label>Recommended Client Folder Structure & Filenames</label>
          <textarea id="fOut" readonly style="min-height:210px;font-family:monospace;font-size:0.82rem;"></textarea>
          <div class="row">
            <button id="copyFolderBtn">Copy Naming Spec</button>
            <button id="copyPsMkdirBtn" class="btn-outline">Copy PowerShell Folder Script</button>
          </div>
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

  // --- SUBTAB 1: BRAND KIT, TYPOGRAPHY, WHITE SPACE & AUDIENCE EMPATHY ---
  let currentAud = "corporate";

  const applyAudience = (audKey) => {
    currentAud = audKey;
    const p = AUDIENCE_PRESETS[audKey];
    root.querySelector("#mockTag").textContent = p.tag;
    root.querySelector("#mockH").textContent = p.title;
    root.querySelector("#mockP").textContent = p.body;
    root.querySelector("#mockBtn").textContent = p.cta;
    root.querySelectorAll(".aud-btn").forEach((b) => {
      b.style.borderColor = b.dataset.aud === audKey ? "var(--accent)" : "var(--border)";
      b.style.color = b.dataset.aud === audKey ? "var(--accent)" : "var(--text)";
    });
  };

  const badgeHtml = (label, ratio, target) => {
    const pass = ratio >= target;
    return `<div class="list-item"><span>${label}</span><span class="pill ${pass ? "pill-ok" : "pill-miss"}">${pass ? "PASS" : "FAIL"} (${ratio.toFixed(2)}:1 / ${target}:1)</span></div>`;
  };

  const updateBrand = () => {
    const c60 = root.querySelector("#d60").value;
    const c30 = root.querySelector("#d30").value;
    const c10 = root.querySelector("#d10").value;
    const pad = root.querySelector("#dPad").value;
    const lh = root.querySelector("#dLh").value;
    const [headF, bodyF] = root.querySelector("#dFont").value.split("|");
    const btnText = contrastRatio(c10, "#ffffff") >= contrastRatio(c10, "#000000") ? "#ffffff" : "#000000";

    root.querySelector("#padVal").textContent = `${pad}px`;
    root.querySelector("#lhVal").textContent = lh;

    root.querySelector("#bar60").style.background = c60;
    root.querySelector("#bar30").style.background = c30;
    root.querySelector("#bar10").style.background = c10;

    const mock = root.querySelector("#designMock");
    mock.style.background = c60;
    mock.style.color = c30;
    mock.style.padding = `${pad}px`;
    root.querySelector("#mockTag").style.color = c10;
    root.querySelector("#mockH").style.fontFamily = headF;
    const pEl = root.querySelector("#mockP");
    pEl.style.fontFamily = bodyF;
    pEl.style.lineHeight = lh;
    const btn = root.querySelector("#mockBtn");
    btn.style.background = c10;
    btn.style.color = btnText;

    const codes = [
      ["60% Bg", formatColorCodes(c60)],
      ["30% Text", formatColorCodes(c30)],
      ["10% CTA", formatColorCodes(c10)]
    ];
    root.querySelector("#colorReadout").innerHTML = codes.map(([lbl, c]) =>
      `<div class="list-item" style="font-size:0.78rem;padding:6px 10px;"><strong>${lbl}</strong><span>${c.hex} &nbsp;|&nbsp; ${c.rgb} &nbsp;|&nbsp; ${c.cmyk}</span></div>`
    ).join("");

    root.querySelector("#wcagOut").innerHTML =
      badgeHtml("Body Text (60% vs 30%)", contrastRatio(c60, c30), 4.5) +
      badgeHtml("CTA Visibility (60% vs 10%)", contrastRatio(c60, c10), 3.0) +
      badgeHtml("CTA Label (10% vs Text)", contrastRatio(c10, btnText), 4.5);
  };

  root.querySelectorAll(".aud-btn").forEach((b) => b.addEventListener("click", () => applyAudience(b.dataset.aud)));
  root.querySelector("#genLightBtn").addEventListener("click", () => {
    const [h] = hexToHsl(root.querySelector("#d10").value);
    root.querySelector("#d60").value = hslToHex(h, 25, 97);
    root.querySelector("#d30").value = hslToHex(h, 35, 13);
    updateBrand(); showToast("Generated Light 60-30-10 Kit");
  });
  root.querySelector("#genDarkBtn").addEventListener("click", () => {
    const [h] = hexToHsl(root.querySelector("#d10").value);
    root.querySelector("#d60").value = hslToHex(h, 32, 10);
    root.querySelector("#d30").value = hslToHex(h, 20, 96);
    updateBrand(); showToast("Generated Dark 60-30-10 Kit");
  });
  root.querySelector("#squintBtn").addEventListener("click", () => root.querySelector("#designMock").classList.toggle("squint-blur"));
  root.querySelector("#copyCssBtn").addEventListener("click", () => {
    const c60 = formatColorCodes(root.querySelector("#d60").value);
    const c30 = formatColorCodes(root.querySelector("#d30").value);
    const c10 = formatColorCodes(root.querySelector("#d10").value);
    const css = `:root {\n  --brand-bg-60: ${c60.hex}; /* ${c60.rgb} | Print: ${c60.cmyk} */\n  --brand-primary-30: ${c30.hex}; /* ${c30.rgb} | Print: ${c30.cmyk} */\n  --brand-accent-10: ${c10.hex}; /* ${c10.rgb} | Print: ${c10.cmyk} */\n}`;
    copyText(css, "CSS + RGB/CMYK specs copied");
  });
  root.querySelector("#dlCardBtn").addEventListener("click", () => {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 670;
    const ctx = c.getContext("2d");
    const c60 = formatColorCodes(root.querySelector("#d60").value);
    const c30 = formatColorCodes(root.querySelector("#d30").value);
    const c10 = formatColorCodes(root.querySelector("#d10").value);
    ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, 1200, 670);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 40px system-ui, sans-serif";
    ctx.fillText("BRAND COLOR SYSTEM (RGB DIGITAL + CMYK PRINT)", 65, 86);
    [[c60, "60% DOMINANT", 65], [c30, "30% PRIMARY", 435], [c10, "10% ACCENT", 805]].forEach(([obj, lbl, x]) => {
      ctx.fillStyle = obj.hex;
      ctx.beginPath(); ctx.roundRect(x, 135, 330, 320, 20); ctx.fill();
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#f8fafc"; ctx.font = "800 26px system-ui, sans-serif";
      ctx.fillText(lbl, x, 500);
      ctx.fillStyle = "#38bdf8"; ctx.font = "700 22px monospace";
      ctx.fillText(obj.hex, x, 536);
      ctx.fillStyle = "#94a3b8"; ctx.font = "600 18px monospace";
      ctx.fillText(obj.rgb, x, 570);
      ctx.fillText(obj.cmyk, x, 600);
    });
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = "brand-kit-rgb-cmyk.png";
    a.click();
    showToast("Downloaded Brand Spec PNG");
  });
  ["d60", "d30", "d10", "dFont", "dPad", "dLh"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateBrand));

  // --- SUBTAB 2: FORMAT ADVISOR & DPI CHECKER ---
  const renderSpec = () => {
    const s = FORMAT_SPECS[root.querySelector("#specSelect").value];
    root.querySelector("#specOut").innerHTML = `
      <div class="list-item"><span><strong>Dimensions</strong></span><span>${s.dims}</span></div>
      <div class="list-item"><span><strong>Color Mode</strong></span><span class="pill pill-ok">${s.mode}</span></div>
      <div class="list-item"><span><strong>Resolution</strong></span><span>${s.dpi}</span></div>
      <div class="list-item"><span><strong>File Format</strong></span><span>${s.type}</span></div>
      <div class="list-item"><span><strong>Pro Tip:</strong> ${s.tip}</span></div>`;
  };
  root.querySelector("#specSelect").addEventListener("change", renderSpec);

  const calcDpi = () => {
    const pxW = Math.max(1, Number(root.querySelector("#dpiPxW").value) || 1);
    const pxH = Math.max(1, Number(root.querySelector("#dpiPxH").value) || 1);
    const inW = Math.max(0.1, Number(root.querySelector("#dpiInW").value) || 1);
    const inH = Math.max(0.1, Number(root.querySelector("#dpiInH").value) || 1);
    const effDpi = Math.round(Math.min(pxW / inW, pxH / inH));
    const cls = effDpi >= 300 ? "pill-ok" : effDpi >= 150 ? "pill-warn" : "pill-miss";
    const verdict = effDpi >= 300 ? "CRISP PRINT QUALITY (300+ DPI)" : effDpi >= 150 ? "ACCEPTABLE FOR POSTERS / DISTANCE VIEWING" : "PIXELATION RISK — INCREASE PIXEL SIZE OR USE VECTOR";
    root.querySelector("#dpiOut").innerHTML = `<div class="list-item"><span>Effective Print Density: <strong>${effDpi} DPI</strong></span><span class="pill ${cls}">${verdict}</span></div>`;
  };
  ["dpiPxW", "dpiPxH", "dpiInW", "dpiInH"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", calcDpi));

  // --- SUBTAB 3: CLIENT BRIEF BUILDER ---
  const briefMap = [
    ["bClient", "client"], ["bDeadline", "deadline"], ["bGoal", "goal"],
    ["bAudience", "audience"], ["bDeliv", "deliverables"], ["bCta", "cta"], ["bNotes", "brandNotes"]
  ];
  briefMap.forEach(([id, key]) => { root.querySelector(`#${id}`).value = savedBrief[key] || ""; });

  const formatBriefText = () =>
    `CREATIVE DESIGN BRIEF — ${savedBrief.client || "Client"}\n` +
    `Deadline: ${savedBrief.deadline || "TBD"}\n\n` +
    `1. BUSINESS GOAL (CONVERSION FOCUS)\n${savedBrief.goal}\n\n` +
    `2. TARGET AUDIENCE & PLATFORM\n${savedBrief.audience}\n\n` +
    `3. DELIVERABLES & SPECS\n${savedBrief.deliverables}\n\n` +
    `4. PRIMARY CALL-TO-ACTION (CTA)\n${savedBrief.cta}\n\n` +
    `5. BRAND CONSISTENCY & REVISION NOTES\n${savedBrief.brandNotes}`;

  const updateBrief = () => {
    briefMap.forEach(([id, key]) => { savedBrief[key] = root.querySelector(`#${id}`).value; });
    safeSave("designBrief", savedBrief);
    root.querySelector("#briefPreview").textContent = formatBriefText();
  };
  briefMap.forEach(([id]) => root.querySelector(`#${id}`).addEventListener("input", updateBrief));
  root.querySelector("#copyBriefBtn").addEventListener("click", () => copyText(formatBriefText(), "Client brief copied"));

  root.querySelector("#pdfBriefBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline — copy brief instead."); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFillColor(11, 17, 32);
    doc.rect(0, 0, 595, 96, "F");
    doc.setTextColor(56, 189, 248);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text("GRAPHIC DESIGN CREATIVE BRIEF", 46, 38);
    doc.setTextColor(255, 255, 255); doc.setFontSize(20);
    doc.text(savedBrief.client || "Client Project", 46, 68);
    doc.setTextColor(148, 163, 184); doc.setFontSize(10);
    doc.text(`Target Deadline: ${savedBrief.deadline || "TBD"}   |   Prepared: ${new Date().toLocaleDateString()}`, 46, 86);

    let y = 132;
    const blocks = [
      ["1. Core Business Goal", savedBrief.goal],
      ["2. Target Audience & Platform", savedBrief.audience],
      ["3. Deliverables & Color/Format Specs", savedBrief.deliverables],
      ["4. Primary Call-to-Action (CTA)", savedBrief.cta],
      ["5. Brand Consistency & Revision Guidelines", savedBrief.brandNotes]
    ];
    blocks.forEach(([heading, body]) => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(2, 132, 199);
      doc.text(heading, 46, y); y += 16;
      doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(15, 23, 42);
      const wrapped = doc.splitTextToSize(body || "—", 503);
      doc.text(wrapped, 46, y);
      y += wrapped.length * 15 + 18;
    });
    const fname = `${sanitizeFilename(savedBrief.client, "client")}-design-brief.pdf`;
    doc.save(fname);
    showToast(`Downloaded ${fname}`);
  });

  // --- SUBTAB 4: 12-POINT HABITS AUDIT & FILE ORGANIZER ---
  function renderHabits() {
    safeSave("designerHabits", savedHabits);
    const list = root.querySelector("#habList");
    list.innerHTML = "";
    let count = 0;
    DESIGNER_HABITS.forEach((h) => {
      if (savedHabits[h.id]) count++;
      const row = document.createElement("label");
      row.className = "list-item";
      row.style.cssText = "cursor:pointer;justify-content:flex-start;align-items:flex-start;color:var(--text);margin-top:7px;";
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.style.cssText = "width:auto;margin-top:4px;"; cb.checked = Boolean(savedHabits[h.id]);
      cb.addEventListener("change", () => { savedHabits[h.id] = cb.checked; renderHabits(); });
      const wrap = document.createElement("div");
      const pill = document.createElement("span");
      pill.className = "pill pill-ok"; pill.style.fontSize = "0.7rem"; pill.textContent = h.cat;
      const strong = document.createElement("strong");
      strong.textContent = " " + h.title;
      const desc = document.createElement("div");
      desc.style.cssText = "font-size:0.78rem;color:var(--muted);margin-top:2px;";
      desc.textContent = h.desc;
      wrap.append(pill, strong, desc);
      row.append(cb, wrap);
      list.appendChild(row);
    });
    const pct = Math.round((count / DESIGNER_HABITS.length) * 100);
    const bar = root.querySelector("#habBar");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444";
    root.querySelector("#habTxt").textContent = `Pro Designer Readiness: ${pct}% (${count}/${DESIGNER_HABITS.length} standards met)`;
  }

  const updateOrganizer = () => {
    const cl = sanitizeFilename(root.querySelector("#fClient").value, "client");
    const pr = sanitizeFilename(root.querySelector("#fProj").value, "project");
    const ty = root.querySelector("#fType").value;
    const md = root.querySelector("#fMode").value;
    const vr = sanitizeFilename(root.querySelector("#fVer").value, "v1");
    const base = `${cl}_${pr}_${ty}_${md}_${vr}`;
    const ext = md === "CMYK" ? "pdf" : "png";
    root.querySelector("#fOut").value =
`${cl}-${pr}/
├── 01_Client_Brief/
│   └── ${cl}_${pr}_brief.pdf
├── 02_Brand_Assets/
│   └── logos_fonts_references/
├── 03_Working_Files/
│   └── ${base}.psd  (or .ai / .fig)
└── 04_Final_Exports_${md}/
    ├── ${base}.${ext}
    └── ${cl}_${pr}_${ty}_editable-source.pdf`;
  };
  ["fClient", "fProj", "fType", "fMode", "fVer"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateOrganizer));
  root.querySelector("#copyFolderBtn").addEventListener("click", () => copyText(root.querySelector("#fOut").value, "Folder naming structure copied"));
  root.querySelector("#copyPsMkdirBtn").addEventListener("click", () => {
    const cl = sanitizeFilename(root.querySelector("#fClient").value, "client");
    const pr = sanitizeFilename(root.querySelector("#fProj").value, "project");
    const md = root.querySelector("#fMode").value;
    const cmd = `mkdir "${cl}-${pr}\\01_Client_Brief", "${cl}-${pr}\\02_Brand_Assets", "${cl}-${pr}\\03_Working_Files", "${cl}-${pr}\\04_Final_Exports_${md}"`;
    copyText(cmd, "PowerShell mkdir command copied!");
  });

  // Init all sub-tabs
  applyAudience(currentAud);
  updateBrand();
  renderSpec();
  calcDpi();
  updateBrief();
  renderHabits();
  updateOrganizer();
  switchSub(activeSub);
}


