import { pointToProblem, findNextRegexMatch } from "../utils/problemPointer.js?v=54";
import { copyText, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=54";
import { saveWorkspace, loadWorkspace, clearWorkspace } from "../utils/studioStore.js?v=54";

const MASTER_10_CV = {
  level: "mid",
  font: "Calibri",
  bodyPt: "11",
  name: "[YOUR FULL NAME]",
  headline: "[Your Target Job Title]",
  contact: "[City, Country — e.g., Nairobi, Kenya] | [Phone Number] | [Professional Email] | [LinkedIn URL / Portfolio]",
  summary: "Results-driven [Your Profession] with [X]+ years of experience in [Key Skill 1], [Key Skill 2], and [Key Skill 3]. Proven track record of [major achievement, e.g., increasing operational efficiency by 25% / driving KES 5M+ in annual revenue]. Skilled at [core strength] and committed to delivering high-impact solutions in fast-paced environments.",
  skills: "• Technical Skills: [Skill 1, e.g., Financial Modeling] | [Skill 2, e.g., Advanced Excel & SQL] | [Skill 3, e.g., CRM Management]\n• Professional Skills: [Skill 4, e.g., Project Management] | [Skill 5, e.g., Stakeholder Engagement] | [Skill 6, e.g., Team Leadership]",
  experience: "[Most Recent Job Title]\n[Company Name] | [City, Country] | [Month Year] – Present\n• Spearheaded [project or initiative], resulting in a [X%] increase/decrease in [metric, e.g., customer retention / processing time].\n• Managed a portfolio/budget/team of [number], consistently exceeding quarterly targets by [X%].\n• Streamlined [process or workflow] by implementing [tool/method], saving the company [X hours/KES] per month.\n• Collaborated with cross-functional teams to deliver [key project] ahead of schedule and under budget.\n\n[Previous Job Title]\n[Company Name] | [City, Country] | [Month Year] – [Month Year]\n• Grew [sales/client base/engagement] by [X%] within [timeframe] through targeted [strategy/action].\n• Resolved [type of complex issue], improving client satisfaction scores from [X%] to [Y%].\n• Trained and mentored [number] junior staff members, improving team productivity and reducing onboarding time by [X%].",
  projects: "",
  education: "[Degree or Diploma Title, e.g., Bachelor of Commerce (Finance)]\n[University or Institution Name] | [Graduation Year]\n• Relevant Honors/Coursework: [Optional, e.g., Second Class Honors (Upper Division)]",
  certifications: "• [Certification Name, e.g., CPA (K) / PMP / AWS Certified] – [Issuing Organization, Year]\n• [Relevant Short Course or License] – [Issuing Organization, Year]",
  referees: "Available upon request. (Or list 2–3 professional referees with their Name, Title, Organization, Phone, and Email if specifically requested by the employer)."
};

const CV_PRESETS = {
  master_10: { label: "📋 10/10 Standard CV Template (Copy & Fill In)", data: MASTER_10_CV },
  entry_tech: {
    label: "💻 Entry-Level — Tech / IT & Web Dev (1 Page)",
    data: {
      level: "entry", font: "Calibri", bodyPt: "11",
      name: "Brandon Ochieng",
      headline: "Junior Full-Stack Developer & Business IT Specialist",
      contact: "Nairobi, Kenya | +254 700 000 000 | brandon.ochieng@email.com | linkedin.com/in/brandonochiengtech | github.com/Brandon7-j",
      summary: "Results-driven Business IT developer with hands-on experience in JavaScript, PHP/Laravel, MySQL, and responsive web design. Built a live 5-in-1 browser productivity suite and full-stack laundry and SACCO web platforms. Skilled at turning operational bottlenecks into clean, fast web tools.",
      skills: "• Technical Skills: JavaScript (ES6+), HTML5/CSS3, PHP, Laravel, MySQL, Python, Git/GitHub, REST APIs, M-Pesa Daraja API\n• Professional Skills: Stakeholder Communication, Lead Generation, Problem Solving, Team Collaboration, Documentation",
      experience: "Lead Generation & Digital Operations Associate\nKazzy Grid | Nairobi, Kenya | 2026 – Present\n• Sourced and verified 60+ qualified B2B leads per month, maintaining 99% CRM tracking accuracy.\n• Drafted structured LinkedIn content and campaign updates that increased page engagement by 35%.\n• Streamlined weekly reporting sheets, cutting audit prep time by 40% each week.\n\nWeb Application Developer (Academic & Client Projects)\nStrathmore University DBIT Projects | Nairobi, Kenya | 2025 – 2026\n• Built full-stack PHP, Laravel, and MySQL systems (Aqualine Laundry, DriveEasy Rentals, Ereteti SACCO) with admin dashboards.\n• Engineered Ochieng's Tools, an offline-ready 5-in-1 creator and ATS web suite hosted on GitHub Pages.",
      projects: "Ochieng's Tools (Creator & ATS Suite) | brandon7-j.github.io/creator-suite\n• Developed a zero-cost client-side web suite featuring IndexedDB persistence, Canvas graphics editor, and ATS PDF export.",
      education: "Diploma in Business Information Technology (DBIT)\nStrathmore University | 2026\n• Relevant Coursework: Web Application Development, Computer Networks, Data Structures & Algorithms (C++), OOAD",
      certifications: "• Generative AI Literacy & Prompt Engineering – Online Certification, 2026\n• HackerRank AI Engineering & Web Development Challenges – 2026",
      referees: "Available upon request."
    }
  },
  mid_marketing: {
    label: "📈 Mid-Career — Digital Marketing & Growth (1–2 Pages)",
    data: {
      level: "mid", font: "Arial", bodyPt: "11",
      name: "Brandon Ochieng",
      headline: "Digital Marketing & Lead Generation Specialist",
      contact: "Nairobi, Kenya | +254 700 000 000 | brandon.ochieng@email.com | linkedin.com/in/brandonochiengtech",
      summary: "Results-driven Digital Marketing Specialist with 4+ years of experience in B2B lead generation, paid social campaigns, and local SEO. Proven track record of increasing qualified monthly inquiries by 38% and lifting client ROAS from 2.4x to 4.1x. Skilled at turning audience data into repeatable growth funnels.",
      skills: "• Technical Skills: Meta Ads | Google Ads | Local SEO & Google Business Profile | GA4 & UTM Tracking | CRM Pipelines\n• Professional Skills: Client Presentation | Stakeholder Engagement | Strategic Planning | Team Leadership",
      experience: "Digital Marketing Specialist\nKazzy Grid | Nairobi, Kenya | Jan 2024 – Present\n• Increased qualified monthly B2B leads by 38% through targeted LinkedIn carousels and WhatsApp funnels.\n• Managed KES 450,000+ in quarterly ad spend, improving return on ad spend (ROAS) from 2.4x to 4.1x.\n• Audited 25+ local Google Business Profiles, lifting client map calls and direction clicks by 52%.\n\nSocial Media & Content Coordinator\nSavannah Digital Agency | Nairobi, Kenya | Mar 2022 – Dec 2023\n• Grew organic reach by 110% across 8 SME accounts within 12 months through weekly content systems.\n• Reduced creative turnaround time by 40% by implementing reusable brand-kit templates.",
      projects: "",
      education: "Bachelor of Commerce (Marketing)\nUniversity of Nairobi | 2021\n• Second Class Honors (Upper Division)",
      certifications: "• Google Analytics 4 (GA4) Certification – Google Skillshop, 2025\n• Meta Certified Digital Marketing Associate – Meta, 2024",
      referees: "Available upon request."
    }
  },
  mid_finance: {
    label: "💼 Mid-Career — Finance & Accounting CPA-K (1–2 Pages)",
    data: {
      level: "mid", font: "Garamond", bodyPt: "11.5",
      name: "Jane Wanjiku Mwangi",
      headline: "Accountant & Financial Operations Officer (CPA-K)",
      contact: "Nairobi, Kenya | +254 700 000 000 | jane.mwangi@email.com | linkedin.com/in/janemwangi-cpa",
      summary: "Certified Public Accountant (CPA-K) with 5+ years of experience in financial reporting, KRA tax compliance, and M-Pesa/bank reconciliations. Proven track record of cutting month-end closing times by 50% and reconciling KES 18M+ monthly with zero audit variances. Skilled at tightening financial controls in high-volume environments.",
      skills: "• Technical Skills: QuickBooks & Sage | Advanced Excel & SQL | KRA iTax & eTIMS | IFRS Reporting | M-Pesa Reconciliation\n• Professional Skills: Stakeholder Communication | Ethical Leadership | Analytical Problem Solving | Audit Readiness",
      experience: "Accountant\nHorizon Logistics Ltd | Nairobi, Kenya | Jan 2023 – Present\n• Reconciled KES 18M+ in monthly M-Pesa Till, Paybill, and bank transactions with 100% accuracy.\n• Shortened month-end closing from 10 business days to 5 days by automating Excel reconciliation sheets.\n• Filed monthly statutory returns (VAT, PAYE, SHA, NSSF, eTIMS) on time with zero KRA penalties.\n\nAccounts Assistant\nMetro Retail Group | Nairobi, Kenya | Jun 2021 – Dec 2022\n• Processed 120+ supplier invoices monthly and cut overdue receivables by 28% within 2 quarters.\n• Supported external auditors in completing two consecutive unqualified annual audits ahead of schedule.",
      projects: "",
      education: "Bachelor of Commerce (Finance)\nKenyatta University | 2021\n• Second Class Honors (Upper Division)",
      certifications: "• Certified Public Accountant (CPA-K) – KASNEB, 2023\n• Financial Modeling & Valuation Essentials – CFI, 2024",
      referees: "Available upon request."
    }
  },
  senior_exec: {
    label: "🏛 Senior / Executive Leader — 10+ Years (2–3 Pages)",
    data: {
      level: "senior", font: "Garamond", bodyPt: "11",
      name: "David Ochieng Otieno",
      headline: "Head of Commercial Operations & Digital Strategy",
      contact: "Nairobi, Kenya | +254 700 000 000 | david.otieno@email.com | linkedin.com/in/davidotieno-exec",
      summary: "Executive commercial leader with 12+ years of experience scaling revenue, leading 40+ staff, and driving enterprise digital transformation across East Africa. Delivered KES 320M+ in cumulative revenue growth while improving operating margins by 18%. Skilled at aligning board strategy with frontline execution.",
      skills: "• Technical Skills: P&L Management | Commercial Strategy | Enterprise CRM | Budgeting & Forecasting | KPI Dashboards\n• Professional Skills: Executive Leadership | Board Stakeholder Engagement | Change Management | Strategic Negotiation",
      experience: "Head of Operations & Growth\nEast Africa Enterprise Solutions | Nairobi, Kenya | Jan 2021 – Present\n• Grew annual recurring revenue by 64% (KES 140M to KES 230M) across Kenya, Uganda, and Tanzania.\n• Led a 42-person commercial and operations organization with 92% annual staff retention.\n• Negotiated strategic vendor partnerships that reduced transaction overhead by 16%.\n\nRegional Business Development Manager\nSummit Tech Group | Nairobi, Kenya | Feb 2017 – Dec 2020\n• Expanded B2B client portfolio from 35 to 110 enterprise accounts within 4 years.\n• Launched digital self-service onboarding that cut customer acquisition cost by 29%.",
      projects: "",
      education: "Master of Business Administration (Strategic Management)\nStrathmore Business School | 2020\n\nBachelor of Business Management\nMoi University | 2014",
      certifications: "• Project Management Professional (PMP) – PMI, 2022\n• Executive Leadership Program – Kenya Institute of Management, 2019",
      referees: "Available upon request."
    }
  }
};

const GOOD_VS_BAD_ROWS = [
  ["Opening Summary", "Tailored 3–4 line pitch highlighting years of experience, core skills, and a top achievement.", "Generic \"Objective\" (e.g., \"Seeking a challenging role in a reputable organization...\")."],
  ["Work Experience", "Action verbs + numbers showing results (\"Increased sales by 22%\").", "Copied job description (\"Responsible for answering calls and making sales\")."],
  ["Layout & Design", "Clean, single-column layout with clear headings, plenty of white space, and standard fonts (10–12 pt).", "Cluttered walls of text, fancy multi-column graphics, tiny fonts, or inconsistent spacing."],
  ["Length", "1–2 pages containing only relevant, recent experience.", "4+ pages listing every high school club or irrelevant task from 15 years ago."],
  ["Personal Details", "Name, phone, professional email, city/town, and LinkedIn/portfolio link.", "Unnecessary sensitive info (National ID number, date of birth, marital status, religion)."],
  ["Customization", "Adapted to each job using exact keywords from the job advert.", "One-size-fits-all document sent to 50 different roles without changes."],
  ["File & Contact", "Saved as a clean PDF (FirstName_LastName_CV.pdf) with a professional email.", "Sent as an unformatted Word file (cv_final_2.docx) with an unprofessional email (coolguy99@...)."]
];

const STRONG_VERBS = /^(achieved|accelerated|administered|analyzed|architected|automated|boosted|built|championed|collaborated|completed|consolidated|coordinated|created|cut|delivered|designed|developed|directed|drove|eliminated|engineered|established|executed|expanded|facilitated|filed|generated|grew|implemented|improved|increased|initiated|launched|led|managed|mentored|modernized|negotiated|optimized|orchestrated|organized|oversaw|partnered|pioneered|planned|prepared|processed|produced|reconciled|redesigned|reduced|reengineered|resolved|revamped|scaled|secured|shortened|simplified|sourced|spearheaded|standardized|streamlined|strengthened|supervised|supported|trained|transformed|upgraded|won)\b/i;

const WEAK_OPENER_FIXES = [
  [/^(\s*[•\-*]\s*)responsible\s+for\s+(managing|leading|building|designing|creating|handling|running)\b/i, "$1$2"],
  [/^(\s*[•\-*]\s*)responsible\s+for\s+/i, "$1Managed "],
  [/^(\s*[•\-*]\s*)duties\s+included\s+/i, "$1Executed "],
  [/^(\s*[•\-*]\s*)in\s+charge\s+of\s+/i, "$1Directed "],
  [/^(\s*[•\-*]\s*)helped\s+(with|to)\s+/i, "$1Supported "],
  [/^(\s*[•\-*]\s*)helped\s+/i, "$1Supported "],
  [/^(\s*[•\-*]\s*)worked\s+on\s+/i, "$1Delivered "],
  [/^(\s*[•\-*]\s*)assisted\s+(with|in)\s+/i, "$1Collaborated on "],
  [/^(\s*[•\-*]\s*)tasked\s+with\s+/i, "$1Spearheaded "],
  [/^(\s*[•\-*]\s*)was\s+responsible\s+for\s+/i, "$1Led "]
];

const SENSITIVE_RX = /\b(national\s*id|id\s*(no|number)|passport\s*(no|number)|marital\s*status|single|married|divorced|widowed|date\s*of\s*birth|d\.?o\.?b\.?|tribe|religion|christian|muslim|primary\s*school|kcpe|house\s*no\.?|plot\s*no\.?)\b/gi;
const GENERIC_OBJ_RX = /\b(seeking a challenging role|reputable organization|dynamic organization|career objective|to work in a challenging)\b/i;
const UNPRO_EMAIL_RX = /\b(coolguy|sexy|baby|princess|swag|baddie|bossman|killer|420|69|hotboy|cutie)[a-z0-9._-]*@/i;
const SOFT_SKILL_RX = /\b(communication|leadership|teamwork|collaboration|problem[- ]?solving|adaptability|time management|negotiation|mentorship|stakeholder|presentation|strategic|management|engagement)\b/i;
const TYPO_FIXES = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bmanagment\b/gi, "management"],
  [/\bexperiance\b/gi, "experience"], [/\bproffesional\b/gi, "professional"],
  [/\bsucessful\b/gi, "successful"], [/\bresponsable\b/gi, "responsible"],
  [/\bacheived\b/gi, "achieved"], [/\bdevloped\b/gi, "developed"],
  [/\bcomunication\b/gi, "communication"], [/\brefrences\b/gi, "references"],
  [/\b(\w+)\s+\1\b/gi, "$1"], [/\s+,/g, ","], [/\s+\./g, "."], [/[ \t]{2,}/g, " "]
];

const STOP_WORDS = new Set(["the","and","for","with","that","this","from","your","will","have","are","our","you","who","all","can","not","but","has","was","were","been","into","more","than","such","their","about","able","must","work","role","team","using","experience","skills","years","including","strong","ability","within","across","through","other","related","ensure","support","working","knowledge"]);

function esc(str) {
  return String(str || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
}

function buildCvPdfFilename(fullName) {
  const clean = String(fullName || "").replace(/\[|\]/g, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length || /your\s+full\s+name/i.test(clean)) return "FirstName_LastName_CV.pdf";
  return parts.map((p) => p.replace(/[^a-zA-Z0-9-]/g, "")).filter(Boolean).join("_") + "_CV.pdf";
}

function cleanBullets(text, isBullets = true) {
  let out = String(text || "");
  TYPO_FIXES.forEach(([rx, rep]) => { out = out.replace(rx, rep); });
  if (!isBullets) return out.trim();
  return out.split("\n").map((ln) => {
    let l = ln.trimEnd();
    if (!l.trim()) return "";
    if (/^[-*]/.test(l.trim())) l = "• " + l.trim().replace(/^[-*]\s*/, "");
    WEAK_OPENER_FIXES.forEach(([rx, rep]) => { l = l.replace(rx, rep); });
    l = l.replace(/^•\s+([a-z])/, (_, ch) => `• ${ch.toUpperCase()}`);
    return l;
  }).join("\n").trim();
}

function findFirstFieldMatch(cv, regex) {
  const ordered = [
    ["#resName", cv.name, ""],
    ["#resHeadline", cv.headline, ""],
    ["#resContact", cv.contact, ""],
    ["#resSummary", cv.summary, "PROFESSIONAL SUMMARY"],
    ["#resSkills", cv.skills, "CORE COMPETENCIES"],
    ["#resExp", cv.experience, "WORK EXPERIENCE"],
    ["#resProj", cv.projects, "KEY PROJECTS"],
    ["#resEdu", cv.education, "EDUCATION"],
    ["#resCerts", cv.certifications, "CERTIFICATIONS"],
    ["#resRefs", cv.referees, "REFEREES"]
  ];
  for (const [sel, val, sec] of ordered) {
    const str = String(val || "");
    const m = str.match(regex);
    if (m) return { sel, sec, matchText: m[0] };
  }
  return null;
}

function findUnquantifiedBullet(text) {
  const lines = String(text || "").split("\n");
  let offset = 0;
  for (const ln of lines) {
    const t = ln.trim();
    if (/^[•\-*]/.test(t) && !/(\d+\s*%|\bkes\s*[\d,]+|\$\s*[\d,]+|\b\d+\+|\b\d+x\b|\b\d{2,}\b)/i.test(t)) {
      return { start: offset, end: offset + ln.length };
    }
    offset += ln.length + 1;
  }
  return null;
}

function evaluateCv(cv) {
  const full = [cv.name, cv.headline, cv.contact, cv.summary, cv.skills, cv.experience, cv.projects, cv.education, cv.certifications, cv.referees].filter(Boolean).join("\n");
  const words = full.trim().split(/\s+/).filter(Boolean).length;
  const estPages = Math.max(1, Math.round((words / 430) * 10) / 10);
  const maxPages = cv.level === "senior" ? 3.0 : 2.0;
  const checks = [];

  // 1. Length
  checks.push({
    id: "cv_len", pillar: "Structure", name: `Length (${cv.level === "senior" ? "1–3" : "1–2"} Pages)`,
    pass: words >= 120 && estPages <= maxPages,
    status: words < 120 ? "warn" : estPages <= maxPages ? "ok" : "miss",
    detail: `~${estPages} page(s) (${words} words)`,
    selector: words < 120 ? "#resSummary" : "#resExp",
    previewSec: words < 120 ? "PROFESSIONAL SUMMARY" : "WORK EXPERIENCE",
    fixHint: words < 120 ? "Add more concrete achievements here so your CV fills at least 1 strong page." : "Trim older or redundant bullets here to stay within 1–2 crisp pages."
  });

  // 2. Clean Font & 10-12 pt
  const pt = parseFloat(cv.bodyPt) || 11;
  checks.push({
    id: "cv_font", pillar: "Structure", name: "Clean Font & 10–12 pt",
    pass: pt >= 10 && pt <= 12,
    status: pt >= 10 && pt <= 12 ? "ok" : "warn",
    detail: `${cv.font} at ${pt} pt • Single-column ATS`,
    selector: "#resPt",
    fixHint: "Keep body size between 10 pt and 12 pt for clean ATS readability."
  });

  // 3. Opening Summary vs Generic Objective
  const sumW = (cv.summary || "").trim().split(/\s+/).filter(Boolean).length;
  const hasGenObj = GENERIC_OBJ_RX.test(cv.summary || "");
  checks.push({
    id: "cv_summary", pillar: "Sections", name: "3–4 Line Summary (No Objective)",
    pass: sumW >= 25 && sumW <= 90 && !hasGenObj,
    status: hasGenObj ? "miss" : sumW >= 25 && sumW <= 90 ? "ok" : "warn",
    detail: hasGenObj ? "Replace generic 'Objective' with a results pitch" : `${sumW} words (ideal 30–75w)`,
    selector: "#resSummary",
    regex: hasGenObj ? GENERIC_OBJ_RX : null,
    previewSec: "PROFESSIONAL SUMMARY",
    fixHint: hasGenObj ? "Replace this generic objective phrase with your years of experience, top skills & biggest result." : "Aim for 3–4 punchy lines (30–75 words) summarizing your value."
  });

  // 4. Contact, Privacy Guard & Professional Email
  const privHit = findFirstFieldMatch(cv, SENSITIVE_RX);
  const badPriv = [...new Set((full.match(SENSITIVE_RX) || []).map((s) => s.trim()))];
  const badEmail = UNPRO_EMAIL_RX.test(cv.contact || "");
  const hasMail = /@/.test(cv.contact || "");
  const hasPhone = /\d{7,}|\[phone/i.test(cv.contact || "");
  checks.push({
    id: "cv_contact", pillar: "Sections", name: "Privacy-Safe Contact & Email",
    pass: badPriv.length === 0 && !badEmail && hasMail && hasPhone,
    status: badPriv.length || badEmail ? "miss" : hasMail && hasPhone ? "ok" : "warn",
    detail: badPriv.length ? `Remove sensitive info: ${badPriv.slice(0, 2).join(", ")}`
      : badEmail ? "Use a professional email (First.Last@email.com)"
      : "Clean contact line & filename: " + buildCvPdfFilename(cv.name),
    selector: privHit ? privHit.sel : "#resContact",
    regex: privHit ? SENSITIVE_RX : badEmail ? UNPRO_EMAIL_RX : null,
    previewSec: privHit ? privHit.sec : "",
    fixHint: badPriv.length ? "Delete this unnecessary personal detail (ID, DOB, marital status, tribe, or religion)."
      : badEmail ? "Replace this informal email with a clean FirstName.LastName@email.com address."
      : "Include City, Phone Number, Professional Email, and LinkedIn / Portfolio link."
  });

  // 5. Core Competencies (Hard + Soft Skills)
  const hasSoft = SOFT_SKILL_RX.test(cv.skills || "");
  const skillCount = (cv.skills || "").split(/[|,\n•]+/).map((s) => s.trim()).filter(Boolean).length;
  checks.push({
    id: "cv_skills", pillar: "Sections", name: "Core Competencies (Hard + Soft)",
    pass: skillCount >= 4 && hasSoft,
    status: skillCount >= 4 && hasSoft ? "ok" : "warn",
    detail: `${skillCount} items • ${hasSoft ? "Includes professional/soft skills ✔" : "Add soft skills"}`,
    selector: "#resSkills",
    previewSec: "CORE COMPETENCIES",
    fixHint: "List both Technical Skills and 2–3 Professional/Soft Skills (e.g., Communication, Leadership)."
  });

  // 6. Action Verbs vs Duties
  const weakLineRx = /^[•\-*]\s*(responsible|duties|worked on|helped|assisted|tasked|was responsible)[^\n]*/im;
  const expWeakHit = weakLineRx.test(cv.experience || "");
  const allBullets = [...(cv.experience || "").split("\n"), ...(cv.projects || "").split("\n")]
    .map((l) => l.trim()).filter((l) => /^[•\-*]/.test(l));
  const weakB = allBullets.filter((b) => /^[•\-*]\s*(responsible|duties|worked on|helped|assisted|tasked|was responsible)/i.test(b));
  const strongB = allBullets.filter((b) => STRONG_VERBS.test(b.replace(/^[•\-*]\s*/, "")));
  checks.push({
    id: "cv_verbs", pillar: "Quality", name: "Achievements Over Duties",
    pass: allBullets.length >= 2 && weakB.length === 0 && strongB.length >= Math.ceil(allBullets.length * 0.6),
    status: weakB.length ? "miss" : allBullets.length >= 2 ? "ok" : "warn",
    detail: weakB.length ? `${weakB.length} duty starter(s) ("Responsible for...") — click to locate` : `${strongB.length}/${allBullets.length} bullets start with strong verbs`,
    selector: expWeakHit || !cv.projects.trim() ? "#resExp" : "#resProj",
    regex: weakB.length ? weakLineRx : null,
    previewSec: expWeakHit || !cv.projects.trim() ? "WORK EXPERIENCE" : "KEY PROJECTS",
    fixHint: "Start this bullet with a strong action verb (Managed, Increased, Built, Streamlined) instead of listing a duty."
  });

  // 7. Quantified Results
  const quantB = allBullets.filter((b) => /(\d+\s*%|\bkes\s*[\d,]+|\$\s*[\d,]+|\b\d+\+|\b\d+x\b|\[x%\]|\[number\])/i.test(b));
  const unquant = findUnquantifiedBullet(cv.experience || "") || findUnquantifiedBullet(cv.projects || "");
  const unquantInExp = Boolean(findUnquantifiedBullet(cv.experience || ""));
  checks.push({
    id: "cv_quant", pillar: "Quality", name: "Quantified Results",
    pass: allBullets.length > 0 && quantB.length >= Math.max(2, Math.ceil(allBullets.length * 0.45)),
    status: quantB.length >= 2 ? "ok" : "warn",
    detail: `${quantB.length}/${allBullets.length} bullets contain numbers/metrics`,
    selector: unquantInExp || !cv.projects.trim() ? "#resExp" : "#resProj",
    matchStart: unquant?.start ?? -1,
    matchEnd: unquant?.end ?? -1,
    previewSec: unquantInExp || !cv.projects.trim() ? "WORK EXPERIENCE" : "KEY PROJECTS",
    fixHint: "Add a measurable metric (%, KES amount, time saved, or count) to this bullet point."
  });

  // 8. Education, Credentials & Referees (respects entry-level CVs with Projects & no Certifications)
  const hasEdu = (cv.education || "").trim().length > 10;
  const hasCert = (cv.certifications || "").trim().length > 8;
  const hasProj = (cv.projects || "").trim().length > 20;
  const hasRef = (cv.referees || "").trim().length > 8;
  const credOk = hasEdu && hasRef && (hasCert || hasProj);
  const missingSecSel = !hasEdu ? "#resEdu" : !hasRef ? "#resRefs" : "#resCerts";
  const missingSecName = !hasEdu ? "EDUCATION" : !hasRef ? "REFEREES" : "CERTIFICATIONS";
  checks.push({
    id: "cv_eduref", pillar: "Sections", name: "Education, Credentials & Referees",
    pass: credOk,
    status: credOk ? "ok" : "warn",
    detail: `${hasEdu ? "Edu ✔" : "Add Edu"} • ${hasCert ? "Certs ✔" : hasProj ? "Projects ✔ (Certs optional)" : "Add Certs/Projects"} • ${hasRef ? "Referees ✔" : "Add Referees"}`,
    selector: missingSecSel,
    previewSec: missingSecName,
    fixHint: !hasEdu ? "Add your degree, diploma, school name, and graduation year here."
      : !hasRef ? "Add 'Available upon request.' or 2–3 professional referees here."
      : "Add certifications if you have them, or list your Key Projects."
  });

  // 9. Error-Free Proofread
  const combinedTypoRx = new RegExp(TYPO_FIXES.map(([rx]) => `(?:${rx.source})`).join("|"), "i");
  const typoHit = findFirstFieldMatch(cv, combinedTypoRx);
  let typos = 0;
  TYPO_FIXES.forEach(([rx]) => { const m = full.match(rx); if (m) typos += m.length; });
  checks.push({
    id: "cv_typos", pillar: "Quality", name: "Error-Free Proofread",
    pass: typos === 0,
    status: typos === 0 ? "ok" : "miss",
    detail: typos === 0 ? "Zero spelling or spacing errors" : `${typos} typo / spacing issue(s) found — click to locate`,
    selector: typoHit ? typoHit.sel : "#resExp",
    regex: combinedTypoRx,
    previewSec: typoHit ? typoHit.sec : "",
    fixHint: "Fix this highlighted typo, repeated word, or double space (or click '✨ 1-Click Auto-Fix CV')."
  });

  // 10. Fill-In Placeholders Guard
  const bracketRx = /\[[^\]\n]{2,70}\]/;
  const bracketHit = findFirstFieldMatch(cv, bracketRx);
  const brackets = full.match(/\[[^\]\n]{2,70}\]/g) || [];
  if (brackets.length) {
    checks.push({
      id: "cv_brackets", pillar: "Ready", name: "Replace [Brackets]",
      pass: false, status: "miss",
      detail: `${brackets.length} blank(s) remaining (e.g. ${brackets[0]}) — click to jump`,
      selector: bracketHit ? bracketHit.sel : "#resName",
      regex: bracketRx,
      previewSec: bracketHit ? bracketHit.sec : "",
      fixHint: `Type over this highlighted placeholder (${brackets[0]}) with your real details.`
    });
  }

  const passed = checks.filter((c) => c.pass).length;
  return { score: Math.round((passed / checks.length) * 100), passed, total: checks.length, estPages, words, checks };
}

export function renderResumeLinkedin(root) {
  let activeSub = safeLoad("resumeSubTab", "builder");
  let hydrated = false, saveTimer = null, scanTimer = null, latestCvChecks = [], cvNextProbIdx = 0, lastCvSnapshot = null;

  // Load saved state, merging new fields (certifications & referees) cleanly
  const savedLocal = safeLoad("resumeData_v40", null);
  let state = savedLocal ? { ...MASTER_10_CV, ...savedLocal } : { ...MASTER_10_CV };

  let liState = safeLoad("linkedinData_v40", {
    role: "Business IT Developer & Digital Growth Specialist",
    niche: "Kenyan SMEs, SaaS & Remote Tech Teams",
    proof: "Built Ochieng's Tools (5-in-1 Web Suite) & grew B2B leads by 35%",
    skills: "JavaScript, PHP/Laravel, MySQL, Lead Generation, Local SEO"
  });

  root.innerHTML = `
    <h2 class="page-title">1. 10/10 ATS Resume, CV Coach &amp; LinkedIn Studio</h2>
    <p class="page-sub">Single-column ATS-safe CV builder with the 10/10 Standard CV Template, live recruiter score, Good vs. Bad CV guide, Keyword Matcher, and clean PDF export.</p>

    <div class="subtabs" id="rTabs">
      <button class="subtab-btn" data-sub="builder">1. 10/10 CV Builder &amp; Live Preview</button>
      <button class="subtab-btn" data-sub="ats">2. ATS Job-Description Matcher</button>
      <button class="subtab-btn" data-sub="linkedin">3. LinkedIn Profile Optimizer</button>
      <button class="subtab-btn" data-sub="guide">4. Good CV vs. Bad CV &amp; 6-Step Fixer</button>
    </div>

    <!-- ================= SUBTAB 1: 10/10 CV BUILDER ================= -->
    <div class="subpanel" data-panel="builder">
      <!-- LIVE 10/10 CV COACH CARD -->
      <div class="card" id="cvCoachCard" style="border-color:var(--accent);">
        <h3>
          🎯 10/10 CV Quality Coach &amp; Standard Templates
          <span>
            <span id="cvSavePill" class="pill pill-ok">💾 Saved</span>
            <span id="cvScorePill" class="pill pill-ok">--/100</span>
          </span>
        </h3>
        <div class="row" style="margin-top:0;">
          <button id="loadMaster10Btn" class="btn-sm" style="background:#0ea5e9;color:#082f49;">📋 Load 10/10 Standard CV</button>
          <select id="cvPresetSel" style="flex:1.6;">
            <option value="">Switch CV Template (By Industry &amp; Career Level)...</option>
            ${Object.entries(CV_PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
          </select>
          <select id="cvLevelSel" style="flex:1;">
            <option value="entry">Entry-Level (1 Page)</option>
            <option value="mid">Mid-Career (1–2 Pages)</option>
            <option value="senior">Senior 10+ Yrs (2–3 Pages)</option>
          </select>
        </div>
        <div class="row" style="margin-top:8px;">
          <button id="cvNextProbBtn" class="btn-sm" style="background:#ef4444;color:#ffffff;">👉 Point to Next Problem</button>
          <button id="cvAutoFixBtn" class="btn-sm" style="background:#22c55e;color:#052e16;">✨ Auto-Fix From My CV</button><button id="cvUndoFixBtn" class="btn-outline btn-sm" style="display:none;">↩ Undo Fix</button>
          <button id="cvScan10sBtn" class="btn-outline btn-sm">⏱ 10-Sec Scan Check</button>
          <button id="openGuideJumpBtn" class="btn-outline btn-sm">📊 Good vs. Bad CV Guide</button>
          <button id="cvExportPdfBtn" class="btn-sm" style="background:#00A651;color:#ffffff;">📄 Download ATS PDF</button>
          <button id="cvExportDocBtn" class="btn-outline btn-sm">📝 Word (.doc)</button>
          <button id="cvCopyTxtBtn" class="btn-outline btn-sm">Copy Text</button>
          <button id="cvResetBtn" class="btn-outline btn-sm">↺ Reset</button>
        </div>
        <div id="cvCoachSummary" style="font-size:0.78rem;color:var(--muted);margin-top:8px;"></div>
        <details style="margin-top:6px;" open>
          <summary style="cursor:pointer;font-size:0.77rem;color:var(--accent);font-weight:700;">Live Recruiter &amp; ATS Quality Checklist ▾</summary>
          <div id="cvChecksGrid" class="cv-coach-grid"></div>
        </details>
      </div>

      <div class="grid-2">
        <!-- LEFT EDITOR INPUTS -->
        <div class="card">
          <h3>Edit CV Content (Auto-Saves &amp; Updates Live)</h3>
          <div class="row" style="margin-top:0;">
            <div style="flex:1.4;"><label>Clean ATS Font</label>
              <select id="resFont">
                <option value="Calibri">Calibri (Modern ATS Standard)</option>
                <option value="Arial">Arial (Crisp Sans-Serif)</option>
                <option value="Garamond">Garamond (Classic Editorial Serif)</option>
                <option value="Inter">Inter (Clean Tech Sans)</option>
                <option value="Lato">Lato (Balanced Modern)</option>
              </select>
            </div>
            <div style="flex:1;"><label>Official ATS Header Style</label><select id="resHeaderStyle"><option value="classic">Classic Single Line</option><option value="navy_bar">Subtle Executive Navy Tint</option><option value="double_rule">Editorial Double Rule</option></select></div><div style="flex:0.8;"><label>Body Size (10–12 pt)</label>
              <select id="resPt">
                <option value="10">10 pt</option>
                <option value="10.5">10.5 pt</option>
                <option value="11">11 pt</option>
                <option value="11.5">11.5 pt</option>
                <option value="12">12 pt</option>
              </select>
            </div>
          </div>

          <label>Full Name</label>
          <input id="resName" />

          <label>Target Job Title</label>
          <input id="resHeadline" />

          <label>Contact Details (City, Phone, Professional Email, LinkedIn / Portfolio — No ID or Marital Status)</label>
          <input id="resContact" />

          <label>PROFESSIONAL SUMMARY (3–4 Lines: Experience + Core Skills + Top Achievement)</label>
          <textarea id="resSummary" style="min-height:86px;"></textarea>

          <label>CORE COMPETENCIES (Technical Skills &amp; Professional Skills)</label>
          <textarea id="resSkills" style="min-height:74px;"></textarea>

          <label>WORK EXPERIENCE (Reverse-Chronological • Action Verb + Task + Measurable Result)</label>
          <textarea id="resExp" style="min-height:190px;"></textarea>

          <label>KEY PROJECTS (Optional — Hidden Automatically if Blank)</label>
          <textarea id="resProj" style="min-height:66px;" placeholder="Optional: Project Name | Link&#10;• Built..."></textarea>

          <label>EDUCATION (Degree / Diploma, Institution, Year &amp; Honors)</label>
          <textarea id="resEdu" style="min-height:82px;"></textarea>

          <label>CERTIFICATIONS &amp; PROFESSIONAL MEMBERSHIPS</label>
          <textarea id="resCerts" style="min-height:74px;"></textarea>

          <label>REFEREES</label>
          <textarea id="resRefs" style="min-height:58px;"></textarea>
        </div>

        <!-- RIGHT LIVE A4 ATS PREVIEW -->
        <div class="card" style="position:sticky;top:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="margin:0;">Live Single-Column ATS Preview</h3>
            <span id="pdfFileNamePill" class="pill pill-ok" style="font-size:0.72rem;">FirstName_LastName_CV.pdf</span>
          </div>
          <div id="resumePaper" class="resume-paper" style="background:#ffffff;color:#111827;padding:34px 36px;border-radius:10px;line-height:1.42;box-shadow:0 12px 30px rgba(0,0,0,0.35);max-height:760px;overflow-y:auto;"></div>
        </div>
      </div>
    </div>

    <!-- ================= SUBTAB 2: ATS KEYWORD MATCHER ================= -->
    <div class="subpanel" data-panel="ats">
      <div class="grid-2">
        <div class="card">
          <h3>Paste Target Job Description (Mirror Keywords for 80%+ ATS Match)</h3>
          <p style="font-size:0.78rem;color:var(--muted);margin-bottom:8px;">Paste any job advert below to compare it directly against your current CV in Tab 1.</p>
          <textarea id="atsJdInput" style="min-height:220px;" placeholder="Paste the full job description here (requirements, tools, responsibilities)..."></textarea>
          <div class="row" style="margin-top:10px;">
            <button id="runAtsBtn">🔍 Scan ATS Keyword Match</button>
            <button id="injectMissingBtn" class="btn-outline btn-sm">+ Add Missing Keywords to Skills</button>
          </div>
        </div>
        <div class="card">
          <h3>ATS Match Report <span id="atsScorePill" class="pill pill-warn">Ready</span></h3>
          <div id="atsReportBox" style="font-size:0.82rem;color:var(--muted);">Paste a job description on the left and click <strong>Scan ATS Keyword Match</strong>.</div>
        </div>
      </div>
    </div>

    <!-- ================= SUBTAB 3: LINKEDIN OPTIMIZER ================= -->
    <div class="subpanel" data-panel="linkedin">
      <div class="grid-2">
        <div class="card">
          <h3>LinkedIn Headline &amp; About Generator</h3>
          <label>Target Role</label><input id="liRole" />
          <label>Audience / Industry</label><input id="liNiche" />
          <label>Top Quantified Proof</label><input id="liProof" />
          <label>Top 5 Keywords</label><input id="liSkills" />
          <div class="row" style="margin-top:10px;"><button id="genLiBtn">✨ Generate LinkedIn Copy</button></div>
        </div>
        <div class="card">
          <h3>Ready-to-Paste LinkedIn Profile Copy</h3>
          <label>Optimized Headline (220-char ATS searchable)</label>
          <textarea id="liOutHead" style="min-height:64px;"></textarea>
          <label>About Section (First-person, scannable)</label>
          <textarea id="liOutAbout" style="min-height:170px;"></textarea>
          <div class="row"><button id="copyLiBtn" class="btn-outline btn-sm">Copy LinkedIn Copy</button><button id="openBannerStudioBtn" class="btn-sm" style="background:#f59e0b;color:#0f172a;" title="Keep your CV official — create glowing LinkedIn banners in Graphic Design!">✨ Design Glowing LinkedIn Banner (Tab 3)</button></div>
        </div>
      </div>
    </div>

    <!-- ================= SUBTAB 4: GOOD CV VS BAD CV & 6-STEP FIXER ================= -->
    <div class="subpanel" data-panel="guide">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;">Good CV vs. Bad CV at a Glance</h3>
          <div style="display:flex;gap:6px;">
            <button id="exportGoodBadCsvBtn" class="btn-outline btn-sm">📊 Export Table to Sheets (.CSV)</button>
            <button id="jumpLoad10Btn" class="btn-sm" style="background:#0ea5e9;color:#082f49;">📋 Use 10/10 Template Now →</button>
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:0.8rem;">
            <thead>
              <tr style="background:var(--panel-alt);text-align:left;">
                <th style="padding:9px;border:1px solid var(--border);color:var(--accent);">Feature</th>
                <th style="padding:9px;border:1px solid var(--border);color:#4ade80;">Good CV (10/10)</th>
                <th style="padding:9px;border:1px solid var(--border);color:#f87171;">Bad CV (Needs Work)</th>
              </tr>
            </thead>
            <tbody>
              ${GOOD_VS_BAD_ROWS.map(([f, g, b]) => `
                <tr>
                  <td style="padding:8px 9px;border:1px solid var(--border);font-weight:700;">${esc(f)}</td>
                  <td style="padding:8px 9px;border:1px solid var(--border);">${esc(g)}</td>
                  <td style="padding:8px 9px;border:1px solid var(--border);color:var(--muted);">${esc(b)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>How to Fix a Bad CV (Step-by-Step)</h3>
          <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <strong>1. Replace "Duties" with "Achievements" (Action Verb + Task + Result)</strong>
            <span style="font-size:0.78rem;color:#f87171;">✕ Weak: Responsible for managing shop inventory and serving customers.</span>
            <span style="font-size:0.78rem;color:#4ade80;">✔ Fixed: Managed daily stock of 500+ items with 99% accuracy and served 60+ customers daily, reducing stock losses by 15%.</span>
          </div>
          <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <strong>2. Cut Outdated &amp; Sensitive Personal Info</strong>
            <span style="font-size:0.78rem;color:var(--muted);">Remove National ID/Passport number, marital status, tribe, religion, full physical home address, and primary school history. Keep Full Name, Phone, Professional Email, General Location (e.g., Ruiru / Nairobi, Kenya), and LinkedIn URL.</span>
          </div>
          <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <strong>3. Fix Formatting for Recruiters &amp; ATS Software</strong>
            <span style="font-size:0.78rem;color:var(--muted);">Use a single-column layout with standard headers, clean fonts (Calibri, Arial, Inter, Garamond at 10–12 pt body, 14–16 pt headings), and export as PDF (FirstName_LastName_CV.pdf).</span>
          </div>
          <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <strong>4. Trim Length to 1–2 Pages</strong>
            <span style="font-size:0.78rem;color:var(--muted);">Under 5 years experience: aim for 1 page. 5+ years: keep to 2 pages. Summarize roles older than 10 years under "Earlier Experience".</span>
          </div>
          <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <strong>5. Mirror Keywords from the Job Description</strong>
            <span style="font-size:0.78rem;color:var(--muted);">Use Subtab 2 (ATS Matcher) to extract the top 5–8 required tools/skills and weave them naturally into your Summary, Core Competencies, and Work Experience.</span>
          </div>
          <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <strong>6. Proofread Ruthlessly</strong>
            <span style="font-size:0.78rem;color:var(--muted);">Read aloud from bottom to top and run <strong>✨ 1-Click Auto-Fix CV</strong> before sending.</span>
          </div>
        </div>

        <div class="card">
          <h3>📋 Paste &amp; Rewrite Any Existing CV to 10/10</h3>
          <p style="font-size:0.78rem;color:var(--muted);margin-bottom:8px;">Paste your old CV or a work-experience block below to strip sensitive info, convert duties into strong action verbs, fix typos, and send straight into the builder.</p>
          <textarea id="pasteCvIn" style="min-height:210px;" placeholder="Paste your existing CV text here (e.g. Responsible for managing shop inventory...)"></textarea>
          <div class="row" style="margin-top:8px;">
            <button id="rewritePasteBtn" class="btn-sm">✨ Rewrite &amp; Clean Pasted CV</button>
            <button id="sendToExpBtn" class="btn-outline btn-sm">Send to Work Experience →</button>
            <button id="copyPasteOutBtn" class="btn-outline btn-sm">Copy Cleaned</button>
          </div>
          <div id="pasteAuditOut" style="margin-top:8px;font-size:0.78rem;"></div>
        </div>
      </div>
    </div>
  `;

  function switchSub(name) {
    activeSub = name;
    safeSave("resumeSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  function syncInputs() {
    root.querySelector("#cvLevelSel").value = state.level || "mid";
    root.querySelector("#resFont").value = state.font || "Calibri";
    root.querySelector("#resPt").value = String(state.bodyPt || "11"); if (root.querySelector("#resHeaderStyle")) root.querySelector("#resHeaderStyle").value = state.headerStyle || "classic";
    root.querySelector("#resName").value = state.name || "";
    root.querySelector("#resHeadline").value = state.headline || "";
    root.querySelector("#resContact").value = state.contact || "";
    root.querySelector("#resSummary").value = state.summary || "";
    root.querySelector("#resSkills").value = state.skills || "";
    root.querySelector("#resExp").value = state.experience || "";
    root.querySelector("#resProj").value = state.projects || "";
    root.querySelector("#resEdu").value = state.education || "";
    root.querySelector("#resCerts").value = state.certifications || "";
    root.querySelector("#resRefs").value = state.referees || "";
  }

  function readInputs() {
    state.level = root.querySelector("#cvLevelSel").value;
    state.font = root.querySelector("#resFont").value;
    state.bodyPt = root.querySelector("#resPt").value; state.headerStyle = root.querySelector("#resHeaderStyle")?.value || "classic";
    state.name = root.querySelector("#resName").value;
    state.headline = root.querySelector("#resHeadline").value;
    state.contact = root.querySelector("#resContact").value;
    state.summary = root.querySelector("#resSummary").value;
    state.skills = root.querySelector("#resSkills").value;
    state.experience = root.querySelector("#resExp").value;
    state.projects = root.querySelector("#resProj").value;
    state.education = root.querySelector("#resEdu").value;
    state.certifications = root.querySelector("#resCerts").value;
    state.referees = root.querySelector("#resRefs").value;
  }

  function formatBlockHtml(raw) {
    const lines = String(raw || "").split("\n");
    let html = "", inList = false;
    const closeList = () => { if (inList) { html += "</ul>"; inList = false; } };
    lines.forEach((rawLine) => {
      const l = rawLine.trim();
      if (!l) { closeList(); html += `<div style="height:6px;"></div>`; return; }
      if (/^[•\-*]/.test(l)) {
        if (!inList) { html += `<ul style="margin:3px 0 6px 18px;padding:0;">`; inList = true; }
        html += `<li style="margin-bottom:3px;">${esc(l.replace(/^[•\-*]\s*/, ""))}</li>`;
      } else {
        closeList();
        const isMeta = l.includes("|");
        html += `<div style="font-weight:${isMeta ? "600" : "700"};color:${isMeta ? "#374151" : "#111827"};margin-top:${isMeta ? "1px" : "6px"};">${esc(l)}</div>`;
      }
    });
    closeList();
    return html;
  }

  function fontFamilyCss(f) {
    if (f === "Garamond") return 'Garamond, "EB Garamond", Georgia, serif';
    if (f === "Arial") return "Arial, Helvetica, sans-serif";
    if (f === "Calibri") return 'Calibri, "Segoe UI", Arial, sans-serif';
    return `"${f}", Arial, sans-serif`;
  }

  function renderPreviewAndCoach() {
    readInputs();
    safeSave("resumeData_v40", state);
    if (hydrated) {
      clearTimeout(saveTimer);
      const sp = root.querySelector("#cvSavePill");
      if (sp) sp.textContent = "💾 Saving...";
      saveTimer = setTimeout(async () => {
        const ok = await saveWorkspace("resumeBuilder_v1", { ...state, savedAt: Date.now() });
        if (sp) sp.textContent = ok ? "💾 Saved" : "⚠ Local";
      }, 300);
    }

    const paper = root.querySelector("#resumePaper");
    const pt = parseFloat(state.bodyPt) || 11;
    paper.style.fontFamily = fontFamilyCss(state.font);
    paper.style.fontSize = `${pt}pt`;

    const secHdr = (title) => `<div style="font-size:${Math.min(16, pt + 3)}pt;font-weight:800;color:#0f172a;letter-spacing:0.8px;border-bottom:1.5px solid #1e293b;padding-bottom:3px;margin:14px 0 7px;text-transform:uppercase;">${title}</div>`;

    let html = `
      <div style="${state.headerStyle === "navy_bar" ? "text-align:left;background:#f8fafc;border-left:5px solid #1d4ed8;border-bottom:2px solid #0f172a;padding:12px 14px;border-radius:6px;margin-bottom:12px;" : state.headerStyle === "double_rule" ? "text-align:left;border-bottom:4px double #0f172a;padding-bottom:10px;margin-bottom:12px;" : "text-align:left;border-bottom:2.5px solid #0f172a;padding-bottom:10px;margin-bottom:10px;"}">
        <div style="font-size:${pt + 9}pt;font-weight:900;color:#0f172a;letter-spacing:0.5px;">${esc(state.name || "[YOUR FULL NAME]")}</div>
        <div style="font-size:${pt + 2}pt;font-weight:700;color:#1d4ed8;margin-top:2px;">${esc(state.headline || "[Your Target Job Title]")}</div>
        <div style="font-size:${Math.max(9.5, pt - 1)}pt;color:#334155;margin-top:5px;">${esc(state.contact)}</div>
      </div>
    `;

    if (state.summary.trim()) html += secHdr("PROFESSIONAL SUMMARY") + `<p style="margin:0;color:#1f2937;">${esc(state.summary).replace(/\n/g, "<br/>")}</p>`;
    if (state.skills.trim()) html += secHdr("CORE COMPETENCIES") + formatBlockHtml(state.skills);
    if (state.experience.trim()) html += secHdr("WORK EXPERIENCE") + formatBlockHtml(state.experience);
    if (state.projects.trim()) html += secHdr("KEY PROJECTS") + formatBlockHtml(state.projects);
    if (state.education.trim()) html += secHdr("EDUCATION") + formatBlockHtml(state.education);
    if (state.certifications.trim()) html += secHdr("CERTIFICATIONS & PROFESSIONAL MEMBERSHIPS") + formatBlockHtml(state.certifications);
    if (state.referees.trim()) html += secHdr("REFEREES") + `<p style="margin:0;color:#1f2937;">${esc(state.referees).replace(/\n/g, "<br/>")}</p>`;

    paper.innerHTML = html;
    root.querySelector("#pdfFileNamePill").textContent = buildCvPdfFilename(state.name);

    // Update Live 10/10 Coach
    const ev = evaluateCv(state);
    const pill = root.querySelector("#cvScorePill");
    pill.className = ev.score >= 85 ? "pill pill-ok" : ev.score >= 60 ? "pill pill-warn" : "pill pill-miss";
    pill.textContent = `${ev.score}/100 (${ev.passed}/${ev.total})`;
    root.querySelector("#cvCoachSummary").innerHTML =
      `Est. Length: <strong>~${ev.estPages} page(s)</strong> (${ev.words} words) • Target PDF: <strong>${esc(buildCvPdfFilename(state.name))}</strong> • Passed <strong>${ev.passed}/${ev.total}</strong> rules`;
    latestCvChecks = ev.checks;
    const issues = ev.checks.filter((c) => !c.pass);
    const nBtn = root.querySelector("#cvNextProbBtn");
    if (nBtn) {
      nBtn.textContent = issues.length ? `👉 Point to Problem (${issues.length} left)` : "✅ 10/10 Clean!";
      nBtn.style.background = issues.length ? "#ef4444" : "#16a34a";
    }
    const grid = root.querySelector("#cvChecksGrid");
    grid.innerHTML = ev.checks.map((c, i) => {
      const ico = c.status === "ok" ? "✅" : c.status === "warn" ? "⚠️" : "❌";
      const canAutoFix = !c.pass && c.id !== "cv_brackets";
      const rightCtrl = c.pass
        ? `<span class="pill pill-ok">${c.pillar}</span>`
        : canAutoFix
          ? `<button type="button" class="dash-fix-btn" data-cfix="${i}" title="Fix directly from what is already in your CV">✨ Fix</button>`
          : `<span class="locate-tag">👉 Fill In</span>`;
      return `<div class="cv-check-row clickable-issue" data-cidx="${i}" title="Click row to point directly at this problem in your CV"><div><strong>${ico} ${c.name}</strong><div class="cv-check-note">${esc(c.detail)}</div></div>${rightCtrl}</div>`;
    }).join("");
    grid.querySelectorAll("[data-cidx]").forEach((row) => {
      row.addEventListener("click", () => {
        const chk = latestCvChecks[Number(row.dataset.cidx)];
        if (chk) locateCvProblem(chk);
      });
    });
    grid.querySelectorAll("[data-cfix]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const chk = latestCvChecks[Number(btn.dataset.cfix)];
        if (chk) runSingleCvSmartFix(chk);
      });
    });
  }

  function locateCvProblem(chk) {
    if (!chk || !chk.selector) return;
    switchSub("builder");
    const field = root.querySelector(chk.selector);
    if (!field) return;
    let start = typeof chk.matchStart === "number" ? chk.matchStart : -1;
    let end = typeof chk.matchEnd === "number" ? chk.matchEnd : -1;
    let msg = chk.fixHint || chk.detail;

    if (chk.regex && field.value) {
      const hit = findNextRegexMatch(field.value, chk.regex, `cv_${chk.id}`);
      if (hit) {
        start = hit.start;
        end = hit.end;
        msg = `${chk.fixHint} (${hit.index}/${hit.total}: "${hit.text.trim().slice(0, 30)}")`;
      }
    }

    const canFix = !chk.pass && chk.id !== "cv_brackets";
    pointToProblem(root, {
      selector: chk.selector,
      start,
      end,
      message: msg,
      severity: chk.status === "warn" ? "warn" : "miss",
      previewHeading: chk.previewSec || "",
      previewContainerSelector: "#resumePaper",
      onFix: canFix ? () => runSingleCvSmartFix(chk) : null,
      fixLabel: "✨ Fix From My CV"
    });
  }

  function snapshotCvForUndo() {
    readInputs();
    lastCvSnapshot = { ...state };
    const u = root.querySelector("#cvUndoFixBtn");
    if (u) u.style.display = "inline-block";
  }

  function runSingleCvSmartFix(chk) {
    snapshotCvForUndo();
    const notes = applySmartCvFix(state, chk.id);
    syncInputs();
    renderPreviewAndCoach();
    showToast(notes.length ? notes.join(" • ") : "Checked — update this field with your real details.");
  }

  root.querySelector("#cvUndoFixBtn")?.addEventListener("click", () => {
    if (!lastCvSnapshot) return;
    state = { ...lastCvSnapshot };
    lastCvSnapshot = null;
    root.querySelector("#cvUndoFixBtn").style.display = "none";
    syncInputs();
    renderPreviewAndCoach();
    showToast("Reverted last smart CV fix!");
  });

  root.querySelector("#cvNextProbBtn")?.addEventListener("click", () => {
    const issues = latestCvChecks.filter((c) => !c.pass);
    if (!issues.length) { showToast("Your CV passes every single 10/10 check!"); return; }
    const target = issues[cvNextProbIdx % issues.length];
    cvNextProbIdx++;
    locateCvProblem(target);
  });

  // Bind all editor inputs
  ["cvLevelSel", "resFont", "resPt", "resHeaderStyle", "resName", "resHeadline", "resContact", "resSummary", "resSkills", "resExp", "resProj", "resEdu", "resCerts", "resRefs"].forEach((id) => {
    const el = root.querySelector(`#${id}`);
    el.addEventListener("input", renderPreviewAndCoach);
    el.addEventListener("change", renderPreviewAndCoach);
  });

  // Load 10/10 Standard CV & Career Presets
  function loadPreset(key) {
    const p = CV_PRESETS[key];
    if (!p) return;
    state = { ...MASTER_10_CV, ...p.data };
    syncInputs();
    renderPreviewAndCoach();
    showToast(`Loaded: ${p.label}`);
  }
  root.querySelector("#loadMaster10Btn").addEventListener("click", () => loadPreset("master_10"));
  root.querySelector("#jumpLoad10Btn").addEventListener("click", () => { loadPreset("master_10"); switchSub("builder"); });
  root.querySelector("#openGuideJumpBtn").addEventListener("click", () => switchSub("guide"));
  root.querySelector("#cvPresetSel").addEventListener("change", (e) => { if (e.target.value) { loadPreset(e.target.value); e.target.value = ""; } });

  // 1-Click Document-Aware Auto-Fix CV (adapts strictly to what is already written in your CV)
  root.querySelector("#cvAutoFixBtn").addEventListener("click", () => {
    snapshotCvForUndo();
    const notes = applyAllSmartCvFixes(state, latestCvChecks);
    syncInputs();
    renderPreviewAndCoach();
    showToast(notes.length ? `Fixed from your CV: ${notes.slice(0, 3).join(" • ")}` : "Your CV already passes every automatic check!");
  });

  // 10-Second Recruiter Scan Simulator
  root.querySelector("#cvScan10sBtn").addEventListener("click", (e) => {
    const paper = root.querySelector("#resumePaper");
    if (scanTimer) {
      clearInterval(scanTimer); scanTimer = null;
      paper.classList.remove("cv-scan-10s");
      e.target.textContent = "⏱ 10-Sec Scan Check"; e.target.className = "btn-outline btn-sm";
      return;
    }
    paper.classList.add("cv-scan-10s");
    paper.scrollIntoView({ behavior: "smooth", block: "center" });
    let sec = 10;
    e.target.className = "btn-sm"; e.target.textContent = `⏱ Scanning (${sec}s)...`;
    scanTimer = setInterval(() => {
      sec--;
      if (sec <= 0) {
        clearInterval(scanTimer); scanTimer = null;
        paper.classList.remove("cv-scan-10s");
        e.target.textContent = "⏱ 10-Sec Scan Check"; e.target.className = "btn-outline btn-sm";
        showToast("10 seconds up! Were your Title, Top Skills & Biggest Result visible immediately?");
      } else e.target.textContent = `⏱ Scanning (${sec}s)...`;
    }, 1000);
  });

  // True-Text ATS Single-Column PDF Export (FirstName_LastName_CV.pdf)
  root.querySelector("#cvExportPdfBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline — use Word (.doc) export instead."); return; }
    readInputs();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 48, maxW = pageW - margin * 2;
    const pdfFont = state.font === "Garamond" ? "times" : "helvetica";
    const bodyPt = Math.max(10, Math.min(12, parseFloat(state.bodyPt) || 11));
    const headPt = Math.min(16, bodyPt + 2.5);
    let y = margin;

    const ensureSpace = (needed = 18) => { if (y + needed > pageH - margin) { doc.addPage(); y = margin; } };
    const cleanPdfText = (s) => String(s || "").replace(/[•]/g, "-").replace(/[—–]/g, "-").replace(/[“”]/g, '"').replace(/[’]/g, "'");

    // Header
    doc.setFont(pdfFont, "bold"); doc.setFontSize(bodyPt + 8); doc.setTextColor(15, 23, 42);
    doc.text(cleanPdfText(state.name || "YOUR FULL NAME"), margin, y); y += bodyPt + 12;

    doc.setFont(pdfFont, "bold"); doc.setFontSize(bodyPt + 1.5); doc.setTextColor(29, 78, 216);
    doc.text(cleanPdfText(state.headline || ""), margin, y); y += bodyPt + 6;

    doc.setFont(pdfFont, "normal"); doc.setFontSize(Math.max(9.5, bodyPt - 1)); doc.setTextColor(55, 65, 81);
    const contactLines = doc.splitTextToSize(cleanPdfText(state.contact), maxW);
    doc.text(contactLines, margin, y); y += contactLines.length * (bodyPt + 2) + 4;

    doc.setDrawColor(15, 23, 42); doc.setLineWidth(1.5);
    doc.line(margin, y, pageW - margin, y); y += 16;

    const writeSection = (heading, body) => {
      if (!String(body || "").trim()) return;
      ensureSpace(36);
      doc.setFont(pdfFont, "bold"); doc.setFontSize(headPt); doc.setTextColor(15, 23, 42);
      doc.text(heading, margin, y); y += 4;
      doc.setDrawColor(148, 163, 184); doc.setLineWidth(0.7);
      doc.line(margin, y, pageW - margin, y); y += 13;

      String(body).split("\n").forEach((rawLine) => {
        const ln = rawLine.trim();
        if (!ln) { y += 5; return; }
        const isBullet = /^[•\-*]/.test(ln);
        const isMeta = !isBullet && ln.includes("|");
        const isSubHead = !isBullet && !isMeta && (heading === "WORK EXPERIENCE" || heading === "EDUCATION" || heading === "KEY PROJECTS");
        doc.setFont(pdfFont, isSubHead ? "bold" : "normal");
        doc.setFontSize(bodyPt);
        doc.setTextColor(isMeta ? 55 : 20, isMeta ? 65 : 25, isMeta ? 81 : 35);
        const textOut = cleanPdfText(isBullet ? "- " + ln.replace(/^[•\-*]\s*/, "") : ln);
        const indent = isBullet ? 12 : 0;
        const wrapped = doc.splitTextToSize(textOut, maxW - indent);
        wrapped.forEach((wl) => {
          ensureSpace(bodyPt + 4);
          doc.text(wl, margin + indent, y);
          y += bodyPt + 3.5;
        });
      });
      y += 8;
    };

    writeSection("PROFESSIONAL SUMMARY", state.summary);
    writeSection("CORE COMPETENCIES", state.skills);
    writeSection("WORK EXPERIENCE", state.experience);
    writeSection("KEY PROJECTS", state.projects);
    writeSection("EDUCATION", state.education);
    writeSection("CERTIFICATIONS & PROFESSIONAL MEMBERSHIPS", state.certifications);
    writeSection("REFEREES", state.referees);

    const fname = buildCvPdfFilename(state.name);
    doc.save(fname);
    showToast(`Exported ATS PDF: ${fname}`);
  });

  // Word (.doc) Export
  root.querySelector("#cvExportDocBtn").addEventListener("click", () => {
    const html = `<html><head><meta charset="utf-8"><style>body{font-family:${fontFamilyCss(state.font)};font-size:${state.bodyPt}pt;color:#111827;margin:36pt;}</style></head><body>${root.querySelector("#resumePaper").innerHTML}</body></html>`;
    const blob = new Blob([html], { type: "application/msword" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = buildCvPdfFilename(state.name).replace(/\.pdf$/i, ".doc");
    a.click();
    showToast("Exported clean Word (.doc) CV!");
  });

  // Copy Plain Text
  root.querySelector("#cvCopyTxtBtn").addEventListener("click", () => {
    const plain = [
      state.name, state.headline, state.contact,
      "\nPROFESSIONAL SUMMARY\n" + state.summary,
      "\nCORE COMPETENCIES\n" + state.skills,
      "\nWORK EXPERIENCE\n" + state.experience,
      state.projects.trim() ? "\nKEY PROJECTS\n" + state.projects : "",
      "\nEDUCATION\n" + state.education,
      "\nCERTIFICATIONS & PROFESSIONAL MEMBERSHIPS\n" + state.certifications,
      "\nREFEREES\n" + state.referees
    ].filter(Boolean).join("\n");
    copyText(plain, "Copied complete 10/10 CV text!");
  });

  // Reset
  root.querySelector("#cvResetBtn").addEventListener("click", async () => {
    if (!confirm("Reset CV to the 10/10 Standard CV Template?")) return;
    await clearWorkspace("resumeBuilder_v1");
    state = { ...MASTER_10_CV };
    syncInputs(); renderPreviewAndCoach();
    showToast("Reset to 10/10 Standard CV Template!");
  });

  // --- SUBTAB 2: ATS JOB-DESCRIPTION KEYWORD MATCHER ---
  let lastMissingKws = [];
  root.querySelector("#runAtsBtn").addEventListener("click", () => {
    const jd = (root.querySelector("#atsJdInput").value || "").trim();
    if (!jd) { showToast("Paste a job description first."); return; }
    const freq = new Map();
    (jd.toLowerCase().match(/\b[a-z][a-z0-9+#.-]{2,}\b/g) || []).forEach((w) => {
      if (!STOP_WORDS.has(w) && w.length >= 3) freq.set(w, (freq.get(w) || 0) + 1);
    });
    const topKws = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([w]) => w);
    const cvLow = [state.headline, state.summary, state.skills, state.experience, state.projects, state.education, state.certifications].join(" ").toLowerCase();
    const matched = topKws.filter((w) => cvLow.includes(w));
    const missing = topKws.filter((w) => !cvLow.includes(w));
    lastMissingKws = missing;
    const pct = topKws.length ? Math.round((matched.length / topKws.length) * 100) : 0;

    const sp = root.querySelector("#atsScorePill");
    sp.className = pct >= 80 ? "pill pill-ok" : pct >= 55 ? "pill pill-warn" : "pill pill-miss";
    sp.textContent = `${pct}% Match (${matched.length}/${topKws.length})`;

    root.querySelector("#atsReportBox").innerHTML = `
      <div style="margin-bottom:10px;"><strong>Matched Keywords (${matched.length}):</strong><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px;">${matched.map((w) => `<span class="pill pill-ok">${esc(w)}</span>`).join("") || "<span style='color:var(--muted)'>None yet</span>"}</div></div>
      <div><strong>Missing Keywords (${missing.length}) — Weave into Summary &amp; Skills:</strong><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px;">${missing.map((w) => `<span class="pill pill-miss">${esc(w)}</span>`).join("") || "<span class='pill pill-ok'>All top keywords covered!</span>"}</div></div>
    `;
  });
  root.querySelector("#injectMissingBtn").addEventListener("click", () => {
    if (!lastMissingKws.length) { showToast("Run an ATS scan first."); return; }
    const add = lastMissingKws.slice(0, 6).join(" | ");
    state.skills = (state.skills.trim() ? state.skills.trim() + "\n" : "") + `• Role-Tailored Keywords: ${add}`;
    syncInputs(); renderPreviewAndCoach(); switchSub("builder");
    showToast("Added top missing JD keywords to Core Competencies!");
  });

  // --- SUBTAB 3: LINKEDIN OPTIMIZER ---
  root.querySelector("#liRole").value = liState.role;
  root.querySelector("#liNiche").value = liState.niche;
  root.querySelector("#liProof").value = liState.proof;
  root.querySelector("#liSkills").value = liState.skills;
  function genLi() {
    liState = {
      role: root.querySelector("#liRole").value.trim(),
      niche: root.querySelector("#liNiche").value.trim(),
      proof: root.querySelector("#liProof").value.trim(),
      skills: root.querySelector("#liSkills").value.trim()
    };
    safeSave("linkedinData_v40", liState);
    root.querySelector("#liOutHead").value = `${liState.role} | Helping ${liState.niche} | ${liState.skills.split(",").slice(0, 3).map((s) => s.trim()).join(" • ")}`;
    root.querySelector("#liOutAbout").value = `I help ${liState.niche} solve operational and growth bottlenecks through clean execution and measurable results.\n\nRecent Proof:\n• ${liState.proof}\n\nCore Strengths:\n• ${liState.skills}\n\nOpen to collaborating on high-impact projects — send a message to connect.`;
  }
  root.querySelector("#genLiBtn").addEventListener("click", () => { genLi();
  root.querySelector("#openBannerStudioBtn")?.addEventListener("click", () => {
    const tabBtn = document.querySelector("[data-tab='design'], [data-module='design']");
    if (tabBtn) tabBtn.click();
    showToast("Tip: Use Magic Resize → LinkedIn Banner (1584×396) + Top 30 Glow FX!");
  }); showToast("Generated LinkedIn copy!"); });
  root.querySelector("#copyLiBtn").addEventListener("click", () => copyText(`${root.querySelector("#liOutHead").value}\n\n${root.querySelector("#liOutAbout").value}`, "Copied LinkedIn profile copy!"));
  genLi();
  root.querySelector("#openBannerStudioBtn")?.addEventListener("click", () => {
    const tabBtn = document.querySelector("[data-tab='design'], [data-module='design']");
    if (tabBtn) tabBtn.click();
    showToast("Tip: Use Magic Resize → LinkedIn Banner (1584×396) + Top 30 Glow FX!");
  });

  // --- SUBTAB 4: EXPORT GOOD VS BAD TABLE TO CSV/SHEETS + PASTE & REWRITE ---
  root.querySelector("#exportGoodBadCsvBtn").addEventListener("click", () => {
    const csvRows = [["Feature", "Good CV (10/10)", "Bad CV (Needs Work)"], ...GOOD_VS_BAD_ROWS]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csvRows], { type: "text/csv;charset=utf-8;" }));
    a.download = "Good_CV_vs_Bad_CV_Checklist.csv";
    a.click();
    showToast("Exported Good vs. Bad CV table to CSV (ready for Google Sheets / Excel)!");
  });

  root.querySelector("#rewritePasteBtn").addEventListener("click", () => {
    const ta = root.querySelector("#pasteCvIn");
    const raw = (ta.value || "").trim();
    if (!raw) { showToast("Paste your CV text first."); return; }
    const cleaned = cleanBullets(raw, true).replace(SENSITIVE_RX, "[REMOVED SENSITIVE INFO]");
    ta.value = cleaned;
    root.querySelector("#pasteAuditOut").innerHTML = `<span class="pill pill-ok">Cleaned!</span> Upgraded duty openers to strong action verbs, standardized bullets, fixed typos, and flagged sensitive personal info.`;
    showToast("Rewrote pasted CV text!");
  });
  root.querySelector("#sendToExpBtn").addEventListener("click", () => {
    const v = root.querySelector("#pasteCvIn").value.trim();
    if (!v) return;
    state.experience = v;
    syncInputs(); renderPreviewAndCoach(); switchSub("builder");
    showToast("Sent rewritten text to Work Experience!");
  });
  root.querySelector("#copyPasteOutBtn").addEventListener("click", () => copyText(root.querySelector("#pasteCvIn").value, "Copied cleaned CV text!"));

  // Hydrate from IndexedDB so reloading never erases CV edits
  (async () => {
    const saved = await loadWorkspace("resumeBuilder_v1");
    if (saved && typeof saved.name === "string") {
      state = { ...MASTER_10_CV, ...saved };
    }
    syncInputs();
    hydrated = true;
    renderPreviewAndCoach();
    switchSub(activeSub);
  })();
}














