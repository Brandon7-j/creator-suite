// Ochieng's Notes 20/20 Local-First Engine (100% browser-side, zero server uploads)

const DOMAIN_TERMS = {
  general: [],
  it: [
    "HTML", "HTML5", "CSS", "CSS3", "JavaScript", "PHP", "Laravel", "MySQL", "SQL", "Python", "FastAPI",
    "C++", "REST", "API", "JSON", "DOM", "HTTP", "HTTPS", "DNS", "TCP/IP", "OSI", "CIDR", "VLSM", "VLAN",
    "QoS", "Git", "GitHub", "IndexedDB", "PWA", "XAMPP", "Apache", "M-Pesa", "Daraja", "O(n)", "O(log n)",
    "Hash Table", "Binary Tree", "Linked List", "Recursion", "Stack", "Queue", "UML", "OOAD", "React", "MERN"
  ],
  business: [
    "ROI", "ROAS", "KPI", "B2B", "B2C", "CRM", "SEO", "UTM", "GA4", "P&L", "COGS", "EBITDA", "IFRS",
    "CPA", "KRA", "iTax", "eTIMS", "VAT", "PAYE", "NSSF", "SHA", "SACCO", "FIFO", "POS", "M-Pesa", "KES", "SME"
  ],
  law: [
    "Constitution", "Statute", "Precedent", "Jurisdiction", "Plaintiff", "Defendant", "Affidavit", "Contract",
    "Tort", "Liability", "Indemnity", "Arbitration", "Injunction", "Subpoena", "Due Process", "Act"
  ],
  medicine: [
    "Diagnosis", "Prognosis", "Pathology", "Pharmacology", "Antibiotic", "Hypertension", "Glucose", "Insulin",
    "Cardiovascular", "Respiratory", "Metabolism", "Hemoglobin", "BMI", "ECG", "MRI", "Triage", "Dosage"
  ]
};

const FILLER_RX = /\b(um+|uh+|erm+|you know|i mean|sort of|kind of|basically|literally|actually,?\s|like,?\s(?=[a-z])|okay so\s|alright so\s|well,?\s)\b/gi;
const STOP_WORDS = new Set([
  "the","and","for","with","that","this","from","your","will","have","are","our","you","who","all","can",
  "not","but","has","was","were","been","into","more","than","such","their","about","able","must","work",
  "also","then","when","what","where","which","there","these","those","they","them","very","just","some",
  "only","other","after","before","between","under","over","each","many","most","make","made","does","did"
]);

const ACTION_RX = /\b(todo|action item|assigned to|deadline|due\s+(on|by)?|submit|complete|prepare|send|review|schedule|follow\s*up|deliver|finalize|email|call|fix|build|update|by\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|eod|end of day|next week|\d{1,2}\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)))\b/i;
const DEADLINE_RX = /\b(by\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|eod|end of day|next week|\d{1,2}(?:st|nd|rd|th)?\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)?|\d{4}-\d{2}-\d{2})|due\s+[^.,;\n]{2,28}|deadline[:\s]+[^.,;\n]{2,28})\b/i;
const SPEAKER_RX = /^([A-Z][A-Za-z0-9 ._-]{1,24}):\s+(.+)$/;
const CITE_TAG_RX = /\[(Page\s*\d+|Slide\s*\d+|\d{1,2}:\d{2}(?::\d{2})?|Line\s*\d+|Source[^\]]*)\]/gi;

function loadExternalScript(url, globalName) {
  if (globalName && window[globalName]) return Promise.resolve(window[globalName]);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${url}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window[globalName]));
      existing.addEventListener("error", reject);
      return;
    }
    const s = document.createElement("script");
    s.src = url;
    s.async = true;
    s.onload = () => resolve(window[globalName]);
    s.onerror = () => reject(new Error(`Failed to load ${url}`));
    document.head.appendChild(s);
  });
}

// ==================== 1–4. ACCURATE, DOMAIN-AWARE EXTRACTIVE TRANSFORMER ====================
export function cleanFillerText(raw) {
  return String(raw || "")
    .replace(FILLER_RX, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function extractDomainTerms(raw, domain = "general") {
  const list = DOMAIN_TERMS[domain] || [];
  const found = [];
  list.forEach((term) => {
    const esc = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(`(?<![A-Za-z0-9])${esc}(?![A-Za-z0-9])`, "i");
    if (rx.test(raw)) found.push(term);
  });
  return found;
}

function splitGroundedUnits(raw) {
  const lines = String(raw || "").split("\n");
  const units = [];
  let curSection = "General";
  let curCite = "";

  lines.forEach((line, idx) => {
    const t = line.trim();
    if (!t) return;
    const citeM = t.match(CITE_TAG_RX);
    if (citeM) curCite = citeM[citeM.length - 1];
    if (/^#{1,3}\s+/.test(t)) {
      curSection = t.replace(/^#{1,3}\s+/, "").trim();
      return;
    }
    const spk = t.match(SPEAKER_RX);
    const speaker = spk ? spk[1].trim() : "";
    const body = (spk ? spk[2] : t).replace(/^[-•*]\s+/, "").trim();
    if (!body) return;

    const sents = body.includes("|") ? [body] : body.split(/(?<=[.!?])\s+/).filter(Boolean);
    sents.forEach((s) => {
      units.push({
        text: s.trim(),
        section: curSection,
        speaker,
        cite: (s.match(CITE_TAG_RX) || [])[0] || curCite || `[Line ${idx + 1}]`,
        lineNum: idx + 1
      });
    });
  });
  return units;
}

function scoreUnit(u, domainTerms, wordFreq) {
  const txt = u.text;
  let score = 0;
  if (/[:=]/.test(txt) || /\b(is defined as|refers to|means|formula|consists of|represents)\b/i.test(txt)) score += 6;
  if (/\d+%|\b\d+(?:\.\d+)?\b/.test(txt)) score += 3;
  if (ACTION_RX.test(txt)) score += 3;
  domainTerms.forEach((dt) => {
    if (txt.toLowerCase().includes(dt.toLowerCase())) score += 2.5;
  });
  const toks = (txt.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((w) => !STOP_WORDS.has(w));
  toks.forEach((w) => { score += Math.min(3, (wordFreq.get(w) || 0) * 0.45); });
  if (txt.length < 18) score -= 2;
  if (txt.length > 260) score -= 1;
  return score;
}

export function generateStructuredNotes(rawSource, { template = "structured", depth = "balanced", domain = "general", includeCitations = true, isSw = false } = {}) {
  const cleaned = cleanFillerText(rawSource);
  if (!cleaned) return "";

  const units = splitGroundedUnits(cleaned);
  if (!units.length) return cleaned;

  const domainTerms = extractDomainTerms(cleaned, domain);
  const wordFreq = new Map();
  units.forEach((u) => {
    (u.text.toLowerCase().match(/[a-z0-9]{3,}/g) || []).forEach((w) => {
      if (!STOP_WORDS.has(w)) wordFreq.set(w, (wordFreq.get(w) || 0) + 1);
    });
  });

  const scored = units.map((u, idx) => ({ ...u, idx, score: scoreUnit(u, domainTerms, wordFreq) }));
  const keepRatio = depth === "quick" ? 0.25 : depth === "balanced" ? 0.62 : 1.0;
  const maxItems = depth === "quick" ? Math.min(5, scored.length) : Math.max(4, Math.ceil(scored.length * keepRatio));

  const chosen = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, maxItems)
    .sort((a, b) => a.idx - b.idx);

  const fmtCite = (u) => (includeCitations && u.cite && !u.text.includes(u.cite) ? ` ${u.cite}` : "");
  const actions = detectActionItems(cleaned);

  // Quick 5-Bullet Overview overrides structure cleanly when user asks for quick depth
  if (depth === "quick" && template === "structured") {
    const out = [
      `## ${isSw ? "Muhtasari wa Haraka (Hoja 5 Muhimu)" : "Quick 5-Point Executive Overview"}`,
      ...chosen.slice(0, 5).map((u) => `- ${u.speaker ? `${u.speaker}: ` : ""}${u.text}${fmtCite(u)}`)
    ];
    if (domainTerms.length) out.push(`\nNOTE: Key Terms (${domain.toUpperCase()}) — ${domainTerms.slice(0, 8).join(", ")}`);
    if (actions.length) {
      out.push(`\n## ${isSw ? "Hatua za Kuchukua" : "Action Items & Deadlines"}`);
      actions.slice(0, 5).forEach((a) => out.push(`- [ ] ${a.task}${a.deadline ? ` (${a.deadline})` : ""}`));
    }
    return out.join("\n");
  }

  // Template 2: Cornell Notes (Cue | Note format + Bottom Summary)
  if (template === "cornell") {
    const out = [
      `## ${isSw ? "Kumbukumbu za Cornell (Vidokezo & Maelezo)" : "Cornell Notes (Cue Column | Detailed Notes)"}`,
      `${isSw ? "Swali / Dokezo" : "Cue / Key Concept"} | ${isSw ? "Maelezo Sahihi & Rejea" : "Detailed Notes & Source Grounding"}`
    ];
    chosen.forEach((u) => {
      const cue = u.text.includes(":")
        ? u.text.split(":")[0].trim().slice(0, 42)
        : (u.section !== "General" ? u.section : u.text.split(/\s+/).slice(0, 4).join(" ")).slice(0, 42);
      const safeNote = `${u.speaker ? `${u.speaker}: ` : ""}${u.text}${fmtCite(u)}`.replace(/\|/g, "/");
      out.push(`${cue.replace(/\|/g, "/")} | ${safeNote}`);
    });
    const topSum = chosen.slice(0, 3).map((u) => u.text).join(" ");
    out.push(`\n## ${isSw ? "Muhtasari wa Mwisho" : "Cornell Bottom Summary"}`);
    out.push(`NOTE: ${topSum.slice(0, 340)}${topSum.length > 340 ? "..." : ""}`);
    if (actions.length) {
      out.push(`\n## ${isSw ? "Kazi & Tarehe za Mwisho" : "Action Items & Deadlines"}`);
      actions.forEach((a) => out.push(`- [ ] ${a.task}${a.deadline ? ` (${a.deadline})` : ""}`));
    }
    return out.join("\n");
  }

  // Template 3: Executive Summary
  if (template === "executive") {
    const out = [
      `## ${isSw ? "Muhtasari wa Utendaji" : "Executive Summary"}`,
      chosen.slice(0, 2).map((u) => `${u.text}${fmtCite(u)}`).join(" "),
      `\n## ${isSw ? "Matokeo na Hoja Kuu" : "Key Findings & Verified Facts"}`,
      ...chosen.map((u) => `- ${u.speaker ? `${u.speaker}: ` : ""}${u.text}${fmtCite(u)}`)
    ];
    if (domainTerms.length) out.push(`\nNOTE: Core Domain Terms — ${domainTerms.slice(0, 10).join(" • ")}`);
    out.push(`\n## ${isSw ? "Hatua Zinazofuata" : "Next Steps & Action Checklist"}`);
    if (actions.length) actions.forEach((a) => out.push(`- [ ] ${a.task}${a.deadline ? ` (${a.deadline})` : ""}`));
    else out.push(`- [ ] ${isSw ? "Pitia hoja kuu na thibitisha hatua zinazofuata" : "Review key findings and confirm owners & deadlines"}`);
    return out.join("\n");
  }

  // Template 4: Q&A Study Outline
  if (template === "qa") {
    const out = [`## ${isSw ? "Maswali na Majibu ya Marudio" : "Q&A Active Recall Study Outline"}`];
    chosen.forEach((u, i) => {
      let q = "";
      if (u.text.includes(":")) {
        const term = u.text.split(":")[0].trim();
        q = isSw ? `Eleza maana ya "${term}"?` : `What is ${term} and why does it matter?`;
      } else {
        const kw = u.text.split(/\s+/).slice(0, 5).join(" ").replace(/[.,:;!?]+$/, "");
        q = isSw ? `Nini jambo muhimu kuhusu "${kw}"?` : `Q${i + 1}: Explain the key point regarding "${kw}"?`;
      }
      out.push(`- Q: ${q}`);
      out.push(`  - A: ${u.text}${fmtCite(u)}`);
    });
    if (domainTerms.length) out.push(`\nNOTE: Must-Know Terms — ${domainTerms.slice(0, 10).join(", ")}`);
    return out.join("\n");
  }

  // Template 5: Meeting Minutes (Speaker-Aware + Decisions + Action Items)
  if (template === "minutes") {
    const speakers = [...new Set(units.map((u) => u.speaker).filter(Boolean))];
    const out = [
      `## ${isSw ? "Muhtasari wa Mkutano" : "Meeting Overview & Participants"}`,
      `- ${isSw ? "Wazungumzaji / Washiriki" : "Identified Speakers"}: ${speakers.length ? speakers.join(", ") : "General Notes"}`,
      `- ${isSw ? "Mada Kuu" : "Key Topics Covered"}: ${[...new Set(chosen.map((u) => u.section))].join(" • ")}`,
      `\n## ${isSw ? "Mambo Yaliyojadiliwa" : "Discussion & Key Decisions"}`,
      ...chosen.map((u) => `- ${u.speaker ? `${u.speaker}: ` : ""}${u.text}${fmtCite(u)}`),
      `\n## ${isSw ? "Orodha ya Kazi na Tarehe za Mwisho" : "Action Items & Deadlines"}`
    ];
    if (actions.length) {
      actions.forEach((a) => out.push(`- [ ] ${a.owner ? `[${a.owner}] ` : ""}${a.task}${a.deadline ? ` — ${a.deadline}` : ""}`));
    } else {
      out.push(`- [ ] ${isSw ? "Hakuna tarehe ya mwisho iliyopatikana — ongeza kazi hapa" : "No explicit deadline detected — add follow-up owner & date here"}`);
    }
    return out.join("\n");
  }

  // Default Template 1: Logical Hierarchy Structured Notes
  const grouped = new Map();
  chosen.forEach((u) => {
    const sec = u.section || "Key Notes";
    if (!grouped.has(sec)) grouped.set(sec, []);
    grouped.get(sec).push(u);
  });

  const out = [];
  grouped.forEach((list, sec) => {
    out.push(`## ${sec}`);
    list.forEach((u) => {
      out.push(`- ${u.speaker ? `${u.speaker}: ` : ""}${u.text}${fmtCite(u)}`);
    });
    out.push("");
  });
  if (domainTerms.length) {
    out.push(`NOTE: Key ${domain.toUpperCase()} Terms — ${domainTerms.slice(0, 12).join(" • ")}`);
    out.push("");
  }
  if (actions.length) {
    out.push(`## ${isSw ? "Kazi na Tarehe za Mwisho" : "Action Items & Deadlines"}`);
    actions.forEach((a) => out.push(`- [ ] ${a.owner ? `[${a.owner}] ` : ""}${a.task}${a.deadline ? ` (${a.deadline})` : ""}`));
  }
  return out.join("\n").trim();
}

// ==================== 7. ACTION ITEM & DEADLINE DETECTOR ====================
export function detectActionItems(raw) {
  const units = splitGroundedUnits(raw);
  const items = [];
  const seen = new Set();
  units.forEach((u) => {
    if (!ACTION_RX.test(u.text) && !/^\[[ xX]?\]/.test(u.text)) return;
    const clean = u.text.replace(/^\[[ xX]?\]\s*/, "").trim();
    const key = clean.toLowerCase().slice(0, 60);
    if (seen.has(key)) return;
    seen.add(key);
    const dl = (clean.match(DEADLINE_RX) || [])[0] || "";
    items.push({
      id: "act_" + items.length,
      task: clean,
      owner: u.speaker || "",
      deadline: dl,
      cite: u.cite,
      done: /^\[[xX]\]/.test(u.text)
    });
  });
  return items;
}

// ==================== 9 & 12. MULTI-FORMAT IMPORTER (PDF, DOCX, PPTX, TXT/MD/HTML) + OCR ====================
export async function importMultiFormatFile(file, onStatus = () => {}) {
  const name = (file.name || "").toLowerCase();

  // Plain Text / Markdown / CSV / HTML
  if (/\.(txt|md|markdown|csv|json|html|htm)$/i.test(name)) {
    const text = await file.text();
    if (/\.html?$/i.test(name)) {
      const doc = new DOMParser().parseFromString(text, "text/html");
      return { title: file.name.replace(/\.[^.]+$/, ""), text: (doc.body?.innerText || "").trim() };
    }
    return { title: file.name.replace(/\.[^.]+$/, ""), text: text.trim() };
  }

  // PDF with [Page N] Source Grounding (PDF.js via CDN)
  if (/\.pdf$/i.test(name)) {
    onStatus("Loading PDF reader...");
    const pdfjsLib = await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", "pdfjsLib");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      onStatus(`Reading PDF page ${p}/${pdf.numPages}...`);
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const str = tc.items.map((it) => it.str).join(" ").replace(/\s{2,}/g, " ").trim();
      if (str) pages.push(`## Page ${p}\n- ${str} [Page ${p}]`);
    }
    return { title: file.name.replace(/\.pdf$/i, ""), text: pages.join("\n\n") };
  }

  // Word (.docx) & PowerPoint (.pptx) via JSZip XML Extraction (100% browser-side!)
  if (/\.(docx|pptx)$/i.test(name)) {
    onStatus("Extracting document XML locally...");
    const JSZip = await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js", "JSZip");
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const parser = new DOMParser();

    if (/\.docx$/i.test(name)) {
      const xmlStr = await zip.file("word/document.xml")?.async("string");
      if (!xmlStr) throw new Error("No readable text found in DOCX.");
      const xml = parser.parseFromString(xmlStr, "application/xml");
      const paras = [...xml.getElementsByTagName("w:p")]
        .map((p) => [...p.getElementsByTagName("w:t")].map((t) => t.textContent).join("").trim())
        .filter(Boolean);
      return { title: file.name.replace(/\.docx$/i, ""), text: paras.join("\n\n") };
    }

    // PPTX Slides with [Slide N] Source Grounding
    const slideFiles = Object.keys(zip.files)
      .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
    const slidesOut = [];
    for (let i = 0; i < slideFiles.length; i++) {
      onStatus(`Extracting Slide ${i + 1}/${slideFiles.length}...`);
      const xmlStr = await zip.file(slideFiles[i]).async("string");
      const xml = parser.parseFromString(xmlStr, "application/xml");
      const texts = [...xml.getElementsByTagName("a:t")].map((t) => t.textContent.trim()).filter(Boolean);
      if (texts.length) {
        slidesOut.push(`## Slide ${i + 1}: ${texts[0].slice(0, 65)}\n${texts.slice(1).map((t) => `- ${t} [Slide ${i + 1}]`).join("\n")}`);
      }
    }
    return { title: file.name.replace(/\.pptx$/i, ""), text: slidesOut.join("\n\n") };
  }

  throw new Error("Unsupported file format. Use PDF, DOCX, PPTX, TXT, MD, CSV, HTML, or Image OCR.");
}

// #12 OCR Scanner for Whiteboard, Handwritten Notes & Textbook Photos (Tesseract.js, 100% browser-side)
export async function runImageOcr(file, lang = "eng", onProgress = () => {}) {
  onProgress("Loading private on-device OCR engine...");
  const Tesseract = await loadExternalScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", "Tesseract");
  const res = await Tesseract.recognize(file, lang, {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number") {
        onProgress(`Scanning photo text: ${Math.round(m.progress * 100)}%`);
      }
    }
  });
  return (res?.data?.text || "").replace(/\n{3,}/g, "\n\n").trim();
}

// ==================== 13. BUILT-IN STUDY TOOLS: FLASHCARDS, MCQ QUIZ (+ KAHOOT CSV) & MIND MAP ====================
export function buildFlashcardsFromNotes(raw) {
  const units = splitGroundedUnits(raw);
  const cards = [];
  const seen = new Set();

  units.forEach((u) => {
    let front = "", back = "";
    if (u.text.includes(":")) {
      const [lhs, ...rest] = u.text.split(":");
      if (lhs.trim().length >= 3 && lhs.trim().length <= 65 && rest.join(":").trim().length >= 10) {
        front = lhs.trim();
        back = `${rest.join(":").trim()} ${u.cite}`;
      }
    } else if (/\b(is|are|means|refers to)\b/i.test(u.text)) {
      const m = u.text.match(/^(.{3,55}?)\s+(is|are|means|refers to)\s+(.{10,})$/i);
      if (m) {
        front = `Define: ${m[1].trim()}`;
        back = `${m[1].trim()} ${m[2]} ${m[3].trim()} ${u.cite}`;
      }
    } else if (u.section !== "General" && u.text.length >= 24) {
      front = `${u.section} — Key Point?`;
      back = `${u.text} ${u.cite}`;
    }

    if (front && back && !seen.has(front.toLowerCase())) {
      seen.add(front.toLowerCase());
      cards.push({ front, back, cite: u.cite });
    }
  });

  if (!cards.length && units.length) {
    units.slice(0, 8).forEach((u, i) => {
      cards.push({ front: `Recall Point #${i + 1} (${u.section})`, back: `${u.text} ${u.cite}`, cite: u.cite });
    });
  }
  return cards.slice(0, 24);
}

export function buildQuizFromNotes(raw) {
  const cards = buildFlashcardsFromNotes(raw);
  if (!cards.length) return [];
  const allBacks = cards.map((c) => c.back.replace(CITE_TAG_RX, "").trim());
  const questions = [];

  cards.slice(0, 10).forEach((card, idx) => {
    const cleanAns = card.back.replace(CITE_TAG_RX, "").trim().slice(0, 120);
    const distractors = allBacks
      .filter((b, j) => j !== idx && b.toLowerCase() !== cleanAns.toLowerCase())
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((d) => d.slice(0, 120));

    while (distractors.length < 3) {
      distractors.push(`Unrelated concept #${distractors.length + 1} (Not stated in these notes)`);
    }

    const options = [cleanAns, ...distractors].sort(() => Math.random() - 0.5);
    questions.push({
      question: card.front.endsWith("?") ? card.front : `Which statement accurately explains "${card.front}"?`,
      options,
      answerIdx: options.indexOf(cleanAns),
      cite: card.cite
    });
  });
  return questions;
}

export function buildKahootCsv(questions) {
  const rows = [["Question - max 120 characters", "Answer 1 - max 75 characters", "Answer 2 - max 75 characters", "Answer 3 - max 75 characters", "Answer 4 - max 75 characters", "Time limit (sec)", "Correct answer(s)"]];
  questions.forEach((q) => {
    rows.push([
      q.question.slice(0, 118),
      (q.options[0] || "").slice(0, 73),
      (q.options[1] || "").slice(0, 73),
      (q.options[2] || "").slice(0, 73),
      (q.options[3] || "").slice(0, 73),
      "30",
      String(q.answerIdx + 1)
    ]);
  });
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function buildMindMapSvg(title, raw) {
  const lines = String(raw || "").split("\n");
  const branches = [];
  let cur = null;
  lines.forEach((ln) => {
    const t = ln.trim();
    if (!t) return;
    if (/^##\s+/.test(t)) {
      cur = { title: t.replace(/^##\s+/, "").slice(0, 28), children: [] };
      branches.push(cur);
    } else if (/^[-•*]\s+/.test(t)) {
      if (!cur) { cur = { title: "Key Points", children: [] }; branches.push(cur); }
      if (cur.children.length < 4) cur.children.push(t.replace(/^[-•*]\s+/, "").replace(CITE_TAG_RX, "").trim().slice(0, 32));
    }
  });
  if (!branches.length) {
    branches.push({ title: "Main Ideas", children: splitGroundedUnits(raw).slice(0, 4).map((u) => u.text.slice(0, 30)) });
  }

  const W = 920, H = Math.max(460, branches.length * 105 + 100);
  const cx = 145, cy = Math.round(H / 2);
  const palette = ["#0ea5e9", "#22c55e", "#f59e0b", "#a855f7", "#ec4899", "#14b8a6"];
  const escXml = (s) => String(s || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="background:#0f172a;border-radius:12px;font-family:Inter,Arial,sans-serif;">`;
  const stepY = H / (branches.length + 1);

  branches.forEach((br, bi) => {
    const col = palette[bi % palette.length];
    const bx = 420, by = Math.round(stepY * (bi + 1));
    svg += `<path d="M ${cx + 92} ${cy} C ${cx + 185} ${cy}, ${bx - 120} ${by}, ${bx - 95} ${by}" fill="none" stroke="${col}" stroke-width="3.5" opacity="0.88"/>`;
    svg += `<rect x="${bx - 95}" y="${by - 20}" width="190" height="40" rx="10" fill="#1e293b" stroke="${col}" stroke-width="2.5"/>`;
    svg += `<text x="${bx}" y="${by + 5}" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800">${escXml(br.title)}</text>`;

    const cSpread = Math.min(28, 86 / Math.max(1, br.children.length));
    br.children.forEach((ch, ci) => {
      const cy2 = Math.round(by + (ci - (br.children.length - 1) / 2) * cSpread);
      const cx2 = 665;
      svg += `<path d="M ${bx + 95} ${by} C ${bx + 135} ${by}, ${cx2 - 45} ${cy2}, ${cx2} ${cy2}" fill="none" stroke="${col}" stroke-width="1.8" opacity="0.65"/>`;
      svg += `<rect x="${cx2}" y="${cy2 - 11}" width="235" height="22" rx="6" fill="rgba(255,255,255,0.08)" stroke="${col}" stroke-width="1"/>`;
      svg += `<text x="${cx2 + 10}" y="${cy2 + 4}" fill="#e2e8f0" font-size="11" font-weight="600">${escXml(ch)}</text>`;
    });
  });

  // Central Topic Node
  svg += `<rect x="${cx - 95}" y="${cy - 30}" width="190" height="60" rx="16" fill="#0ea5e9" stroke="#ffffff" stroke-width="2.5"/>`;
  svg += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#082f49" font-size="14" font-weight="900">${escXml((title || "Ochieng's Notes").slice(0, 22))}</text>`;
  svg += `</svg>`;
  return svg;
}

// ==================== 16. GROUNDED INTERACTIVE CHAT / Q&A (ASK YOUR NOTES) ====================
export function answerQuestionFromNotes(question, raw) {
  const q = String(question || "").trim();
  if (!q) return { answer: "Type a question about your notes.", matches: [] };
  const units = splitGroundedUnits(raw);
  if (!units.length) return { answer: "Your notes are empty — paste, dictate, or upload a file first.", matches: [] };

  const qTokens = (q.toLowerCase().match(/[a-z0-9]{2,}/g) || []).filter((w) => !STOP_WORDS.has(w));
  const ranked = units.map((u) => {
    const low = `${u.section} ${u.speaker} ${u.text}`.toLowerCase();
    let score = 0;
    qTokens.forEach((tok) => {
      if (low.includes(tok)) score += tok.length >= 5 ? 3 : 2;
    });
    if (/who|speaker|said/i.test(q) && u.speaker) score += 2;
    if (/when|deadline|due|date/i.test(q) && DEADLINE_RX.test(u.text)) score += 3;
    if (/action|todo|task|next step/i.test(q) && ACTION_RX.test(u.text)) score += 3;
    return { ...u, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);

  if (!ranked.length) {
    return {
      answer: "Not found in your current notes. (Strict accuracy mode never invents facts outside your document.)",
      matches: []
    };
  }
  return {
    answer: ranked.map((r) => `• ${r.speaker ? `${r.speaker}: ` : ""}${r.text} — ${r.section} ${r.cite}`).join("\n"),
    matches: ranked
  };
}

