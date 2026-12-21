import { copyText, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=14";

const STOP = new Set([
  "the","and","for","with","that","this","from","your","will","have","are","you","our","not","but","can",
  "their","about","into","more","work","team","role","years","experience","skills","ability","using","strong",
  "must","plus","preferred","including","within","across","looking","seeking","join","help","make","build"
]);

const TEMPLATES = {
  PAS: `Most B2B pages waste 5 hours a week posting updates nobody reads.\n\nThe result? Zero inbound DMs and flat reach.\n\nHere is the 3-step system we use to batch a month of LinkedIn posts in 90 minutes:\n1. Rotate across 4 content pillars\n2. Write hooks under 140 characters\n3. Ship 4:5 PDF carousels with one idea per slide\n\nWhich step slows your team down most?`,
  BAB: `60 days ago, this company page averaged 120 impressions per post.\n\nToday, every carousel pulls 3,000+ views and weekly client inquiries.\n\nThe bridge wasn't paid ads—it was rewriting the first 2 lines and locking in a repeatable visual template.\n\nComment "SYSTEM" and I'll share the exact breakdown.`,
  HOWTO: `How to pass ATS resume filters in 3 minutes:\n\n1. Paste the target job description into a keyword scanner\n2. Mirror exact hard skills (e.g., C++, GA4, SQL) naturally\n3. Rewrite every duty with the X-Y-Z impact formula\n\nSave this before your next application.`,
  CONTRARIAN: `Unpopular opinion: Posting daily on LinkedIn will NOT grow a company page.\n\nConsistency only multiplies what already resonates.\n\nPost 3 sharp frameworks a week + have team members comment within 30 minutes.\n\nQuality distribution beats daily noise every time.`
};

const LINKEDIN_CHECKLIST = [
  { id: "headline", title: "Keyword-Rich Headline", desc: "Lists role + core specialties/tools + outcome (not just a bare job title)." },
  { id: "photo", title: "Clear, Approachable Photo & Banner", desc: "High-res, well-lit headshot on a simple background + custom banner showing niche/contact info." },
  { id: "about", title: "Benefit-Driven 'About' Section", desc: "Short, scannable story explaining who you help, measurable results, and a clear CTA." },
  { id: "featured", title: "Proof of Work (Featured Section)", desc: "Best posts, case studies, portfolio links, or project demos pinned at the top." },
  { id: "metrics", title: "Metrics-Backed Experience", desc: "Bullets focus on measurable outcomes ('Increased ROAS by 3x') instead of daily duties." },
  { id: "skills", title: "Active Engagement & 15–20 Skills", desc: "At least 15–20 relevant skills pinned at the top, backed by recent industry posts or comments." }
];

const WEAK_TO_STRONG = {
  "Managed social media": {
    x: "Grew organic LinkedIn & Instagram reach",
    y: "3x ROAS and 42% higher engagement in 90 days",
    z: "launching a 4-pillar carousel system and UTM-tracked conversion funnels"
  },
  "Built websites": {
    x: "Engineered responsive full-stack web applications",
    y: "40% faster page load times and 99.9% uptime",
    z: "building modular JavaScript, PHP/Laravel, and MySQL architectures"
  },
  "Generated leads": {
    x: "Sourced and qualified B2B sales pipeline",
    y: "20+ verified leads per week with 35% reply rate",
    z: "auditing niche prospects and automating weekly CRM lead tracking sheets"
  },
  "Handled customer support": {
    x: "Reduced average client response time",
    y: "from 4 hours to under 15 minutes",
    z: "creating structured FAQ playbooks and WhatsApp/email triage workflows"
  }
};

const DEFAULT_RESUME = {
  name: "Brandon Ochieng",
  contact: "Nairobi, Kenya | email@example.com | linkedin.com/in/yourprofile | github.com/Brandon7-j",
  targetRole: "Digital Marketing & Full-Stack Specialist",
  font: "Arial",
  summary: "Results-driven developer and digital marketer helping businesses scale inbound leads, automate workflows, and ship clean web tools. Focused on measurable growth across SEO, GA4, LinkedIn content systems, and modern web applications.",
  skills: "JavaScript (ES Modules), PHP, Laravel, MySQL, Python, SEO, GA4, Meta Ads, Google Ads, LinkedIn Lead Generation, Canva Systems, Git/GitHub",
  projects: "Creator & Marketing OS | Built a zero-cost 4-in-1 browser suite (ATS Resume Generator, 1080x1350 Carousel PDF Studio, WCAG Brand Auditor, UTM/ROI Suite) deployed on GitHub Pages.\nLocal Business SEO Audits | Audited incomplete Google Business Profiles to help local businesses boost map visibility and call inquiries.",
  experience: "Marketing & Lead Generation Coordinator | Kazzy Grid (2026 – Present)\n- Sourced and tracked 9–20 qualified B2B leads per week using structured CRM spreadsheets.\n- Built LinkedIn company post frameworks and weekly performance reporting workflows.",
  education: "Diploma in Business Information Technology (DBIT) | Strathmore University (2026 – Present)\n- Coursework: Web Application Development, Data Structures & Algorithms (C++), Computer Networks & Security."
};

const DEFAULT_ORDER = ["summary", "skills", "projects", "experience", "education"];
const SECTION_LABELS = {
  summary: "Professional Summary",
  skills: "Core Skills & Tools",
  projects: "Key Projects & Proof of Work",
  experience: "Experience",
  education: "Education"
};

function escapeHtml(str) {
  return (str || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function tokenizeTerms(raw) {
  const cleaned = (raw || "").toLowerCase();
  const matches = cleaned.match(/(?:^|[\s,;/()\[\]])([a-z0-9][a-z0-9+#.-]{1,})(?=$|[\s,;/()\[\]:!?])/g) || [];
  const words = matches
    .map((m) => m.replace(/^[\s,;/()\[\]]+/, "").replace(/[.-]+$/, ""))
    .filter((w) => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w));

  const unigrams = [...new Set(words)];
  const bigrams = [];
  for (let i = 0; i < words.length - 1; i++) {
    const pair = `${words[i]} ${words[i + 1]}`;
    if (words[i] !== words[i + 1]) bigrams.push(pair);
  }
  return { unigrams, bigrams: [...new Set(bigrams)] };
}

function splitAtCutoff(text, maxChars) {
  const chars = [...text];
  let newlineCount = 0;
  let cutIndex = chars.length;
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === "\n") newlineCount++;
    if (i >= maxChars || newlineCount >= 3) { cutIndex = i; break; }
  }
  return {
    head: chars.slice(0, cutIndex).join(""),
    tail: chars.slice(cutIndex).join(""),
    cutByLine: newlineCount >= 3 && cutIndex < maxChars
  };
}

export function renderResumeLinkedin(root) {
  let activeSub = safeLoad("rlSubTab", "resumeGen");
  let resume = { ...DEFAULT_RESUME, ...safeLoad("resumeData", {}) };
  let order = safeLoad("resumeOrder", DEFAULT_ORDER);
  if (!Array.isArray(order) || order.length !== DEFAULT_ORDER.length) order = [...DEFAULT_ORDER];
  const profileAudit = safeLoad("liProfileAudit", {});
  let calendar = safeLoad("liCalendar", [
    { id: 1, title: "3-Step Client Onboarding Carousel", pillar: "How-To", status: "Draft" },
    { id: 2, title: "Why Daily Posting Fails Without Hooks", pillar: "Contrarian", status: "Ready" }
  ]);

  root.innerHTML = `
    <h2 class="page-title">1. Resume Generator & LinkedIn Optimization Suite</h2>
    <p class="page-sub">Built around one goal: helping recruiters and ATS software spot your value in under 10 seconds.</p>

    <div class="subtabs" id="rlTabs">
      <button class="subtab-btn" data-sub="resumeGen">ATS Resume Generator (PDF/Word)</button>
      <button class="subtab-btn" data-sub="atsTools">ATS Scanner & Bullet Rewriter</button>
      <button class="subtab-btn" data-sub="liProfile">LinkedIn Profile Optimizer</button>
      <button class="subtab-btn" data-sub="liPosts">Post Architect & Planner</button>
    </div>

    <!-- SUBTAB 1: ATS RESUME GENERATOR -->
    <div class="subpanel" data-panel="resumeGen">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Personal Details & ATS Font</h3>
            <div class="row">
              <div style="flex:1;"><label>Full Name</label><input id="rName" /></div>
              <div style="flex:1;"><label>Target Headline / Role</label><input id="rRole" /></div>
            </div>
            <label>Contact Line (Location | Email | LinkedIn | Portfolio/GitHub)</label>
            <input id="rContact" />
            <label>ATS-Safe Font (Single-Column, Zero Tables/Watermarks)</label>
            <select id="rFont">
              <option value="Arial">Arial (Universal ATS Standard)</option>
              <option value="Calibri">Calibri / Clean Sans</option>
              <option value="Georgia">Georgia (Executive Serif)</option>
            </select>
          </div>

          <div class="card">
            <h3>Customizable Section Order</h3>
            <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Early in your career? Move <strong>Skills</strong> or <strong>Projects</strong> above Experience.</p>
            <div id="orderList"></div>
          </div>

          <div class="card">
            <h3>Resume Sections (Use "- " for Metrics-Backed Bullets)</h3>
            <label>Professional Summary</label>
            <textarea id="rSummary"></textarea>
            <label>Core Skills & Tools (Comma-separated for ATS parsing)</label>
            <textarea id="rSkills" style="min-height:66px;"></textarea>
            <label>Key Projects & Proof of Work (1 per line or "- " bullets)</label>
            <textarea id="rProjects"></textarea>
            <label>Experience (Role | Company (Dates), then "- " bullets)</label>
            <textarea id="rExperience" style="min-height:110px;"></textarea>
            <label>Education</label>
            <textarea id="rEducation" style="min-height:70px;"></textarea>

            <div class="row" style="margin-top:14px;">
              <button id="expResumePdf">Download Clean ATS PDF</button>
              <button id="expResumeDoc" class="btn-outline">Download Word (.doc)</button>
              <button id="sendToAtsBtn" class="btn-outline">Scan Against Job Desc →</button>
            </div>
          </div>
        </div>

        <div class="card" style="position:sticky;top:20px;">
          <h3>Live Single-Column ATS Preview <span class="pill pill-ok">100% ATS-Safe</span></h3>
          <div id="resumePreview" class="ats-paper"></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: ATS SCANNER, BULLET REWRITER & BENCHMARK TOOLS -->
    <div class="subpanel" data-panel="atsTools">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Job-Description Keyword Matcher</h3>
            <label>Target Job Description</label>
            <textarea id="jdInput" placeholder="Paste job posting here (supports C++, C#, AI, UI/UX, GA4, Meta Ads)..."></textarea>
            <label>Your Resume Text</label>
            <textarea id="resInput" placeholder="Paste resume text or click 'Load Generated Resume' below..."></textarea>
            <div class="row">
              <button id="scanBtn">Scan Keyword Match</button>
              <button id="loadGenResBtn" class="btn-outline">Load Generated Resume</button>
              <button id="sampleAtsBtn" class="btn-outline">Load Sample</button>
            </div>
            <div class="progress-bar"><div class="progress-fill" id="atsBar"></div></div>
            <div id="atsOut" style="margin-top:12px;"></div>
          </div>
        </div>

        <div>
          <div class="card">
            <h3>Weak Duty → Metrics-Backed Bullet Rewriter</h3>
            <label>Select a Weak Duty to Upgrade (Instant Inspiration)</label>
            <select id="weakSelect">
              <option value="">-- Pick a common weak duty --</option>
              ${Object.keys(WEAK_TO_STRONG).map((k) => `<option value="${k}">"${k}" → Strong Action + Metrics</option>`).join("")}
            </select>
            <label>Accomplished [X] (Strong Action Verb + Outcome)</label>
            <input id="xyzX" value="Increased qualified B2B LinkedIn leads" />
            <label>As measured by [Y] (Concrete Number / % / Timeframe)</label>
            <input id="xyzY" value="38% within 60 days" />
            <label>By doing [Z] (Specific Tool / Strategy)</label>
            <input id="xyzZ" value="implementing a 4-pillar carousel calendar and UTM tracking" />
            <div id="xyzOut" class="list-item" style="margin-top:12px;"></div>
            <div class="row">
              <button id="copyXyzBtn">Copy Bullet</button>
              <button id="appendBulletBtn" class="btn-outline">+ Add to My Resume Experience</button>
            </div>
          </div>

          <div class="card">
            <h3>What Makes a Top-Tier Resume Generator & Free Benchmarks</h3>
            <div class="list-item"><span><strong>5 Essentials:</strong> Single-column ATS layout, action-verb bullets, JD keyword matching, clean watermark-free PDF/DOCX, reorderable sections.</span></div>
            <div class="list-item"><span><strong>Teal Resume Builder:</strong> Best for matching resume keywords directly against job postings.</span></div>
            <div class="list-item"><span><strong>FlowCV:</strong> Sleek, ATS-compliant templates with a generous free tier and clean PDFs.</span></div>
            <div class="list-item"><span><strong>Canva Resume Templates:</strong> Use simple, text-only templates—avoid heavy graphics or multi-column tables.</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: LINKEDIN PROFILE OPTIMIZER -->
    <div class="subpanel" data-panel="liProfile">
      <div class="grid-2">
        <div class="card">
          <h3>10-Second LinkedIn Profile Readiness Audit</h3>
          <div class="progress-bar"><div class="progress-fill" id="liAuditBar"></div></div>
          <p id="liAuditTxt" style="font-size:0.84rem;color:var(--muted);margin:8px 0 12px;"></p>
          <div id="liAuditList"></div>
        </div>

        <div>
          <div class="card">
            <h3>Keyword-Rich LinkedIn Headline Generator</h3>
            <label>Primary Role / Title</label>
            <input id="hlRole" value="Digital Marketing Specialist" />
            <label>Core Specialties & Tools (3–4 searchable keywords)</label>
            <input id="hlTools" value="Meta Ads, Google Ads, SEO & GA4" />
            <label>Value / Outcome Statement</label>
            <input id="hlValue" value="Helping Brands Scale Predictable Leads" />
            <div id="hlOut" class="list-item" style="margin-top:12px;font-weight:700;"></div>
            <div class="row">
              <button id="copyHlBtn">Copy Headline</button>
              <span id="hlChars" style="font-size:0.8rem;color:var(--muted);"></span>
            </div>
          </div>

          <div class="card">
            <h3>Benefit-Driven "About" Section Builder</h3>
            <label>Who You Help & Main Problem Solved</label>
            <input id="abWho" value="B2B founders and growing local businesses struggling to turn views into leads" />
            <label>Measurable Proof / Results (2–3 concrete wins)</label>
            <textarea id="abProof" style="min-height:70px;">• Increased qualified LinkedIn leads by 35%+ using structured carousels
• Built zero-cost marketing & automation web tools for faster client delivery</textarea>
            <label>Core Skills / Tech Stack</label>
            <input id="abSkills" value="SEO, GA4, Meta Ads, LinkedIn Strategy, JavaScript, PHP/Laravel" />
            <label>Call-to-Action (CTA)</label>
            <input id="abCta" value="DM me 'AUDIT' or check my Featured section to see live tools and case studies." />
            <label>Generated Scannable "About" Section</label>
            <textarea id="abOut" style="min-height:135px;"></textarea>
            <div class="row"><button id="copyAbBtn">Copy "About" Section</button></div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 4: LINKEDIN POST ARCHITECT & PLANNER -->
    <div class="subpanel" data-panel="liPosts">
      <div class="grid-2">
        <div class="card">
          <h3>LinkedIn Post Architect & True Cutoff Preview</h3>
          <div class="row">
            <button class="btn-outline btn-sm tpl-btn" data-tpl="PAS">PAS</button>
            <button class="btn-outline btn-sm tpl-btn" data-tpl="BAB">Before-After</button>
            <button class="btn-outline btn-sm tpl-btn" data-tpl="HOWTO">How-To</button>
            <button class="btn-outline btn-sm tpl-btn" data-tpl="CONTRARIAN">Contrarian</button>
          </div>
          <div class="row">
            <select id="postMode" style="flex:1;">
              <option value="140">PDF Carousel / Media Cutoff (140 chars / 3 lines)</option>
              <option value="210">Text-Only Post Cutoff (210 chars / 3 lines)</option>
            </select>
            <select id="deviceMode" style="width:140px;">
              <option value="360px">Mobile View</option>
              <option value="100%">Desktop View</option>
            </select>
          </div>
          <label>Post Copy (XSS-Safe Live Preview)</label>
          <textarea id="liInput" style="min-height:160px;"></textarea>
          <div class="row">
            <button id="copyLiBtn">Copy Post</button>
            <span id="liMeta" style="color:var(--muted);font-size:0.8rem;"></span>
          </div>
          <label>Feed Preview (Exact "...see more" Fold)</label>
          <div id="liPreview" class="preview-box"></div>
        </div>

        <div class="card">
          <h3>Weekly 4-Pillar Content Planner</h3>
          <div class="row">
            <input id="calTitle" placeholder="Post idea or client topic..." style="flex:2;" />
            <select id="calPillar" style="flex:1;">
              <option>How-To</option>
              <option>Contrarian</option>
              <option>Behind-the-Scenes</option>
              <option>Case Study</option>
            </select>
            <button id="calAddBtn">+ Add</button>
          </div>
          <div id="calList" style="margin-top:10px;"></div>
        </div>
      </div>
    </div>
  `;

  // --- SUBTAB ROUTING ---
  function switchSub(name) {
    activeSub = name;
    safeSave("rlSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  // --- SUBTAB 1: ATS RESUME GENERATOR ---
  const mapFields = [
    ["rName", "name"], ["rRole", "targetRole"], ["rContact", "contact"], ["rFont", "font"],
    ["rSummary", "summary"], ["rSkills", "skills"], ["rProjects", "projects"],
    ["rExperience", "experience"], ["rEducation", "education"]
  ];
  mapFields.forEach(([id, key]) => { root.querySelector(`#${id}`).value = resume[key] || ""; });

  function getResumePlainText() {
    const parts = [resume.name, resume.targetRole, resume.contact];
    order.forEach((sec) => {
      if (resume[sec]?.trim()) parts.push(`\n${SECTION_LABELS[sec].toUpperCase()}\n${resume[sec]}`);
    });
    return parts.join("\n");
  }

  function renderResumePreview() {
    safeSave("resumeData", resume);
    safeSave("resumeOrder", order);
    const paper = root.querySelector("#resumePreview");
    paper.innerHTML = "";
    const fontStack = resume.font === "Georgia" ? "Georgia, serif" : resume.font === "Calibri" ? "Calibri, 'Segoe UI', Arial, sans-serif" : "Arial, Helvetica, sans-serif";
    paper.style.fontFamily = fontStack;

    const h4 = document.createElement("h4");
    h4.textContent = resume.name || "Your Name";
    const sub = document.createElement("div");
    sub.style.cssText = "font-weight:700;color:#1e293b;font-size:0.95rem;";
    sub.textContent = resume.targetRole || "";
    const contact = document.createElement("div");
    contact.style.cssText = "color:#475569;font-size:0.78rem;margin-bottom:8px;";
    contact.textContent = resume.contact || "";
    paper.append(h4, sub, contact);

    order.forEach((secKey) => {
      const val = (resume[secKey] || "").trim();
      if (!val) return;
      const heading = document.createElement("div");
      heading.className = "ats-sec-title";
      heading.textContent = SECTION_LABELS[secKey];
      paper.appendChild(heading);

      const lines = val.split("\n").map((l) => l.trim()).filter(Boolean);
      let ul = null;
      lines.forEach((line) => {
        if (/^[-•*]/.test(line)) {
          if (!ul) { ul = document.createElement("ul"); paper.appendChild(ul); }
          const li = document.createElement("li");
          li.textContent = line.replace(/^[-•*]\s*/, "");
          ul.appendChild(li);
        } else {
          ul = null;
          const p = document.createElement("p");
          p.style.marginBottom = "4px";
          if (line.includes("|") && (secKey === "experience" || secKey === "projects" || secKey === "education")) {
            p.style.fontWeight = "700";
          }
          p.textContent = line;
          paper.appendChild(p);
        }
      });
    });
  }

  function renderOrderControls() {
    const box = root.querySelector("#orderList");
    box.innerHTML = "";
    order.forEach((secKey, idx) => {
      const row = document.createElement("div");
      row.className = "list-item";
      const lbl = document.createElement("span");
      lbl.textContent = `${idx + 1}. ${SECTION_LABELS[secKey]}`;
      const btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:5px;";
      const up = document.createElement("button");
      up.className = "btn-outline btn-sm"; up.textContent = "↑"; up.disabled = idx === 0;
      up.addEventListener("click", () => { [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]]; renderOrderControls(); renderResumePreview(); });
      const dn = document.createElement("button");
      dn.className = "btn-outline btn-sm"; dn.textContent = "↓"; dn.disabled = idx === order.length - 1;
      dn.addEventListener("click", () => { [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]]; renderOrderControls(); renderResumePreview(); });
      btns.append(up, dn);
      row.append(lbl, btns);
      box.appendChild(row);
    });
  }

  mapFields.forEach(([id, key]) => {
    root.querySelector(`#${id}`).addEventListener("input", (e) => {
      resume[key] = e.target.value;
      renderResumePreview();
    });
  });

  // Clean Selectable-Text ATS PDF Export (No tables, no images, no watermarks)
  root.querySelector("#expResumePdf").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline — use Word (.doc) export."); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const fontName = resume.font === "Georgia" ? "times" : "helvetica";
    const margin = 46;
    const maxW = 595 - margin * 2;
    let y = 52;

    const checkPage = (needed = 18) => {
      if (y + needed > 790) { doc.addPage(); y = 50; }
    };

    doc.setFont(fontName, "bold");
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42);
    doc.text(resume.name || "Resume", margin, y);
    y += 18;

    if (resume.targetRole) {
      doc.setFont(fontName, "bold");
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      doc.text(resume.targetRole, margin, y);
      y += 15;
    }

    if (resume.contact) {
      doc.setFont(fontName, "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      const cLines = doc.splitTextToSize(resume.contact, maxW);
      doc.text(cLines, margin, y);
      y += cLines.length * 13 + 6;
    }

    order.forEach((secKey) => {
      const val = (resume[secKey] || "").trim();
      if (!val) return;
      checkPage(34);
      y += 6;
      doc.setFont(fontName, "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(SECTION_LABELS[secKey].toUpperCase(), margin, y);
      y += 4;
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(0.9);
      doc.line(margin, y, 595 - margin, y);
      y += 14;

      val.split("\n").map((l) => l.trim()).filter(Boolean).forEach((line) => {
        const isBullet = /^[-•*]/.test(line);
        const isHeader = !isBullet && line.includes("|") && ["experience", "projects", "education"].includes(secKey);
        const cleanText = isBullet ? "•  " + line.replace(/^[-•*]\s*/, "") : line;
        const x = isBullet ? margin + 10 : margin;
        const w = isBullet ? maxW - 10 : maxW;

        doc.setFont(fontName, isHeader ? "bold" : "normal");
        doc.setFontSize(10);
        doc.setTextColor(17, 24, 39);
        const wrapped = doc.splitTextToSize(cleanText, w);
        checkPage(wrapped.length * 14);
        doc.text(wrapped, x, y);
        y += wrapped.length * 14 + (isHeader ? 2 : 3);
      });
    });

    const fname = `${sanitizeFilename(resume.name, "ats-resume")}-resume.pdf`;
    doc.save(fname);
    showToast(`Downloaded clean ATS PDF: ${fname}`);
  });

  // Editable Word (.doc) Export (Single-Column, Zero Watermarks)
  root.querySelector("#expResumeDoc").addEventListener("click", () => {
    const fontCss = resume.font === "Georgia" ? "Georgia, serif" : `${resume.font}, Arial, sans-serif`;
    let sectionsHtml = "";
    order.forEach((secKey) => {
      const val = (resume[secKey] || "").trim();
      if (!val) return;
      sectionsHtml += `<h3 style="font-size:11pt;text-transform:uppercase;border-bottom:1px solid #000;padding-bottom:2px;margin:14pt 0 6pt;">${escapeHtml(SECTION_LABELS[secKey])}</h3>`;
      const lines = val.split("\n").map((l) => l.trim()).filter(Boolean);
      let inUl = false;
      lines.forEach((line) => {
        if (/^[-•*]/.test(line)) {
          if (!inUl) { sectionsHtml += `<ul style="margin:2pt 0 6pt 18pt;padding:0;">`; inUl = true; }
          sectionsHtml += `<li style="margin-bottom:3pt;">${escapeHtml(line.replace(/^[-•*]\s*/, ""))}</li>`;
        } else {
          if (inUl) { sectionsHtml += `</ul>`; inUl = false; }
          const bold = line.includes("|") && ["experience", "projects", "education"].includes(secKey);
          sectionsHtml += `<p style="margin:0 0 4pt;${bold ? "font-weight:bold;" : ""}">${escapeHtml(line)}</p>`;
        }
      });
      if (inUl) sectionsHtml += `</ul>`;
    });

    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${escapeHtml(resume.name)} Resume</title></head>
      <body style="font-family:${fontCss};font-size:10.5pt;color:#111;line-height:1.4;">
        <h1 style="margin:0;font-size:18pt;">${escapeHtml(resume.name)}</h1>
        <p style="margin:2pt 0;font-weight:bold;color:#333;">${escapeHtml(resume.targetRole)}</p>
        <p style="margin:0 0 10pt;font-size:9.5pt;color:#555;">${escapeHtml(resume.contact)}</p>
        ${sectionsHtml}
      </body></html>`;

    const blob = new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${sanitizeFilename(resume.name, "ats-resume")}-resume.doc`;
    a.click();
    showToast("Downloaded editable Word (.doc) resume");
  });

  root.querySelector("#sendToAtsBtn").addEventListener("click", () => {
    root.querySelector("#resInput").value = getResumePlainText();
    switchSub("atsTools");
    showToast("Loaded your generated resume into ATS Scanner");
  });

  // --- SUBTAB 2: ATS SCANNER & BULLET REWRITER ---
  function runAts() {
    const jd = tokenizeTerms(root.querySelector("#jdInput").value);
    const res = tokenizeTerms(root.querySelector("#resInput").value);
    const out = root.querySelector("#atsOut");
    out.innerHTML = "";
    if (!jd.unigrams.length) { showToast("Paste a job description first."); return; }

    const resSet = new Set(res.unigrams);
    const matched = jd.unigrams.filter((w) => resSet.has(w));
    const missing = jd.unigrams.filter((w) => !resSet.has(w)).slice(0, 24);
    const resBi = new Set(res.bigrams);
    const matchedBi = jd.bigrams.filter((b) => resBi.has(b)).slice(0, 8);
    const pct = Math.round((matched.length / jd.unigrams.length) * 100);

    const bar = root.querySelector("#atsBar");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 70 ? "#22c55e" : pct >= 45 ? "#f59e0b" : "#ef4444";

    const scoreEl = document.createElement("p");
    scoreEl.innerHTML = `<strong>ATS Match Score: ${pct}%</strong> (${matched.length}/${jd.unigrams.length} key terms)`;
    out.appendChild(scoreEl);

    const addGroup = (label, list, cls) => {
      const wrap = document.createElement("div");
      wrap.style.marginTop = "8px";
      const title = document.createElement("strong");
      title.style.fontSize = "0.82rem";
      title.textContent = label;
      wrap.append(title, document.createElement("br"));
      if (!list.length) {
        const none = document.createElement("span");
        none.className = "pill pill-ok";
        none.textContent = "None missing";
        wrap.appendChild(none);
      } else {
        list.forEach((item) => {
          const span = document.createElement("span");
          span.className = `pill ${cls}`;
          span.textContent = item;
          wrap.appendChild(span);
        });
      }
      out.appendChild(wrap);
    };

    addGroup("Missing Keywords (Weave Into Skills/Experience):", missing, "pill-miss");
    addGroup("Matched Keywords:", matched.slice(0, 18), "pill-ok");
    if (matchedBi.length) addGroup("Matched Multi-Word Phrases:", matchedBi, "pill-ok");
  }

  root.querySelector("#scanBtn").addEventListener("click", runAts);
  root.querySelector("#loadGenResBtn").addEventListener("click", () => {
    root.querySelector("#resInput").value = getResumePlainText();
    showToast("Loaded your generated resume");
  });
  root.querySelector("#sampleAtsBtn").addEventListener("click", () => {
    root.querySelector("#jdInput").value = "Seeking a Digital Marketing Specialist skilled in Meta Ads, Google Ads, SEO, GA4, UI/UX, Canva, JavaScript, LinkedIn Lead Generation, and Conversion Rate Optimization.";
    root.querySelector("#resInput").value = getResumePlainText();
    runAts();
  });

  const updateXyz = () => {
    const x = root.querySelector("#xyzX").value.trim();
    const y = root.querySelector("#xyzY").value.trim();
    const z = root.querySelector("#xyzZ").value.trim();
    root.querySelector("#xyzOut").textContent = `- ${x || "[Outcome]"} (${y || "[Metric]"}) by ${z || "[Action]"}.`;
  };
  root.querySelector("#weakSelect").addEventListener("change", (e) => {
    const preset = WEAK_TO_STRONG[e.target.value];
    if (!preset) return;
    root.querySelector("#xyzX").value = preset.x;
    root.querySelector("#xyzY").value = preset.y;
    root.querySelector("#xyzZ").value = preset.z;
    updateXyz();
  });
  ["xyzX", "xyzY", "xyzZ"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateXyz));
  root.querySelector("#copyXyzBtn").addEventListener("click", () => copyText(root.querySelector("#xyzOut").textContent, "Metrics-backed bullet copied"));
  root.querySelector("#appendBulletBtn").addEventListener("click", () => {
    const bullet = root.querySelector("#xyzOut").textContent;
    resume.experience = (resume.experience ? resume.experience.trim() + "\n" : "") + bullet;
    root.querySelector("#rExperience").value = resume.experience;
    renderResumePreview();
    showToast("Bullet added to your Resume Experience!");
  });

  // --- SUBTAB 3: LINKEDIN PROFILE OPTIMIZER ---
  function renderProfileAudit() {
    safeSave("liProfileAudit", profileAudit);
    const box = root.querySelector("#liAuditList");
    box.innerHTML = "";
    let done = 0;
    LINKEDIN_CHECKLIST.forEach((item) => {
      if (profileAudit[item.id]) done++;
      const row = document.createElement("label");
      row.className = "list-item";
      row.style.cssText = "cursor:pointer;justify-content:flex-start;align-items:flex-start;color:var(--text);margin-top:8px;";
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.style.cssText = "width:auto;margin-top:4px;"; cb.checked = Boolean(profileAudit[item.id]);
      cb.addEventListener("change", () => { profileAudit[item.id] = cb.checked; renderProfileAudit(); });
      const textWrap = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = item.title;
      const small = document.createElement("div");
      small.style.cssText = "font-size:0.78rem;color:var(--muted);";
      small.textContent = item.desc;
      textWrap.append(strong, small);
      row.append(cb, textWrap);
      box.appendChild(row);
    });
    const pct = Math.round((done / LINKEDIN_CHECKLIST.length) * 100);
    const bar = root.querySelector("#liAuditBar");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444";
    root.querySelector("#liAuditTxt").textContent = `10-Second Recruiter Readiness: ${pct}% (${done}/${LINKEDIN_CHECKLIST.length} pillars complete)`;
  }

  const updateHeadline = () => {
    const r = root.querySelector("#hlRole").value.trim();
    const t = root.querySelector("#hlTools").value.trim();
    const v = root.querySelector("#hlValue").value.trim();
    const full = [r, t, v].filter(Boolean).join(" | ");
    root.querySelector("#hlOut").textContent = full;
    root.querySelector("#hlChars").textContent = `${full.length} / 220 LinkedIn max`;
  };
  ["hlRole", "hlTools", "hlValue"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateHeadline));
  root.querySelector("#copyHlBtn").addEventListener("click", () => copyText(root.querySelector("#hlOut").textContent, "LinkedIn headline copied"));

  const updateAbout = () => {
    const who = root.querySelector("#abWho").value.trim();
    const proof = root.querySelector("#abProof").value.trim();
    const skills = root.querySelector("#abSkills").value.trim();
    const cta = root.querySelector("#abCta").value.trim();
    root.querySelector("#abOut").value = `I help ${who}.\n\nSelected Results:\n${proof}\n\nCore Specialties & Tools:\n${skills}\n\nNext Step:\n${cta}`;
  };
  ["abWho", "abProof", "abSkills", "abCta"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateAbout));
  root.querySelector("#copyAbBtn").addEventListener("click", () => copyText(root.querySelector("#abOut").value, "LinkedIn About section copied"));

  // --- SUBTAB 4: LINKEDIN POST ARCHITECT & PLANNER ---
  const liInput = root.querySelector("#liInput");
  const postMode = root.querySelector("#postMode");
  const deviceMode = root.querySelector("#deviceMode");
  liInput.value = safeLoad("liDraft", TEMPLATES.PAS);

  const updateLi = () => {
    const text = liInput.value;
    safeSave("liDraft", text);
    const { head, tail, cutByLine } = splitAtCutoff(text, Number(postMode.value));
    const preview = root.querySelector("#liPreview");
    preview.style.maxWidth = deviceMode.value;
    preview.innerHTML = "";
    preview.appendChild(document.createTextNode(head));
    if (tail) {
      const more = document.createElement("span");
      more.style.cssText = "color:#64748b;font-weight:700;"; more.textContent = " ...see more";
      const hr = document.createElement("hr");
      hr.style.cssText = "margin:8px 0;border:none;border-top:1px dashed #cbd5e1;";
      const tailSpan = document.createElement("span");
      tailSpan.style.opacity = "0.62"; tailSpan.textContent = tail;
      preview.append(more, hr, tailSpan);
    }
    root.querySelector("#liMeta").textContent = `${[...text].length} chars ${cutByLine ? "(folded early at line 3)" : ""}`;
  };

  root.querySelectorAll(".tpl-btn").forEach((b) =>
    b.addEventListener("click", () => { liInput.value = TEMPLATES[b.dataset.tpl]; updateLi(); })
  );
  liInput.addEventListener("input", updateLi);
  postMode.addEventListener("change", updateLi);
  deviceMode.addEventListener("change", updateLi);
  root.querySelector("#copyLiBtn").addEventListener("click", () => copyText(liInput.value, "LinkedIn post copied"));

  const STATUSES = ["Idea", "Draft", "Ready", "Posted"];
  function renderCal() {
    safeSave("liCalendar", calendar);
    const list = root.querySelector("#calList");
    list.innerHTML = "";
    calendar.forEach((item) => {
      const row = document.createElement("div");
      row.className = "list-item";
      const left = document.createElement("div");
      const pill = document.createElement("span");
      pill.className = "pill pill-ok"; pill.textContent = item.pillar;
      const title = document.createElement("span");
      title.textContent = " " + item.title;
      left.append(pill, title);
      const actions = document.createElement("div");
      actions.style.cssText = "display:flex;gap:6px;flex-shrink:0;";
      const stBtn = document.createElement("button");
      stBtn.className = "btn-outline btn-sm"; stBtn.textContent = item.status;
      stBtn.addEventListener("click", () => { item.status = STATUSES[(STATUSES.indexOf(item.status) + 1) % STATUSES.length]; renderCal(); });
      const delBtn = document.createElement("button");
      delBtn.className = "btn-danger btn-sm"; delBtn.textContent = "×";
      delBtn.addEventListener("click", () => { calendar = calendar.filter((c) => c.id !== item.id); renderCal(); });
      actions.append(stBtn, delBtn);
      row.append(left, actions);
      list.appendChild(row);
    });
  }

  root.querySelector("#calAddBtn").addEventListener("click", () => {
    const val = root.querySelector("#calTitle").value.trim();
    if (!val) return;
    calendar.unshift({ id: Date.now(), title: val, pillar: root.querySelector("#calPillar").value, status: "Idea" });
    root.querySelector("#calTitle").value = "";
    renderCal();
    showToast("Added to content planner");
  });

  // Initialize all views
  renderOrderControls();
  renderResumePreview();
  updateXyz();
  renderProfileAudit();
  updateHeadline();
  updateAbout();
  updateLi();
  renderCal();
  switchSub(activeSub);
}







