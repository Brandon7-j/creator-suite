import {
  generateStructuredNotes, detectActionItems, importMultiFormatFile,
  runImageOcr, buildFlashcardsFromNotes, buildQuizFromNotes,
  buildKahootCsv, buildMindMapSvg, answerQuestionFromNotes
} from "./notesProEngine.js?v=54";
import { safeLoad, safeSave, sanitizeFilename, copyText, showToast } from "./safe.js?v=54";

const EXEC_THEMES = {
  clean:       { label: "Theme: Official Clean", cls: "" },
  navy_glow:   { label: "Theme: ✨ Cosmic Navy & Gold", cls: "notes-fx-navy-glow" },
  mpesa_exec:  { label: "Theme: 💚 Emerald Glow", cls: "notes-fx-emerald" },
  velvet_gold: { label: "Theme: 👑 Velvet & Gold Royal", cls: "notes-fx-velvet" }
};

function fire(el) {
  if (!el) return;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function fmtSeconds(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function fmtClock(ts) {
  try { return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
  catch { return "now"; }
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
}

export function mountNotesProStudio(root) {
  if (!root || root.querySelector("#notesProStudioCard") || !root.querySelector("#nRaw")) return;

  root.querySelector("#notesVisualThemeBar")?.remove();
  const coachDetails = root.querySelector("#notesCoachCard details");
  if (coachDetails) coachDetails.removeAttribute("open");

  const titleEl = root.querySelector("#nTitle");
  const subEl = root.querySelector("#nSub");
  const rawEl = root.querySelector("#nRaw");
  const langEl = root.querySelector("#nWriteLang");

  let cfg = safeLoad("ochiengNotesPro_v53", safeLoad("ochiengNotesPro_v52", {
    template: "structured", depth: "balanced", domain: "it",
    citations: true, theme: "navy_glow", glowDivider: true
  }));
  let rawSourceBackup = safeLoad("ochiengNotesRawBackup_v52", "");
  let trashBin = safeLoad("ochiengNotesTrash_v53", []);
  let snapshots = safeLoad("ochiengNotesSnaps_v53", []);
  let savedLibrary = safeLoad("ochiengNotesLibrary_v53", []);

  // Multi-step Undo / Redo Stack (up to 40 steps)
  let undoStack = [];
  let redoStack = [];
  let isRestoring = false;
  let lastClearedEntry = null;
  let typingCheckpointTimer = null;

  const captureState = (label = "Edit") => ({
    label,
    at: Date.now(),
    title: titleEl?.value || "",
    sub: subEl?.value || "",
    raw: rawEl?.value || "",
    rawBackup: rawSourceBackup || ""
  });

  const sameState = (a, b) => a && b && a.title === b.title && a.sub === b.sub && a.raw === b.raw;

  const applyState = (st) => {
    if (!st) return;
    isRestoring = true;
    if (titleEl) { titleEl.value = st.title || ""; fire(titleEl); }
    if (subEl) { subEl.value = st.sub || ""; fire(subEl); }
    if (rawEl) { rawEl.value = st.raw || ""; fire(rawEl); }
    rawSourceBackup = st.rawBackup || "";
    safeSave("ochiengNotesRawBackup_v52", rawSourceBackup);
    isRestoring = false;
    syncHistoryButtons();
    updateActionCounter();
    applyTheme();
  };

  const pushUndo = (label = "Edit") => {
    if (isRestoring) return;
    const snap = captureState(label);
    const prev = undoStack[undoStack.length - 1];
    if (sameState(prev, snap)) return;
    undoStack.push(snap);
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    syncHistoryButtons();
  };

  const recordVersionSnapshot = (label) => {
    const st = captureState(label);
    if (!st.title.trim() && !st.raw.trim()) return;
    snapshots.unshift({ id: "snp_" + Date.now(), ...st });
    if (snapshots.length > 20) snapshots = snapshots.slice(0, 20);
    safeSave("ochiengNotesSnaps_v53", snapshots);
    syncHistoryButtons();
  };

  const card = document.createElement("div");
  card.className = "card";
  card.id = "notesProStudioCard";
  card.style.borderColor = "#0ea5e9";
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
      <h3 style="margin:0;">🧠 Ochieng's Notes 20/20 Studio <span id="npReadStats" style="font-size:0.72rem;font-weight:600;color:var(--muted);margin-left:6px;"></span></h3>
      <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
        <span class="pill pill-ok" style="font-size:0.69rem;" title="All notes, PDFs, photos & voice stay inside your local browser — zero server uploads">🔒 Private</span>
        <button id="npUndoBtn" type="button" class="btn-outline btn-sm" disabled title="Undo last edit or clear (Ctrl+Z)">↩ Undo</button>
        <button id="npRedoBtn" type="button" class="btn-outline btn-sm" disabled title="Redo undone change (Ctrl+Y)">↪ Redo</button>
        <button id="npUndoClearBtn" type="button" class="btn-sm" style="display:none;background:#f59e0b;color:#0f172a;" title="Instantly restore the notes you just cleared">↩ Undo Clear</button>
        <button id="npPinSnapBtn" type="button" class="btn-outline btn-sm" title="Save a named restore point to Version History">📌 Snapshot</button>
        <button id="npExportMdBtn" type="button" class="btn-outline btn-sm" title="Export Markdown for Notion / Obsidian">⬇ .MD</button>
        <button id="npCopyNotionBtn" type="button" class="btn-outline btn-sm" title="Copy rich formatted notes to paste straight into Google Docs or Notion">📋 Docs/Notion</button>
        <button id="npSyncExportBtn" type="button" class="btn-outline btn-sm" title="Save cross-device .JSON sync backup">☁ Sync Out</button>
        <label class="btn-outline btn-sm" style="margin:0;cursor:pointer;padding:4px 8px;" title="Import .JSON backup from your phone or laptop">☁ Sync In<input id="npSyncImportIn" type="file" accept=".json" style="display:none;" /></label>
        <button id="npClearSafeBtn" type="button" class="btn-outline btn-sm" style="color:#f87171;border-color:rgba(248,113,113,0.45);" title="Safely clear notes to recoverable Trash Bin (can Undo or Restore anytime)">🧹 Clear</button>
      </div>
    </div>

    <!-- ROW 1: MULTI-FORMAT INPUT (PDF/DOCX/PPTX), LIVE VOICE + SPEAKER TAGGER & WHITEBOARD OCR -->
    <div class="row" style="margin-top:0;align-items:center;gap:6px;">
      <label class="btn-sm" style="margin:0;cursor:pointer;background:#0ea5e9;color:#082f49;padding:5px 10px;" title="Import PDF (with Page Citations), Word (.docx), PowerPoint (.pptx), TXT, MD, CSV or HTML">
        📂 Import PDF / DOCX / PPTX
        <input id="npFileImportIn" type="file" accept=".pdf,.docx,.pptx,.txt,.md,.csv,.html,.htm" style="display:none;" />
      </label>
      <label class="btn-sm" style="margin:0;cursor:pointer;background:#a855f7;color:#ffffff;padding:5px 10px;" title="Scan text from whiteboard, notebook or textbook photo (100% private OCR)">
        📷 Scan Photo (OCR)
        <input id="npOcrFileIn" type="file" accept="image/*" style="display:none;" />
      </label>
      <button id="npVoiceBtn" type="button" class="btn-sm" style="background:#ef4444;color:#ffffff;" title="Live lecture & meeting transcription with automatic timestamps">🎙️ Record</button>
      <input id="npSpeakerIn" value="Speaker 1" placeholder="Active speaker..." style="width:112px;padding:4px 7px;font-size:0.75rem;" title="Speaker tag for live voice / meeting minutes" />
      <button id="npLinkCiteBtn" type="button" class="btn-outline btn-sm" title="Attach a YouTube or web source link with timestamp">🔗 + Source</button>
      <button id="npAnnotateBtn" type="button" class="btn-outline btn-sm" title="Insert highlighted personal annotation / key takeaway">🖍️ + Note</button>
      <button id="npSaveLibBtn" type="button" class="btn-outline btn-sm" style="border-color:#22c55e;color:#4ade80;" title="Save current note into your Multi-Note Library">💾 Save to Library</button>
    </div>
    <div id="npInputStatus" style="font-size:0.74rem;color:#38bdf8;margin-top:4px;display:none;"></div>

    <!-- ROW 2: STRUCTURE, SUBJECT CONTEXT, SUMMARY DEPTH, TEMPLATES & EXECUTIVE THEME -->
    <div class="row" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);align-items:center;gap:6px;">
      <select id="npTemplateSel" style="flex:1.1;font-size:0.75rem;" title="Switch note template">
        <option value="structured">Template: Structured Hierarchy</option>
        <option value="cornell">Template: Cornell Notes (Cue | Notes)</option>
        <option value="executive">Template: Executive Summary</option>
        <option value="qa">Template: Q&amp;A Study Outline</option>
        <option value="minutes">Template: Meeting Minutes + Actions</option>
      </select>
      <select id="npDepthSel" style="flex:0.95;font-size:0.75rem;" title="Summary depth">
        <option value="quick">Depth: Quick 5-Bullet</option>
        <option value="balanced">Depth: Balanced Notes</option>
        <option value="detailed">Depth: Detailed Full</option>
      </select>
      <select id="npDomainSel" style="flex:0.95;font-size:0.75rem;" title="Subject context awareness">
        <option value="it">Subject: IT &amp; Software</option>
        <option value="business">Subject: Business &amp; Finance</option>
        <option value="law">Subject: Law &amp; Policy</option>
        <option value="medicine">Subject: Medicine &amp; Health</option>
        <option value="general">Subject: General / Meetings</option>
      </select>
      <select id="npThemeSel" style="flex:1;font-size:0.75rem;" title="Clean print-safe visual header theme">
        ${Object.entries(EXEC_THEMES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
      </select>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.73rem;"><input type="checkbox" id="npCiteChk" style="width:auto;" /> Citations</label>
      <button id="npTransformBtn" type="button" class="btn-sm" style="background:#22c55e;color:#052e16;">⚡ Generate Notes</button>
      <button id="npRestoreRawBtn" type="button" class="btn-outline btn-sm" style="display:none;" title="Restore original raw text before summarizing">↩ Raw</button>
    </div>

    <!-- ROW 3: STUDY TOOLS, LIBRARY, VERSION HISTORY, TRASH BIN & FIND/REPLACE -->
    <div class="row" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);gap:5px;">
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="actions">✅ Actions (<span id="npActCnt">0</span>)</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="flashcards">🃏 Flashcards</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="quiz">📝 Quiz</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="mindmap">🧠 Mind Map</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="ask">💬 Ask Notes</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="find">🔎 Find/Replace</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="library">📚 Notes (<span id="npLibCnt">0</span>)</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="history">🕒 History (<span id="npSnapCnt">0</span>)</button>
      <button type="button" class="btn-outline btn-sm np-tool-tab" data-nptool="trash">🗑 Trash (<span id="npTrashCnt">0</span>)</button>
      <button type="button" class="btn-outline btn-sm" id="npCloseToolBtn" style="display:none;margin-left:auto;">✕ Close</button>
    </div>

    <div id="npToolStage" style="display:none;margin-top:8px;padding:10px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid var(--border);"></div>
  `;

  const anchor = root.querySelector("#notesCoachCard") || root.querySelector(".card");
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
  else root.prepend(card);

  // Restore saved settings
  card.querySelector("#npTemplateSel").value = cfg.template || "structured";
  card.querySelector("#npDepthSel").value = cfg.depth || "balanced";
  card.querySelector("#npDomainSel").value = cfg.domain || "it";
  card.querySelector("#npThemeSel").value = EXEC_THEMES[cfg.theme] ? cfg.theme : "navy_glow";
  card.querySelector("#npCiteChk").checked = cfg.citations !== false;

  const statusEl = card.querySelector("#npInputStatus");
  const setStatus = (msg) => {
    statusEl.style.display = msg ? "block" : "none";
    statusEl.textContent = msg || "";
  };

  function syncHistoryButtons() {
    const uBtn = card.querySelector("#npUndoBtn");
    const rBtn = card.querySelector("#npRedoBtn");
    const ucBtn = card.querySelector("#npUndoClearBtn");
    const rawBtn = card.querySelector("#npRestoreRawBtn");
    if (uBtn) {
      uBtn.disabled = undoStack.length === 0;
      uBtn.textContent = undoStack.length ? `↩ Undo (${undoStack.length})` : "↩ Undo";
    }
    if (rBtn) {
      rBtn.disabled = redoStack.length === 0;
      rBtn.textContent = redoStack.length ? `↪ Redo (${redoStack.length})` : "↪ Redo";
    }
    if (ucBtn) ucBtn.style.display = lastClearedEntry ? "inline-block" : "none";
    if (rawBtn) rawBtn.style.display = rawSourceBackup ? "inline-block" : "none";

    const tc = card.querySelector("#npTrashCnt"); if (tc) tc.textContent = String(trashBin.length);
    const sc = card.querySelector("#npSnapCnt"); if (sc) sc.textContent = String(snapshots.length);
    const lc = card.querySelector("#npLibCnt"); if (lc) lc.textContent = String(savedLibrary.length);
  }

  function updateReadStats() {
    const w = (rawEl.value || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(w / 200));
    const el = card.querySelector("#npReadStats");
    if (el) el.textContent = w ? `(${w} words • ~${mins} min read)` : "(Empty)";
  }

  function applyTheme() {
    safeSave("ochiengNotesPro_v53", cfg);
    const paper = root.querySelector("#nPreview, .notes-paper");
    if (!paper) return;
    ["notes-fx-navy-glow", "notes-fx-emerald", "notes-fx-velvet", "notes-fx-kenya", "notes-fx-paper"].forEach((c) => paper.classList.remove(c));
    const t = EXEC_THEMES[cfg.theme];
    if (t?.cls) paper.classList.add(t.cls);
    paper.classList.toggle("notes-fx-glow-dividers", cfg.theme !== "clean");
    paper.classList.add("notes-fx-3size");
  }

  function performUndo() {
    if (!undoStack.length) { showToast("Nothing to undo."); return; }
    const cur = captureState("Before Undo");
    const target = undoStack.pop();
    redoStack.push(cur);
    if (redoStack.length > 40) redoStack.shift();
    lastClearedEntry = null;
    applyState(target);
    showToast(`Undid: ${target.label || "last change"}`);
  }

  function performRedo() {
    if (!redoStack.length) { showToast("Nothing to redo."); return; }
    const cur = captureState("Before Redo");
    const target = redoStack.pop();
    undoStack.push(cur);
    applyState(target);
    showToast("Redid change!");
  }

  card.querySelector("#npUndoBtn").addEventListener("click", performUndo);
  card.querySelector("#npRedoBtn").addEventListener("click", performRedo);

  card.querySelector("#npUndoClearBtn").addEventListener("click", () => {
    if (!lastClearedEntry) return;
    pushUndo("Before Undo Clear");
    const restored = lastClearedEntry;
    lastClearedEntry = null;
    applyState(restored);
    showToast("Restored your cleared notes!");
  });

  card.querySelector("#npPinSnapBtn").addEventListener("click", () => {
    const label = prompt("Name this snapshot (e.g. 'Before Exam Summary'):", `Draft ${fmtClock(Date.now())}`);
    if (label === null) return;
    recordVersionSnapshot(label.trim() || `Snapshot ${fmtClock(Date.now())}`);
    if (activeTool === "history") openTool("history");
    showToast("Saved restore point to 🕒 History!");
  });

  // Safe Clear -> Moves to Reload-Safe Trash Bin + Enables Undo & Undo Clear!
  card.querySelector("#npClearSafeBtn").addEventListener("click", () => {
    const cur = captureState("Cleared Note");
    if (!cur.title.trim() && !cur.raw.trim() && !cur.sub.trim()) {
      showToast("Notes are already empty.");
      return;
    }
    pushUndo("Clear Notes");
    recordVersionSnapshot("Auto-saved before Clear");
    const trashItem = { id: "tr_" + Date.now(), deletedAt: Date.now(), ...cur };
    trashBin.unshift(trashItem);
    if (trashBin.length > 15) trashBin = trashBin.slice(0, 15);
    safeSave("ochiengNotesTrash_v53", trashBin);
    lastClearedEntry = trashItem;

    isRestoring = true;
    rawSourceBackup = "";
    safeSave("ochiengNotesRawBackup_v52", "");
    if (titleEl) { titleEl.value = ""; fire(titleEl); }
    if (subEl) { subEl.value = ""; fire(subEl); }
    rawEl.value = ""; fire(rawEl);
    isRestoring = false;

    syncHistoryButtons();
    updateActionCounter();
    updateReadStats();
    if (activeTool === "trash") openTool("trash");
    showToast("Cleared notes to 🗑 Trash — click '↩ Undo Clear' or press Ctrl+Z to bring them back!");
  });

  // Save current note into Multi-Note Library
  card.querySelector("#npSaveLibBtn").addEventListener("click", () => {
    const st = captureState("Saved Note");
    if (!st.title.trim() && !st.raw.trim()) { showToast("Write or import notes before saving to library."); return; }
    const defName = (st.title || st.raw.split("\n")[0] || "Untitled Note").replace(/^#+\s*/, "").slice(0, 48).trim();
    const name = prompt("Save note to library as:", defName);
    if (!name || !name.trim()) return;
    const existingIdx = savedLibrary.findIndex((n) => n.name.toLowerCase() === name.trim().toLowerCase());
    const entry = { id: "lib_" + Date.now(), name: name.trim(), updatedAt: Date.now(), ...st };
    if (existingIdx >= 0) savedLibrary[existingIdx] = entry;
    else savedLibrary.unshift(entry);
    if (savedLibrary.length > 30) savedLibrary = savedLibrary.slice(0, 30);
    safeSave("ochiengNotesLibrary_v53", savedLibrary);
    syncHistoryButtons();
    if (activeTool === "library") openTool("library");
    showToast(`Saved "${entry.name}" to 📚 Notes Library!`);
  });

  // Keyboard Undo / Redo (Ctrl+Z recovers cleared notes even if editor is empty; Ctrl+Y / Ctrl+Shift+Z redoes)
  const onKeyDown = (e) => {
    if (!document.body.contains(card)) { window.removeEventListener("keydown", onKeyDown); return; }
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    const insideNotes = root.contains(document.activeElement);
    if (!insideNotes) return;

    if (k === "z" && !e.shiftKey) {
      // If notes were just cleared or user isn't mid-character typing, use our multi-step Undo!
      if (lastClearedEntry || (undoStack.length && document.activeElement !== rawEl && document.activeElement !== titleEl && document.activeElement !== subEl) || (undoStack.length && !rawEl.value.trim())) {
        e.preventDefault();
        performUndo();
      }
    } else if (k === "y" || (k === "z" && e.shiftKey)) {
      if (redoStack.length) {
        e.preventDefault();
        performRedo();
      }
    }
  };
  window.addEventListener("keydown", onKeyDown);

  // Automatic typing checkpoints (every 2.5s pause in editing) so Undo/Redo always works on normal edits too
  let lastCheckpoint = captureState("Initial");
  const scheduleTypingCheckpoint = () => {
    if (isRestoring) return;
    clearTimeout(typingCheckpointTimer);
    typingCheckpointTimer = setTimeout(() => {
      const nowSt = captureState("Typing");
      if (!sameState(lastCheckpoint, nowSt)) {
        undoStack.push(lastCheckpoint);
        if (undoStack.length > 40) undoStack.shift();
        redoStack = [];
        lastCheckpoint = nowSt;
        syncHistoryButtons();
      }
    }, 1800);
  };

  ["#npTemplateSel", "#npDepthSel", "#npDomainSel", "#npThemeSel", "#npCiteChk"].forEach((sel) => {
    card.querySelector(sel).addEventListener("change", () => {
      cfg = {
        template: card.querySelector("#npTemplateSel").value,
        depth: card.querySelector("#npDepthSel").value,
        domain: card.querySelector("#npDomainSel").value,
        theme: card.querySelector("#npThemeSel").value,
        citations: card.querySelector("#npCiteChk").checked,
        glowDivider: card.querySelector("#npThemeSel").value !== "clean"
      };
      applyTheme();
    });
  });

  // --- GENERATE STRUCTURED NOTES ---
  card.querySelector("#npTransformBtn").addEventListener("click", () => {
    const curRaw = rawEl.value.trim();
    if (!curRaw) { showToast("Paste, import, or record some raw notes first."); return; }
    pushUndo(`Generate ${cfg.template}`);
    recordVersionSnapshot(`Before ${cfg.template} (${cfg.depth})`);
    if (!rawSourceBackup || curRaw.length > rawSourceBackup.length * 0.85) {
      rawSourceBackup = curRaw;
      safeSave("ochiengNotesRawBackup_v52", rawSourceBackup);
    }
    const isSw = (langEl?.value || "en") === "sw";
    const generated = generateStructuredNotes(rawSourceBackup, {
      template: cfg.template, depth: cfg.depth, domain: cfg.domain,
      includeCitations: cfg.citations, isSw
    });
    isRestoring = true;
    rawEl.value = generated;
    fire(rawEl);
    isRestoring = false;
    lastCheckpoint = captureState("Generated");
    syncHistoryButtons();
    updateActionCounter();
    updateReadStats();
    applyTheme();
    showToast(`Generated ${cfg.depth} ${cfg.template} notes! (Click ↩ Undo or ↩ Raw anytime)`);
  });

  card.querySelector("#npRestoreRawBtn").addEventListener("click", () => {
    if (!rawSourceBackup) return;
    pushUndo("Restore Raw");
    isRestoring = true;
    rawEl.value = rawSourceBackup;
    fire(rawEl);
    isRestoring = false;
    lastCheckpoint = captureState("Restored Raw");
    syncHistoryButtons();
    updateActionCounter();
    updateReadStats();
    showToast("Restored original raw notes!");
  });

  // --- MULTI-FORMAT FILE IMPORT ---
  card.querySelector("#npFileImportIn").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setStatus(`Importing ${file.name}...`);
      const res = await importMultiFormatFile(file, setStatus);
      pushUndo(`Import ${file.name}`);
      recordVersionSnapshot(`Before Import: ${file.name}`);
      isRestoring = true;
      if (titleEl && res.title) { titleEl.value = res.title; fire(titleEl); }
      rawSourceBackup = res.text;
      safeSave("ochiengNotesRawBackup_v52", rawSourceBackup);
      rawEl.value = res.text;
      fire(rawEl);
      isRestoring = false;
      lastClearedEntry = null;
      lastCheckpoint = captureState("Imported");
      syncHistoryButtons();
      updateActionCounter();
      updateReadStats();
      setStatus("");
      showToast(`Imported "${file.name}" (${res.text.split(/\s+/).length} words)!`);
    } catch (err) {
      setStatus("");
      showToast(err?.message || "Could not read file — check internet connection for PDF/DOCX/PPTX.");
    }
    e.target.value = "";
  });

  // --- OCR SCANNER ---
  card.querySelector("#npOcrFileIn").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setStatus("Starting on-device OCR scanner...");
      const ocrText = await runImageOcr(file, "eng", setStatus);
      if (!ocrText) { setStatus(""); showToast("No clear text detected in photo — try better lighting."); return; }
      pushUndo("OCR Scan");
      const block = `## Scanned Photo (${file.name})\n${ocrText}`;
      isRestoring = true;
      rawEl.value = rawEl.value.trim() ? `${rawEl.value.trim()}\n\n${block}` : block;
      rawSourceBackup = rawEl.value;
      safeSave("ochiengNotesRawBackup_v52", rawSourceBackup);
      fire(rawEl);
      isRestoring = false;
      lastCheckpoint = captureState("OCR");
      syncHistoryButtons();
      updateActionCounter();
      updateReadStats();
      setStatus("");
      showToast("Extracted text from photo locally (100% private)!");
    } catch {
      setStatus("");
      showToast("OCR engine requires internet on first load — try again once connected.");
    }
    e.target.value = "";
  });

  // --- LIVE SPEECH-TO-TEXT + SPEAKER TAGGER ---
  let recog = null, recStartMs = 0, recTimer = null;
  const voiceBtn = card.querySelector("#npVoiceBtn");
  voiceBtn.addEventListener("click", () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { showToast("Live voice transcription requires Chrome or Edge browser."); return; }
    if (recog) {
      recog.stop(); recog = null; clearInterval(recTimer);
      voiceBtn.textContent = "🎙️ Record"; voiceBtn.style.background = "#ef4444";
      setStatus("");
      showToast("Stopped lecture recording — transcript saved!");
      return;
    }
    pushUndo("Voice Recording");
    recog = new SR();
    recog.continuous = true; recog.interimResults = true;
    recog.lang = (langEl?.value || "en") === "sw" ? "sw-KE" : "en-KE";
    recStartMs = Date.now();
    voiceBtn.style.background = "#16a34a";

    recTimer = setInterval(() => {
      voiceBtn.textContent = `⏹ Stop (${fmtSeconds(Math.floor((Date.now() - recStartMs) / 1000))})`;
    }, 1000);

    recog.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const transcript = ev.results[i][0].transcript.trim();
        if (ev.results[i].isFinal && transcript) {
          const spk = (card.querySelector("#npSpeakerIn").value || "Speaker 1").trim();
          const ts = fmtSeconds(Math.floor((Date.now() - recStartMs) / 1000));
          const line = `${spk}: ${transcript} [${ts}]`;
          rawEl.value = rawEl.value.trim() ? `${rawEl.value.trim()}\n${line}` : line;
          fire(rawEl);
          updateActionCounter();
          updateReadStats();
        } else interim += transcript + " ";
      }
      if (interim.trim()) setStatus(`🎙️ Listening (${card.querySelector("#npSpeakerIn").value || "Speaker"}): ${interim.trim()}`);
    };
    recog.onerror = () => {
      clearInterval(recTimer); recog = null;
      voiceBtn.textContent = "🎙️ Record"; voiceBtn.style.background = "#ef4444";
      setStatus(""); showToast("Microphone permission denied or paused.");
    };
    recog.onend = () => { if (recog) { try { recog.start(); } catch {} } };
    recog.start();
    setStatus("🎙️ Recording live... Change the speaker name anytime to tag different speakers!");
  });

  // --- SOURCE URL & ANNOTATION ---
  card.querySelector("#npLinkCiteBtn").addEventListener("click", () => {
    const url = prompt("Paste Web Link or YouTube URL to cite in your notes:");
    if (!url || !url.trim()) return;
    const ts = prompt("Optional timestamp or page label (e.g. 04:15 or Page 12):", "") || "";
    pushUndo("Add Source Link");
    const citeLine = `- Source Reference: ${url.trim()}${ts ? ` [${ts.trim()}]` : ""}`;
    rawEl.value = rawEl.value.trim() ? `${rawEl.value.trim()}\n${citeLine}` : citeLine;
    fire(rawEl);
    showToast("Added grounded source citation!");
  });

  card.querySelector("#npAnnotateBtn").addEventListener("click", () => {
    const note = prompt("Enter your personal highlight / annotation / key takeaway:");
    if (!note || !note.trim()) return;
    pushUndo("Add Annotation");
    rawEl.value = `${rawEl.value.trim()}\n\nNOTE: ${note.trim()}`;
    fire(rawEl);
    showToast("Added highlighted annotation callout!");
  });

  // --- EXPORTS & CROSS-DEVICE SYNC ---
  card.querySelector("#npExportMdBtn").addEventListener("click", () => {
    const md = `# ${titleEl?.value || "Ochieng's Notes"}\n${subEl?.value ? `> ${subEl.value}\n` : ""}\n${rawEl.value}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    a.download = sanitizeFilename(titleEl?.value || "ochiengs-notes", "ochiengs-notes") + ".md";
    a.click();
    showToast("Exported clean Markdown (.md) — ready for Notion, Obsidian & GitHub!");
  });

  card.querySelector("#npCopyNotionBtn").addEventListener("click", async () => {
    const paper = root.querySelector("#nPreview, .notes-paper");
    if (paper && navigator.clipboard && window.ClipboardItem) {
      try {
        const htmlBlob = new Blob([paper.innerHTML], { type: "text/html" });
        const txtBlob = new Blob([`${titleEl?.value || ""}\n\n${rawEl.value}`], { type: "text/plain" });
        await navigator.clipboard.write([new ClipboardItem({ "text/html": htmlBlob, "text/plain": txtBlob })]);
        showToast("Copied rich formatted notes — press Ctrl+V directly in Google Docs or Notion!");
        return;
      } catch {}
    }
    copyText(`# ${titleEl?.value || ""}\n\n${rawEl.value}`, "Copied formatted notes for Google Docs / Notion!");
  });

  card.querySelector("#npSyncExportBtn").addEventListener("click", () => {
    const payload = {
      app: "OchiengsNotesSync_v53",
      exportedAt: new Date().toISOString(),
      title: titleEl?.value || "",
      sub: subEl?.value || "",
      raw: rawEl.value || "",
      rawSourceBackup,
      savedLibrary,
      snapshots,
      cfg
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    a.download = sanitizeFilename(titleEl?.value || "notes-sync-backup", "notes-sync-backup") + ".json";
    a.click();
    showToast("Saved Cross-Device Sync (.json) including your Notes Library & Snapshots!");
  });

  card.querySelector("#npSyncImportIn").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      pushUndo("Sync Import");
      isRestoring = true;
      if (titleEl && data.title !== undefined) { titleEl.value = data.title; fire(titleEl); }
      if (subEl && data.sub !== undefined) { subEl.value = data.sub; fire(subEl); }
      if (data.raw !== undefined) { rawEl.value = data.raw; fire(rawEl); }
      if (data.rawSourceBackup) { rawSourceBackup = data.rawSourceBackup; safeSave("ochiengNotesRawBackup_v52", rawSourceBackup); }
      if (Array.isArray(data.savedLibrary) && data.savedLibrary.length) {
        savedLibrary = data.savedLibrary; safeSave("ochiengNotesLibrary_v53", savedLibrary);
      }
      if (Array.isArray(data.snapshots) && data.snapshots.length) {
        snapshots = data.snapshots; safeSave("ochiengNotesSnaps_v53", snapshots);
      }
      isRestoring = false;
      syncHistoryButtons();
      updateActionCounter();
      updateReadStats();
      showToast("Synced notes, library & history from backup!");
    } catch { showToast("Invalid sync JSON file."); }
    e.target.value = "";
  });

  // --- TOOL STAGE (ACTIONS, FLASHCARDS, QUIZ, MIND MAP, ASK, FIND/REPLACE, LIBRARY, HISTORY, TRASH) ---
  const stage = card.querySelector("#npToolStage");
  const closeBtn = card.querySelector("#npCloseToolBtn");
  let activeTool = null;

  function updateActionCounter() {
    const cnt = detectActionItems(rawEl.value).length;
    const span = card.querySelector("#npActCnt");
    if (span) span.textContent = String(cnt);
  }

  function openTool(toolName) {
    activeTool = toolName;
    stage.style.display = "block";
    closeBtn.style.display = "inline-block";
    card.querySelectorAll(".np-tool-tab").forEach((b) => {
      b.style.background = b.dataset.nptool === toolName ? "#0ea5e9" : "";
      b.style.color = b.dataset.nptool === toolName ? "#082f49" : "";
    });

    if (toolName === "find") {
      stage.innerHTML = `
        <strong style="font-size:0.8rem;color:#38bdf8;">🔎 Find &amp; Replace Across Your Notes (Undoable)</strong>
        <div class="row" style="margin-top:6px;">
          <input id="npFindIn" placeholder="Find word or phrase..." style="flex:1;font-size:0.78rem;" />
          <input id="npRepIn" placeholder="Replace with..." style="flex:1;font-size:0.78rem;" />
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.73rem;"><input type="checkbox" id="npMatchCase" style="width:auto;" /> Match Case</label>
          <button id="npRepAllBtn" type="button" class="btn-sm" style="background:#22c55e;color:#052e16;">Replace All</button>
        </div>
      `;
      stage.querySelector("#npRepAllBtn").addEventListener("click", () => {
        const f = stage.querySelector("#npFindIn").value;
        const r = stage.querySelector("#npRepIn").value;
        if (!f) { showToast("Enter text to find first."); return; }
        const flags = stage.querySelector("#npMatchCase").checked ? "g" : "gi";
        const rx = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
        const matches = (rawEl.value.match(rx) || []).length;
        if (!matches) { showToast(`"${f}" not found in your notes.`); return; }
        pushUndo(`Replace "${f}"`);
        rawEl.value = rawEl.value.replace(rx, r);
        fire(rawEl);
        showToast(`Replaced ${matches} occurrence(s) of "${f}"!`);
      });
      stage.querySelector("#npFindIn").focus();
      return;
    }

    if (toolName === "library") {
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:0.8rem;color:#4ade80;">📚 Multi-Note Library (${savedLibrary.length} Saved)</strong>
          <button id="npNewBlankBtn" type="button" class="btn-sm" style="background:#0ea5e9;color:#082f49;">+ New Blank Note</button>
        </div>
        ${!savedLibrary.length
          ? `<div style="font-size:0.78rem;color:var(--muted);">No notes saved yet. Click <strong>💾 Save to Library</strong> above to store multiple subjects or meetings separately.</div>`
          : savedLibrary.map((n, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px;border-bottom:1px solid rgba(255,255,255,0.08);font-size:0.78rem;">
              <div><strong>${escHtml(n.name)}</strong> <span style="color:var(--muted);font-size:0.7rem;">• ${(n.raw || "").trim().split(/\s+/).filter(Boolean).length}w • ${fmtClock(n.updatedAt)}</span></div>
              <div style="display:flex;gap:4px;">
                <button type="button" class="btn-sm np-lib-open" data-i="${i}" style="background:#22c55e;color:#052e16;padding:2px 8px;">Open</button>
                <button type="button" class="btn-outline btn-sm np-lib-dup" data-i="${i}" style="padding:2px 7px;">Copy</button>
                <button type="button" class="btn-outline btn-sm np-lib-del" data-i="${i}" style="color:#f87171;padding:2px 7px;">🗑</button>
              </div>
            </div>
          `).join("")}
      `;
      stage.querySelector("#npNewBlankBtn")?.addEventListener("click", () => {
        pushUndo("New Blank Note");
        applyState({ title: "", sub: "", raw: "", rawBackup: "" });
        showToast("Started fresh note (click ↩ Undo anytime to return to previous note)!");
      });
      stage.querySelectorAll(".np-lib-open").forEach((b) => b.addEventListener("click", () => {
        const item = savedLibrary[Number(b.dataset.i)]; if (!item) return;
        pushUndo("Switch Note");
        lastClearedEntry = null;
        applyState(item);
        showToast(`Opened "${item.name}"!`);
      }));
      stage.querySelectorAll(".np-lib-dup").forEach((b) => b.addEventListener("click", () => {
        const item = savedLibrary[Number(b.dataset.i)]; if (!item) return;
        savedLibrary.unshift({ ...item, id: "lib_" + Date.now(), name: `${item.name} (Copy)`, updatedAt: Date.now() });
        safeSave("ochiengNotesLibrary_v53", savedLibrary);
        syncHistoryButtons(); openTool("library");
        showToast("Duplicated note in library!");
      }));
      stage.querySelectorAll(".np-lib-del").forEach((b) => b.addEventListener("click", () => {
        const idx = Number(b.dataset.i);
        const removed = savedLibrary.splice(idx, 1)[0];
        if (removed) {
          trashBin.unshift({ id: "tr_" + Date.now(), deletedAt: Date.now(), ...removed, label: `Deleted Library Note: ${removed.name}` });
          safeSave("ochiengNotesTrash_v53", trashBin);
        }
        safeSave("ochiengNotesLibrary_v53", savedLibrary);
        syncHistoryButtons(); openTool("library");
        showToast("Moved note to 🗑 Trash (recoverable)!");
      }));
      return;
    }

    if (toolName === "history") {
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:0.8rem;color:#38bdf8;">🕒 Version History &amp; Snapshots (${snapshots.length})</strong>
          <button id="npSnapNowBtn" type="button" class="btn-outline btn-sm">📌 Save Snapshot Now</button>
        </div>
        ${!snapshots.length
          ? `<div style="font-size:0.78rem;color:var(--muted);">Snapshots save automatically before Clear, Generate, or Import—or click <strong>📌 Snapshot</strong> anytime.</div>`
          : snapshots.map((s, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px;border-bottom:1px solid rgba(255,255,255,0.08);font-size:0.78rem;">
              <div><strong>${escHtml(s.label || "Snapshot")}</strong> <span style="color:var(--muted);font-size:0.7rem;">• ${escHtml((s.title || "Untitled").slice(0, 26))} • ${(s.raw || "").trim().split(/\s+/).filter(Boolean).length}w • ${fmtClock(s.at)}</span></div>
              <button type="button" class="btn-sm np-snap-rest" data-i="${i}" style="background:#0ea5e9;color:#082f49;padding:2px 8px;">↩ Restore</button>
            </div>
          `).join("")}
      `;
      stage.querySelector("#npSnapNowBtn")?.addEventListener("click", () => card.querySelector("#npPinSnapBtn").click());
      stage.querySelectorAll(".np-snap-rest").forEach((b) => b.addEventListener("click", () => {
        const s = snapshots[Number(b.dataset.i)]; if (!s) return;
        pushUndo("Restore Snapshot");
        lastClearedEntry = null;
        applyState(s);
        showToast(`Restored snapshot: "${s.label}"!`);
      }));
      return;
    }

    if (toolName === "trash") {
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:0.8rem;color:#f87171;">🗑 Recoverable Trash Bin (${trashBin.length} Cleared Notes)</strong>
          ${trashBin.length ? `<button id="npEmptyTrashBtn" type="button" class="btn-outline btn-sm" style="color:#f87171;border-color:rgba(248,113,113,0.5);">🔥 Empty Trash Permanently</button>` : ""}
        </div>
        ${!trashBin.length
          ? `<div style="font-size:0.78rem;color:var(--muted);">Trash is empty. Whenever you click <strong>🧹 Clear</strong>, your note lands safely here so you can restore it anytime—even after refreshing!</div>`
          : trashBin.map((t, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px;border-bottom:1px solid rgba(255,255,255,0.08);font-size:0.78rem;">
              <div><strong>${escHtml((t.title || t.label || "Cleared Note").slice(0, 34))}</strong> <span style="color:var(--muted);font-size:0.7rem;">• ${(t.raw || "").trim().split(/\s+/).filter(Boolean).length}w • Cleared ${fmtClock(t.deletedAt)}</span></div>
              <div style="display:flex;gap:4px;">
                <button type="button" class="btn-sm np-tr-rest" data-i="${i}" style="background:#22c55e;color:#052e16;padding:2px 8px;">↩ Restore</button>
                <button type="button" class="btn-outline btn-sm np-tr-rm" data-i="${i}" style="color:#f87171;padding:2px 7px;">✕</button>
              </div>
            </div>
          `).join("")}
      `;
      stage.querySelector("#npEmptyTrashBtn")?.addEventListener("click", () => {
        if (!confirm("Permanently erase all cleared notes from Trash? This cannot be undone.")) return;
        trashBin = []; lastClearedEntry = null;
        safeSave("ochiengNotesTrash_v53", trashBin);
        syncHistoryButtons(); openTool("trash");
        showToast("Permanently emptied Trash Bin for privacy!");
      });
      stage.querySelectorAll(".np-tr-rest").forEach((b) => b.addEventListener("click", () => {
        const idx = Number(b.dataset.i);
        const item = trashBin.splice(idx, 1)[0]; if (!item) return;
        safeSave("ochiengNotesTrash_v53", trashBin);
        pushUndo("Restore From Trash");
        lastClearedEntry = null;
        applyState(item);
        openTool("trash");
        showToast(`Restored "${item.title || "Cleared Note"}" from Trash!`);
      }));
      stage.querySelectorAll(".np-tr-rm").forEach((b) => b.addEventListener("click", () => {
        trashBin.splice(Number(b.dataset.i), 1);
        safeSave("ochiengNotesTrash_v53", trashBin);
        syncHistoryButtons(); openTool("trash");
      }));
      return;
    }

    if (toolName === "actions") {
      const items = detectActionItems(rawEl.value);
      if (!items.length) {
        stage.innerHTML = `<div style="font-size:0.79rem;color:var(--muted);">No action items or deadlines detected yet. Add tasks like <em>"Submit report by Friday"</em> or <em>"TODO: Review subnetting"</em> in your notes.</div>`;
        return;
      }
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:0.8rem;color:#4ade80;">✅ Detected Action Items &amp; Deadlines (${items.length})</strong>
          <button id="npCopyActsBtn" type="button" class="btn-outline btn-sm">Copy Checklist</button>
        </div>
        ${items.map((it) => `
          <label style="display:flex;align-items:flex-start;gap:7px;padding:5px 6px;border-bottom:1px solid rgba(255,255,255,0.08);margin:0;cursor:pointer;font-size:0.79rem;">
            <input type="checkbox" ${it.done ? "checked" : ""} style="width:auto;margin-top:3px;" />
            <span>${it.owner ? `<strong>[${escHtml(it.owner)}]</strong> ` : ""}${escHtml(it.task)} ${it.deadline ? `<span class="pill pill-warn" style="font-size:0.68rem;">📅 ${escHtml(it.deadline)}</span>` : ""} <span style="color:var(--muted);font-size:0.7rem;">${escHtml(it.cite)}</span></span>
          </label>
        `).join("")}
      `;
      stage.querySelector("#npCopyActsBtn")?.addEventListener("click", () => {
        copyText(items.map((i) => `- [ ] ${i.owner ? `[${i.owner}] ` : ""}${i.task}${i.deadline ? ` (${i.deadline})` : ""}`).join("\n"), "Copied Action Items checklist!");
      });
      return;
    }

    if (toolName === "flashcards") {
      let cards = buildFlashcardsFromNotes(rawEl.value);
      if (!cards.length) { stage.innerHTML = `<div style="font-size:0.79rem;color:var(--muted);">Add notes with terms or 'Term: Explanation' lines to generate flashcards.</div>`; return; }
      let idx = 0, flipped = false;
      const drawCard = () => {
        const c = cards[idx];
        stage.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:0.8rem;color:#38bdf8;">🃏 Flashcard ${idx + 1} / ${cards.length} (Click Card to Flip)</strong>
            <div style="display:flex;gap:5px;">
              <button id="fcPrev" type="button" class="btn-outline btn-sm">◀ Prev</button>
              <button id="fcNext" type="button" class="btn-outline btn-sm">Next ▶</button>
              <button id="fcShuf" type="button" class="btn-outline btn-sm">🎲 Shuffle</button>
            </div>
          </div>
          <div id="fcBox" style="cursor:pointer;min-height:92px;padding:16px;border-radius:10px;background:${flipped ? "rgba(34,197,94,0.14)" : "rgba(14,165,233,0.14)"};border:1.5px solid ${flipped ? "#22c55e" : "#0ea5e9"};display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;">
            <div style="font-size:0.68rem;font-weight:800;letter-spacing:1px;color:${flipped ? "#4ade80" : "#38bdf8"};margin-bottom:4px;">${flipped ? "ANSWER (SOURCE-GROUNDED)" : "QUESTION / TERM — CLICK TO REVEAL"}</div>
            <div style="font-size:0.9rem;font-weight:700;">${escHtml(flipped ? c.back : c.front)}</div>
          </div>
        `;
        stage.querySelector("#fcBox").addEventListener("click", () => { flipped = !flipped; drawCard(); });
        stage.querySelector("#fcPrev").addEventListener("click", () => { idx = (idx - 1 + cards.length) % cards.length; flipped = false; drawCard(); });
        stage.querySelector("#fcNext").addEventListener("click", () => { idx = (idx + 1) % cards.length; flipped = false; drawCard(); });
        stage.querySelector("#fcShuf").addEventListener("click", () => { cards = [...cards].sort(() => Math.random() - 0.5); idx = 0; flipped = false; drawCard(); });
      };
      drawCard();
      return;
    }

    if (toolName === "quiz") {
      const qs = buildQuizFromNotes(rawEl.value);
      if (!qs.length) { stage.innerHTML = `<div style="font-size:0.79rem;color:var(--muted);">Add more study points to generate a practice quiz.</div>`; return; }
      let score = 0, answered = new Set();
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.8rem;color:#fbbf24;">📝 Practice MCQ Quiz (${qs.length} Questions) • Score: <span id="qzScore">0</span>/${qs.length}</strong>
          <button id="qzKahootBtn" type="button" class="btn-outline btn-sm">🎮 Export Kahoot .CSV</button>
        </div>
        <div style="max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
          ${qs.map((q, qi) => `
            <div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid var(--border);">
              <div style="font-size:0.8rem;font-weight:700;margin-bottom:5px;">${qi + 1}. ${escHtml(q.question)} <span style="font-size:0.68rem;color:var(--muted);">${escHtml(q.cite)}</span></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
                ${q.options.map((opt, oi) => `<button type="button" class="btn-outline btn-sm qz-opt" data-qi="${qi}" data-oi="${oi}" style="text-align:left;white-space:normal;font-size:0.73rem;">${String.fromCharCode(65 + oi)}. ${escHtml(opt)}</button>`).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      `;
      stage.querySelectorAll(".qz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qi = Number(btn.dataset.qi), oi = Number(btn.dataset.oi);
          if (answered.has(qi)) return;
          answered.add(qi);
          const correct = qs[qi].answerIdx === oi;
          if (correct) score++;
          btn.style.background = correct ? "#16a34a" : "#dc2626";
          btn.style.color = "#fff";
          if (!correct) {
            const rightBtn = stage.querySelector(`.qz-opt[data-qi="${qi}"][data-oi="${qs[qi].answerIdx}"]`);
            if (rightBtn) { rightBtn.style.borderColor = "#22c55e"; rightBtn.style.color = "#4ade80"; }
          }
          stage.querySelector("#qzScore").textContent = String(score);
        });
      });
      stage.querySelector("#qzKahootBtn")?.addEventListener("click", () => {
        const csv = buildKahootCsv(qs);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        a.download = sanitizeFilename(titleEl?.value || "study-quiz", "study-quiz") + "-kahoot.csv";
        a.click();
        showToast("Exported Kahoot-ready quiz CSV!");
      });
      return;
    }

    if (toolName === "mindmap") {
      const svg = buildMindMapSvg(titleEl?.value || "Ochieng's Notes", rawEl.value);
      stage.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:0.8rem;color:#c084fc;">🧠 Visual Mind Map (Auto-Built From Your ## Headings &amp; Key Points)</strong>
          <button id="mmDlSvgBtn" type="button" class="btn-outline btn-sm">⬇ Download SVG</button>
        </div>
        <div style="overflow-x:auto;">${svg}</div>
      `;
      stage.querySelector("#mmDlSvgBtn")?.addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
        a.download = sanitizeFilename(titleEl?.value || "mindmap", "mindmap") + ".svg";
        a.click();
        showToast("Downloaded Mind Map SVG!");
      });
      return;
    }

    if (toolName === "ask") {
      stage.innerHTML = `
        <strong style="font-size:0.8rem;color:#38bdf8;">💬 Ask Your Notes (100% Source-Grounded, Zero Hallucinations)</strong>
        <div class="row" style="margin-top:6px;">
          <input id="npAskIn" placeholder="Ask any question about your notes, deadlines, speakers, or terms..." style="flex:1;font-size:0.78rem;" />
          <button id="npAskGoBtn" type="button" class="btn-sm" style="background:#0ea5e9;color:#082f49;">Ask</button>
        </div>
        <pre id="npAskOut" style="white-space:pre-wrap;font-family:inherit;font-size:0.78rem;color:#e2e8f0;margin:8px 0 0;line-height:1.45;"></pre>
      `;
      const runAsk = () => {
        const res = answerQuestionFromNotes(stage.querySelector("#npAskIn").value, rawEl.value);
        stage.querySelector("#npAskOut").textContent = res.answer;
      };
      stage.querySelector("#npAskGoBtn").addEventListener("click", runAsk);
      stage.querySelector("#npAskIn").addEventListener("keydown", (e) => { if (e.key === "Enter") runAsk(); });
      stage.querySelector("#npAskIn").focus();
    }
  }

  card.querySelectorAll(".np-tool-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (activeTool === btn.dataset.nptool && stage.style.display !== "none") closeBtn.click();
      else openTool(btn.dataset.nptool);
    });
  });

  closeBtn.addEventListener("click", () => {
    activeTool = null;
    stage.style.display = "none";
    closeBtn.style.display = "none";
    card.querySelectorAll(".np-tool-tab").forEach((b) => { b.style.background = ""; b.style.color = ""; });
  });

  root.addEventListener("input", () => {
    scheduleTypingCheckpoint();
    updateActionCounter();
    updateReadStats();
    setTimeout(applyTheme, 60);
  });

  syncHistoryButtons();
  updateActionCounter();
  updateReadStats();
  setTimeout(() => { lastCheckpoint = captureState("Initial"); applyTheme(); updateReadStats(); }, 300);
}

