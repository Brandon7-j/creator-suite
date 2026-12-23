import { showToast } from "./safe.js?v=54";

export const CV_TEMPLATES = {
  entry_tech: {
    label: "Entry-Level — Tech / IT Graduate (1 Page)",
    level: "entry",
    font: "Calibri",
    pt: "11pt",
    name: "Brandon Ochieng",
    headline: "Junior Full-Stack Developer & Business IT Graduate",
    contact: "Nairobi, Kenya | +254 700 000 000 | brandon.ochieng@email.com | linkedin.com/in/brandonochiengtech | brandon7-j.github.io/creator-suite",
    summary: "Detail-oriented Business IT graduate specializing in JavaScript web apps, database design, and responsive interfaces. Built a live 5-in-1 browser productivity suite serving local entrepreneurs and job seekers. Seeking a Junior Developer role to ship reliable, user-centered software.",
    skills: "Hard Skills: JavaScript (ES6+), HTML5, CSS3, PHP/Laravel, MySQL, Git/GitHub, REST APIs, Data Analysis, Excel\nSoft Skills: Problem Solving, Stakeholder Communication, Time Management, Team Collaboration, Adaptability",
    experience: "Web & Technical Operations Intern | Kazzy Grid, Nairobi (Jan 2026 – Present)\n- Built reusable HTML5/JS templates that reduced weekly client audit turnaround time by 45%.\n- Automated lead-tracking spreadsheets for 15+ B2B prospects per week with 99% data accuracy.\n- Collaborated with marketing leads to standardize UTM campaign links across 4 digital channels.\n\nIT Support & Cyber Operations Assistant | Ruiru Tech Hub (May 2025 – Dec 2025)\n- Resolved 30+ daily hardware, software, and eCitizen portal requests with a 96% satisfaction rate.\n- Designed clean A4 service guides and client templates that boosted repeat foot traffic by 22%.",
    projects: "Ochieng's Tools (5-in-1 Creator & ATS Suite) | github.com/Brandon7-j/creator-suite\n- Engineered a zero-cost client-side web application with IndexedDB persistence, Canvas graphics editor, and ATS PDF generator.\n- Optimized asset loading and offline PWA caching for smooth performance on mobile data connections.",
    education: "Diploma in Business Information Technology (DBIT) | Strathmore University (2024 – 2026)\n- Relevant Coursework: Web Application Development, Database Systems (MySQL), Data Structures & Algorithms.\n\nCertifications\n- Google Digital Marketing & E-Commerce Certificate | Coursera (2026)\n- Responsive Web Design Certification | freeCodeCamp (2025)"
  },
  mid_marketing: {
    label: "Mid-Career — Digital Marketing & Growth (1–2 Pages)",
    level: "mid",
    font: "Arial",
    pt: "11pt",
    name: "Brandon Ochieng",
    headline: "Digital Marketing & Lead Generation Specialist",
    contact: "Nairobi, Kenya | +254 700 000 000 | brandon.ochieng@email.com | linkedin.com/in/brandonochiengtech",
    summary: "Results-driven Digital Marketing Specialist with 4+ years of experience scaling B2B lead pipelines, paid social campaigns, and local SEO across East Africa. Proven record of growing qualified inquiries by 35%+ while cutting cost-per-lead through clean analytics and structured content funnels.",
    skills: "Hard Skills: Meta Ads, Google Ads, Local SEO, Google Analytics (GA4), UTM Tracking, CRM Pipelines, Copywriting, Canva & Design Systems\nSoft Skills: Client Presentation, Leadership, Strategic Thinking, Cross-Functional Collaboration, Negotiation",
    experience: "Digital Marketing Specialist | Kazzy Grid, Nairobi (2024 – Present)\n- Increased qualified monthly B2B leads by 38% through targeted LinkedIn carousels and WhatsApp funnels.\n- Managed KES 450,000+ in quarterly Meta and Google Ads budgets, improving ROAS from 2.4x to 4.1x.\n- Audited 25+ local Google Business Profiles, lifting client map calls and direction clicks by 52%.\n\nSocial Media & Content Coordinator | Savannah Digital Agency, Nairobi (2022 – 2024)\n- Directed content calendars across 8 SME accounts, growing combined organic reach by 110% in 12 months.\n- Reduced ad creative turnaround time by 40% by implementing reusable brand-kit templates.",
    projects: "Local SME Growth Audit Playbook | Nairobi & Kiambu\n- Delivered 15+ visual ROI and conversion audits that converted 40% of prospects into monthly retainers.",
    education: "Bachelor of Commerce (Marketing) | University of Nairobi (2018 – 2022)\n\nCertifications\n- Google Analytics 4 (GA4) Certification | Google Skillshop (2025)\n- Meta Certified Digital Marketing Associate | Meta (2024)"
  },
  mid_finance: {
    label: "Mid-Career — Accounting, Finance & Admin (1–2 Pages)",
    level: "mid",
    font: "Garamond",
    pt: "11.5pt",
    name: "Jane Wanjiku Mwangi",
    headline: "Accountant & Financial Operations Officer (CPA-K)",
    contact: "Nairobi, Kenya | +254 700 000 000 | jane.mwangi@email.com | linkedin.com/in/janemwangi-cpa",
    summary: "Certified Public Accountant (CPA-K) with 5+ years of experience in financial reporting, KRA tax compliance, payroll administration, and M-Pesa/bank reconciliations. Known for tightening internal controls, cutting month-end closing times, and delivering clean audit-ready statements.",
    skills: "Hard Skills: QuickBooks, Sage, Tally, Advanced Excel, KRA iTax & eTIMS, IFRS Reporting, M-Pesa/Bank Reconciliation, Budgeting\nSoft Skills: Stakeholder Communication, Ethical Leadership, Attention to Detail, Analytical Problem Solving",
    experience: "Accountant | Horizon Logistics Ltd, Nairobi (2023 – Present)\n- Reconciled KES 18M+ in monthly M-Pesa Till, Paybill, and bank transactions with zero unresolved variances.\n- Shortened month-end financial closing from 10 business days to 5 days through automated Excel templates.\n- Managed statutory filings (VAT, PAYE, SHA, NSSF, eTIMS) on time with 100% KRA compliance.\n\nAccounts Assistant | Metro Retail Group, Nairobi (2021 – 2023)\n- Processed 120+ monthly supplier invoices and reduced overdue receivables by 28% within 2 quarters.\n- Assisted external auditors in completing two consecutive unqualified annual audits ahead of schedule.",
    projects: "Cashless Reconciliation Tracker | Internal Finance System\n- Standardized daily Lipa na M-Pesa settlement logs across 4 branches, saving 6 staff hours weekly.",
    education: "Bachelor of Commerce (Finance & Accounting) | Kenyatta University (2017 – 2021)\n\nCertifications\n- Certified Public Accountant (CPA-K) | KASNEB (2023)\n- Financial Modeling & Valuation Essentials | CFI (2024)"
  },
  senior_exec: {
    label: "Senior / Executive Leader — 10+ Years (2–3 Pages)",
    level: "senior",
    font: "Garamond",
    pt: "11pt",
    name: "David Ochieng Otieno",
    headline: "Head of Commercial Operations & Digital Strategy",
    contact: "Nairobi, Kenya | +254 700 000 000 | david.otieno@email.com | linkedin.com/in/davidotieno-exec",
    summary: "Executive operations and commercial leader with 12+ years of experience scaling revenue, leading multi-disciplinary teams of 40+ staff, and driving digital transformation across East African enterprises. Delivered KES 320M+ in cumulative revenue growth while optimizing operating margins by 18%.",
    skills: "Hard Skills: P&L Management, Commercial Strategy, Enterprise CRM, Market Expansion, Budgeting & Forecasting, Governance, KPI Dashboards\nSoft Skills: Executive Leadership, Board Stakeholder Communication, Change Management, Negotiation, Mentorship",
    experience: "Head of Operations & Growth | East Africa Enterprise Solutions, Nairobi (2021 – Present)\n- Grew annual recurring revenue by 64% (KES 140M to KES 230M) across Kenya, Uganda, and Tanzania.\n- Led a 42-person commercial, marketing, and customer success organization with 92% annual retention.\n- Negotiated strategic vendor and payment partnerships that reduced transaction overhead by 16%.\n\nRegional Business Development Manager | Summit Tech Group, Nairobi (2017 – 2021)\n- Expanded B2B client portfolio from 35 to 110 enterprise accounts within 4 years.\n- Launched a self-service digital onboarding channel that cut customer acquisition cost by 29%.\n\nOperations Supervisor | Rift Valley Commercial Services (2014 – 2017)\n- Supervised 18 branch staff and streamlined dispatch logistics, raising on-time fulfillment from 78% to 95%.",
    projects: "Board Digital Transformation Roadmap (2024–2026)\n- Directed ERP and CRM migration across 6 regional offices, improving executive reporting speed by 70%.",
    education: "Master of Business Administration (Strategic Management) | Strathmore Business School (2018 – 2020)\nBachelor of Business Management | Moi University (2010 – 2014)\n\nCertifications\n- Project Management Professional (PMP) | PMI (2022)\n- Executive Leadership Program | Kenya Institute of Management (2019)"
  }
};

const STRONG_VERBS = /^(achieved|accelerated|administered|analyzed|architected|automated|boosted|built|championed|collaborated|completed|consolidated|coordinated|created|cut|delivered|designed|developed|directed|drove|eliminated|engineered|established|executed|expanded|facilitated|generated|grew|implemented|improved|increased|initiated|launched|led|managed|mentored|modernized|negotiated|optimized|orchestrated|organized|oversaw|partnered|pioneered|planned|prepared|processed|produced|reconciled|redesigned|reduced|reengineered|resolved|revamped|scaled|secured|shortened|simplified|spearheaded|standardized|streamlined|strengthened|supervised|supported|trained|transformed|upgraded|won)\b/i;

const WEAK_OPENER_FIXES = [
  [/^(\s*[-•*]\s*)responsible\s+for\s+(managing|leading|building|designing|creating|handling|running)\b/i, "$1$2"],
  [/^(\s*[-•*]\s*)responsible\s+for\s+/i, "$1Managed "],
  [/^(\s*[-•*]\s*)duties\s+included\s+/i, "$1Executed "],
  [/^(\s*[-•*]\s*)in\s+charge\s+of\s+/i, "$1Directed "],
  [/^(\s*[-•*]\s*)helped\s+(with|to)\s+/i, "$1Supported "],
  [/^(\s*[-•*]\s*)helped\s+/i, "$1Supported "],
  [/^(\s*[-•*]\s*)worked\s+on\s+/i, "$1Delivered "],
  [/^(\s*[-•*]\s*)assisted\s+(with|in)\s+/i, "$1Collaborated on "],
  [/^(\s*[-•*]\s*)tasked\s+with\s+/i, "$1Spearheaded "],
  [/^(\s*[-•*]\s*)was\s+responsible\s+for\s+/i, "$1Led "]
];

const SOFT_SKILL_RX = /\b(communication|leadership|teamwork|collaboration|problem[- ]?solving|adaptability|time management|negotiation|mentorship|attention to detail|critical thinking|stakeholder|presentation|strategic thinking|interpersonal|creativity|empathy|conflict resolution)\b/i;

const PERSONAL_DATA_RX = /\b(id\s*(no|number)|national\s*id|marital\s*status|single|married|divorced|widowed|date\s*of\s*birth|d\.?o\.?b\.?|religion|christian|muslim|tribe|nationality|gender:\s*|sex:\s*|p\.?\s*o\.?\s*box\s*\d+|house\s*no\.?|plot\s*no\.?)\b/gi;

const COMMON_TYPOS = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bmanagment\b/gi, "management"],
  [/\bexperiance\b/gi, "experience"], [/\bproffesional\b/gi, "professional"],
  [/\bsucessful\b/gi, "successful"], [/\bresponsable\b/gi, "responsible"],
  [/\bacheived\b/gi, "achieved"], [/\bdevloped\b/gi, "developed"],
  [/\bcomunication\b/gi, "communication"], [/\bliaisoning\b/gi, "liaising"],
  [/\bcurriculm\b/gi, "curriculum"], [/\brefrences\b/gi, "references"],
  [/\b(\w+)\s+\1\b/gi, "$1"], [/\s+,/g, ","], [/\s+\./g, "."], [/\s{2,}/g, " "]
];

function extractYearsInOrder(text) {
  const lines = (text || "").split("\n").map((l) => l.trim()).filter((l) => l && !/^[-•*]/.test(l));
  const years = [];
  lines.forEach((ln) => {
    if (/present|current|now/i.test(ln)) { years.push(2099); return; }
    const ms = ln.match(/\b(19\d{2}|20\d{2})\b/g);
    if (ms && ms.length) years.push(Math.max(...ms.map(Number)));
  });
  return years;
}

function isReverseChrono(years) {
  if (years.length < 2) return true;
  for (let i = 1; i < years.length; i++) {
    if (years[i] > years[i - 1]) return false;
  }
  return true;
}

export function evaluateCvQuality(cv) {
  const level = cv.level || "entry";
  const checks = [];
  const fullText = [cv.name, cv.headline, cv.contact, cv.summary, cv.skills, cv.experience, cv.projects, cv.education].filter(Boolean).join("\n");
  const totalWords = fullText.trim().split(/\s+/).filter(Boolean).length;
  const estPages = Math.max(1, Math.round((totalWords / 430) * 10) / 10);
  const maxPages = level === "senior" ? 3.0 : 2.0;

  // 1. STRUCTURE & FORMATTING
  const lenOk = totalWords >= 120 && estPages <= maxPages;
  checks.push({
    pillar: "Structure",
    name: `Page Length (${level === "senior" ? "1–3" : "1–2"} Pages)`,
    pass: lenOk,
    status: lenOk ? "ok" : estPages > maxPages ? "miss" : "warn",
    detail: `~${estPages} page(s) (${totalWords} words)`
  });

  const ptNum = parseFloat(cv.pt || "11") || 11;
  const safeFonts = /arial|calibri|garamond|lato|inter|roboto|georgia/i;
  const layoutOk = safeFonts.test(cv.font || "Calibri") && ptNum >= 10 && ptNum <= 12;
  checks.push({
    pillar: "Structure",
    name: "Clean Font & 10–12 pt Size",
    pass: layoutOk,
    status: layoutOk ? "ok" : "warn",
    detail: `${cv.font || "Calibri"} at ${ptNum} pt (ATS readable)`
  });

  const expLines = (cv.experience || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const bullets = expLines.filter((l) => /^[-•*]/.test(l));
  const longLines = expLines.filter((l) => l.split(/\s+/).length > 28);
  const scanOk = bullets.length >= 2 && longLines.length === 0;
  checks.push({
    pillar: "Structure",
    name: "10-Second Scannability",
    pass: scanOk,
    status: scanOk ? "ok" : "warn",
    detail: `${bullets.length} bullet(s), ${longLines.length} overly dense line(s)`
  });

  checks.push({
    pillar: "Structure",
    name: "Standard PDF Format",
    pass: true,
    status: "ok",
    detail: "Single-column ATS PDF export ready"
  });

  // 2. ESSENTIAL SECTIONS
  const contact = cv.contact || "";
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(contact);
  const hasPhone = /(\+?\d[\d\s-]{7,})/.test(contact);
  const hasLink = /(linkedin\.com|github\.com|https?:\/\/|\.io|\.co\.ke|\.com\/)/i.test(contact);
  const badPersonal = [...new Set((fullText.match(PERSONAL_DATA_RX) || []).map((m) => m.trim()))];
  const contactOk = hasEmail && hasPhone && badPersonal.length === 0;
  checks.push({
    pillar: "Sections",
    name: "Contact & Privacy Guard",
    pass: contactOk,
    status: badPersonal.length ? "miss" : contactOk ? "ok" : "warn",
    detail: badPersonal.length
      ? `Remove unnecessary personal info: ${badPersonal.slice(0, 2).join(", ")}`
      : `${hasEmail ? "Email ✔" : "Add Email"} • ${hasPhone ? "Phone ✔" : "Add Phone"} • ${hasLink ? "Link ✔" : "Add LinkedIn"}`
  });

  const sumWords = (cv.summary || "").trim().split(/\s+/).filter(Boolean).length;
  const sumOk = sumWords >= 25 && sumWords <= 90;
  checks.push({
    pillar: "Sections",
    name: "Professional Summary (3–4 Lines)",
    pass: sumOk,
    status: sumOk ? "ok" : "warn",
    detail: sumWords === 0 ? "Add a 3–4 line top summary" : `${sumWords} words ${sumWords > 90 ? "(Trim to 3–4 lines)" : sumWords < 25 ? "(Add career focus)" : "(Concise pitch)"}`
  });

  const expYears = extractYearsInOrder(cv.experience);
  const expChronoOk = expLines.length > 0 && isReverseChrono(expYears);
  checks.push({
    pillar: "Sections",
    name: "Experience (Reverse-Chrono)",
    pass: expChronoOk,
    status: expLines.length === 0 ? "miss" : expChronoOk ? "ok" : "warn",
    detail: expLines.length === 0 ? "Add work or internship experience" : expChronoOk ? "Most recent role listed first" : "Put your newest role at the top"
  });

  const skillsStr = cv.skills || "";
  const skillTokens = skillsStr.split(/[,|\n•]+/).map((s) => s.trim()).filter(Boolean);
  const hasSoft = SOFT_SKILL_RX.test(skillsStr);
  const hasHard = skillTokens.length >= 4;
  const skillsOk = hasHard && hasSoft;
  checks.push({
    pillar: "Sections",
    name: "Hard + Soft Skills Mix",
    pass: skillsOk,
    status: skillsOk ? "ok" : "warn",
    detail: `${skillTokens.length} skill(s) • ${hasSoft ? "Includes soft skills ✔" : "Add 2–3 soft skills (e.g. Leadership)"}`
  });

  const eduStr = cv.education || "";
  const eduYears = extractYearsInOrder(eduStr);
  const hasCert = /certif|diploma|degree|bachelor|master|cpa|pmp|coursera|aws|google/i.test(eduStr);
  const eduOk = eduStr.trim().length > 12 && isReverseChrono(eduYears);
  checks.push({
    pillar: "Sections",
    name: "Education & Certifications",
    pass: eduOk,
    status: eduOk ? "ok" : "warn",
    detail: !eduStr.trim() ? "Add education & certifications" : `${hasCert ? "Credentials listed ✔" : "Add relevant certifications"}`
  });

  // 3. CONTENT QUALITY
  const allBullets = [
    ...(cv.experience || "").split("\n"),
    ...(cv.projects || "").split("\n")
  ].map((l) => l.trim()).filter((l) => /^[-•*]/.test(l));

  const weakBullets = allBullets.filter((b) => /^[-•*]\s*(responsible|duties|worked on|helped|assisted|tasked|was responsible)/i.test(b));
  const strongBullets = allBullets.filter((b) => STRONG_VERBS.test(b.replace(/^[-•*]\s*/, "")));
  const actionOk = allBullets.length >= 2 && weakBullets.length === 0 && strongBullets.length >= Math.ceil(allBullets.length * 0.6);
  checks.push({
    pillar: "Quality",
    name: "Strong Action Verbs",
    pass: actionOk,
    status: weakBullets.length ? "miss" : actionOk ? "ok" : "warn",
    detail: weakBullets.length
      ? `${weakBullets.length} weak starter(s) ("Responsible for...") — click Auto-Fix`
      : `${strongBullets.length}/${allBullets.length} bullets lead with strong verbs`
  });

  const quantBullets = allBullets.filter((b) => /(\d+\s*%|\bkes\s*[\d,]+|\$\s*[\d,]+|\b\d+\+|\b\d+x\b|\b\d{2,}\b)/i.test(b));
  const quantOk = allBullets.length > 0 && quantBullets.length >= Math.max(2, Math.ceil(allBullets.length * 0.45));
  checks.push({
    pillar: "Quality",
    name: "Quantified Achievements",
    pass: quantOk,
    status: quantOk ? "ok" : "warn",
    detail: `${quantBullets.length}/${allBullets.length} bullets include numbers/metrics`
  });

  let errorCount = 0;
  COMMON_TYPOS.forEach(([rx]) => {
    const m = fullText.match(rx);
    if (m) errorCount += m.length;
  });
  const typoOk = errorCount === 0;
  checks.push({
    pillar: "Quality",
    name: "Error-Free Proofread",
    pass: typoOk,
    status: typoOk ? "ok" : "miss",
    detail: typoOk ? "Zero spelling or spacing errors detected" : `${errorCount} typo / double-space issue(s) found`
  });

  const passed = checks.filter((c) => c.pass).length;
  const score = Math.round((passed / checks.length) * 100);
  return { score, passed, total: checks.length, estPages, totalWords, checks };
}

export function cleanAndRewriteCvText(text, isBulletsBlock = false) {
  let out = String(text || "");
  COMMON_TYPOS.forEach(([rx, rep]) => { out = out.replace(rx, rep); });

  if (isBulletsBlock) {
    out = out.split("\n").map((line) => {
      let l = line.trimEnd();
      if (!l.trim()) return "";
      if (/^[•*]/.test(l.trim())) l = l.trim().replace(/^[•*]\s*/, "- ");
      WEAK_OPENER_FIXES.forEach(([rx, rep]) => { l = l.replace(rx, rep); });
      // Capitalize first word right after "- "
      l = l.replace(/^-\s+([a-z])/, (_, ch) => `- ${ch.toUpperCase()}`);
      return l;
    }).join("\n");
  }
  return out.trim();
}

export function stripUnnecessaryPersonalInfo(contactLine) {
  return String(contactLine || "")
    .split("|")
    .map((part) => part.trim())
    .filter((part) => part && !PERSONAL_DATA_RX.test(part))
    .join(" | ");
}

// Finds existing Resume Builder DOM inputs automatically without brittle hardcoded IDs
function locateResumeFields(panel) {
  const inputs = [...panel.querySelectorAll("input:not([type=color]):not([type=checkbox]):not([type=file]), textarea, select")];
  const findField = (patterns, tagFilter = null) => {
    for (const el of inputs) {
      if (el.closest("#cvCoachCard")) continue;
      if (tagFilter && el.tagName !== tagFilter) continue;
      const lbl = el.previousElementSibling?.tagName === "LABEL"
        ? el.previousElementSibling.textContent
        : el.parentElement?.querySelector("label")?.textContent || "";
      const hay = `${el.id} ${el.name} ${el.placeholder || ""} ${lbl}`.toLowerCase();
      if (patterns.some((p) => p.test(hay))) return el;
    }
    return null;
  };

  return {
    name: findField([/full\s*name|your\s*name|resname/], "INPUT"),
    headline: findField([/headline|target\s*role|resheadline|title/], "INPUT"),
    contact: findField([/contact|email|phone|rescontact/]),
    summary: findField([/summary|profile|ressummary/], "TEXTAREA"),
    skills: findField([/skill|resskills/], "TEXTAREA"),
    experience: findField([/experience|resexp|work/], "TEXTAREA"),
    projects: findField([/project|proof|resproj/], "TEXTAREA"),
    education: findField([/education|certif|resedu/], "TEXTAREA"),
    fontSel: findField([/font|resfont/], "SELECT"),
    pdfBtn: [...panel.querySelectorAll("button")].find((b) => !b.closest("#cvCoachCard") && /download.*pdf|ats\s*pdf/i.test(b.textContent || "")),
    paper: panel.querySelector(".resume-paper, #resumePreview, [id*='Preview'], [class*='paper']")
  };
}

function setFieldVal(el, val) {
  if (!el || val === undefined || val === null) return;
  el.value = val;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

export function mountCvCoach(workspace) {
  if (!workspace || workspace.querySelector("#cvCoachCard")) return;
  const targetPanel = workspace.querySelector(".subpanel") || workspace;
  const fields = locateResumeFields(targetPanel);

  // Add Garamond (Classic 10–12pt Serif) into existing ATS Font selector
  if (fields.fontSel && ![...fields.fontSel.options].some((o) => o.value === "Garamond")) {
    const opt = document.createElement("option");
    opt.value = "Garamond";
    opt.textContent = "Garamond (Classic Editorial ATS Serif)";
    fields.fontSel.appendChild(opt);
  }

  const card = document.createElement("div");
  card.className = "card";
  card.id = "cvCoachCard";
  card.style.borderColor = "var(--accent)";
  card.innerHTML = `
    <h3>🎯 10/10 CV Quality Coach & Career-Level Templates <span id="cvScorePill" class="pill pill-ok">--/100</span></h3>
    <div class="row" style="margin-top:0;">
      <select id="cvLevelSel" style="flex:1;" title="Target Career Level (sets 1-2 vs 3 page guide)">
        <option value="entry">Entry-Level / Graduate (1 Page Target)</option>
        <option value="mid">Mid-Career Specialist (1–2 Pages Target)</option>
        <option value="senior">Senior / Executive 10+ Yrs (2–3 Pages Target)</option>
      </select>
      <select id="cvTemplateSel" style="flex:1.5;">
        <option value="">📄 Load Ready-to-Use CV Template (By Level & Industry)...</option>
        ${Object.entries(CV_TEMPLATES).map(([k, t]) => `<option value="${k}">${t.label}</option>`).join("")}
      </select>
      <select id="cvPtSel" style="width:94px;" title="Clean 10–12 pt Body Font Size">
        <option value="10pt">10 pt</option>
        <option value="10.5pt">10.5 pt</option>
        <option value="11pt" selected>11 pt</option>
        <option value="11.5pt">11.5 pt</option>
        <option value="12pt">12 pt</option>
      </select>
    </div>

    <div class="row" style="margin-top:8px;">
      <button id="cvAutoFixBtn" class="btn-sm">✨ 1-Click Auto-Fix CV</button>
      <button id="cvAddCertBtn" class="btn-outline btn-sm">+ Add Certification</button>
      <button id="cvScan10sBtn" class="btn-outline btn-sm" title="Highlight top 1/3 recruiter scan zone for 10 seconds">⏱ 10-Sec Scan Check</button>
      <button id="cvPasteToggleBtn" class="btn-outline btn-sm">📋 Review / Rewrite Pasted CV</button>
      <button id="cvQuickPdfBtn" class="btn-outline btn-sm">📄 Export ATS PDF</button>
    </div>

    <div id="cvCoachSummary" style="font-size:0.78rem;color:var(--muted);margin-top:8px;">Checking structure, essential sections, privacy, action verbs & metrics...</div>

    <details style="margin-top:6px;" open>
      <summary style="cursor:pointer;font-size:0.78rem;color:var(--accent);font-weight:700;">12-Point CV Quality Checklist (Structure • Sections • Content) ▾</summary>
      <div id="cvChecksGrid" class="cv-coach-grid"></div>
    </details>

    <!-- PASTE & REWRITE EXISTING CV DRAWER -->
    <div id="cvPasteDrawer" style="display:none;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
      <label style="margin-top:0;color:var(--accent);">Paste Your Existing CV Here for Instant Audit & Rewrite</label>
      <textarea id="cvPasteInput" style="min-height:110px;" placeholder="Paste your current CV text (including bullets like 'Responsible for sales')..."></textarea>
      <div class="row" style="margin-top:6px;">
        <button id="cvRewritePastedBtn" class="btn-sm">✨ Rewrite & Fix Pasted CV</button>
        <button id="cvCopyRewrittenBtn" class="btn-outline btn-sm">Copy Rewritten CV</button>
      </div>
      <div id="cvPastedReport" style="margin-top:6px;font-size:0.77rem;"></div>
    </div>
  `;

  targetPanel.prepend(card);

  let scanTimer = null;

  function applyTypographyOverrides() {
    const pt = card.querySelector("#cvPtSel").value || "11pt";
    const font = fields.fontSel ? fields.fontSel.value : "Calibri";
    const paper = fields.paper || targetPanel.querySelector(".resume-paper, #resumePreview, [id*='Preview']");
    if (paper) {
      paper.setAttribute("data-cv-size", pt);
      paper.style.setProperty("--cv-body-pt", pt);
      if (font === "Garamond") paper.setAttribute("data-cv-font", "Garamond");
      else paper.removeAttribute("data-cv-font");
    }
  }

  function runAudit() {
    applyTypographyOverrides();
    const cv = {
      level: card.querySelector("#cvLevelSel").value,
      font: fields.fontSel ? fields.fontSel.value : "Calibri",
      pt: card.querySelector("#cvPtSel").value,
      name: fields.name?.value || "",
      headline: fields.headline?.value || "",
      contact: fields.contact?.value || "",
      summary: fields.summary?.value || "",
      skills: fields.skills?.value || "",
      experience: fields.experience?.value || "",
      projects: fields.projects?.value || "",
      education: fields.education?.value || ""
    };

    const res = evaluateCvQuality(cv);
    const pill = card.querySelector("#cvScorePill");
    const cls = res.score >= 85 ? "pill pill-ok" : res.score >= 60 ? "pill pill-warn" : "pill pill-miss";
    pill.className = cls;
    pill.textContent = `${res.score}/100 (${res.passed}/${res.total})`;

    card.querySelector("#cvCoachSummary").innerHTML =
      `Est. Length: <strong>~${res.estPages} page(s)</strong> (${res.totalWords} words) • Passed <strong>${res.passed}/${res.total}</strong> recruiter &amp; ATS rules`;

    card.querySelector("#cvChecksGrid").innerHTML = res.checks.map((c) => {
      const ico = c.status === "ok" ? "✅" : c.status === "warn" ? "⚠️" : "❌";
      return `<div class="cv-check-row"><div><strong>${ico} ${c.name}</strong><div class="cv-check-note">${c.detail}</div></div><span class="pill pill-${c.status}">${c.pillar}</span></div>`;
    }).join("");
  }

  // Load Career-Level & Industry Template into existing Resume Builder fields
  card.querySelector("#cvTemplateSel").addEventListener("change", (e) => {
    const tpl = CV_TEMPLATES[e.target.value];
    if (!tpl) return;
    card.querySelector("#cvLevelSel").value = tpl.level;
    card.querySelector("#cvPtSel").value = tpl.pt;
    if (fields.fontSel) setFieldVal(fields.fontSel, tpl.font);
    setFieldVal(fields.name, tpl.name);
    setFieldVal(fields.headline, tpl.headline);
    setFieldVal(fields.contact, tpl.contact);
    setFieldVal(fields.summary, tpl.summary);
    setFieldVal(fields.skills, tpl.skills);
    setFieldVal(fields.experience, tpl.experience);
    setFieldVal(fields.projects, tpl.projects);
    setFieldVal(fields.education, tpl.education);
    runAudit();
    showToast(`Loaded template: ${tpl.label}`);
    e.target.value = "";
  });

  // 1-Click Auto-Fix: removes private data (ID/Marital Status), upgrades weak verbs, fixes typos & ensures Soft Skills
  card.querySelector("#cvAutoFixBtn").addEventListener("click", () => {
    const fixes = [];
    if (fields.contact && PERSONAL_DATA_RX.test(fields.contact.value)) {
      setFieldVal(fields.contact, stripUnnecessaryPersonalInfo(fields.contact.value));
      fixes.push("Removed unnecessary personal details");
    }
    if (fields.summary) {
      const cleanS = cleanAndRewriteCvText(fields.summary.value, false);
      if (cleanS !== fields.summary.value) { setFieldVal(fields.summary, cleanS); fixes.push("Cleaned summary typos"); }
    }
    if (fields.experience) {
      const cleanE = cleanAndRewriteCvText(fields.experience.value, true);
      if (cleanE !== fields.experience.value) { setFieldVal(fields.experience, cleanE); fixes.push("Upgraded weak verbs & bullets"); }
    }
    if (fields.projects) {
      const cleanP = cleanAndRewriteCvText(fields.projects.value, true);
      if (cleanP !== fields.projects.value) { setFieldVal(fields.projects, cleanP); }
    }
    if (fields.skills && !SOFT_SKILL_RX.test(fields.skills.value)) {
      const cur = fields.skills.value.trim();
      setFieldVal(fields.skills, cur ? `${cur}, Stakeholder Communication, Leadership, Problem Solving` : "Stakeholder Communication, Leadership, Problem Solving");
      fixes.push("Added Soft Skills balance");
    }
    runAudit();
    showToast(fixes.length ? `Auto-Fixed: ${fixes.join(" • ")}` : "Your CV already passes spelling, verb & privacy checks!");
  });

  // + Add Certification helper
  card.querySelector("#cvAddCertBtn").addEventListener("click", () => {
    if (!fields.education) { showToast("Education & Certifications field not found."); return; }
    const cur = fields.education.value.trim();
    const certLine = "- [Certification Name] | [Issuing Body] (2026)";
    const next = /certifications/i.test(cur) ? `${cur}\n${certLine}` : `${cur}\n\nCertifications\n${certLine}`;
    setFieldVal(fields.education, next.trim());
    fields.education.focus();
    runAudit();
    showToast("Added Certification entry under Education!");
  });

  // 10-Second Recruiter Scan Simulator
  card.querySelector("#cvScan10sBtn").addEventListener("click", (e) => {
    const paper = fields.paper || targetPanel.querySelector(".resume-paper, #resumePreview, [id*='Preview']");
    if (!paper) { showToast("Scroll down to view your CV preview."); return; }
    if (scanTimer) {
      clearInterval(scanTimer); scanTimer = null;
      paper.classList.remove("cv-scan-10s");
      e.target.textContent = "⏱ 10-Sec Scan Check";
      e.target.className = "btn-outline btn-sm";
      return;
    }
    paper.classList.add("cv-scan-10s");
    paper.scrollIntoView({ behavior: "smooth", block: "center" });
    let sec = 10;
    e.target.className = "btn-sm";
    e.target.textContent = `⏱ Scanning (${sec}s)...`;
    scanTimer = setInterval(() => {
      sec--;
      if (sec <= 0) {
        clearInterval(scanTimer); scanTimer = null;
        paper.classList.remove("cv-scan-10s");
        e.target.textContent = "⏱ 10-Sec Scan Check";
        e.target.className = "btn-outline btn-sm";
        showToast("10 seconds up! Could you instantly spot your Role, Top 3 Skills & Biggest Metric?");
      } else {
        e.target.textContent = `⏱ Scanning (${sec}s)...`;
      }
    }, 1000);
  });

  // Quick PDF export button
  card.querySelector("#cvQuickPdfBtn").addEventListener("click", () => {
    if (fields.pdfBtn) fields.pdfBtn.click();
    else showToast("Click Download Clean ATS PDF in the builder below.");
  });

  // Paste & Review / Rewrite Existing CV Drawer
  card.querySelector("#cvPasteToggleBtn").addEventListener("click", () => {
    const d = card.querySelector("#cvPasteDrawer");
    d.style.display = d.style.display === "none" ? "block" : "none";
  });
  card.querySelector("#cvRewritePastedBtn").addEventListener("click", () => {
    const ta = card.querySelector("#cvPasteInput");
    const raw = (ta.value || "").trim();
    if (!raw) { showToast("Paste your existing CV text first."); return; }
    const cleaned = cleanAndRewriteCvText(raw, true).replace(PERSONAL_DATA_RX, "[REMOVED PERSONAL INFO]");
    ta.value = cleaned;
    const quickEval = evaluateCvQuality({
      level: card.querySelector("#cvLevelSel").value,
      font: "Calibri", pt: "11pt",
      contact: raw.slice(0, 260),
      summary: raw.slice(0, 400),
      skills: raw,
      experience: cleaned,
      education: raw
    });
    card.querySelector("#cvPastedReport").innerHTML =
      `<span class="pill ${quickEval.score >= 80 ? "pill-ok" : "pill-warn"}">Pasted CV Score: ${quickEval.score}/100</span> &nbsp;Upgraded weak bullet verbs, cleaned typos/spacing, and flagged private info.`;
    showToast("Rewrote pasted CV! Review and copy above.");
  });
  card.querySelector("#cvCopyRewrittenBtn").addEventListener("click", async () => {
    const txt = card.querySelector("#cvPasteInput").value;
    if (!txt) return;
    try { await navigator.clipboard.writeText(txt); showToast("Copied rewritten CV!"); } catch { showToast("Select and press Ctrl+C to copy."); }
  });

  // Live audit on any edit inside Resume Builder
  card.querySelector("#cvLevelSel").addEventListener("change", runAudit);
  card.querySelector("#cvPtSel").addEventListener("change", runAudit);
  let auditDebounce = null;
  targetPanel.addEventListener("input", (e) => {
    if (e.target.closest("#cvCoachCard")) return;
    clearTimeout(auditDebounce);
    auditDebounce = setTimeout(runAudit, 220);
  });
  targetPanel.addEventListener("change", (e) => {
    if (e.target.closest("#cvCoachCard")) return;
    runAudit();
  });

  runAudit();
}



