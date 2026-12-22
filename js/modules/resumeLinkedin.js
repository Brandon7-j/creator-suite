import { loadGoogleFontOnDemand } from "../utils/designTemplates.js?v=39";
import { copyText, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=39";
import { RESUME_ACCENT_COLORS, RESUME_NEUTRAL_COLORS, hexToRgbArray } from "../utils/colorPalettes.js?v=39";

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
  { id: "featured", title: "Proof of Work (Featured Section)", desc: "Best posts, case studies, portfolio links, or tech demos pinned at the top." },
  { id: "metrics", title: "Metrics-Backed Experience", desc: "Bullets focus on measurable outcomes ('Increased ROAS by 3x') instead of daily duties." },
  { id: "skills", title: "Active Engagement & 15–20 Skills", desc: "At least 15–20 relevant skills pinned at the top, backed by recent industry posts or comments." }
];

const WEAK_TO_STRONG = {
  "Managed social media": { x: "Grew organic LinkedIn & Instagram reach", y: "3x ROAS and 42% higher engagement in 90 days", z: "launching a 4-pillar carousel system and UTM-tracked conversion funnels" },
  "Built websites": { x: "Engineered responsive full-stack web applications", y: "40% faster load times and 99.9% uptime", z: "building modular JavaScript, PHP/Laravel, and MySQL architectures" },
  "Generated leads": { x: "Sourced and qualified B2B sales pipeline", y: "20+ verified leads per week with 35% reply rate", z: "auditing niche prospects and automating weekly CRM lead tracking sheets" }
};

const DEFAULT_RESUME = {
  name: "Brandon Ochieng",
  contact: "Nairobi, Kenya | email@example.com | linkedin.com/in/yourprofile | github.com/Brandon7-j",
  targetRole: "Digital Marketing & Full-Stack Specialist",
  font: "Arial",
  accentColor: "#1B365D",
  bodyColor: "#222222",
  mutedColor: "#64748B",
  summary: "Results-driven developer and digital marketer helping businesses scale inbound leads, automate workflows, and ship clean web tools. Focused on measurable growth across SEO, GA4, LinkedIn content systems, and modern web applications.",
  skills: "JavaScript (ES Modules), PHP, Laravel, MySQL, Python, SEO, GA4, Meta Ads, Google Ads, LinkedIn Lead Generation, Canva Systems, Git/GitHub",
  projects: "Creator & Marketing OS | Built a zero-cost 4-in-1 browser suite (ATS Resume Generator, 1080x1350 Carousel Studio, Pro Graphic Design Studio, Digital Marketing Suite) deployed on GitHub Pages.\nLocal Business SEO Audits | Audited incomplete Google Business Profiles to boost map visibility and call inquiries.",
  experience: "Marketing & Lead Generation Coordinator | Kazzy Grid (2026 – Present)\n- Sourced and tracked 9–20 qualified B2B leads per week using structured CRM spreadsheets.\n- Built LinkedIn company post frameworks and weekly performance reporting workflows.",
  education: "Diploma in Business Information Technology (DBIT) | Strathmore University (2026 – Present)\n- Coursework: Web Application Development, Data Structures & Algorithms (C++), Computer Networks & Security."
};

const DEFAULT_ORDER = ["summary", "skills", "projects", "experience", "education"];
const SECTION_LABELS = { summary: "Professional Summary", skills: "Core Skills & Tools", projects: "Key Projects & Proof of Work", experience: "Experience", education: "Education" };

function escapeHtml(str) {
  return (str || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}
function tokenizeTerms(raw) {
  const cleaned = (raw || "").toLowerCase();
  const matches = cleaned.match(/(?:^|[\s,;/()\[\]])([a-z0-9][a-z0-9+#.-]{1,})(?=$|[\s,;/()\[\]:!?])/g) || [];
  const words = matches.map((m) => m.replace(/^[\s,;/()\[\]]+/, "").replace(/[.-]+$/, "")).filter((w) => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w));
  const unigrams = [...new Set(words)];
  const bigrams = [];
  for (let i = 0; i < words.length - 1; i++) if (words[i] !== words[i + 1]) bigrams.push(`${words[i]} ${words[i + 1]}`);
  return { unigrams, bigrams: [...new Set(bigrams)] };
}
function splitAtCutoff(text, maxChars) {
  const chars = [...text];
  let nl = 0, cut = chars.length;
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === "\n") nl++;
    if (i >= maxChars || nl >= 3) { cut = i; break; }
  }
  return { head: chars.slice(0, cut).join(""), tail: chars.slice(cut).join(""), cutByLine: nl >= 3 && cut < maxChars };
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
    <p class="page-sub">Built with the Top 15 ATS Resume Colors so recruiters and automated software spot your value in under 10 seconds.</p>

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
            <h3>Personal Details, ATS Font & Top 15 Resume Colors</h3>
            <div class="row">
              <div style="flex:1;"><label>Full Name</label><input id="rName" /></div>
              <div style="flex:1;"><label>Target Headline / Role</label><input id="rRole" /></div>
            </div>
            <label>Contact Line (Location | Email | LinkedIn | Portfolio/GitHub)</label>
            <input id="rContact" />
            <label>ATS-Safe Font</label>
            <select id="rFont">
              <option value="Arial">Arial (Universal ATS Standard)</option>
              <option value="Calibri">Calibri / Clean Sans</option>
              <option value="Lato">Lato (Recommended Clean ATS Sans)</option>
              <option value="Inter">Inter (Modern Crisp ATS Sans)</option>
              <option value="Roboto">Roboto (Sharp Print Sans)</option>
              <option value="Georgia">Georgia (Executive Serif)</option>
            </select>

            <label>Heading & Divider Accent (11 Pro Resume Accents) — Active: <strong id="resAccLbl"></strong></label>
            <div id="resAccSwatches" class="swatch-row"></div>

            <label>Body Text Neutral (Charcoal / Slate) — Page locked to Pure White (#FFFFFF) for ATS</label>
            <div class="row" style="margin-top:4px;">
              <div id="resBodySwatches" class="swatch-row" style="margin-top:0;"></div>
              <button id="resPresetNavy" class="btn-outline btn-sm">Navy (#1B365D)</button><button id="resPresetTeal" class="btn-outline btn-sm">Teal (#0F5257)</button>
            </div>
          </div>

          <div class="card">
            <h3>Customizable Section Order</h3>
            <div id="orderList"></div>
          </div>

          <div class="card">
            <h3>Resume Sections (Use "- " for Metrics-Backed Bullets)</h3>
            <label>Professional Summary</label><textarea id="rSummary"></textarea>
            <label>Core Skills & Tools</label><textarea id="rSkills" style="min-height:64px;"></textarea>
            <label>Key Projects & Proof of Work</label><textarea id="rProjects"></textarea>
            <label>Experience</label><textarea id="rExperience" style="min-height:105px;"></textarea>
            <label>Education</label><textarea id="rEducation" style="min-height:68px;"></textarea>
            <div class="row" style="margin-top:14px;">
              <button id="expResumePdf">Download Clean ATS PDF</button>
              <button id="expResumeDoc" class="btn-outline">Download Word (.doc)</button>
              <button id="sendToAtsBtn" class="btn-outline">Scan Against Job Desc →</button>
            </div>
          </div>
        </div>

        <div class="card" style="position:sticky;top:20px;">
          <h3>Live Single-Column ATS Preview <span class="pill pill-ok">#FFFFFF Print-Safe</span></h3>
          <div id="resumePreview" class="ats-paper"></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: ATS SCANNER & BULLET REWRITER -->
    <div class="subpanel" data-panel="atsTools">
      <div class="grid-2">
        <div class="card">
          <h3>Job-Description Keyword Matcher</h3>
          <label>Target Job Description</label><textarea id="jdInput" placeholder="Paste job posting here..."></textarea>
          <label>Your Resume Text</label><textarea id="resInput" placeholder="Paste resume text or click Load Generated Resume..."></textarea>
          <div class="row">
            <button id="scanBtn">Scan Keyword Match</button>
            <button id="loadGenResBtn" class="btn-outline">Load Generated Resume</button>
            <button id="sampleAtsBtn" class="btn-outline">Load Sample</button>
          </div>
          <div class="progress-bar"><div class="progress-fill" id="atsBar"></div></div>
          <div id="atsOut" style="margin-top:12px;"></div>
        </div>
        <div>
          <div class="card">
            <h3>Weak Duty → Metrics-Backed Bullet Rewriter</h3>
            <select id="weakSelect">
              <option value="">-- Pick a common weak duty --</option>
              ${Object.keys(WEAK_TO_STRONG).map((k) => `<option value="${k}">"${k}" → Strong Action + Metrics</option>`).join("")}
            </select>
            <label>Accomplished [X]</label><input id="xyzX" value="Increased qualified B2B LinkedIn leads" />
            <label>As measured by [Y]</label><input id="xyzY" value="38% within 60 days" />
            <label>By doing [Z]</label><input id="xyzZ" value="implementing a 4-pillar carousel calendar and UTM tracking" />
            <div id="xyzOut" class="list-item" style="margin-top:12px;"></div>
            <div class="row">
              <button id="copyXyzBtn">Copy Bullet</button>
              <button id="appendBulletBtn" class="btn-outline">+ Add to Resume Experience</button>
            </div>
          </div>
          <div class="card">
            <h3>Free Resume Builder Benchmarks</h3>
            <div class="list-item"><span><strong>Teal:</strong> Best for direct JD keyword matching.</span></div>
            <div class="list-item"><span><strong>FlowCV:</strong> Clean ATS templates & watermark-free PDFs.</span></div>
            <div class="list-item"><span><strong>Canva:</strong> Use simple text-only templates (avoid heavy graphics).</span></div>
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
            <label>Primary Role</label><input id="hlRole" value="Digital Marketing Specialist" />
            <label>Core Specialties & Tools</label><input id="hlTools" value="Meta Ads, Google Ads, SEO & GA4" />
            <label>Outcome Statement</label><input id="hlValue" value="Helping Brands Scale Predictable Leads" />
            <div id="hlOut" class="list-item" style="margin-top:12px;font-weight:700;"></div>
            <div class="row"><button id="copyHlBtn">Copy Headline</button><span id="hlChars" style="font-size:0.8rem;color:var(--muted);"></span></div>
          </div>
          <div class="card">
            <h3>Benefit-Driven "About" Section Builder</h3>
            <label>Who You Help</label><input id="abWho" value="B2B founders and growing local businesses struggling to turn views into leads" />
            <label>Measurable Proof</label><textarea id="abProof" style="min-height:66px;">• Increased qualified LinkedIn leads by 35%+ using structured carousels&#10;• Built zero-cost marketing & automation web tools</textarea>
            <label>Core Skills</label><input id="abSkills" value="SEO, GA4, Meta Ads, LinkedIn Strategy, JavaScript, PHP/Laravel" />
            <label>CTA</label><input id="abCta" value="DM me 'AUDIT' or check my Featured section for live tools." />
            <label>Generated "About"</label><textarea id="abOut" style="min-height:125px;"></textarea>
            <div class="row"><button id="copyAbBtn">Copy "About"</button></div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 4: POST ARCHITECT & PLANNER -->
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
            <select id="postMode" style="flex:1;"><option value="140">PDF Carousel Cutoff (140 chars)</option><option value="210">Text-Only Cutoff (210 chars)</option></select>
            <select id="deviceMode" style="width:135px;"><option value="360px">Mobile</option><option value="100%">Desktop</option></select>
          </div>
          <textarea id="liInput" style="min-height:150px;margin-top:8px;"></textarea>
          <div class="row"><button id="copyLiBtn">Copy Post</button><span id="liMeta" style="color:var(--muted);font-size:0.8rem;"></span></div>
          <label>Feed Preview</label>
          <div id="liPreview" class="preview-box"></div>
        </div>
        <div class="card">
          <h3>Weekly 4-Pillar Content Planner</h3>
          <div class="row">
            <input id="calTitle" placeholder="Post idea..." style="flex:2;" />
            <select id="calPillar" style="flex:1;"><option>How-To</option><option>Contrarian</option><option>Behind-the-Scenes</option><option>Case Study</option></select>
            <button id="calAddBtn">+ Add</button>
          </div>
          <div id="calList" style="margin-top:10px;"></div>
        </div>
      </div>
    </div>
  `;

  function switchSub(name) {
    activeSub = name; safeSave("rlSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  // --- RENDER TOP 15 RESUME COLOR SWATCHES ---
  function renderResumeSwatches() {
    const accBox = root.querySelector("#resAccSwatches"); accBox.innerHTML = "";
    const curAcc = RESUME_ACCENT_COLORS.find((c) => c.hex.toLowerCase() === (resume.accentColor || "").toLowerCase());
    root.querySelector("#resAccLbl").textContent = curAcc ? `${curAcc.name} (${curAcc.hex})` : resume.accentColor;

    RESUME_ACCENT_COLORS.forEach((c) => {
      const b = document.createElement("button");
      b.className = "swatch-dot" + (c.hex.toLowerCase() === (resume.accentColor || "").toLowerCase() ? " active" : "");
      b.style.background = c.hex;
      b.title = `${c.name} (${c.hex})`;
      b.addEventListener("click", () => { resume.accentColor = c.hex; renderResumeSwatches(); renderResumePreview(); showToast(`Heading Accent: ${c.name}`); });
      accBox.appendChild(b);
    });

    const bodyBox = root.querySelector("#resBodySwatches"); bodyBox.innerHTML = "";
    RESUME_NEUTRAL_COLORS.slice(0, 2).forEach((c) => {
      const b = document.createElement("button");
      b.className = "swatch-dot" + (c.hex.toLowerCase() === (resume.bodyColor || "").toLowerCase() ? " active" : "");
      b.style.background = c.hex;
      b.title = `${c.name} (${c.hex})`;
      b.addEventListener("click", () => { resume.bodyColor = c.hex; renderResumeSwatches(); renderResumePreview(); showToast(`Body Text: ${c.name}`); });
      bodyBox.appendChild(b);
    });
  }

  root.querySelector("#resPresetNavy").addEventListener("click", () => {
    resume.accentColor = "#1B365D"; resume.bodyColor = "#222222"; resume.mutedColor = "#64748B";
    renderResumeSwatches(); renderResumePreview(); showToast("Applied Executive Navy Resume Palette"); }); root.querySelector("#resPresetTeal")?.addEventListener("click", () => { resume.accentColor = "#0F5257"; resume.bodyColor = "#222222"; resume.mutedColor = "#64748B"; renderResumeSwatches(); renderResumePreview(); showToast("Applied Executive Teal Resume Palette");
  });

  const mapFields = [["rName", "name"], ["rRole", "targetRole"], ["rContact", "contact"], ["rFont", "font"], ["rSummary", "summary"], ["rSkills", "skills"], ["rProjects", "projects"], ["rExperience", "experience"], ["rEducation", "education"]];
  mapFields.forEach(([id, key]) => { root.querySelector(`#${id}`).value = resume[key] || ""; });

  function getResumePlainText() {
    const parts = [resume.name, resume.targetRole, resume.contact];
    order.forEach((sec) => { if (resume[sec]?.trim()) parts.push(`\n${SECTION_LABELS[sec].toUpperCase()}\n${resume[sec]}`); });
    return parts.join("\n");
  }

  function renderResumePreview() {
    safeSave("resumeData", resume); safeSave("resumeOrder", order);
    const paper = root.querySelector("#resumePreview"); paper.innerHTML = "";
    loadGoogleFontOnDemand(resume.font); const fontStack = resume.font === "Georgia" ? "Georgia, serif" : resume.font === "Calibri" ? "Calibri, 'Segoe UI', Arial, sans-serif" : `"${resume.font}", Arial, Helvetica, sans-serif`;
    paper.style.fontFamily = fontStack;
    paper.style.background = "#FFFFFF";
    paper.style.color = resume.bodyColor || "#222222";

    const h4 = document.createElement("h4"); h4.style.color = resume.accentColor || "#1B365D"; h4.textContent = resume.name || "Your Name";
    const sub = document.createElement("div"); sub.style.cssText = `font-weight:700;color:${resume.bodyColor || "#222222"};font-size:0.95rem;`; sub.textContent = resume.targetRole || "";
    const contact = document.createElement("div"); contact.style.cssText = `color:${resume.mutedColor || "#64748B"};font-size:0.78rem;margin-bottom:8px;`; contact.textContent = resume.contact || "";
    paper.append(h4, sub, contact);

    order.forEach((secKey) => {
      const val = (resume[secKey] || "").trim(); if (!val) return;
      const heading = document.createElement("div");
      heading.className = "ats-sec-title";
      heading.style.color = resume.accentColor || "#1B365D";
      heading.style.borderBottomColor = resume.accentColor || "#1B365D";
      heading.textContent = SECTION_LABELS[secKey];
      paper.appendChild(heading);

      let ul = null;
      val.split("\n").map((l) => l.trim()).filter(Boolean).forEach((line) => {
        if (/^[-•*]/.test(line)) {
          if (!ul) { ul = document.createElement("ul"); paper.appendChild(ul); }
          const li = document.createElement("li"); li.textContent = line.replace(/^[-•*]\s*/, ""); ul.appendChild(li);
        } else {
          ul = null;
          const p = document.createElement("p"); p.style.marginBottom = "4px";
          if (line.includes("|") && ["experience", "projects", "education"].includes(secKey)) p.style.fontWeight = "700";
          p.textContent = line; paper.appendChild(p);
        }
      });
    });
  }

  function renderOrderControls() {
    const box = root.querySelector("#orderList"); box.innerHTML = "";
    order.forEach((secKey, idx) => {
      const row = document.createElement("div"); row.className = "list-item";
      const lbl = document.createElement("span"); lbl.textContent = `${idx + 1}. ${SECTION_LABELS[secKey]}`;
      const btns = document.createElement("div"); btns.style.cssText = "display:flex;gap:5px;";
      const up = document.createElement("button"); up.className = "btn-outline btn-sm"; up.textContent = "↑"; up.disabled = idx === 0;
      up.addEventListener("click", () => { [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]]; renderOrderControls(); renderResumePreview(); });
      const dn = document.createElement("button"); dn.className = "btn-outline btn-sm"; dn.textContent = "↓"; dn.disabled = idx === order.length - 1;
      dn.addEventListener("click", () => { [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]]; renderOrderControls(); renderResumePreview(); });
      btns.append(up, dn); row.append(lbl, btns); box.appendChild(row);
    });
  }

  mapFields.forEach(([id, key]) => root.querySelector(`#${id}`).addEventListener("input", (e) => { resume[key] = e.target.value; renderResumePreview(); }));

  root.querySelector("#expResumePdf").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline — use Word (.doc)."); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const fontName = resume.font === "Georgia" ? "times" : "helvetica";
    const [aR, aG, aB] = hexToRgbArray(resume.accentColor, [27, 54, 93]);
    const [bR, bG, bB] = hexToRgbArray(resume.bodyColor, [34, 34, 34]);
    const [mR, mG, mB] = hexToRgbArray(resume.mutedColor, [100, 116, 139]);
    const margin = 46, maxW = 595 - margin * 2;
    let y = 52;
    const checkPage = (n = 18) => { if (y + n > 790) { doc.addPage(); y = 50; } };

    doc.setFont(fontName, "bold"); doc.setFontSize(20); doc.setTextColor(aR, aG, aB);
    doc.text(resume.name || "Resume", margin, y); y += 18;
    if (resume.targetRole) { doc.setFont(fontName, "bold"); doc.setFontSize(11); doc.setTextColor(bR, bG, bB); doc.text(resume.targetRole, margin, y); y += 15; }
    if (resume.contact) { doc.setFont(fontName, "normal"); doc.setFontSize(9.5); doc.setTextColor(mR, mG, mB); const cl = doc.splitTextToSize(resume.contact, maxW); doc.text(cl, margin, y); y += cl.length * 13 + 6; }

    order.forEach((secKey) => {
      const val = (resume[secKey] || "").trim(); if (!val) return;
      checkPage(34); y += 6;
      doc.setFont(fontName, "bold"); doc.setFontSize(10.5); doc.setTextColor(aR, aG, aB);
      doc.text(SECTION_LABELS[secKey].toUpperCase(), margin, y); y += 4;
      doc.setDrawColor(aR, aG, aB); doc.setLineWidth(1.0); doc.line(margin, y, 595 - margin, y); y += 14;

      val.split("\n").map((l) => l.trim()).filter(Boolean).forEach((line) => {
        const isB = /^[-•*]/.test(line), isH = !isB && line.includes("|") && ["experience", "projects", "education"].includes(secKey);
        const txt = isB ? "•  " + line.replace(/^[-•*]\s*/, "") : line;
        doc.setFont(fontName, isH ? "bold" : "normal"); doc.setFontSize(10); doc.setTextColor(bR, bG, bB);
        const wrapped = doc.splitTextToSize(txt, isB ? maxW - 10 : maxW);
        checkPage(wrapped.length * 14);
        doc.text(wrapped, isB ? margin + 10 : margin, y);
        y += wrapped.length * 14 + (isH ? 2 : 3);
      });
    });
    const fname = `${sanitizeFilename(resume.name, "ats-resume")}-resume.pdf`;
    doc.save(fname); showToast(`Downloaded ${fname}`);
  });

  root.querySelector("#expResumeDoc").addEventListener("click", () => {
    const fontCss = resume.font === "Georgia" ? "Georgia, serif" : `${resume.font}, Arial, sans-serif`;
    const acc = resume.accentColor || "#1B365D", body = resume.bodyColor || "#222222", muted = resume.mutedColor || "#64748B";
    let secHtml = "";
    order.forEach((secKey) => {
      const val = (resume[secKey] || "").trim(); if (!val) return;
      secHtml += `<h3 style="font-size:11pt;text-transform:uppercase;color:${acc};border-bottom:1.5px solid ${acc};padding-bottom:2px;margin:14pt 0 6pt;">${escapeHtml(SECTION_LABELS[secKey])}</h3>`;
      let inUl = false;
      val.split("\n").map((l) => l.trim()).filter(Boolean).forEach((line) => {
        if (/^[-•*]/.test(line)) {
          if (!inUl) { secHtml += `<ul style="margin:2pt 0 6pt 18pt;padding:0;">`; inUl = true; }
          secHtml += `<li style="margin-bottom:3pt;">${escapeHtml(line.replace(/^[-•*]\s*/, ""))}</li>`;
        } else {
          if (inUl) { secHtml += `</ul>`; inUl = false; }
          const bold = line.includes("|") && ["experience", "projects", "education"].includes(secKey);
          secHtml += `<p style="margin:0 0 4pt;${bold ? "font-weight:bold;" : ""}">${escapeHtml(line)}</p>`;
        }
      });
      if (inUl) secHtml += `</ul>`;
    });
    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${escapeHtml(resume.name)} Resume</title></head><body style="background:#FFFFFF;font-family:${fontCss};font-size:10.5pt;color:${body};line-height:1.4;"><h1 style="margin:0;font-size:18pt;color:${acc};">${escapeHtml(resume.name)}</h1><p style="margin:2pt 0;font-weight:bold;color:${body};">${escapeHtml(resume.targetRole)}</p><p style="margin:0 0 10pt;font-size:9.5pt;color:${muted};">${escapeHtml(resume.contact)}</p>${secHtml}</body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" }));
    a.download = `${sanitizeFilename(resume.name, "ats-resume")}-resume.doc`; a.click();
    showToast("Downloaded editable Word (.doc) resume");
  });

  root.querySelector("#sendToAtsBtn").addEventListener("click", () => { root.querySelector("#resInput").value = getResumePlainText(); switchSub("atsTools"); showToast("Loaded resume into ATS Scanner"); });

  // ATS Scanner
  function runAts() {
    const jd = tokenizeTerms(root.querySelector("#jdInput").value), res = tokenizeTerms(root.querySelector("#resInput").value);
    const out = root.querySelector("#atsOut"); out.innerHTML = "";
    if (!jd.unigrams.length) { showToast("Paste a job description first."); return; }
    const resSet = new Set(res.unigrams), matched = jd.unigrams.filter((w) => resSet.has(w)), missing = jd.unigrams.filter((w) => !resSet.has(w)).slice(0, 24);
    const pct = Math.round((matched.length / jd.unigrams.length) * 100);
    const bar = root.querySelector("#atsBar"); bar.style.width = `${pct}%`; bar.style.background = pct >= 70 ? "#22c55e" : pct >= 45 ? "#f59e0b" : "#ef4444";
    const sc = document.createElement("p"); sc.innerHTML = `<strong>ATS Match Score: ${pct}%</strong> (${matched.length}/${jd.unigrams.length})`; out.appendChild(sc);
    const addG = (lbl, list, cls) => {
      const w = document.createElement("div"); w.style.marginTop = "8px"; const t = document.createElement("strong"); t.style.fontSize = "0.82rem"; t.textContent = lbl;
      w.append(t, document.createElement("br"));
      (list.length ? list : ["None"]).forEach((x) => { const s = document.createElement("span"); s.className = `pill ${list.length ? cls : "pill-ok"}`; s.textContent = x; w.appendChild(s); });
      out.appendChild(w);
    };
    addG("Missing Keywords:", missing, "pill-miss"); addG("Matched Keywords:", matched.slice(0, 18), "pill-ok");
  }
  root.querySelector("#scanBtn").addEventListener("click", runAts);
  root.querySelector("#loadGenResBtn").addEventListener("click", () => { root.querySelector("#resInput").value = getResumePlainText(); });
  root.querySelector("#sampleAtsBtn").addEventListener("click", () => { root.querySelector("#jdInput").value = "Seeking a Digital Marketing Specialist skilled in Meta Ads, Google Ads, SEO, GA4, Canva, JavaScript, and LinkedIn Lead Generation."; root.querySelector("#resInput").value = getResumePlainText(); runAts(); });

  // Bullet Rewriter
  const updateXyz = () => { root.querySelector("#xyzOut").textContent = `- ${root.querySelector("#xyzX").value.trim()} (${root.querySelector("#xyzY").value.trim()}) by ${root.querySelector("#xyzZ").value.trim()}.`; };
  root.querySelector("#weakSelect").addEventListener("change", (e) => { const p = WEAK_TO_STRONG[e.target.value]; if (!p) return; root.querySelector("#xyzX").value = p.x; root.querySelector("#xyzY").value = p.y; root.querySelector("#xyzZ").value = p.z; updateXyz(); });
  ["xyzX", "xyzY", "xyzZ"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateXyz));
  root.querySelector("#copyXyzBtn").addEventListener("click", () => copyText(root.querySelector("#xyzOut").textContent, "Bullet copied"));
  root.querySelector("#appendBulletBtn").addEventListener("click", () => { resume.experience = (resume.experience ? resume.experience.trim() + "\n" : "") + root.querySelector("#xyzOut").textContent; root.querySelector("#rExperience").value = resume.experience; renderResumePreview(); showToast("Added bullet to Resume!"); });

  // Profile Optimizer
  function renderProfileAudit() {
    safeSave("liProfileAudit", profileAudit);
    const box = root.querySelector("#liAuditList"); box.innerHTML = ""; let done = 0;
    LINKEDIN_CHECKLIST.forEach((item) => {
      if (profileAudit[item.id]) done++;
      const row = document.createElement("label"); row.className = "list-item"; row.style.cssText = "cursor:pointer;justify-content:flex-start;align-items:flex-start;color:var(--text);margin-top:8px;";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.style.cssText = "width:auto;margin-top:4px;"; cb.checked = Boolean(profileAudit[item.id]);
      cb.addEventListener("change", () => { profileAudit[item.id] = cb.checked; renderProfileAudit(); });
      const tw = document.createElement("div"); const st = document.createElement("strong"); st.textContent = item.title;
      const sm = document.createElement("div"); sm.style.cssText = "font-size:0.78rem;color:var(--muted);"; sm.textContent = item.desc;
      tw.append(st, sm); row.append(cb, tw); box.appendChild(row);
    });
    const pct = Math.round((done / LINKEDIN_CHECKLIST.length) * 100);
    root.querySelector("#liAuditBar").style.width = `${pct}%`;
    root.querySelector("#liAuditTxt").textContent = `10-Second Readiness: ${pct}% (${done}/${LINKEDIN_CHECKLIST.length})`;
  }
  const updateHl = () => { const full = [root.querySelector("#hlRole").value.trim(), root.querySelector("#hlTools").value.trim(), root.querySelector("#hlValue").value.trim()].filter(Boolean).join(" | "); root.querySelector("#hlOut").textContent = full; root.querySelector("#hlChars").textContent = `${full.length} / 220`; };
  ["hlRole", "hlTools", "hlValue"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateHl));
  root.querySelector("#copyHlBtn").addEventListener("click", () => copyText(root.querySelector("#hlOut").textContent, "Headline copied"));
  const updateAb = () => { root.querySelector("#abOut").value = `I help ${root.querySelector("#abWho").value.trim()}.\n\nSelected Results:\n${root.querySelector("#abProof").value.trim()}\n\nCore Specialties:\n${root.querySelector("#abSkills").value.trim()}\n\nNext Step:\n${root.querySelector("#abCta").value.trim()}`; };
  ["abWho", "abProof", "abSkills", "abCta"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateAb));
  root.querySelector("#copyAbBtn").addEventListener("click", () => copyText(root.querySelector("#abOut").value, "About copied"));

  // Post Architect & Planner
  const liInput = root.querySelector("#liInput"), postMode = root.querySelector("#postMode"), deviceMode = root.querySelector("#deviceMode");
  liInput.value = safeLoad("liDraft", TEMPLATES.PAS);
  const updateLi = () => {
    const text = liInput.value; safeSave("liDraft", text);
    const { head, tail, cutByLine } = splitAtCutoff(text, Number(postMode.value));
    const pr = root.querySelector("#liPreview"); pr.style.maxWidth = deviceMode.value; pr.innerHTML = "";
    pr.appendChild(document.createTextNode(head));
    if (tail) {
      const m = document.createElement("span"); m.style.cssText = "color:#64748b;font-weight:700;"; m.textContent = " ...see more";
      const hr = document.createElement("hr"); hr.style.cssText = "margin:8px 0;border:none;border-top:1px dashed #cbd5e1;";
      const ts = document.createElement("span"); ts.style.opacity = "0.62"; ts.textContent = tail;
      pr.append(m, hr, ts);
    }
    root.querySelector("#liMeta").textContent = `${[...text].length} chars ${cutByLine ? "(folded at line 3)" : ""}`;
  };
  root.querySelectorAll(".tpl-btn").forEach((b) => b.addEventListener("click", () => { liInput.value = TEMPLATES[b.dataset.tpl]; updateLi(); }));
  liInput.addEventListener("input", updateLi); postMode.addEventListener("change", updateLi); deviceMode.addEventListener("change", updateLi);
  root.querySelector("#copyLiBtn").addEventListener("click", () => copyText(liInput.value, "Post copied"));

  const STATUSES = ["Idea", "Draft", "Ready", "Posted"];
  function renderCal() {
    safeSave("liCalendar", calendar); const list = root.querySelector("#calList"); list.innerHTML = "";
    calendar.forEach((item) => {
      const row = document.createElement("div"); row.className = "list-item";
      const left = document.createElement("div"); const pill = document.createElement("span"); pill.className = "pill pill-ok"; pill.textContent = item.pillar;
      const t = document.createElement("span"); t.textContent = " " + item.title; left.append(pill, t);
      const act = document.createElement("div"); act.style.cssText = "display:flex;gap:6px;";
      const sb = document.createElement("button"); sb.className = "btn-outline btn-sm"; sb.textContent = item.status;
      sb.addEventListener("click", () => { item.status = STATUSES[(STATUSES.indexOf(item.status) + 1) % STATUSES.length]; renderCal(); });
      const db = document.createElement("button"); db.className = "btn-danger btn-sm"; db.textContent = "×";
      db.addEventListener("click", () => { calendar = calendar.filter((c) => c.id !== item.id); renderCal(); });
      act.append(sb, db); row.append(left, act); list.appendChild(row);
    });
  }
  root.querySelector("#calAddBtn").addEventListener("click", () => {
    const val = root.querySelector("#calTitle").value.trim(); if (!val) return;
    calendar.unshift({ id: Date.now(), title: val, pillar: root.querySelector("#calPillar").value, status: "Idea" });
    root.querySelector("#calTitle").value = ""; renderCal();
  });

  renderResumeSwatches(); renderOrderControls(); renderResumePreview(); updateXyz(); renderProfileAudit(); updateHl(); updateAb(); updateLi(); renderCal(); switchSub(activeSub);
}



















