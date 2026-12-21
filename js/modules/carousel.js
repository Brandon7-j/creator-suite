import { safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=14";

const DEFAULT_SLIDES = [
  { role: "cover", title: "7 Rules for High-Converting LinkedIn Carousels", body: "Stop wasting hours dragging text boxes manually. Swipe for the exact mobile-first blueprint →" },
  { role: "content", title: "1. Design at 4:5 Portrait (1080×1350)", body: "Vertical slides occupy 25% more phone screen real estate on both LinkedIn and Instagram feeds." },
  { role: "content", title: "2. Create Seamless Slide-to-Slide Flow", body: "Shapes, waves, and arrows crossing the border pull the reader's eye naturally into the next swipe." },
  { role: "content", title: "3. Lock a One-Click Brand Kit", body: "Consistent fonts, 60-30-10 colors, profile photo, and @handle build instant feed recognition." },
  { role: "content", title: "4. Keep Every Slide Under 25 Words", body: "One crisp takeaway per slide with generous padding so readers scan effortlessly on mobile." },
  { role: "content", title: "5. Export Crisp, Watermark-Free Files", body: "Upload a single PDF for LinkedIn document carousels or individual PNG/JPGs for Instagram." },
  { role: "cta", title: "Want This Swipeable System for Your Brand?", body: "Save this post for your next sprint, follow for weekly frameworks, and comment 'KIT' below." }
];

const HOOK_TEMPLATES = {
  blueprint: { title: "The 5-Step [Topic] Blueprint Nobody Talks About", body: "Save 5+ hours a week without sacrificing quality. Swipe to steal the exact workflow →" },
  mistake: { title: "Stop Doing [Common Mistake] in 2026", body: "It silently kills your reach and conversions. Here is what top performers do instead →" },
  stat: { title: "How We 3×'d Qualified Leads in 60 Days", body: "No paid ads. Just a repeatable content and conversion system broken down slide by slide →" },
  checklist: { title: "The 10-Second [Niche] Quality Checklist", body: "Bookmark this before publishing your next campaign. Swipe through all 5 checks →" }
};

const CTA_TEMPLATES = {
  comment: { title: "Want the Full Free Checklist?", body: "Comment 'SYSTEM' below and follow this page so I can send it straight to your inbox." },
  save: { title: "Found This Useful? Save It for Later.", body: "Hit the bookmark icon for your next project and repost to help your network level up." },
  audit: { title: "Ready to Upgrade Your Brand & Leads?", body: "DM 'AUDIT' today for a quick 10-second breakdown of your profile, visuals, and funnel." }
};

const BUILTIN_KITS = [
  { id: "midnight", name: "Midnight Tech", bg: "#0f172a", fg: "#f8fafc", acc: "#38bdf8", font: "system-ui, sans-serif", author: "Brandon Ochieng", handle: "@OchiengDev", avatar: "" },
  { id: "editorial", name: "Clean Editorial", bg: "#f8fafc", fg: "#0f172a", acc: "#2563eb", font: "Georgia, serif", author: "Brandon Ochieng", handle: "@OchiengDev", avatar: "" },
  { id: "emerald", name: "Emerald Growth", bg: "#052e16", fg: "#ecfdf5", acc: "#22c55e", font: "'Trebuchet MS', sans-serif", author: "Brandon Ochieng", handle: "@OchiengDev", avatar: "" },
  { id: "amber", name: "Bold Creator", bg: "#1c1917", fg: "#fafaf9", acc: "#f59e0b", font: "system-ui, sans-serif", author: "Brandon Ochieng", handle: "@OchiengDev", avatar: "" }
];

const TOPIC_SAMPLES = {
  marketing: `Digital marketing works best when your offer is sharper than your ad budget.
First, fix your landing page headline so visitors understand your exact value in under 5 seconds.
Second, attach UTM parameters to every bio, carousel, and ad link so you track real leads instead of guesses.
Third, turn one weekly insight into a 4:5 LinkedIn PDF carousel and 3 short social graphics for consistent reach.
Fourth, optimize your Google Business Profile with fresh photos and clear service keywords to capture local buyers.
Finally, follow up with every warm inquiry within 5 minutes via WhatsApp or email to double close rates.`,
  tech: `Building your own zero-cost web tools gives freelancers an unfair speed advantage.
Start by noticing the manual task you repeat every week—like formatting resumes, checking contrast, or sizing slides.
Use clean HTML, CSS, and vanilla ES Modules so your tool runs directly in any browser with zero server bills.
Store client presets safely in localStorage with JSON backup exports so work is never lost.
Host the public tool on GitHub Pages for free forever and link it directly in your LinkedIn Featured section.
Clients hire builders who show working proof instead of just listing skills on paper.`
};

function generateSlidesFromRawText(rawText, targetCount, hookKey, ctaKey) {
  const clean = (rawText || "").trim();
  if (!clean) return null;

  // Split by newlines first, then sentences if a single block was pasted
  let chunks = clean.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (chunks.length < 3) {
    chunks = clean.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  }

  const bodyCount = Math.max(2, targetCount - 2);
  const slides = [];

  // 1. Cover Slide
  const hookTpl = HOOK_TEMPLATES[hookKey] || HOOK_TEMPLATES.blueprint;
  if (chunks.length === 1 && chunks[0].split(/\s+/).length <= 14) {
    // Short topic prompt -> generate structured framework slides
    const topic = chunks[0].replace(/[.!?]+$/, "");
    slides.push({
      role: "cover",
      title: hookTpl.title.replace(/\[Topic\]|\[Common Mistake\]|\[Niche\]/g, topic),
      body: hookTpl.body
    });
    const pillars = [
      ["1. Define One Clear Outcome", `Before diving into ${topic}, lock in the single measurable result your audience actually wants.`],
      ["2. Remove Friction & Clutter", `Most people overcomplicate ${topic}. Simplify to a clean, repeatable 3-step workflow.`],
      ["3. Build Proof People Can See", `Back up ${topic} with concrete examples, before-and-after metrics, or live demos.`],
      ["4. Systemize for Consistency", `Turn your best ${topic} habits into templates and checklists so quality never drops.`],
      ["5. Measure What Converts", `Track saves, replies, and qualified inquiries—not vanity views—and iterate weekly.`],
      ["6. Distribute Across Channels", `Repurpose one strong ${topic} insight into LinkedIn PDFs, Instagram carousels, and outreach.`],
      ["7. Scale With Smart Tools", `Automate repetitive formatting around ${topic} so you spend 80% of your time on strategy.`]
    ];
    for (let i = 0; i < bodyCount; i++) {
      const [t, b] = pillars[i % pillars.length];
      slides.push({ role: "content", title: t, body: b });
    }
  } else {
    // Long blog / LinkedIn post -> structure into swipeable slides
    const first = chunks[0];
    const rest = chunks.slice(1);
    slides.push({
      role: "cover",
      title: first.length <= 75 ? first : first.split(" ").slice(0, 10).join(" ") + "…",
      body: first.length > 75 ? first : "Swipe through the key takeaways broken down into bite-sized slides →"
    });

    const perSlide = Math.max(1, Math.ceil(rest.length / bodyCount));
    for (let i = 0; i < rest.length && slides.length < targetCount - 1; i += perSlide) {
      const group = rest.slice(i, i + perSlide).join(" ");
      const words = group.split(/\s+/);
      const stepNum = slides.length;
      const headline = words.length > 8 ? `${stepNum}. ${words.slice(0, 6).join(" ")}…` : `${stepNum}. ${group}`;
      const body = words.length > 8 ? group : "Apply this directly in your next workflow for immediate clarity.";
      slides.push({ role: "content", title: headline, body });
    }
  }

  // Closing CTA Slide
  const ctaTpl = CTA_TEMPLATES[ctaKey] || CTA_TEMPLATES.comment;
  slides.push({ role: "cta", title: ctaTpl.title, body: ctaTpl.body });
  return slides;
}

export function renderCarousel(root) {
  let activeSub = safeLoad("carouselSubTab", "studio");
  let slides = safeLoad("carouselSlides", DEFAULT_SLIDES).map((s, i, arr) => ({
    role: s.role || (i === 0 ? "cover" : i === arr.length - 1 ? "cta" : "content"),
    title: s.title || "",
    body: s.body || ""
  }));
  let brand = {
    bg: "#0f172a", fg: "#f8fafc", acc: "#38bdf8", font: "system-ui, sans-serif",
    author: "Brandon Ochieng", handle: "@OchiengDev", avatar: "",
    aspect: "1080x1350", flow: "wave", pad: 80,
    ...safeLoad("carouselBrand", {})
  };
  let savedKits = safeLoad("carouselBrandKits", BUILTIN_KITS);
  let idx = 0;
  let avatarImg = null;

  function loadAvatarFromDataUrl(dataUrl, cb) {
    if (!dataUrl) { avatarImg = null; cb?.(); return; }
    const img = new Image();
    img.onload = () => { avatarImg = img; cb?.(); };
    img.onerror = () => { avatarImg = null; cb?.(); };
    img.src = dataUrl;
  }

  root.innerHTML = `
    <h2 class="page-title">2. 10/10 Carousel Studio (LinkedIn PDF & Instagram Exporter)</h2>
    <p class="page-sub">Seamless slide-to-slide flow, one-click brand kits, smart text-to-carousel generation, and watermark-free PDF/PNG/JPG exports.</p>

    <div class="subtabs" id="cTabs">
      <button class="subtab-btn" data-sub="studio">1. Studio & Seamless Flow</button>
      <button class="subtab-btn" data-sub="generator">2. Text-to-Carousel Generator</button>
      <button class="subtab-btn" data-sub="brandKit">3. One-Click Brand Kits & Tools</button>
    </div>

    <!-- SUBTAB 1: VISUAL STUDIO & SEAMLESS FLOW -->
    <div class="subpanel" data-panel="studio">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Platform Format & Seamless Slide Flow</h3>
            <div class="row">
              <div style="flex:1;">
                <label>Aspect Ratio</label>
                <select id="cAspect">
                  <option value="1080x1350">4:5 Portrait — 1080×1350 (LinkedIn & IG Best)</option>
                  <option value="1080x1080">1:1 Square — 1080×1080 (Classic Feed)</option>
                </select>
              </div>
              <div style="flex:1;">
                <label>Slide-to-Slide Flow Style</label>
                <select id="cFlow">
                  <option value="wave">Seamless Flowing Ribbon Wave</option>
                  <option value="circles">Border-Crossing Split Circles</option>
                  <option value="arrows">Continuous Swipe Track & Arrows</option>
                  <option value="clean">Minimal Clean (No Border Graphic)</option>
                </select>
              </div>
            </div>
            <label>Smart Padding / White Space: <span id="cPadVal">80px</span></label>
            <input type="range" id="cPad" min="56" max="120" step="4" value="80" />
            <div class="row" style="margin-top:10px;">
              <span style="font-size:0.78rem;color:var(--muted);">Quick Kit:</span>
              <div id="quickKitBtns" style="display:flex;gap:6px;flex-wrap:wrap;"></div>
            </div>
          </div>

          <div class="card">
            <h3>Slide Editor <span id="slideCounter" style="color:var(--muted);font-size:0.84rem;"></span></h3>
            <div class="row" style="margin-top:0;">
              <button class="btn-outline btn-sm" id="prevBtn">← Prev</button>
              <button class="btn-outline btn-sm" id="nextBtn">Next →</button>
              <button class="btn-outline btn-sm" id="moveLBtn" title="Move slide left">Swap ←</button>
              <button class="btn-outline btn-sm" id="moveRBtn" title="Move slide right">Swap →</button>
              <button class="btn-outline btn-sm" id="addBtn">+ Slide</button>
              <button class="btn-outline btn-sm" id="dupBtn">Duplicate</button>
              <button class="btn-danger btn-sm" id="delBtn">Delete</button>
            </div>

            <div class="row">
              <div style="flex:1;">
                <label>Slide Layout Type</label>
                <select id="sRole">
                  <option value="cover">Cover Hook Slide (Bold Hero)</option>
                  <option value="content">Value / Insight Slide (Balanced)</option>
                  <option value="cta">Closing CTA Slide (Action Card)</option>
                </select>
              </div>
              <div style="flex:1;">
                <label>Apply Proven Hook / CTA Template</label>
                <select id="sPreset">
                  <option value="">-- Optional Template --</option>
                  <optgroup label="Cover Hooks">
                    <option value="hook:blueprint">Hook: 5-Step Blueprint</option>
                    <option value="hook:mistake">Hook: Stop Common Mistake</option>
                    <option value="hook:stat">Hook: 3x Results Case Study</option>
                    <option value="hook:checklist">Hook: 10-Second Checklist</option>
                  </optgroup>
                  <optgroup label="Closing CTAs">
                    <option value="cta:comment">CTA: Comment Keyword</option>
                    <option value="cta:save">CTA: Save & Repost</option>
                    <option value="cta:audit">CTA: DM for Audit</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <label>Headline</label>
            <input id="sTitle" />
            <label>Body Copy <span id="wordGuard" style="float:right;"></span></label>
            <textarea id="sBody"></textarea>

            <div class="row" style="margin-top:14px;">
              <button id="exportPdfBtn">Export LinkedIn PDF (All)</button>
              <button id="exportPngBtn" class="btn-outline">Save Slide PNG</button>
              <button id="exportAllPngBtn" class="btn-outline">All PNGs (IG/TikTok)</button>
              <button id="exportAllJpgBtn" class="btn-outline">All JPGs</button>
            </div>
            <p id="cStatus" style="font-size:0.8rem;color:var(--muted);margin-top:8px;">Ready — zero watermarks.</p>
          </div>
        </div>

        <div class="card" style="position:sticky;top:20px;">
          <h3>Live High-Res Preview <span id="dimBadge" class="pill pill-ok">1080×1350</span></h3>
          <canvas id="slideCanvas" width="1080" height="1350" style="max-width:390px;"></canvas>
          <div style="margin-top:14px;">
            <p style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;text-align:center;">
              <strong>Seamless Border Seam Check</strong> (Current Slide → Next Slide)
            </p>
            <canvas id="seamCanvas" width="760" height="475" style="max-width:390px;border-radius:8px;"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: SMART TEXT-TO-CAROUSEL GENERATOR -->
    <div class="subpanel" data-panel="generator">
      <div class="grid-2">
        <div class="card">
          <h3>Smart Text / Post / Blog-to-Carousel Generator</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Paste a rough topic, long LinkedIn post, or blog summary. Instantly converts into bite-sized slides with Hook + CTA.</p>
          <div class="row" style="margin-top:0;">
            <button class="btn-outline btn-sm sample-txt-btn" data-s="marketing">Sample: Digital Marketing</button>
            <button class="btn-outline btn-sm sample-txt-btn" data-s="tech">Sample: Tech Tools</button>
          </div>
          <label>Raw Topic, Blog Post, or Long Draft</label>
          <textarea id="genRawInput" style="min-height:150px;" placeholder="Paste a rough topic (e.g., 'Local SEO for Small Businesses') OR a multi-paragraph blog/LinkedIn post..."></textarea>
          <div class="row">
            <div style="flex:1;">
              <label>Target Slides</label>
              <select id="genCount">
                <option value="5">5 Slides (Punchy)</option>
                <option value="7" selected>7 Slides (Sweet Spot)</option>
                <option value="9">9 Slides (Deep Guide)</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Cover Hook Style</label>
              <select id="genHook">
                <option value="blueprint">5-Step Blueprint</option>
                <option value="mistake">Stop Common Mistake</option>
                <option value="stat">Results / Case Study</option>
                <option value="checklist">10-Second Checklist</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Closing CTA Style</label>
              <select id="genCta">
                <option value="comment">Comment Keyword</option>
                <option value="save">Save & Follow</option>
                <option value="audit">DM for Audit</option>
              </select>
            </div>
          </div>
          <div class="row" style="margin-top:14px;">
            <button id="runGenBtn">Generate Carousel & Open Studio →</button>
          </div>
        </div>

        <div class="card">
          <h3>Bulk Line-by-Line Importer (Power Mode)</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Paste 1 slide per line using <code>Headline | Body</code>. First slide becomes Cover Hook; last slide becomes Closing CTA.</p>
          <textarea id="bulkInput" style="min-height:210px;" placeholder="7 Free Tech Tools for Creators | Swipe to upgrade your daily stack →&#10;1. Tool Name | What it solves in one crisp sentence.&#10;Save & Follow | Comment 'TOOLS' for all links."></textarea>
          <div class="row" style="margin-top:12px;">
            <button id="bulkBtn" class="btn-outline">Import Bulk Slides →</button>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: ONE-CLICK BRAND KITS & BENCHMARKS -->
    <div class="subpanel" data-panel="brandKit">
      <div class="grid-2">
        <div class="card">
          <h3>One-Click Brand Kit Builder</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:6px;">Configure once and apply across every slide automatically.</p>
          <div class="row">
            <div style="flex:1;"><label>60% Background</label><input type="color" id="cBg" /></div>
            <div style="flex:1;"><label>30% Text</label><input type="color" id="cText" /></div>
            <div style="flex:1;"><label>10% Accent</label><input type="color" id="cAcc" /></div>
          </div>
          <label>Font Style</label>
          <select id="cFont">
            <option value="system-ui, -apple-system, sans-serif">Modern Clean Sans (Inter / System)</option>
            <option value="Georgia, serif">Executive Editorial (Georgia Serif)</option>
            <option value="'Trebuchet MS', sans-serif">Sharp Tech Sans (Trebuchet MS)</option>
          </select>
          <div class="row">
            <div style="flex:1;"><label>Creator / Brand Name</label><input id="cAuthor" /></div>
            <div style="flex:1;"><label>@Handle Footer</label><input id="cBrand" /></div>
          </div>
          <label>Profile Photo / Brand Logo (Auto-cropped circular & saved)</label>
          <div class="row" style="margin-top:4px;">
            <input type="file" id="cAvatar" accept="image/*" style="flex:1;" />
            <button id="clearAvatarBtn" class="btn-outline btn-sm">Remove</button>
          </div>
          <div class="row" style="margin-top:14px;">
            <input id="kitNameInput" placeholder="Kit name (e.g., Kazzy Grid Dark)" style="flex:1;" />
            <button id="saveKitBtn">Save as One-Click Kit</button>
          </div>
          <div id="savedKitsList" style="margin-top:12px;"></div>
        </div>

        <div>
          <div class="card">
            <h3>7 Core Standards Built Into This Studio</h3>
            <div class="list-item"><span><strong>1. Seamless Slide-to-Slide Flow:</strong> Border-crossing waves, circles & arrows pull swipes.</span></div>
            <div class="list-item"><span><strong>2. One-Click Brand Kit:</strong> Instant fonts, hex palette, avatar & @handle on every slide.</span></div>
            <div class="list-item"><span><strong>3. Text-to-Carousel Generator:</strong> Turns raw topics or blog drafts into structured slides.</span></div>
            <div class="list-item"><span><strong>4. Smart Auto-Layout:</strong> Auto-shrinks copy & balances padding for mobile screens.</span></div>
            <div class="list-item"><span><strong>5. Built-In Hook & CTA Templates:</strong> High-converting cover & closing slide frameworks.</span></div>
            <div class="list-item"><span><strong>6. Platform Aspect Ratios:</strong> Instant 4:5 (1080×1350) & 1:1 (1080×1080) switching.</span></div>
            <div class="list-item"><span><strong>7. Multi-Format Export:</strong> Crisp LinkedIn PDF + individual PNG/JPG images, zero watermarks.</span></div>
          </div>

          <div class="card">
            <h3>Top Carousel Tools Worth Benchmarking</h3>
            <div class="list-item"><span><strong>Canva:</strong> Best all-in-one tool for full creative control, Magic Resize, and custom brand kits.</span></div>
            <div class="list-item"><span><strong>aiCarousels:</strong> Built specifically for LinkedIn/Instagram carousels with fast AI topic-to-slide generation.</span></div>
            <div class="list-item"><span><strong>Taplio Carousel Generator:</strong> Free browser tool for turning threads or quick notes into minimalist LinkedIn PDFs.</span></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const mainCanvas = root.querySelector("#slideCanvas");
  const seamCanvas = root.querySelector("#seamCanvas");

  // --- SUBTAB SWITCHING ---
  function switchSub(name) {
    activeSub = name;
    safeSave("carouselSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
    if (name === "studio") renderAllPreviews();
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  // --- TEXT WRAPPING & AUTO-FIT ---
  function breakLines(ctx, text, maxW) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const raw of words) {
      if (ctx.measureText(raw).width > maxW) {
        if (cur) { lines.push(cur); cur = ""; }
        let chunk = "";
        for (const ch of raw) {
          if (ctx.measureText(chunk + ch).width > maxW && chunk) { lines.push(chunk); chunk = ch; }
          else { chunk += ch; }
        }
        cur = chunk;
        continue;
      }
      const test = cur ? `${cur} ${raw}` : raw;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = raw; }
      else { cur = test; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawAutoFit(ctx, text, x, startY, maxW, maxH, maxFont, minFont, weight, fontFam, align = "left") {
    let size = maxFont, lines = [];
    while (size >= minFont) {
      ctx.font = `${weight} ${size}px ${fontFam}`;
      lines = breakLines(ctx, text, maxW);
      if (lines.length * (size * 1.28) <= maxH) break;
      size -= 4;
    }
    const lineH = Math.round(size * 1.28);
    ctx.textAlign = align;
    let y = startY;
    for (const l of lines) {
      if (y > startY + maxH) break;
      ctx.fillText(l, x, y);
      y += lineH;
    }
    ctx.textAlign = "left";
    return y;
  }

  // --- SEAMLESS SLIDE-TO-SLIDE BORDER GRAPHICS ---
  function drawSeamlessFlow(ctx, i, total, W, H, acc, flowStyle) {
    if (flowStyle === "clean") return;
    ctx.save();
    if (flowStyle === "wave") {
      // Continuous mathematical sine wave across all slides (100% seamless seam)
      ctx.strokeStyle = acc;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 22;
      ctx.beginPath();
      const baseY = H * 0.78;
      const amp = 48;
      for (let x = 0; x <= W; x += 12) {
        const globalX = i * W + x;
        const y = baseY + Math.sin((globalX / W) * Math.PI) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.globalAlpha = 0.10;
      ctx.lineWidth = 54;
      ctx.stroke();
    } else if (flowStyle === "circles") {
      // Exact half-circle on right edge of slide i matches left edge of slide i+1
      ctx.strokeStyle = acc;
      ctx.fillStyle = acc;
      const cy = H * 0.46;
      const rad = 140;
      if (i < total - 1) {
        ctx.globalAlpha = 0.14;
        ctx.beginPath(); ctx.arc(W, cy, rad, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.55; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(W, cy, rad + 22, 0, Math.PI * 2); ctx.stroke();
      }
      if (i > 0) {
        ctx.globalAlpha = 0.14;
        ctx.beginPath(); ctx.arc(0, cy, rad, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.55; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(0, cy, rad + 22, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (flowStyle === "arrows") {
      // Continuous progress track crossing the border with split arrow pill
      const y = H * 0.815;
      ctx.strokeStyle = acc;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(i === 0 ? brand.pad : 0, y);
      ctx.lineTo(i === total - 1 ? W - brand.pad : W, y);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = acc;
      if (i < total - 1) {
        ctx.beginPath(); ctx.arc(W, y, 36, 0, Math.PI * 2); ctx.fill();
      }
      if (i > 0) {
        ctx.beginPath(); ctx.arc(0, y, 36, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // --- MASTER SLIDE RENDERER ---
  function drawSlideToCanvas(targetCanvas, i) {
    const [W, H] = (brand.aspect || "1080x1350").split("x").map(Number);
    if (targetCanvas.width !== W || targetCanvas.height !== H) {
      targetCanvas.width = W;
      targetCanvas.height = H;
    }
    const ctx = targetCanvas.getContext("2d");
    const s = slides[i];
    const pad = Number(brand.pad) || 80;
    const maxW = W - pad * 2;
    const { bg, fg, acc, font, author, handle, flow } = brand;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle corner depth glow
    ctx.save();
    ctx.fillStyle = acc;
    ctx.globalAlpha = 0.07;
    ctx.beginPath();
    ctx.arc(W - 90, 110, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Seamless border-crossing graphic
    drawSeamlessFlow(ctx, i, slides.length, W, H, acc, flow);

    // Top bar: Role badge / accent bar + slide counter
    ctx.fillStyle = acc;
    if (s.role === "cover") {
      ctx.beginPath(); ctx.roundRect(pad, pad, 210, 44, 22); ctx.fill();
      ctx.fillStyle = bg;
      ctx.font = `800 22px ${font}`;
      ctx.fillText("SWIPE GUIDE", pad + 32, pad + 30);
    } else if (s.role === "cta") {
      ctx.beginPath(); ctx.roundRect(pad, pad, 210, 44, 22); ctx.fill();
      ctx.fillStyle = bg;
      ctx.font = `800 22px ${font}`;
      ctx.fillText("NEXT STEP", pad + 44, pad + 30);
    } else {
      ctx.beginPath(); ctx.roundRect(pad, pad + 12, 130, 14, 7); ctx.fill();
    }

    ctx.fillStyle = acc;
    ctx.font = `800 30px ${font}`;
    ctx.textAlign = "right";
    ctx.fillText(`${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`, W - pad, pad + 32);
    ctx.textAlign = "left";

    // Content Area by Role (Auto-balanced for both 1080x1350 and 1080x1080)
    const isSq = H === 1080;
    const titleStart = s.role === "cover" ? (isSq ? 270 : 340) : (isSq ? 225 : 275);
    const titleMaxH = s.role === "cover" ? (isSq ? 300 : 380) : (isSq ? 240 : 310);
    const bodyMaxH = isSq ? 240 : 370;

    if (s.role === "cta") {
      // Highlighted CTA card frame
      ctx.save();
      ctx.strokeStyle = acc;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(pad, titleStart - 60, maxW, isSq ? 520 : 650, 28);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = fg;
      const nextY = drawAutoFit(ctx, s.title, W / 2, titleStart + 20, maxW - 70, titleMaxH, 68, 38, 800, font, "center");
      ctx.globalAlpha = 0.88;
      drawAutoFit(ctx, s.body, W / 2, nextY + 42, maxW - 80, bodyMaxH, 40, 26, 400, font, "center");
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = fg;
      const maxTitleFont = s.role === "cover" ? 84 : 72;
      const nextY = drawAutoFit(ctx, s.title, pad, titleStart, maxW, titleMaxH, maxTitleFont, 38, 800, font, "left");
      ctx.globalAlpha = 0.86;
      drawAutoFit(ctx, s.body, pad, Math.max(nextY + 42, isSq ? 490 : 590), maxW, bodyMaxH, 42, 26, 400, font, "left");
      ctx.globalAlpha = 1;
    }

    // Footer divider & One-Click Brand Identity
    const footY = H - pad - 56;
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(pad, footY - 30, maxW, 2);
    ctx.globalAlpha = 1;

    let textX = pad;
    if (avatarImg) {
      const r = 34;
      const cx = pad + r;
      const cy = footY + 18;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(avatarImg, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      textX = pad + r * 2 + 20;
    }

    ctx.fillStyle = fg;
    ctx.font = `700 28px ${font}`;
    ctx.fillText(author || "Creator", textX, footY + 14);
    ctx.fillStyle = acc;
    ctx.font = `700 24px ${font}`;
    ctx.fillText(handle || "@handle", textX, footY + 44);

    // Swipe cue on non-final slides
    if (i < slides.length - 1) {
      ctx.textAlign = "right";
      ctx.fillStyle = acc;
      ctx.font = `800 28px ${font}`;
      ctx.fillText("SWIPE →", W - pad, footY + 30);
      ctx.textAlign = "left";
    }
  }

  function renderSeamPreview() {
    const [W, H] = (brand.aspect || "1080x1350").split("x").map(Number);
    const scale = 380 / W;
    seamCanvas.width = 760;
    seamCanvas.height = Math.round(H * scale);
    const sctx = seamCanvas.getContext("2d");
    sctx.clearRect(0, 0, seamCanvas.width, seamCanvas.height);

    const off = document.createElement("canvas");
    drawSlideToCanvas(off, idx);
    sctx.drawImage(off, 0, 0, 380, seamCanvas.height);

    if (idx + 1 < slides.length) {
      drawSlideToCanvas(off, idx + 1);
      sctx.drawImage(off, 380, 0, 380, seamCanvas.height);
    } else {
      sctx.fillStyle = "#080d1a";
      sctx.fillRect(380, 0, 380, seamCanvas.height);
      sctx.fillStyle = "#94a3b8";
      sctx.font = "700 20px system-ui, sans-serif";
      sctx.textAlign = "center";
      sctx.fillText("FINAL SLIDE", 570, seamCanvas.height / 2);
      sctx.textAlign = "left";
    }

    // Subtle dashed seam line in center
    sctx.strokeStyle = "rgba(255,255,255,0.45)";
    sctx.lineWidth = 2;
    sctx.setLineDash([6, 6]);
    sctx.beginPath(); sctx.moveTo(380, 0); sctx.lineTo(380, seamCanvas.height); sctx.stroke();
    sctx.setLineDash([]);
  }

  function renderAllPreviews() {
    safeSave("carouselSlides", slides);
    safeSave("carouselBrand", brand);

    const s = slides[idx];
    root.querySelector("#sRole").value = s.role;
    root.querySelector("#sTitle").value = s.title;
    root.querySelector("#sBody").value = s.body;
    root.querySelector("#slideCounter").textContent = `Slide ${idx + 1} / ${slides.length}`;
    root.querySelector("#dimBadge").textContent = brand.aspect.replace("x", "×");
    root.querySelector("#cPadVal").textContent = `${brand.pad}px`;

    const words = (s.body || "").trim().split(/\s+/).filter(Boolean).length;
    const guard = root.querySelector("#wordGuard");
    guard.textContent = `${words} words ${words > 28 ? "(Trim for mobile)" : "(Crisp)"}`;
    guard.style.color = words > 28 ? "#fbbf24" : "#4ade80";

    drawSlideToCanvas(mainCanvas, idx);
    renderSeamPreview();
  }

  // --- SYNC BRAND KIT INPUTS & SAVED KITS ---
  function syncBrandInputs() {
    root.querySelector("#cBg").value = brand.bg;
    root.querySelector("#cText").value = brand.fg;
    root.querySelector("#cAcc").value = brand.acc;
    root.querySelector("#cFont").value = brand.font;
    root.querySelector("#cAuthor").value = brand.author;
    root.querySelector("#cBrand").value = brand.handle;
    root.querySelector("#cAspect").value = brand.aspect;
    root.querySelector("#cFlow").value = brand.flow;
    root.querySelector("#cPad").value = brand.pad;
  }

  function applyKit(kit) {
    brand = { ...brand, bg: kit.bg, fg: kit.fg, acc: kit.acc, font: kit.font, author: kit.author, handle: kit.handle, avatar: kit.avatar ?? brand.avatar };
    syncBrandInputs();
    loadAvatarFromDataUrl(brand.avatar, renderAllPreviews);
    showToast(`Applied Brand Kit: ${kit.name}`);
  }

  function renderKitsUI() {
    safeSave("carouselBrandKits", savedKits);
    const quick = root.querySelector("#quickKitBtns");
    const list = root.querySelector("#savedKitsList");
    quick.innerHTML = "";
    list.innerHTML = "";

    savedKits.forEach((kit, i) => {
      const qb = document.createElement("button");
      qb.className = "btn-outline btn-sm";
      qb.textContent = kit.name;
      qb.addEventListener("click", () => applyKit(kit));
      quick.appendChild(qb);

      const row = document.createElement("div");
      row.className = "list-item";
      const left = document.createElement("div");
      left.style.cssText = "display:flex;align-items:center;gap:8px;";
      [kit.bg, kit.fg, kit.acc].forEach((c) => {
        const dot = document.createElement("span");
        dot.style.cssText = `width:14px;height:14px;border-radius:99px;background:${c};border:1px solid #475569;display:inline-block;`;
        left.appendChild(dot);
      });
      const lbl = document.createElement("strong");
      lbl.textContent = `${kit.name} (${kit.handle})`;
      left.appendChild(lbl);

      const btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:6px;";
      const useBtn = document.createElement("button");
      useBtn.className = "btn-outline btn-sm"; useBtn.textContent = "Apply";
      useBtn.addEventListener("click", () => { applyKit(kit); switchSub("studio"); });
      btns.appendChild(useBtn);
      if (i >= BUILTIN_KITS.length) {
        const del = document.createElement("button");
        del.className = "btn-danger btn-sm"; del.textContent = "×";
        del.addEventListener("click", () => { savedKits.splice(i, 1); renderKitsUI(); });
        btns.appendChild(del);
      }
      row.append(left, btns);
      list.appendChild(row);
    });
  }

  // --- EVENT LISTENERS: STUDIO ---
  root.querySelector("#cAspect").addEventListener("change", (e) => { brand.aspect = e.target.value; renderAllPreviews(); });
  root.querySelector("#cFlow").addEventListener("change", (e) => { brand.flow = e.target.value; renderAllPreviews(); });
  root.querySelector("#cPad").addEventListener("input", (e) => { brand.pad = Number(e.target.value); renderAllPreviews(); });

  root.querySelector("#sRole").addEventListener("change", (e) => { slides[idx].role = e.target.value; renderAllPreviews(); });
  root.querySelector("#sTitle").addEventListener("input", (e) => { slides[idx].title = e.target.value; renderAllPreviews(); });
  root.querySelector("#sBody").addEventListener("input", (e) => { slides[idx].body = e.target.value; renderAllPreviews(); });

  root.querySelector("#sPreset").addEventListener("change", (e) => {
    const val = e.target.value;
    if (!val) return;
    const [kind, key] = val.split(":");
    const tpl = kind === "hook" ? HOOK_TEMPLATES[key] : CTA_TEMPLATES[key];
    if (tpl) {
      slides[idx].role = kind === "hook" ? "cover" : "cta";
      slides[idx].title = tpl.title;
      slides[idx].body = tpl.body;
      renderAllPreviews();
      showToast("Applied slide template");
    }
    e.target.value = "";
  });

  root.querySelector("#prevBtn").addEventListener("click", () => { idx = Math.max(0, idx - 1); renderAllPreviews(); });
  root.querySelector("#nextBtn").addEventListener("click", () => { idx = Math.min(slides.length - 1, idx + 1); renderAllPreviews(); });
  root.querySelector("#moveLBtn").addEventListener("click", () => {
    if (idx === 0) return;
    [slides[idx - 1], slides[idx]] = [slides[idx], slides[idx - 1]];
    idx--; renderAllPreviews();
  });
  root.querySelector("#moveRBtn").addEventListener("click", () => {
    if (idx >= slides.length - 1) return;
    [slides[idx + 1], slides[idx]] = [slides[idx], slides[idx + 1]];
    idx++; renderAllPreviews();
  });
  root.querySelector("#addBtn").addEventListener("click", () => {
    slides.splice(idx + 1, 0, { role: "content", title: `${idx + 2}. New Key Insight`, body: "Add one clear, scannable point under 25 words." });
    idx++; renderAllPreviews();
  });
  root.querySelector("#dupBtn").addEventListener("click", () => {
    slides.splice(idx + 1, 0, { ...slides[idx] });
    idx++; renderAllPreviews();
  });
  root.querySelector("#delBtn").addEventListener("click", () => {
    if (slides.length <= 1) return;
    slides.splice(idx, 1);
    idx = Math.max(0, idx - 1);
    renderAllPreviews();
  });

  // --- EXPORTS (PDF, Single PNG, Batch PNGs, Batch JPGs) ---
  root.querySelector("#exportPdfBtn").addEventListener("click", async () => {
    if (!window.jspdf) { showToast("PDF engine offline — use PNG/JPG export."); return; }
    const btn = root.querySelector("#exportPdfBtn");
    const st = root.querySelector("#cStatus");
    btn.disabled = true;
    const [W, H] = brand.aspect.split("x").map(Number);
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: W === H ? "l" : "p", unit: "px", format: [W, H], hotfixes: ["px_scaling"] });
    const off = document.createElement("canvas");

    for (let i = 0; i < slides.length; i++) {
      st.textContent = `Rendering LinkedIn PDF slide ${i + 1} / ${slides.length}...`;
      await new Promise((r) => setTimeout(r, 0));
      if (i > 0) pdf.addPage([W, H], W === H ? "l" : "p");
      drawSlideToCanvas(off, i);
      pdf.addImage(off.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, W, H);
    }
    const fname = `${sanitizeFilename(slides[0].title, "linkedin-carousel")}.pdf`;
    pdf.save(fname);
    st.textContent = `Exported ${fname} (${slides.length} slides, ${W}×${H}, zero watermarks).`;
    btn.disabled = false;
    showToast("LinkedIn PDF exported!");
  });

  root.querySelector("#exportPngBtn").addEventListener("click", () => {
    drawSlideToCanvas(mainCanvas, idx);
    const a = document.createElement("a");
    a.href = mainCanvas.toDataURL("image/png");
    a.download = `slide-${String(idx + 1).padStart(2, "0")}.png`;
    a.click();
    showToast(`Saved slide-${String(idx + 1).padStart(2, "0")}.png`);
  });

  async function exportAllImages(format) {
    const st = root.querySelector("#cStatus");
    const off = document.createElement("canvas");
    const mime = format === "jpg" ? "image/jpeg" : "image/png";
    const base = sanitizeFilename(slides[0].title, "carousel");
    showToast(`Downloading ${slides.length} ${format.toUpperCase()} slides...`);
    for (let i = 0; i < slides.length; i++) {
      st.textContent = `Exporting slide ${i + 1} / ${slides.length} (${format.toUpperCase()})...`;
      drawSlideToCanvas(off, i);
      const a = document.createElement("a");
      a.href = format === "jpg" ? off.toDataURL(mime, 0.92) : off.toDataURL(mime);
      a.download = `${base}-slide-${String(i + 1).padStart(2, "0")}.${format}`;
      a.click();
      await new Promise((r) => setTimeout(r, 260));
    }
    st.textContent = `Exported all ${slides.length} slides as ${format.toUpperCase()} (ready for Instagram/TikTok).`;
  }

  root.querySelector("#exportAllPngBtn").addEventListener("click", () => exportAllImages("png"));
  root.querySelector("#exportAllJpgBtn").addEventListener("click", () => exportAllImages("jpg"));

  // --- EVENT LISTENERS: TEXT-TO-CAROUSEL GENERATOR ---
  root.querySelectorAll(".sample-txt-btn").forEach((b) =>
    b.addEventListener("click", () => { root.querySelector("#genRawInput").value = TOPIC_SAMPLES[b.dataset.s]; })
  );

  root.querySelector("#runGenBtn").addEventListener("click", () => {
    const raw = root.querySelector("#genRawInput").value;
    const count = Number(root.querySelector("#genCount").value) || 7;
    const generated = generateSlidesFromRawText(raw, count, root.querySelector("#genHook").value, root.querySelector("#genCta").value);
    if (!generated) { showToast("Enter a topic or paste text first."); return; }
    slides = generated;
    idx = 0;
    switchSub("studio");
    showToast(`Generated ${slides.length}-slide carousel!`);
  });

  root.querySelector("#bulkBtn").addEventListener("click", () => {
    const lines = root.querySelector("#bulkInput").value.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { showToast("Paste at least one 'Headline | Body' line."); return; }
    slides = lines.map((l, i, arr) => {
      const [t, ...rest] = l.split("|");
      return {
        role: i === 0 ? "cover" : i === arr.length - 1 ? "cta" : "content",
        title: (t || "Headline").trim(),
        body: rest.join("|").trim() || ""
      };
    });
    idx = 0;
    switchSub("studio");
    showToast(`Imported ${slides.length} slides`);
  });

  // --- EVENT LISTENERS: BRAND KIT ---
  [["cBg", "bg"], ["cText", "fg"], ["cAcc", "acc"], ["cFont", "font"], ["cAuthor", "author"], ["cBrand", "handle"]].forEach(([id, key]) => {
    root.querySelector(`#${id}`).addEventListener("input", (e) => {
      brand[key] = e.target.value;
      renderAllPreviews();
    });
  });

  root.querySelector("#cAvatar").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Compress avatar to 180x180 square so it saves cleanly inside localStorage
        const c = document.createElement("canvas");
        c.width = 180; c.height = 180;
        const ctx = c.getContext("2d");
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 180, 180);
        brand.avatar = c.toDataURL("image/png");
        loadAvatarFromDataUrl(brand.avatar, () => { renderAllPreviews(); showToast("Profile photo saved to Brand Kit"); });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  root.querySelector("#clearAvatarBtn").addEventListener("click", () => {
    brand.avatar = "";
    avatarImg = null;
    root.querySelector("#cAvatar").value = "";
    renderAllPreviews();
    showToast("Profile photo removed");
  });

  root.querySelector("#saveKitBtn").addEventListener("click", () => {
    const name = root.querySelector("#kitNameInput").value.trim();
    if (!name) { showToast("Enter a kit name first."); return; }
    savedKits.push({
      id: "kit_" + Date.now(), name,
      bg: brand.bg, fg: brand.fg, acc: brand.acc,
      font: brand.font, author: brand.author, handle: brand.handle, avatar: brand.avatar
    });
    root.querySelector("#kitNameInput").value = "";
    renderKitsUI();
    showToast(`Saved "${name}" to One-Click Brand Kits`);
  });

  // Initialize
  syncBrandInputs();
  renderKitsUI();
  loadAvatarFromDataUrl(brand.avatar, () => {
    renderAllPreviews();
    switchSub(activeSub);
  });
}





