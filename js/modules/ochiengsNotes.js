import { mountNotesDashboard } from "../utils/notesDashboard.js?v=54";
import { TOP_LANGUAGES, getLangMeta, getLangLabels, formatPageFooter, translateTextOnline, generateAutoDescription } from "../utils/multiLang.js?v=54";
import { copyText, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=54";
import { exportByFormat } from "../utils/noteExporters.js?v=54";

const DOC_PALETTES = [
  { name: "Executive Navy", primary: "#1B365D", accent: "#2563EB", body: "#222222" },
  { name: "Tech Slate & Cyan", primary: "#0F172A", accent: "#06B6D4", body: "#1E293B" },
  { name: "Executive Teal", primary: "#0F5257", accent: "#10B981", body: "#222222" },
  { name: "Forest Growth", primary: "#1E4D2B", accent: "#16A34A", body: "#222222" },
  { name: "Editorial Burgundy", primary: "#722F37", accent: "#B45309", body: "#222222" }
];

const AI_REPLACEMENTS = [
  [/\bin today'?s fast[- ]paced (digital )?(world|landscape|era),?\s*/gi, ""],
  [/\bin the ever[- ]evolving (world|landscape) of\s+/gi, "in "],
  [/\bit is (important|crucial|worth|essential) to note that\s+/gi, ""],
  [/\bit'?s worth noting that\s+/gi, ""],
  [/\bdelve(s|d)? (deep )?into\b/gi, "explore"],
  [/\bunlock(ing)? the (full )?potential of\b/gi, "get more out of"],
  [/\bembark on a journey (to|of)\b/gi, "start"],
  [/\btestament to\b/gi, "proof of"],
  [/\bgame[- ]changer\b/gi, "major upgrade"],
  [/\bcutting[- ]edge\b/gi, "modern"],
  [/\bseamless(ly)?\b/gi, "smoothly"],
  [/\bleverag(e|ing)\b/gi, "using"],
  [/\butiliz(e|ing|ation)\b/gi, "using"],
  [/\bfoster(ing)?\b/gi, "building"],
  [/\bpivotal\b/gi, "key"],
  [/\bcomprehensive\b/gi, "complete"],
  [/\btapestry of\b/gi, "mix of"],
  [/\bmoreover,?\s*/gi, "Also, "],
  [/\bfurthermore,?\s*/gi, "Also, "],
  [/\badditionally,?\s*/gi, "Plus, "],
  [/\bin conclusion,?\s*/gi, "To wrap up, "],
  [/\bto summarize,?\s*/gi, "In short, "],
  [/\bensure that\b/gi, "make sure"],
  [/\bin order to\b/gi, "to"],
  [/\ba myriad of\b/gi, "many"],
  [/\bparamount\b/gi, "critical"],
  [/\brobust\b/gi, "reliable"],
  [/\belevate your\b/gi, "improve your"],
  [/\bsynergy\b/gi, "teamwork"],
  [/\bnavigat(e|ing) the complexities of\b/gi, "handling"]
];

const TYPO_FIXES = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bseperate\b/gi, "separate"],
  [/\buntill\b/gi, "until"], [/\bdefinately\b/gi, "definitely"], [/\boccured\b/gi, "occurred"],
  [/\bacheive\b/gi, "achieve"], [/\bthier\b/gi, "their"], [/\bwierd\b/gi, "weird"],
  [/\bbuisness\b/gi, "business"], [/\bmanagment\b/gi, "management"], [/\benviroment\b/gi, "environment"],
  [/\bgoverment\b/gi, "government"], [/\bcomming\b/gi, "coming"], [/\bwritting\b/gi, "writing"],
  [/\bdocumnet\b/gi, "document"], [/\btemplat\b/gi, "template"], [/\bakkignment\b/gi, "alignment"],
  [/\bdont\b/gi, "don't"], [/\bcant\b/gi, "can't"], [/\bwont\b/gi, "won't"],
  [/\bdidnt\b/gi, "didn't"], [/\bdoesnt\b/gi, "doesn't"], [/\bisnt\b/gi, "isn't"],
  [/\bim\b/g, "I'm"], [/\bIm\b/g, "I'm"], [/(^|[\s(])i(?=[\s.,!?;:)])/g, "$1I"]
];

const SAMPLE_RAW = `***In today's fast-paced digital world***, it is important to note that **delving into** client documentation can be a real game-changer!!

## Executive Overview
Furthermore, many teams utilize messy notes that dont seperate key action items from filler. Moreover, in order to unlock the full potential of your reports, you must ensure that teh layout looks clean on mobile and print.

## Key Performance Comparison
Metric | Before Cleanup | After Ochieng's Notes
Readability | Cramped wall of text | Crisp 2-3 line blocks
AI Tone | Robotic & repetitive | Natural human voice
Links & Search | Flat screenshot | True text + clickable links

NOTE: Always export true searchable PDFs with A4 sizing and 0.75-1 inch margins so clients can highlight text and click links like https://brandon7-j.github.io/creator-suite/ or email hello@ochieng.dev directly.

## Immediate Action Steps
* Strip all stray stars, markdown hashes, and repeated the the words.
* Break long paragraphs into short scannable takeaways.
* Export as a clean A4 PDF or editable Word document.`;

function escapeHtml(s) {
  return (s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function countDiagnostics(text) {
  const stars = (text.match(/\*+/g) || []).length;
  const hashes = (text.match(/(^|\n)\s*#{1,6}\s*/g) || []).length;
  let aiHits = 0;
  AI_REPLACEMENTS.forEach(([rx]) => { const m = text.match(rx); if (m) aiHits += m.length; });
  let typoHits = 0;
  TYPO_FIXES.forEach(([rx]) => { const m = text.match(rx); if (m) typoHits += m.length; });
  const dupWords = (text.match(/\b(\w+)\s+\1\b/gi) || []).length;
  return { stars, hashes, aiHits, typoHits: typoHits + dupWords };
}

function cleanAndRephrase(raw, opts) {
  let text = (raw || "").replace(/\r\n/g, "\n");

  // 1. Remove stars, markdown fences, inline backticks & weird bullets
  if (opts.stripStars) {
    text = text.replace(/```[\s\S]*?```/g, (block) => block.replace(/```[a-z]*\n?/gi, "").replace(/```/g, ""));
    text = text.replace(/`([^`]+)`/g, "$1");
    // Convert leading "* " bullets to "- " before stripping remaining stars
    text = text.replace(/^(\s*)\*\s+/gm, "$1- ");
    text = text.replace(/\*+/g, "");
    text = text.replace(/_{2,}/g, "");
    text = text.replace(/[•▪▫‣◦]/g, "- ");
    // Normalize markdown headings (## Title) to clean section markers (SECTION: Title)
    text = text.replace(/^\s*#{1,6}\s+(.+)$/gm, "## $1");
  }

  // 2. Fix typos, repeated words, spacing & capitalization
  if (opts.fixErrors) {
    TYPO_FIXES.forEach(([rx, rep]) => { text = text.replace(rx, rep); });
    text = text.replace(/\b(\w+)\s+\1\b/gi, "$1"); // repeated words like "the the"
    text = text.replace(/([!?]){2,}/g, "$1");       // multiple !! or ??
    text = text.replace(/([,;:])([^\s\n\d/])/g, "$1 $2");
    text = text.replace(/[ \t]{2,}/g, " ");
    text = text.replace(/\n{3,}/g, "\n\n");
    // Capitalize first letter after sentence boundaries
    text = text.replace(/(^|[.!?]\s+|\n-\s+|\n##\s+)([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase());
  }

  // 3. Remove AI clichés & rephrase by selected mode
  if (opts.removeAi) {
    AI_REPLACEMENTS.forEach(([rx, rep]) => { text = text.replace(rx, rep); });
    text = text.replace(/\s*—\s*/g, " - ");
    text = text.replace(/(^|\n)([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase());
  }

  if (opts.mode === "concise") {
    text = text
      .replace(/\b(very|really|basically|actually|literally|quite|just|simply)\s+/gi, "")
      .replace(/\bin my opinion,?\s*/gi, "")
      .replace(/\bdue to the fact that\b/gi, "because")
      .replace(/\bat this point in time\b/gi, "now")
      .replace(/\bhas the ability to\b/gi, "can");
  } else if (opts.mode === "study") {
    text = text
      .replace(/\bconsequently,?\s*/gi, "As a result, ")
      .replace(/\bsubsequently,?\s*/gi, "Next, ")
      .replace(/\bimplement(ing)?\b/gi, "use")
      .replace(/\bfacilitat(e|ing)\b/gi, "help")
      .replace(/\bdemonstrat(e|ing)\b/gi, "show");
  } else if (opts.mode === "bullets") {
    const lines = text.split("\n");
    text = lines.map((line) => {
      const t = line.trim();
      if (!t || t.startsWith("## ") || t.startsWith("- ") || t.startsWith("NOTE:") || t.includes("|")) return line;
      const sentences = t.split(/(?<=[.!?])\s+/).filter(Boolean);
      return sentences.length > 1 ? sentences.map((s) => `- ${s}`).join("\n") : `- ${t}`;
    }).join("\n");
  }

  // Auto-split overly dense paragraphs (> 340 chars) into skimmable 2-3 line blocks
  if (opts.skimmable) {
    const out = [];
    text.split("\n").forEach((line) => {
      const t = line.trim();
      if (t.length > 320 && !t.startsWith("## ") && !t.startsWith("- ") && !t.startsWith("NOTE:") && !t.includes("|")) {
        const sents = t.split(/(?<=[.!?])\s+/);
        for (let i = 0; i < sents.length; i += 2) {
          out.push(sents.slice(i, i + 2).join(" "));
          out.push("");
        }
      } else {
        out.push(line);
      }
    });
    text = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  return text.trim();
}

// Parse cleaned notes into structured blocks (heading, bullet, callout, table, paragraph)
function parseBlocks(text) {
  const lines = (text || "").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }

    if (line.startsWith("## ")) {
      blocks.push({ type: "heading", text: line.replace(/^##\s+/, "").trim() });
      i++; continue;
    }
    if (/^(NOTE|TIP|KEY TAKEAWAY|IMPORTANT):/i.test(line) || line.startsWith("> ")) {
      blocks.push({ type: "callout", text: line.replace(/^>\s*/, "") });
      i++; continue;
    }
    if (line.includes("|") && line.split("|").length >= 2) {
      const rows = [];
      while (i < lines.length && lines[i].includes("|")) {
        const rawRow = lines[i].trim();
        if (!/^\|?[\s-:|]+\|?$/.test(rawRow)) {
          rows.push(rawRow.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        }
        i++;
      }
      if (rows.length) blocks.push({ type: "table", rows });
      continue;
    }
    if (line.startsWith("- ")) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().replace(/^-\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", items });
      continue;
    }
    blocks.push({ type: "para", text: line });
    i++;
  }
  return blocks;
}

function linkifyHtml(str) {
  const safe = escapeHtml(str);
  return safe
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:#2563EB;text-decoration:underline;">$1</a>')
    .replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '<a href="mailto:$1" style="color:#2563EB;text-decoration:underline;">$1</a>');
}

function hexToRgb(hex, fb = [27, 54, 93]) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return fb;
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

export function renderOchiengsNotes(root) {
  let state = {
    title: "Ochieng's Notes — Structured Client & Study Guide",
    subtitle: "Clean, Scannable & Action-Ready Document",
    author: "Brandon Ochieng • @brandonochiengtech",
    pageSize: "a4",
    marginIn: "0.85",
    font: "helvetica",
    paletteIdx: 0,
    includeToc: true,
    mode: "humanize",
    raw: SAMPLE_RAW,
    ...safeLoad("ochiengsNotesState", {})
  };

  root.innerHTML = `
    <h2 class="page-title">5. Ochieng's Notes — AI Cleaner, Rephraser & 10/10 PDF Studio</h2>
    <p class="page-sub">Strip AI clichés, stars (*) & typos, rephrase into crisp human writing, and export true-text searchable PDFs with clickable links & page numbers.</p>

    <div class="grid-2">
      <div>
        <!-- 1. DOCUMENT SETUP & VISUAL HIERARCHY -->
        <div class="card">
          <h3>1. Document Identity, Print Size & Brand Palette</h3>
          <div class="row">
            <div style="flex:2;"><label>Document Title (22 pt)</label><input id="nTitle" /></div>
            <div style="flex:1;">
              <label>Page Size</label>
              <select id="nPageSize">
                <option value="a4">A4 (Kenya / UK Standard)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
              </select>
            </div>
          </div>
          <div class="row">
            <div style="flex:1;"><label>Description / Subtitle (Any of Top 15 Languages)</label><input id="nSub" /></div>
            <div style="flex:1;"><label>Header / Footer @Handle or Contact</label><input id="nAuthor" /></div>
          </div>
          <div class="row">
            <div style="flex:1;">
              <label>Typography</label>
              <select id="nFont">
                <option value="helvetica">Clean Sans (Inter / Helvetica)</option>
                <option value="times">Executive Serif (Georgia / Times)</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Safe Print Margins</label>
              <select id="nMargin">
                <option value="0.75">0.75 inch (54 pt — Compact)</option>
                <option value="0.85">0.85 inch (61 pt — Balanced)</option>
                <option value="1.0">1.00 inch (72 pt — Generous)</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Color Palette</label>
              <select id="nPalette">
                ${DOC_PALETTES.map((p, i) => `<option value="${i}">${p.name}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="row">
            <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;">
              <input type="checkbox" id="nToc" style="width:auto;" /> Include Auto Table of Contents
            </label>
          </div>
        </div>

        <!-- 2. AI REPHRASER, DE-AI & STAR/ERROR REMOVER -->
        <div class="card">
          <h3>2. Raw Notes Input, AI Remover & Rephraser</h3>
          <div id="diagPills" style="margin-bottom:8px;"></div>
          <label>Paste Raw Notes, Study Guide, Proposal or AI Draft (Use "## " for headers, "NOTE:" for callouts, "A | B" for tables)</label>
          <textarea id="nRaw" style="min-height:220px;font-family:inherit;"></textarea>

          <div class="row">
            <div style="flex:1;">
              <label>Rephraser Mode</label>
              <select id="nMode">
                <option value="humanize">Humanize & Remove AI Tone</option>
                <option value="concise">Executive & Concise (Cut Fluff)</option>
                <option value="study">Study Guide (Simple English)</option>
                <option value="bullets">Action-Ready Bullets</option>
              </select>
            </div>
          </div>

          <div class="row">
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="optStars" checked style="width:auto;" /> Remove Stars (*) & Markdown</label>
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="optErrors" checked style="width:auto;" /> Fix Typos & Grammar</label>
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="optAi" checked style="width:auto;" /> Strip AI Clichés</label>
            <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="optSkim" checked style="width:auto;" /> Short 2–3 Line Paragraphs</label>
          </div>

                    <div class="row" style="border-top:1px solid var(--border);margin-top:10px;padding-top:10px;">
            <div style="flex:1;">
              <label>Write Notes In (Protects Swahili Spelling)</label>
              <select id="nWriteLang">
                ${TOP_LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}
              </select>
            </div>
            <div style="flex:1;">
              <label>Description / Translate To (Top 15 + Swahili)</label>
              <select id="nTargetLang">
                ${TOP_LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="row" style="margin-top:12px;">
            <button id="cleanRunBtn">✨ Clean & Format</button>
            <button id="nGenDescBtn" class="btn-outline">📝 Generate Description</button>
            <button id="nTranslateBtn" class="btn-outline">🌍 Translate Notes</button>
            <button id="nSwToggleBtn" class="btn-outline btn-sm" title="Quick restore/swap">↺ Restore Orig</button>
            <button id="loadSampleBtn" class="btn-outline btn-sm">Sample</button>
            <button id="clearNotesBtn" class="btn-outline btn-sm">Clear</button>
          </div>
        </div>

        <!-- 3. MULTI-FORMAT EXPORT SUITE -->
        <div class="card">
          <h3>3. Multi-Format Downloader (14 Browser-Native Formats)</h3>
          <div class="row" style="margin-top:0;">
            <select id="expFormatSel" style="flex:2;">
              <optgroup label="Fixed-Layout & Print">
                <option value="pdf">.PDF — True-Text Searchable PDF (Clickable Links)</option>
                <option value="svg">.SVG — Scalable Vector Document Graphic</option>
              </optgroup>
              <optgroup label="Word Processing & Editable Text">
                <option value="doc">.DOC — Microsoft Word / Google Docs / Pages</option>
                <option value="rtf">.RTF — Rich Text Format (Universal Word Processor)</option>
                <option value="txt">.TXT — Clean Plain Text</option>
                <option value="md">.MD — Markdown (GitHub / Notion)</option>
              </optgroup>
              <optgroup label="Spreadsheets & Tabular Data">
                <option value="xls">.XLS — Microsoft Excel / Calc Workbook</option>
                <option value="csv">.CSV — Comma-Separated Values (Excel / Bulk Create)</option>
                <option value="tsv">.TSV — Tab-Separated Values</option>
              </optgroup>
              <optgroup label="Presentations & Web / Structured Data">
                <option value="slides">.HTML Slides — Interactive Presentation Deck</option>
                <option value="html">.HTML — Styled Web Page / Newsletter</option>
                <option value="xml">.XML — Structured XML Document</option>
                <option value="json">.JSON — Structured JSON Data</option>
                <option value="yaml">.YAML — Clean Configuration / Notes YAML</option>
              </optgroup>
            </select>
            <button id="expAnyBtn">Download Format</button>
          </div>
          <div class="row">
            <button id="expPdfBtn" class="btn-outline btn-sm">Quick PDF</button>
            <button id="expDocBtn" class="btn-outline btn-sm">Quick Word (.doc)</button>
            <button id="copyCleanBtn" class="btn-outline btn-sm">Copy Clean Text</button>
          </div>
          <p style="font-size:0.76rem;color:var(--muted);margin-top:8px;">
            Tip: Proprietary formats (.PAGES, .KEY, .PSD, .AI, .INDD, .MOBI) require native desktop apps—export .DOC, .XLS, .HTML, or .SVG here and open directly in those tools.
          </p>
        </div>
      </div>

      <!-- RIGHT: LIVE SCANNABLE DOCUMENT PREVIEW -->
      <div class="card" style="position:sticky;top:20px;">
        <h3>Live Print & Mobile Page Preview <span id="pageBadge" class="pill pill-ok">A4 • True Text</span></h3>
        <div id="docPreview" class="doc-paper"></div>
      </div>
    </div>
  `;

  // Populate initial inputs
  root.querySelector("#nTitle").value = state.title;
  root.querySelector("#nSub").value = state.subtitle;
  root.querySelector("#nAuthor").value = state.author;
  root.querySelector("#nPageSize").value = state.pageSize;
  root.querySelector("#nMargin").value = state.marginIn;
  root.querySelector("#nFont").value = state.font;
  root.querySelector("#nPalette").value = String(state.paletteIdx);
  root.querySelector("#nToc").checked = Boolean(state.includeToc);
  root.querySelector("#nMode").value = state.mode;
  root.querySelector("#nRaw").value = state.raw;

  function saveAndRender() {
    state.title = root.querySelector("#nTitle").value;
    state.subtitle = root.querySelector("#nSub").value;
    state.author = root.querySelector("#nAuthor").value;
    state.pageSize = root.querySelector("#nPageSize").value;
    state.marginIn = root.querySelector("#nMargin").value;
    state.font = root.querySelector("#nFont").value;
    state.paletteIdx = Number(root.querySelector("#nPalette").value) || 0;
    state.includeToc = root.querySelector("#nToc").checked;
    state.mode = root.querySelector("#nMode").value;
    state.raw = root.querySelector("#nRaw").value;
    safeSave("ochiengsNotesState", state);

    const diag = countDiagnostics(state.raw);
    const pills = root.querySelector("#diagPills");
    pills.innerHTML =
      `<span class="pill ${diag.stars ? "pill-miss" : "pill-ok"}">Stars (*): ${diag.stars}</span>` +
      `<span class="pill ${diag.aiHits ? "pill-warn" : "pill-ok"}">AI Clichés: ${diag.aiHits}</span>` +
      `<span class="pill ${diag.typoHits ? "pill-miss" : "pill-ok"}">Errors/Typos: ${diag.typoHits}</span>`;

    root.querySelector("#pageBadge").textContent = `${state.pageSize.toUpperCase()} • ${state.marginIn}" Margins`;

    const pal = DOC_PALETTES[state.paletteIdx] || DOC_PALETTES[0];
    const blocks = parseBlocks(state.raw);
    const headings = blocks.filter((b) => b.type === "heading").map((b) => b.text);
    const paper = root.querySelector("#docPreview");
    paper.style.fontFamily = state.font === "times" ? "Georgia, serif" : "system-ui, -apple-system, Arial, sans-serif";
    paper.style.color = pal.body; paper.dir = getLangMeta(state.langMode).rtl ? "rtl" : "ltr";

    let html = `<div class="doc-paper-header"><span>${escapeHtml(state.title)}</span><span>${new Date().toLocaleDateString()}</span></div>`;
    html += `<h1 style="font-size:1.45rem;color:${pal.primary};margin-bottom:4px;line-height:1.2;">${escapeHtml(state.title || "Untitled Notes")}</h1>`;
    if (state.subtitle) html += `<p style="font-size:0.9rem;color:#64748b;margin-bottom:14px;">${escapeHtml(state.subtitle)}</p>`;
    html += `<div style="height:3px;width:72px;background:${pal.accent};border-radius:3px;margin-bottom:16px;"></div>`;

    if (state.includeToc && headings.length >= 2) {
      html += `<div class="doc-callout" style="border-left-color:${pal.accent};"><strong style="color:${pal.primary};font-size:0.8rem;letter-spacing:0.05em;">TABLE OF CONTENTS</strong><ol style="margin:6px 0 0 18px;font-size:0.84rem;">` +
        headings.map((h) => `<li>${escapeHtml(h)}</li>`).join("") + `</ol></div>`;
    }

    blocks.forEach((b) => {
      if (b.type === "heading") {
        html += `<h2 style="font-size:1.05rem;color:${pal.primary};border-bottom:1.5px solid ${pal.accent};padding-bottom:3px;margin:18px 0 8px;">${escapeHtml(b.text)}</h2>`;
      } else if (b.type === "callout") {
        html += `<div class="doc-callout" style="border-left-color:${pal.primary};">${linkifyHtml(b.text)}</div>`;
      } else if (b.type === "list") {
        html += `<ul style="margin:6px 0 10px 20px;font-size:0.9rem;">` + b.items.map((it) => `<li style="margin-bottom:4px;">${linkifyHtml(it)}</li>`).join("") + `</ul>`;
      } else if (b.type === "table") {
        const [head, ...body] = b.rows;
        html += `<table class="doc-table"><thead><tr>` + head.map((c) => `<th style="background:${pal.primary};">${escapeHtml(c)}</th>`).join("") + `</tr></thead><tbody>` +
          body.map((r) => `<tr>` + head.map((_, ci) => `<td>${linkifyHtml(r[ci] || "")}</td>`).join("") + `</tr>`).join("") + `</tbody></table>`;
      } else {
        html += `<p style="font-size:0.9rem;margin-bottom:10px;line-height:1.55;">${linkifyHtml(b.text)}</p>`;
      }
    });

    html += `<div class="doc-paper-footer"><span>${escapeHtml(state.author)}</span><span>Page 1 of 1</span></div>`;
    paper.innerHTML = html;
  }

  // Bind live updates
  ["nTitle", "nSub", "nAuthor", "nPageSize", "nMargin", "nFont", "nPalette", "nToc", "nMode", "nRaw"].forEach((id) =>
    root.querySelector(`#${id}`).addEventListener("input", saveAndRender)
  );

  // Clean, Remove AI & Rephrase Action
  root.querySelector("#cleanRunBtn").addEventListener("click", () => {
    const cleaned = cleanAndRephrase(root.querySelector("#nRaw").value, {
      stripStars: root.querySelector("#optStars").checked,
      fixErrors: root.querySelector("#optErrors").checked,
      removeAi: root.querySelector("#optAi").checked,
      skimmable: root.querySelector("#optSkim").checked,
      mode: root.querySelector("#nMode").value,
      writeLang: root.querySelector("#nWriteLang")?.value || "sw"
    });
    root.querySelector("#nRaw").value = cleaned;
    saveAndRender();
    showToast("Notes cleaned, de-AI'd & rephrased!");
  });

  root.querySelector("#loadSampleBtn").addEventListener("click", () => {
    root.querySelector("#nRaw").value = SAMPLE_RAW;
    saveAndRender();
    showToast("Sample raw notes loaded");
  });

  root.querySelector("#clearNotesBtn").addEventListener("click", () => {
    root.querySelector("#nRaw").value = "";
    saveAndRender();
  });

  root.querySelector("#copyCleanBtn").addEventListener("click", () => copyText(root.querySelector("#nRaw").value, "Clean notes copied"));

  // True-Text Searchable PDF Export (with Clickable Links, Tables, Callouts & Page X of Y)
  root.querySelector("#expPdfBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline — use Word (.doc) export."); return; }
    const { jsPDF } = window.jspdf;
    const fmt = state.pageSize === "letter" ? "letter" : "a4";
    const doc = new jsPDF({ unit: "pt", format: fmt });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = Math.round((Number(state.marginIn) || 0.85) * 72);
    const maxW = pageW - margin * 2;
    const pal = DOC_PALETTES[state.paletteIdx] || DOC_PALETTES[0];
    const [pR, pG, pB] = hexToRgb(pal.primary);
    const [aR, aG, aB] = hexToRgb(pal.accent);
    const [bR, bG, bB] = hexToRgb(pal.body);
    const fontName = state.font === "times" ? "times" : "helvetica";

    let y = margin + 12;
    const checkPage = (needed = 24) => {
      if (y + needed > pageH - margin - 26) {
        doc.addPage();
        y = margin + 18;
      }
    };

    const drawTextWithClickableLinks = (text, x, startY, width, fontSize = 11, color = [bR, bG, bB]) => {
      doc.setFont(fontName, "normal");
      doc.setFontSize(fontSize);
      doc.setTextColor(color[0], color[1], color[2]);
      const wrapped = doc.splitTextToSize(text, width);
      wrapped.forEach((line) => {
        checkPage(fontSize * 1.45);
        doc.text(line, x, y);
        // Embed live clickable link annotations for any URL or email in the line
        const urlMatch = line.match(/https?:\/\/[^\s)]+/);
        const emailMatch = line.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        if (urlMatch) {
          const idx = line.indexOf(urlMatch[0]);
          const preW = doc.getTextWidth(line.slice(0, idx));
          const linkW = doc.getTextWidth(urlMatch[0]);
          doc.link(x + preW, y - fontSize, linkW, fontSize + 4, { url: urlMatch[0] });
        } else if (emailMatch) {
          const idx = line.indexOf(emailMatch[0]);
          const preW = doc.getTextWidth(line.slice(0, idx));
          const linkW = doc.getTextWidth(emailMatch[0]);
          doc.link(x + preW, y - fontSize, linkW, fontSize + 4, { url: `mailto:${emailMatch[0]}` });
        }
        y += fontSize * 1.45;
      });
    };

    // Main Title (22 pt) & Subtitle
    doc.setFont(fontName, "bold");
    doc.setFontSize(22);
    doc.setTextColor(pR, pG, pB);
    const titleLines = doc.splitTextToSize(state.title || "Ochieng's Notes", maxW);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 26 + 4;

    if (state.subtitle) {
      doc.setFont(fontName, "normal");
      doc.setFontSize(11.5);
      doc.setTextColor(100, 116, 139);
      const subLines = doc.splitTextToSize(state.subtitle, maxW);
      doc.text(subLines, margin, y);
      y += subLines.length * 16 + 6;
    }

    doc.setFillColor(aR, aG, aB);
    doc.rect(margin, y, 70, 3, "F");
    y += 20;

    const blocks = parseBlocks(state.raw);
    const headings = blocks.filter((b) => b.type === "heading").map((b) => b.text);

    // Optional Table of Contents
    if (state.includeToc && headings.length >= 2) {
      const tocH = 26 + headings.length * 16;
      checkPage(tocH + 10);
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(margin, y - 8, maxW, tocH, 6, 6, "F");
      doc.setFillColor(aR, aG, aB);
      doc.rect(margin, y - 8, 4, tocH, "F");
      doc.setFont(fontName, "bold"); doc.setFontSize(10); doc.setTextColor(pR, pG, pB);
      doc.text("TABLE OF CONTENTS", margin + 14, y + 8);
      y += 24;
      doc.setFont(fontName, "normal"); doc.setFontSize(10); doc.setTextColor(bR, bG, bB);
      headings.forEach((h, idx) => { doc.text(`${idx + 1}.  ${h}`, margin + 16, y); y += 16; });
      y += 14;
    }

    // Body Blocks
    blocks.forEach((b) => {
      if (b.type === "heading") {
        checkPage(36);
        y += 8;
        doc.setFont(fontName, "bold"); doc.setFontSize(15); doc.setTextColor(pR, pG, pB);
        doc.text(b.text, margin, y);
        y += 5;
        doc.setDrawColor(aR, aG, aB); doc.setLineWidth(1.2);
        doc.line(margin, y, margin + maxW, y);
        y += 16;
      } else if (b.type === "callout") {
        doc.setFont(fontName, "normal"); doc.setFontSize(10.5);
        const wrapped = doc.splitTextToSize(b.text, maxW - 24);
        const boxH = wrapped.length * 15 + 16;
        checkPage(boxH + 10);
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(margin, y - 10, maxW, boxH, 5, 5, "F");
        doc.setFillColor(pR, pG, pB);
        doc.rect(margin, y - 10, 4, boxH, "F");
        y += 4;
        drawTextWithClickableLinks(b.text, margin + 14, y, maxW - 24, 10.5, [pR, pG, pB]);
        y += 10;
      } else if (b.type === "list") {
        b.items.forEach((item) => {
          checkPage(18);
          doc.setFont(fontName, "bold"); doc.setFontSize(11); doc.setTextColor(aR, aG, aB);
          doc.text("•", margin + 6, y);
          drawTextWithClickableLinks(item, margin + 18, y, maxW - 18, 11);
          y += 2;
        });
        y += 6;
      } else if (b.type === "table") {
        const cols = b.rows[0].length;
        const colW = maxW / Math.max(1, cols);
        b.rows.forEach((row, rIdx) => {
          const cellLines = row.map((c) => doc.splitTextToSize(c || "", colW - 12));
          const rowH = Math.max(...cellLines.map((cl) => cl.length)) * 13 + 12;
          checkPage(rowH + 6);
          if (rIdx === 0) {
            doc.setFillColor(pR, pG, pB);
            doc.rect(margin, y - 10, maxW, rowH, "F");
          } else if (rIdx % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, y - 10, maxW, rowH, "F");
          }
          doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.6);
          doc.rect(margin, y - 10, maxW, rowH);
          cellLines.forEach((cl, cIdx) => {
            doc.setFont(fontName, rIdx === 0 ? "bold" : "normal");
            doc.setFontSize(9.5);
            if (rIdx === 0) doc.setTextColor(255, 255, 255);
            else doc.setTextColor(bR, bG, bB);
            doc.text(cl, margin + cIdx * colW + 6, y + 3);
          });
          y += rowH;
        });
        y += 12;
      } else {
        drawTextWithClickableLinks(b.text, margin, y, maxW, 11);
        y += 8;
      }
    });

    // Stamp Consistent Headers & "Page X of Y" Footers across every page
    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont(fontName, "normal"); doc.setFontSize(8.5); doc.setTextColor(100, 116, 139);
      if (p > 1) {
        doc.text(state.title || "Ochieng's Notes", margin, margin - 18);
        doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.5);
        doc.line(margin, margin - 12, pageW - margin, margin - 12);
      }
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.5);
      doc.line(margin, pageH - margin + 6, pageW - margin, pageH - margin + 6);
      doc.text(state.author || "", margin, pageH - margin + 20);
      doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - margin + 20, { align: "right" });
    }

    const fname = `${sanitizeFilename(state.title, "ochiengs-notes")}.pdf`;
    doc.save(fname);
    showToast(`Exported true-text PDF: ${fname}`);
  });

  // Editable Word (.doc) Export
  root.querySelector("#expDocBtn").addEventListener("click", () => {
    const pal = DOC_PALETTES[state.paletteIdx] || DOC_PALETTES[0];
    const fontCss = state.font === "times" ? "Georgia, serif" : "Calibri, Arial, sans-serif";
    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${escapeHtml(state.title)}</title></head>
      <body style="font-family:${fontCss};font-size:11pt;color:${pal.body};line-height:1.45;">
        ${root.querySelector("#docPreview").innerHTML}
      </body></html>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" }));
    a.download = `${sanitizeFilename(state.title, "ochiengs-notes")}.doc`;
    a.click();
    showToast("Downloaded editable Word (.doc)");
  });

  saveAndRender();
}



































