import { pointToProblem, findNextRegexMatch } from "./problemPointer.js?v=54";
import { applySmartNotesFix, applyAllSmartNotesFixes } from "./docSmartFix.js?v=54";
import { showToast } from "./safe.js?v=54";

const AI_CLICHE_RX = /\b(delve|tapestry|in today's fast-paced world|in conclusion|it is important to note|moreover|furthermore|game-changer|unlock the power|leverage the power|testament to|realm of|pivotal role|navigate the complexities|ever-evolving)\b/i;
const RAW_MD_CLUTTER_RX = /(\*\*[^*\n]+\*\*|__[^_\n]+__|###+|```|^\s*\*\s+)/m;
const NOTES_TYPO_RX = /(\b(\w+)\s+\2\b|\bteh\b|\brecieve\b|\bmanagment\b|\bexperiance\b|\bproffesional\b|\bcomunication\b|\s+[,.]| {2,})/i;

function findDenseParagraph(raw) {
  const blocks = String(raw || "").split(/\n\s*\n/);
  let offset = 0;
  for (const blk of blocks) {
    const idx = raw.indexOf(blk, offset);
    offset = (idx >= 0 ? idx : offset) + blk.length;
    const clean = blk.trim();
    if (!clean || clean.startsWith("##") || clean.startsWith("-") || clean.includes("|")) continue;
    const wc = clean.split(/\s+/).filter(Boolean).length;
    if (wc > 55) return { start: Math.max(0, idx), end: Math.max(0, idx) + blk.length, words: wc };
  }
  return null;
}

function findBrokenTableRow(raw) {
  const lines = String(raw || "").split("\n");
  let offset = 0, expectedCols = 0;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const trimmed = ln.trim();
    if (trimmed.includes("|")) {
      const cols = trimmed.split("|").map((c) => c.trim()).filter((c, k, arr) => !(c === "" && (k === 0 || k === arr.length - 1))).length;
      if (!expectedCols) expectedCols = cols;
      else if (cols !== expectedCols) {
        return { start: offset, end: offset + ln.length, lineNum: i + 1, expected: expectedCols, got: cols };
      }
    } else {
      expectedCols = 0;
    }
    offset += ln.length + 1;
  }
  return null;
}

export function evaluateNotesProblems(root) {
  const title = root.querySelector("#nTitle")?.value || "";
  const sub = root.querySelector("#nSub")?.value || "";
  const raw = root.querySelector("#nRaw")?.value || "";
  const writeLang = root.querySelector("#nWriteLang")?.value || "sw";
  const words = raw.trim().split(/\s+/).filter(Boolean).length;
  const checks = [];

  const badTitle = title.trim().length < 6 || /Structured Client & Study Guide/i.test(title);
  checks.push({
    id: "n_title", pillar: "Header", name: "Clear Document Title",
    pass: !badTitle, status: title.trim().length < 6 ? "miss" : badTitle ? "warn" : "ok",
    detail: title.trim().length < 6 ? "Add a title (or click ✨ Fix to derive from notes)" : badTitle ? "Default sample title — click ✨ Fix to derive from notes" : "Custom title set",
    selector: "#nTitle", previewHeading: title.slice(0, 20),
    fixHint: "Update your title here or click '✨ Fix From Notes' to build it from your document."
  });

  const badSub = sub.trim().length < 10;
  checks.push({
    id: "n_sub", pillar: "Header", name: "Description / Subtitle",
    pass: !badSub, status: badSub ? "warn" : "ok",
    detail: badSub ? "Missing description — click ✨ Fix to summarize notes" : "Subtitle ready",
    selector: "#nSub",
    fixHint: "Summarize your document here or click '✨ Fix From Notes'."
  });

  const headingCount = (raw.match(/^\s*##\s+.+/gm) || []).length;
  checks.push({
    id: "n_headings", pillar: "Structure", name: "Section Headings (##)",
    pass: headingCount >= 2, status: headingCount === 0 ? "miss" : headingCount === 1 ? "warn" : "ok",
    detail: headingCount >= 2 ? `${headingCount} scannable sections (TOC ready)` : `Only ${headingCount} heading(s) — click ✨ Fix to add from your topics`,
    selector: "#nRaw", matchStart: 0, matchEnd: Math.min(raw.length, 40),
    fixHint: "Promote your topic lines into '## Section Title' headings for the Table of Contents."
  });

  const mdMatch = raw.match(RAW_MD_CLUTTER_RX);
  checks.push({
    id: "n_markdown", pillar: "Cleanup", name: "No Raw **Stars** / Clutter",
    pass: !mdMatch, status: mdMatch ? "miss" : "ok",
    detail: mdMatch ? `Found raw symbol "${mdMatch[0].slice(0, 22)}"` : "Clean plain text (zero stray stars)",
    selector: "#nRaw", regex: RAW_MD_CLUTTER_RX,
    fixHint: "Strip raw markdown stars (** or *) from your document."
  });

  const aiMatch = writeLang === "en" ? raw.match(AI_CLICHE_RX) : null;
  checks.push({
    id: "n_ai", pillar: "Tone", name: "Human Tone (No AI Clichés)",
    pass: !aiMatch, status: aiMatch ? "warn" : "ok",
    detail: aiMatch ? `AI cliché "${aiMatch[0]}" detected` : writeLang === "sw" ? "Kiswahili-safe mode active" : "Natural, direct writing",
    selector: "#nRaw", regex: AI_CLICHE_RX,
    fixHint: "Replace this robotic filler phrase with direct language."
  });

  const dense = findDenseParagraph(raw);
  checks.push({
    id: "n_dense", pillar: "Readability", name: "Short Scannable Paragraphs",
    pass: !dense, status: dense ? "warn" : "ok",
    detail: dense ? `Found ${dense.words}-word dense paragraph` : "All paragraphs concise & scannable",
    selector: "#nRaw", matchStart: dense?.start ?? -1, matchEnd: dense?.end ?? -1,
    fixHint: `Split this ${dense?.words || "55+"}-word paragraph into crisp sentences & bullets.`
  });

  const bulletCount = (raw.match(/^\s*-\s+.+/gm) || []).length;
  checks.push({
    id: "n_bullets", pillar: "Readability", name: "Actionable Bullets (- )",
    pass: bulletCount >= 2, status: bulletCount >= 2 ? "ok" : "warn",
    detail: bulletCount >= 2 ? `${bulletCount} bullet points ready` : "Format key points as '- ' bullets",
    selector: "#nRaw", matchStart: raw.length, matchEnd: raw.length,
    fixHint: "Convert list items or steps into '- ' bullet lines."
  });

  const typoTargets = [
    { sel: "#nTitle", val: title, label: "Title" },
    { sel: "#nSub", val: sub, label: "Description" },
    { sel: "#nRaw", val: raw, label: "Notes Body" }
  ];
  let typoHit = null;
  for (const t of typoTargets) {
    const m = t.val.match(NOTES_TYPO_RX);
    if (m) { typoHit = { sel: t.sel, label: t.label, word: m[0] }; break; }
  }
  checks.push({
    id: "n_typos", pillar: "Proofread", name: "Zero Typos & Spacing Errors",
    pass: !typoHit, status: typoHit ? "miss" : "ok",
    detail: typoHit ? `Issue in ${typoHit.label} ("${typoHit.word.trim() || "double space"}")` : "Clean spelling & spacing",
    selector: typoHit?.sel || "#nRaw", regex: NOTES_TYPO_RX,
    fixHint: "Fix highlighted spelling, repeated word, or spacing error."
  });

  const brokenTbl = findBrokenTableRow(raw);
  if (brokenTbl) {
    checks.push({
      id: "n_table", pillar: "Table", name: "Table Column Alignment",
      pass: false, status: "miss",
      detail: `Line ${brokenTbl.lineNum} has ${brokenTbl.got} column(s) instead of ${brokenTbl.expected}`,
      selector: "#nRaw", matchStart: brokenTbl.start, matchEnd: brokenTbl.end,
      fixHint: `Align pipe columns on line ${brokenTbl.lineNum} to match ${brokenTbl.expected} columns.`
    });
  }

  const passed = checks.filter((c) => c.pass).length;
  return { score: Math.round((passed / checks.length) * 100), passed, total: checks.length, words, checks };
}

export function mountNotesDashboard(root) {
  if (!root || root.querySelector("#notesCoachCard") || !root.querySelector("#nRaw")) return;
  const firstCard = root.querySelector(".card");
  if (!firstCard) return;

  const dash = document.createElement("div");
  dash.className = "card";
  dash.id = "notesCoachCard";
  dash.style.borderColor = "var(--accent)";
  dash.innerHTML = `
    <h3>
      🎯 Notes Quality &amp; Document-Aware Auto-Fixer
      <span id="notesScorePill" class="pill pill-ok">--/100</span>
    </h3>
    <div class="row" style="margin-top:0;">
      <button id="notesNextProbBtn" class="btn-sm" style="background:#ef4444;color:#ffffff;">👉 Point to Next Problem</button>
      <button id="notesQuickCleanBtn" class="btn-sm" style="background:#22c55e;color:#052e16;">✨ Auto-Fix All From Notes</button>
      <button id="notesUndoFixBtn" class="btn-outline btn-sm" style="display:none;">↩ Undo Fix</button>
      <span id="notesDashSummary" style="font-size:0.78rem;color:var(--muted);align-self:center;"></span>
    </div>
    <details style="margin-top:6px;" open>
      <summary style="cursor:pointer;font-size:0.77rem;color:var(--accent);font-weight:700;">Live Problems (Click Row to Locate • Click ✨ Fix to Update Directly From Your Document) ▾</summary>
      <div id="notesChecksGrid" class="cv-coach-grid"></div>
    </details>
  `;

  firstCard.parentNode.insertBefore(dash, firstCard);

  let latestChecks = [];
  let nextProbIdx = 0;
  let lastSnapshot = null;

  function saveSnapshot() {
    lastSnapshot = {
      title: root.querySelector("#nTitle")?.value || "",
      sub: root.querySelector("#nSub")?.value || "",
      raw: root.querySelector("#nRaw")?.value || ""
    };
    const u = dash.querySelector("#notesUndoFixBtn");
    if (u) u.style.display = "inline-block";
  }

  function runSingleFix(check) {
    saveSnapshot();
    const notes = applySmartNotesFix(root, check.id);
    renderNotesDash();
    showToast(notes.length ? notes.join(" • ") : "Already clean!");
  }

  function locateCheck(check) {
    if (!check) return;
    const field = root.querySelector(check.selector);
    if (!field) return;

    let start = typeof check.matchStart === "number" ? check.matchStart : -1;
    let end = typeof check.matchEnd === "number" ? check.matchEnd : -1;
    let msg = check.fixHint || check.detail;

    if (check.regex && field.value) {
      const hit = findNextRegexMatch(field.value, check.regex, `notes_${check.id}`);
      if (hit) {
        start = hit.start;
        end = hit.end;
        msg = `${check.fixHint} (${hit.index}/${hit.total}: "${hit.text.trim().slice(0, 28)}")`;
      }
    }

    pointToProblem(root, {
      selector: check.selector,
      start,
      end,
      message: msg,
      severity: check.status === "warn" ? "warn" : "miss",
      previewHeading: check.previewHeading || "",
      previewContainerSelector: "#nPreview, .notes-paper",
      onFix: check.pass ? null : () => runSingleFix(check),
      fixLabel: "✨ Fix From Notes"
    });
  }

  function renderNotesDash() {
    const res = evaluateNotesProblems(root);
    latestChecks = res.checks;
    const pill = dash.querySelector("#notesScorePill");
    pill.className = res.score >= 85 ? "pill pill-ok" : res.score >= 60 ? "pill pill-warn" : "pill pill-miss";
    pill.textContent = `${res.score}/100 (${res.passed}/${res.total})`;

    const issues = res.checks.filter((c) => !c.pass);
    const nextBtn = dash.querySelector("#notesNextProbBtn");
    if (nextBtn) {
      nextBtn.textContent = issues.length ? `👉 Point to Problem (${issues.length} left)` : "✅ All Clear!";
      nextBtn.style.background = issues.length ? "#ef4444" : "#16a34a";
    }

    dash.querySelector("#notesDashSummary").innerHTML =
      `${res.words} words • <strong>${issues.length}</strong> problem(s) — fixes adapt directly to your text.`;

    const grid = dash.querySelector("#notesChecksGrid");
    grid.innerHTML = res.checks.map((c, i) => {
      const ico = c.status === "ok" ? "✅" : c.status === "warn" ? "⚠️" : "❌";
      const rightCtrl = c.pass
        ? `<span class="pill pill-ok">${c.pillar}</span>`
        : `<button type="button" class="dash-fix-btn" data-nfix="${i}" title="Fix this issue directly from your notes">✨ Fix</button>`;
      return `<div class="cv-check-row clickable-issue" data-nidx="${i}" title="Click row to locate in editor"><div><strong>${ico} ${c.name}</strong><div class="cv-check-note">${c.detail}</div></div>${rightCtrl}</div>`;
    }).join("");

    grid.querySelectorAll("[data-nidx]").forEach((row) => {
      row.addEventListener("click", () => {
        const chk = latestChecks[Number(row.dataset.nidx)];
        if (chk) locateCheck(chk);
      });
    });
    grid.querySelectorAll("[data-nfix]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const chk = latestChecks[Number(btn.dataset.nfix)];
        if (chk) runSingleFix(chk);
      });
    });
  }

  dash.querySelector("#notesNextProbBtn").addEventListener("click", () => {
    const issues = latestChecks.filter((c) => !c.pass);
    if (!issues.length) { showToast("Your notes pass every quality check!"); return; }
    const target = issues[nextProbIdx % issues.length];
    nextProbIdx++;
    locateCheck(target);
  });

  dash.querySelector("#notesQuickCleanBtn").addEventListener("click", () => {
    saveSnapshot();
    const notes = applyAllSmartNotesFixes(root, latestChecks);
    renderNotesDash();
    showToast(notes.length ? `Fixed from your notes: ${notes.slice(0, 3).join(" • ")}` : "Your notes already pass all document checks!");
  });

  dash.querySelector("#notesUndoFixBtn").addEventListener("click", () => {
    if (!lastSnapshot) return;
    const t = root.querySelector("#nTitle"), s = root.querySelector("#nSub"), r = root.querySelector("#nRaw");
    if (t) { t.value = lastSnapshot.title; t.dispatchEvent(new Event("input", { bubbles: true })); }
    if (s) { s.value = lastSnapshot.sub; s.dispatchEvent(new Event("input", { bubbles: true })); }
    if (r) { r.value = lastSnapshot.raw; r.dispatchEvent(new Event("input", { bubbles: true })); }
    lastSnapshot = null;
    dash.querySelector("#notesUndoFixBtn").style.display = "none";
    renderNotesDash();
    showToast("Reverted last smart fix!");
  });

  let deb = null;
  const trigger = () => { clearTimeout(deb); deb = setTimeout(renderNotesDash, 180); };
  root.addEventListener("input", trigger);
  root.addEventListener("change", trigger);

  renderNotesDash();
  setTimeout(renderNotesDash, 450);
}












