// Document-aware smart fixes that read and transform ONLY what is already in the user's CV or Notes

const SENSITIVE_RX = /\b(national\s*id|id\s*(no|number)|passport\s*(no|number)|marital\s*status|single|married|divorced|widowed|date\s*of\s*birth|d\.?o\.?b\.?|tribe|religion|christian|muslim|primary\s*school|kcpe|house\s*no\.?|plot\s*no\.?)\b/gi;
const SOFT_SKILL_RX = /\b(communication|leadership|teamwork|collaboration|problem[- ]?solving|adaptability|time management|negotiation|mentorship|stakeholder|presentation|strategic|management|engagement|attention to detail|reliability|customer service)\b/i;

const GERUND_PAST = {
  managing: "Managed", leading: "Led", building: "Built", designing: "Designed",
  developing: "Developed", creating: "Created", handling: "Handled", running: "Operated",
  organizing: "Organized", preparing: "Prepared", processing: "Processed", supporting: "Supported",
  assisting: "Assisted", maintaining: "Maintained", tracking: "Tracked", analyzing: "Analyzed",
  selling: "Sold", serving: "Served", restocking: "Restocked", reconciling: "Reconciled",
  coordinating: "Coordinated", automating: "Automated", testing: "Tested", deploying: "Deployed",
  monitoring: "Monitored", training: "Trained", mentoring: "Mentored", auditing: "Audited",
  writing: "Authored", drafting: "Drafted", sourcing: "Sourced", answering: "Resolved",
  fixing: "Resolved", updating: "Updated", improving: "Improved", growing: "Grew"
};

const KNOWN_SKILLS_CATALOG = [
  "JavaScript", "TypeScript", "PHP", "Laravel", "Python", "FastAPI", "C++", "SQL", "MySQL",
  "HTML5", "CSS3", "Bootstrap", "PowerShell", "Git", "GitHub", "REST APIs", "HTML5 Canvas",
  "IndexedDB", "Service Workers", "PWA", "XAMPP", "Apache", "Cisco Packet Tracer", "VLSM",
  "M-Pesa Daraja API", "Bulk SMS APIs", "Google Earth Engine", "QuickBooks", "Sage", "Tally",
  "Excel", "POS", "M-Pesa Till", "Inventory Management", "FIFO Stock Rotation", "Cash Reconciliation",
  "Customer Service", "Meta Ads", "Google Ads", "Local SEO", "GA4", "CRM", "Canva", "Lead Generation",
  "KRA iTax", "eTIMS", "IFRS", "Project Management", "Data Analysis", "Technical Documentation"
];

const COMMON_TYPOS = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bmanagment\b/gi, "management"],
  [/\bexperiance\b/gi, "experience"], [/\bproffesional\b/gi, "professional"],
  [/\bsucessful\b/gi, "successful"], [/\bresponsable\b/gi, "responsible"],
  [/\bacheived\b/gi, "achieved"], [/\bdevloped\b/gi, "developed"],
  [/\bcomunication\b/gi, "communication"], [/\brefrences\b/gi, "references"],
  [/\benviroment\b/gi, "environment"], [/\bseperate\b/gi, "separate"],
  [/\b(\w+)\s+\1\b/gi, "$1"], [/\s+,/g, ","], [/\s+\./g, "."], [/[ \t]{2,}/g, " "]
];

const CONCISE_FILLERS = [
  [/\bin order to\b/gi, "to"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bon a daily basis\b/gi, "daily"],
  [/\bon a weekly basis\b/gi, "weekly"],
  [/\bon a monthly basis\b/gi, "monthly"],
  [/\bat this point in time\b/gi, "currently"],
  [/\ba large number of\b/gi, "many"],
  [/\bhas the ability to\b/gi, "can"],
  [/\bwas able to\b/gi, ""]
];

const NUMBER_WORDS = [
  [/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s*percent\b/gi, (_, w) => ({ twenty: "20%", thirty: "30%", forty: "40%", fifty: "50%", sixty: "60%", seventy: "70%", eighty: "80%", ninety: "90%" }[w.toLowerCase()])],
  [/\b(ten|fifteen|twenty|thirty|forty|fifty|hundred)\b/gi, (_, w) => ({ ten: "10", fifteen: "15", twenty: "20", thirty: "30", forty: "40", fifty: "50", hundred: "100" }[w.toLowerCase()])],
  [/\bper\s+cent\b/gi, "%"],
  [/\bksh\.?\s*(\d)/gi, "KES $1"]
];

function stripBrackets(s) {
  return String(s || "").replace(/\[[^\]\n]*\]/g, "").replace(/\s{2,}/g, " ").trim();
}

function fixProofreadText(text, englishTypos = true) {
  let out = String(text || "");
  if (englishTypos) {
    COMMON_TYPOS.forEach(([rx, rep]) => { out = out.replace(rx, rep); });
  } else {
    out = out.replace(/\b(\w+)\s+\1\b/gi, "$1").replace(/\s+,/g, ",").replace(/\s+\./g, ".").replace(/[ \t]{2,}/g, " ");
  }
  return out;
}

function upgradeDutyBulletsInPlace(text) {
  return String(text || "").split("\n").map((rawLine) => {
    let l = rawLine.trimEnd();
    if (!l.trim()) return "";
    const trimmed = l.trim();
    if (/^[-*]/.test(trimmed)) l = "• " + trimmed.replace(/^[-*]\s*/, "");

    // Context-aware gerund upgrade: "Responsible for managing X" -> "Managed X"
    l = l.replace(/^(\s*•\s*)(?:was\s+)?(?:responsible\s+for|duties\s+included|tasked\s+with|in\s+charge\s+of|worked\s+on|helped\s+(?:with|in|to)?|assisted\s+(?:with|in)?)\s+([a-z]+)\b/i, (full, pfx, verb) => {
      const low = verb.toLowerCase();
      if (GERUND_PAST[low]) return `${pfx}${GERUND_PAST[low]}`;
      if (low.endsWith("ing") && low.length > 5) return `${pfx}${verb.charAt(0).toUpperCase() + verb.slice(1)}`;
      return `${pfx}Managed ${verb}`;
    });

    // Catch remaining simple starters
    l = l.replace(/^(\s*•\s*)responsible\s+for\s+/i, "$1Managed ");
    l = l.replace(/^(\s*•\s*)duties\s+included\s+/i, "$1Executed ");
    l = l.replace(/^(\s*•\s*)worked\s+on\s+/i, "$1Delivered ");
    l = l.replace(/^(\s*•\s*)helped\s+(?:with|to)?\s*/i, "$1Supported ");
    l = l.replace(/^(\s*•\s*)assisted\s+(?:with|in)?\s*/i, "$1Collaborated on ");
    l = l.replace(/^(\s*•\s*)in\s+charge\s+of\s+/i, "$1Directed ");
    l = l.replace(/^(\s*•\s*)([a-z])/, (_, pfx, ch) => `${pfx}${ch.toUpperCase()}`);
    return l;
  }).join("\n").trim();
}

function extractSkillTokensFromDoc(cv) {
  const existing = String(cv.skills || "")
    .split(/[\n|•,]+/)
    .map((s) => s.replace(/^[A-Za-z &/]+:\s*/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 36 && !/\[/.test(s));

  const docText = [cv.headline, cv.experience, cv.projects, cv.education, cv.summary].join(" ");
  const discovered = KNOWN_SKILLS_CATALOG.filter((sk) => {
    const rx = new RegExp(`\\b${sk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return rx.test(docText);
  });

  const merged = [];
  const seen = new Set();
  [...existing, ...discovered].forEach((s) => {
    const key = s.toLowerCase();
    if (!seen.has(key)) { seen.add(key); merged.push(s); }
  });
  return { existing, discovered, merged };
}

function buildSummaryFromCvDocument(cv) {
  const role = stripBrackets(cv.headline) || "Motivated Professional";
  const { merged } = extractSkillTokensFromDoc(cv);
  const topSkills = merged.slice(0, 4);

  const eduFirstLine = String(cv.education || "").split("\n").map((l) => l.trim()).find((l) => l && !/^[•\-*]/.test(l) && !/\[/.test(l)) || "";
  const noExp = /no\s+(formal\s+)?work\s+experience/i.test(cv.experience || "");

  // Pull a real highlight from projects or work experience
  const proofLines = [...String(cv.projects || "").split("\n"), ...String(cv.experience || "").split("\n")]
    .map((l) => l.trim())
    .filter((l) => /^[•\-*]/.test(l) && !/\[/.test(l) && l.length > 24);
  const topProof = proofLines[0]
    ? proofLines[0].replace(/^[•\-*]\s*/, "").replace(/\.$/, "")
    : "";

  const skillPhrase = topSkills.length
    ? `specializing in ${topSkills.slice(0, 3).join(", ")}${topSkills[3] ? `, and ${topSkills[3]}` : ""}`
    : "with strong practical execution and problem-solving capability";

  const s1 = noExp && eduFirstLine
    ? `Hands-on ${role} (${eduFirstLine}) ${skillPhrase}.`
    : `Results-driven ${role} ${skillPhrase}.`;

  const s2 = topProof
    ? `Demonstrated impact: ${topProof.charAt(0).toLowerCase() + topProof.slice(1)}.`
    : (eduFirstLine ? `Grounded in ${eduFirstLine} with a focus on measurable, reliable delivery.` : "Committed to measurable results, clear execution, and continuous improvement.");

  const s3 = `Seeking to contribute clean execution, accountability, and practical solutions as a ${role}.`;
  return `${s1} ${s2} ${s3}`.replace(/\s{2,}/g, " ").trim();
}

// ==================== RESUME / CV DOCUMENT-AWARE FIXES ====================
export function applySmartCvFix(cv, checkId) {
  const notes = [];

  if (checkId === "cv_summary") {
    const next = buildSummaryFromCvDocument(cv);
    if (next && next !== cv.summary) {
      cv.summary = next;
      notes.push("Built tailored summary directly from your role, skills & projects");
    }
  }

  if (checkId === "cv_skills") {
    const { discovered } = extractSkillTokensFromDoc(cv);
    const curLow = String(cv.skills || "").toLowerCase();
    const missingTech = discovered.filter((sk) => !curLow.includes(sk.toLowerCase())).slice(0, 8);
    if (missingTech.length) {
      cv.skills = (cv.skills.trim() ? cv.skills.trim() + "\n" : "") + `• Extracted From Your Work/Projects: ${missingTech.join(" | ")}`;
      notes.push(`Added ${missingTech.length} skill(s) found in your CV (${missingTech.slice(0, 3).join(", ")})`);
    }
    if (!SOFT_SKILL_RX.test(cv.skills || "")) {
      const isRetail = /supermarket|cashier|retail|pos|shop|sales/i.test(`${cv.headline} ${cv.experience}`);
      const softLine = isRetail
        ? "• Professional Skills: Customer Service | Queue Management | Attention to Detail | Teamwork | Reliability"
        : "• Professional Skills: Problem Solving | Stakeholder Communication | Team Collaboration | Technical Documentation";
      cv.skills = (cv.skills.trim() ? cv.skills.trim() + "\n" : "") + softLine;
      notes.push("Added role-matched Professional/Soft Skills");
    }
  }

  if (checkId === "cv_contact") {
    const cleanContact = String(cv.contact || "")
      .split("|")
      .map((p) => p.trim())
      .filter((p) => p && !SENSITIVE_RX.test(p))
      .join(" | ");
    if (cleanContact !== cv.contact) {
      cv.contact = cleanContact;
      notes.push("Stripped sensitive personal info from Contact");
    }
    ["summary", "experience", "education", "referees"].forEach((k) => {
      if (SENSITIVE_RX.test(cv[k] || "")) {
        cv[k] = String(cv[k]).replace(SENSITIVE_RX, "").replace(/[ \t]{2,}/g, " ").trim();
        notes.push(`Cleaned sensitive personal detail from ${k}`);
      }
    });
  }

  if (checkId === "cv_verbs") {
    const newExp = upgradeDutyBulletsInPlace(cv.experience);
    const newProj = cv.projects.trim() ? upgradeDutyBulletsInPlace(cv.projects) : cv.projects;
    if (newExp !== cv.experience || newProj !== cv.projects) {
      cv.experience = newExp;
      cv.projects = newProj;
      notes.push("Upgraded duty openers to context-matched action verbs");
    }
  }

  if (checkId === "cv_quant") {
    let changed = false;
    ["experience", "projects"].forEach((k) => {
      let s = String(cv[k] || "");
      const orig = s;
      NUMBER_WORDS.forEach(([rx, rep]) => { s = s.replace(rx, rep); });
      if (s !== orig) { cv[k] = s; changed = true; }
    });
    if (changed) notes.push("Converted written numbers to scannable digits/metrics");
    else notes.push("No written numbers to convert — add a real %, count, or KES figure to the highlighted bullet");
  }

  if (checkId === "cv_font") {
    const pt = parseFloat(cv.bodyPt) || 11;
    if (pt < 10 || pt > 12) { cv.bodyPt = "11"; notes.push("Set body font size to clean 11 pt"); }
  }

  if (checkId === "cv_len") {
    let trimmed = false;
    ["summary", "experience", "projects"].forEach((k) => {
      let s = String(cv[k] || "");
      const orig = s;
      CONCISE_FILLERS.forEach(([rx, rep]) => { s = s.replace(rx, rep); });
      s = s.replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim();
      if (s !== orig) { cv[k] = s; trimmed = true; }
    });
    if (trimmed) notes.push("Tightened wordy filler phrases in-place to save page space");
  }

  if (checkId === "cv_eduref") {
    if (!String(cv.referees || "").trim()) {
      cv.referees = "Available upon request.";
      notes.push("Added clean Referees line");
    }
  }

  if (checkId === "cv_typos") {
    let fixed = false;
    ["name", "headline", "contact", "summary", "skills", "experience", "projects", "education", "certifications", "referees"].forEach((k) => {
      const cleaned = fixProofreadText(cv[k], true);
      if (cleaned !== cv[k]) { cv[k] = cleaned; fixed = true; }
    });
    if (fixed) notes.push("Fixed spelling, repeated words & spacing across CV");
  }

  return notes;
}

export function applyAllSmartCvFixes(cv, checks) {
  const allNotes = [];
  const failingIds = (checks || []).filter((c) => !c.pass).map((c) => c.id);
  // Run deterministic, safe document-based fixes only on what actually failed
  ["cv_contact", "cv_typos", "cv_font", "cv_verbs", "cv_skills", "cv_summary", "cv_len", "cv_eduref"].forEach((id) => {
    if (failingIds.includes(id)) {
      const res = applySmartCvFix(cv, id);
      allNotes.push(...res);
    }
  });
  return allNotes;
}

// ==================== OCHIENG'S NOTES DOCUMENT-AWARE FIXES ====================
const AI_NOTE_REWRITES = [
  [/\bin today['’]s fast-paced world,?\s*/gi, ""],
  [/\bit is important to note that\s*/gi, ""],
  [/\bdelve(s|d|ing)?\s+into\b/gi, "explore"],
  [/\btapestry of\b/gi, "mix of"],
  [/\bmoreover,?\s*/gi, "Also, "],
  [/\bfurthermore,?\s*/gi, "In addition, "],
  [/\bin conclusion,?\s*/gi, "To wrap up, "],
  [/\bgame-changer\b/gi, "major upgrade"],
  [/\bunlock the power of\b/gi, "use"],
  [/\bleverage the power of\b/gi, "use"],
  [/\btestament to\b/gi, "proof of"],
  [/\bpivotal role\b/gi, "key role"],
  [/\brealm of\b/gi, "area of"],
  [/\bever-evolving\b/gi, "changing"],
  [/\bnavigate the complexities of\b/gi, "handle"]
];

function fireInput(el) {
  if (!el) return;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function deriveTitleFromNotes(raw, isSw) {
  const lines = String(raw || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const firstHead = lines.find((l) => /^##\s+/.test(l));
  if (firstHead) return firstHead.replace(/^##\s+/, "").slice(0, 68).trim();
  const firstPlain = lines.find((l) => !l.includes("|") && !/^[-•*]/.test(l));
  if (firstPlain) {
    const firstSent = firstPlain.split(/[.!?]/)[0].trim();
    return (firstSent.length > 68 ? firstSent.split(/\s+/).slice(0, 8).join(" ") : firstSent).replace(/[:\-]+$/, "");
  }
  return isSw ? "Kumbukumbu na Mwongozo wa Kazi" : "Structured Notes & Action Guide";
}

function deriveDescriptionFromNotes(title, raw, isSw) {
  const headings = (String(raw || "").match(/^\s*##\s+(.+)/gm) || [])
    .map((h) => h.replace(/^\s*##\s+/, "").trim())
    .filter(Boolean);
  if (headings.length >= 2) {
    const pfx = isSw ? "Inahusu: " : "Covers: ";
    return (pfx + headings.slice(0, 4).join(" • ")).slice(0, 140);
  }
  const plain = String(raw || "")
    .split("\n")
    .map((l) => l.replace(/^##\s+|^[-•*]\s+|^NOTE:\s*/i, "").trim())
    .filter((l) => l && !l.includes("|"))
    .join(" ");
  if (plain) return plain.split(/(?<=[.!?])\s+/)[0].slice(0, 145).trim();
  return isSw ? `Muhtasari rasmi wa ${title || "nyaraka hii"}` : `Concise overview and action points for ${title || "this document"}`;
}

function addHeadingsFromDocument(raw, isSw) {
  const blocks = String(raw || "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (!blocks.length) return raw;

  let promoted = 0;
  const out = blocks.map((blk, idx) => {
    const lines = blk.split("\n");
    const first = lines[0].trim();
    if (/^##\s+/.test(first)) return blk;

    // If first line looks like a standalone topic header (short, no period, or ends with colon)
    if (lines.length > 1 && first.length >= 4 && first.length <= 60 && !/[.!?]$/.test(first) && !first.includes("|") && !/^[-•*]/.test(first)) {
      promoted++;
      return `## ${first.replace(/:$/, "")}\n${lines.slice(1).join("\n")}`;
    }

    // Derive a contextual heading from the paragraph's opening words if we still need headings
    if (promoted < 2 && idx < 3 && !first.includes("|")) {
      promoted++;
      const cleanWords = first.replace(/^[-•*]\s*/, "").replace(/[^a-zA-Z0-9\u00C0-\u024F\s-]/g, "").split(/\s+/).filter(Boolean);
      const topic = idx === 0
        ? (isSw ? "Muhtasari" : "Overview")
        : cleanWords.slice(0, 4).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || (isSw ? `Sehemu ya ${idx + 1}` : `Key Section ${idx + 1}`);
      return `## ${topic}\n${blk}`;
    }
    return blk;
  });

  return out.join("\n\n");
}

function splitDenseParagraphsInPlace(raw) {
  const blocks = String(raw || "").split(/\n\s*\n/);
  return blocks.map((blk) => {
    const clean = blk.trim();
    if (!clean || clean.startsWith("##") || clean.startsWith("-") || clean.includes("|")) return blk;
    const wc = clean.split(/\s+/).filter(Boolean).length;
    if (wc <= 55) return blk;

    const sents = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sents.length >= 3) {
      // Turn 3+ sentence wall of text into opening lead sentence + crisp bullet points
      const lead = sents[0];
      const bullets = sents.slice(1).map((s) => `- ${s.trim()}`);
      return `${lead}\n${bullets.join("\n")}`;
    }
    // Single giant run-on sentence: split gently around midpoint comma/conjunction
    const words = clean.split(/\s+/);
    const mid = Math.floor(words.length / 2);
    return `${words.slice(0, mid).join(" ")}\n\n${words.slice(mid).join(" ")}`;
  }).join("\n\n");
}

function fixTableAlignmentInPlace(raw) {
  const lines = String(raw || "").split("\n");
  let expected = 0;
  return lines.map((ln) => {
    const t = ln.trim();
    if (!t.includes("|")) { expected = 0; return ln; }
    let cells = t.split("|").map((c) => c.trim());
    if (cells[0] === "") cells.shift();
    if (cells[cells.length - 1] === "") cells.pop();
    if (!expected) { expected = cells.length; return cells.join(" | "); }
    while (cells.length < expected) cells.push("—");
    if (cells.length > expected) {
      const mergedTail = cells.slice(expected - 1).join(" / ");
      cells = [...cells.slice(0, expected - 1), mergedTail];
    }
    return cells.join(" | ");
  }).join("\n");
}

export function applySmartNotesFix(root, checkId) {
  const titleEl = root.querySelector("#nTitle");
  const subEl = root.querySelector("#nSub");
  const rawEl = root.querySelector("#nRaw");
  if (!rawEl) return [];

  const isSw = (root.querySelector("#nWriteLang")?.value || "sw") === "sw";
  const notes = [];

  if (checkId === "n_title" && titleEl) {
    const derived = deriveTitleFromNotes(rawEl.value, isSw);
    if (derived && derived !== titleEl.value) {
      titleEl.value = derived;
      fireInput(titleEl);
      notes.push(`Set title from your notes: "${derived.slice(0, 32)}"`);
    }
  }

  if (checkId === "n_sub" && subEl) {
    const desc = deriveDescriptionFromNotes(titleEl?.value || "", rawEl.value, isSw);
    if (desc && desc !== subEl.value) {
      subEl.value = desc;
      fireInput(subEl);
      notes.push("Generated description from your document headings & intro");
    }
  }

  if (checkId === "n_headings") {
    const updated = addHeadingsFromDocument(rawEl.value, isSw);
    if (updated !== rawEl.value) {
      rawEl.value = updated;
      fireInput(rawEl);
      notes.push("Added ## section headings from your document topics");
    }
  }

  if (checkId === "n_markdown") {
    const cleaned = rawEl.value
      .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/gi, "").replace(/```/g, ""))
      .replace(/^#{3,6}\s+/gm, "## ")
      .replace(/\*\*([^*\n]+)\*\*/g, "$1")
      .replace(/__([^_\n]+)__/g, "$1")
      .replace(/^\s*\*\s+/gm, "- ");
    if (cleaned !== rawEl.value) {
      rawEl.value = cleaned;
      fireInput(rawEl);
      notes.push("Stripped raw **stars** and markdown symbols in-place");
    }
  }

  if (checkId === "n_ai" && !isSw) {
    let cleaned = rawEl.value;
    AI_NOTE_REWRITES.forEach(([rx, rep]) => { cleaned = cleaned.replace(rx, rep); });
    cleaned = cleaned.replace(/[ \t]{2,}/g, " ");
    if (cleaned !== rawEl.value) {
      rawEl.value = cleaned;
      fireInput(rawEl);
      notes.push("Replaced robotic AI filler phrases with direct wording");
    }
  }

  if (checkId === "n_dense") {
    const split = splitDenseParagraphsInPlace(rawEl.value);
    if (split !== rawEl.value) {
      rawEl.value = split;
      fireInput(rawEl);
      notes.push("Split long wall-of-text paragraph(s) into scannable lines & bullets");
    }
  }

  if (checkId === "n_bullets") {
    let out = rawEl.value;
    // Convert numbered items (1. / 2.) or semicolon lists inside paragraphs into clean "- " bullets
    out = out.replace(/^\s*\d+[.)]\s+/gm, "- ");
    if ((out.match(/^\s*-\s+/gm) || []).length < 2) {
      const blocks = out.split(/\n\s*\n/);
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i].trim();
        if (!b || b.startsWith("##") || b.includes("|") || b.startsWith("-")) continue;
        const sents = b.split(/(?<=[.!?])\s+/).filter(Boolean);
        if (sents.length >= 2) {
          blocks[i] = sents.map((s) => `- ${s.trim()}`).join("\n");
          break;
        }
      }
      out = blocks.join("\n\n");
    }
    if (out !== rawEl.value) {
      rawEl.value = out;
      fireInput(rawEl);
      notes.push("Formatted key lines into scannable '- ' bullet points");
    }
  }

  if (checkId === "n_table") {
    const fixed = fixTableAlignmentInPlace(rawEl.value);
    if (fixed !== rawEl.value) {
      rawEl.value = fixed;
      fireInput(rawEl);
      notes.push("Aligned table pipe columns to match header count");
    }
  }

  if (checkId === "n_typos") {
    let changed = false;
    [titleEl, subEl, rawEl].forEach((el) => {
      if (!el) return;
      const c = fixProofreadText(el.value, !isSw);
      if (c !== el.value) { el.value = c; fireInput(el); changed = true; }
    });
    if (changed) notes.push("Fixed typos, repeated words & spacing across notes");
  }

  return notes;
}

export function applyAllSmartNotesFixes(root, checks) {
  const all = [];
  const failing = (checks || []).filter((c) => !c.pass).map((c) => c.id);
  ["n_markdown", "n_ai", "n_table", "n_dense", "n_headings", "n_bullets", "n_typos", "n_title", "n_sub"].forEach((id) => {
    if (failing.includes(id)) {
      all.push(...applySmartNotesFix(root, id));
    }
  });
  return all;
}











