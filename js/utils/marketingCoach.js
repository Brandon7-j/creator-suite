import { pointToProblem, findNextRegexMatch } from "./problemPointer.js?v=54";
import { showToast } from "./safe.js?v=54";

const MKT_TYPOS = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bmanagment\b/gi, "management"],
  [/\bbussiness\b/gi, "business"], [/\bservies\b/gi, "services"], [/\bavailabe\b/gi, "available"],
  [/\bdiscoun\b/gi, "discount"], [/\bdelievery\b/gi, "delivery"],
  [/\b(\w+)\s+\1\b/gi, "$1"], [/\s+,/g, ","], [/\s+\./g, "."], [/[ \t]{2,}/g, " "]
];
const MKT_TYPO_RX = new RegExp(MKT_TYPOS.map(([rx]) => `(?:${rx.source})`).join("|"), "i");
const CTA_RX = /\b(call|whatsapp|order|book|shop|claim|visit|register|buy|get|start|download|scan|message|dm|click|lipa|piga|agiza)\b/i;

function fire(el) {
  if (!el) return;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function ensureId(el) {
  if (!el) return "";
  if (el.id) return `#${el.id}`;
  el.id = "mk_auto_" + Math.random().toString(36).slice(2, 7);
  return `#${el.id}`;
}

function getActiveTextFields(workspace) {
  return [...workspace.querySelectorAll("input, textarea")].filter((el) => {
    if (el.closest("#mktCoachCard")) return false;
    if (["checkbox", "radio", "color", "range", "file", "number", "hidden"].includes(el.type)) return false;
    if (el.offsetParent === null) return false;
    return true;
  });
}

export function mountMarketingCoach(workspace) {
  if (!workspace || workspace.querySelector("#mktCoachCard")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const firstCard = host.querySelector(".card") || host.firstElementChild;
  if (!firstCard) return;

  const card = document.createElement("div");
  card.className = "card";
  card.id = "mktCoachCard";
  card.style.borderColor = "var(--accent)";
  card.innerHTML = `
    <h3>🎯 Campaign &amp; Copy Quality Coach (Click Any Rule to Locate &amp; Auto-Fix) <span id="mkScorePill" class="pill pill-ok">--/100</span></h3>
    <div class="row" style="margin-top:0;">
      <button id="mkNextBtn" class="btn-sm" style="background:#ef4444;color:#fff;">👉 Point to Problem</button>
      <button id="mkFixAllBtn" class="btn-sm" style="background:#22c55e;color:#052e16;">✨ Auto-Fix Campaign Fields</button>
      <button id="mkUndoBtn" class="btn-outline btn-sm" style="display:none;">↩ Undo Fix</button>
      <span id="mkSummary" style="font-size:0.77rem;color:var(--muted);align-self:center;"></span>
    </div>
    <details style="margin-top:6px;" open>
      <summary style="cursor:pointer;font-size:0.76rem;color:var(--accent);font-weight:700;">5 Marketing Readiness Rules (Click Row to Locate • Click ✨ Fix) ▾</summary>
      <div id="mkChecksGrid" class="cv-coach-grid"></div>
    </details>
  `;
  firstCard.parentNode.insertBefore(card, firstCard);

  let latestChecks = [], nextIdx = 0, undoList = [];

  function snapshot(fields) {
    undoList = fields.map((el) => ({ el, val: el.value }));
    card.querySelector("#mkUndoBtn").style.display = "inline-block";
  }

  function evaluate() {
    const fields = getActiveTextFields(workspace);
    const checks = [];

    // 1. Typos & Spacing
    const typoEl = fields.find((f) => MKT_TYPO_RX.test(f.value || ""));
    checks.push({
      id: "mk_typo", pillar: "Proofread", name: "Zero Typos & Spacing",
      pass: !typoEl, status: typoEl ? "miss" : "ok",
      detail: typoEl ? "Found spelling or double-space issue — click ✨ Fix" : "Clean campaign text",
      el: typoEl || fields[0], regex: MKT_TYPO_RX, fixHint: "Fix highlighted typo or spacing issue."
    });

    // 2. HTTPS & UTM URL hygiene
    const urlFields = fields.filter((f) => /url|link|website|domain|utm/i.test(`${f.id} ${f.placeholder || ""}`) || /^www\.|http/i.test((f.value || "").trim()));
    const badUrlEl = urlFields.find((f) => {
      const v = (f.value || "").trim();
      return v && (!/^https?:\/\//i.test(v) || /\s/.test(v));
    });
    checks.push({
      id: "mk_url", pillar: "Tracking", name: "Clean HTTPS / UTM Links",
      pass: !badUrlEl, status: badUrlEl ? "miss" : "ok",
      detail: badUrlEl ? "URL missing https:// or contains spaces" : "All campaign URLs clean",
      el: badUrlEl || urlFields[0] || fields[0], fixHint: "Add https:// and remove stray spaces from this URL."
    });

    // 3. Kenyan Phone / WhatsApp format
    const phoneFields = fields.filter((f) => /wa|phone|whatsapp|tel|mobile/i.test(`${f.id} ${f.placeholder || ""}`));
    const badPhoneEl = phoneFields.find((f) => {
      const v = (f.value || "").trim();
      if (!v) return true;
      const d = v.replace(/[^\d]/g, "");
      return d.length < 9 || d.length > 13;
    });
    checks.push({
      id: "mk_phone", pillar: "Contact", name: "Valid WhatsApp / Phone",
      pass: !badPhoneEl, status: badPhoneEl ? "warn" : "ok",
      detail: badPhoneEl ? "Enter a valid 10-digit (07XX...) or 2547XX number" : "Phone / WhatsApp contact ready",
      el: badPhoneEl || phoneFields[0] || fields[0], fixHint: "Format phone cleanly (e.g., 0700000000 or 254700000000)."
    });

    // 4. Clear Call to Action across textareas or footer/CTA fields
    const copyFields = fields.filter((f) => f.tagName === "TEXTAREA" || /cta|foot|copy|offer|headline|caption/i.test(`${f.id} ${f.placeholder || ""}`));
    const combinedCopy = copyFields.map((f) => f.value || "").join(" ");
    const hasCta = copyFields.length === 0 || CTA_RX.test(combinedCopy);
    checks.push({
      id: "mk_cta", pillar: "Conversion", name: "Clear Call to Action (CTA)",
      pass: hasCta, status: hasCta ? "ok" : "warn",
      detail: hasCta ? "Strong action verb detected" : "Add an action verb (WhatsApp, Call, Order, Book, Scan)",
      el: copyFields[0] || fields[0], fixHint: "Add a direct action CTA so leads know the next step."
    });

    // 5. Scannable Copy Hierarchy (no dense 55+ word walls)
    const denseEl = copyFields.find((f) => {
      const v = (f.value || "").trim();
      return !v.includes("\n") && v.split(/\s+/).length > 55;
    });
    checks.push({
      id: "mk_dense", pillar: "Hierarchy", name: "Scannable Copy Structure",
      pass: !denseEl, status: denseEl ? "warn" : "ok",
      detail: denseEl ? "Dense paragraph detected — click ✨ Fix to break into bullets" : "Copy is concise & scannable",
      el: denseEl || copyFields[0] || fields[0], fixHint: "Break this wall of text into a short hook + bullet lines."
    });

    const passed = checks.filter((c) => c.pass).length;
    return { fields, checks, passed, total: checks.length, score: Math.round((passed / checks.length) * 100) };
  }

  function applyFix(id, res) {
    if (id === "mk_typo") {
      res.fields.forEach((f) => {
        let v = f.value;
        MKT_TYPOS.forEach(([rx, rep]) => { v = v.replace(rx, rep); });
        if (v !== f.value) { f.value = v.trim(); fire(f); }
      });
      return "Cleaned typos & spacing across marketing fields";
    }
    if (id === "mk_url") {
      const chk = res.checks.find((c) => c.id === "mk_url");
      if (chk?.el && chk.el.value.trim()) {
        let u = chk.el.value.trim().replace(/\s+/g, "-");
        if (!/^https?:\/\//i.test(u)) u = "https://" + u.replace(/^\/+/, "");
        chk.el.value = u; fire(chk.el);
        return "Normalized HTTPS & removed spaces from URL";
      }
    }
    if (id === "mk_phone") {
      const chk = res.checks.find((c) => c.id === "mk_phone");
      if (chk?.el) {
        const d = chk.el.value.replace(/[^\d]/g, "");
        chk.el.value = d.length >= 9 ? d : "0700000000";
        fire(chk.el);
        return "Formatted WhatsApp / phone digits cleanly";
      }
    }
    if (id === "mk_cta") {
      const chk = res.checks.find((c) => c.id === "mk_cta");
      if (chk?.el) {
        chk.el.value = (chk.el.value.trim() ? chk.el.value.trim() + " • " : "") + "Order / Book via WhatsApp today!";
        fire(chk.el);
        return "Added direct WhatsApp Call to Action";
      }
    }
    if (id === "mk_dense") {
      const chk = res.checks.find((c) => c.id === "mk_dense");
      if (chk?.el) {
        const sents = chk.el.value.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
        if (sents.length >= 2) {
          chk.el.value = `${sents[0]}\n\n${sents.slice(1).map((s) => `- ${s}`).join("\n")}`;
          fire(chk.el);
          return "Split dense marketing copy into hook + bullets";
        }
      }
    }
    return "";
  }

  function renderCoach() {
    const res = evaluate();
    latestChecks = res.checks;
    const pill = card.querySelector("#mkScorePill");
    pill.className = res.score >= 85 ? "pill pill-ok" : res.score >= 60 ? "pill pill-warn" : "pill pill-miss";
    pill.textContent = `${res.score}/100 (${res.passed}/${res.total})`;

    const issues = res.checks.filter((c) => !c.pass);
    const nb = card.querySelector("#mkNextBtn");
    nb.textContent = issues.length ? `👉 Point to Problem (${issues.length} left)` : "✅ Campaign Ready!";
    nb.style.background = issues.length ? "#ef4444" : "#16a34a";
    card.querySelector("#mkSummary").innerHTML = `Passed <strong>${res.passed}/${res.total}</strong> readiness rules.`;

    const grid = card.querySelector("#mkChecksGrid");
    grid.innerHTML = res.checks.map((c, i) => {
      const ico = c.status === "ok" ? "✅" : c.status === "warn" ? "⚠️" : "❌";
      const ctrl = c.pass
        ? `<span class="pill pill-ok">${c.pillar}</span>`
        : `<button type="button" class="dash-fix-btn" data-mkfix="${i}">✨ Fix</button>`;
      return `<div class="cv-check-row clickable-issue" data-mkidx="${i}" title="Click to locate field"><div><strong>${ico} ${c.name}</strong><div class="cv-check-note">${c.detail}</div></div>${ctrl}</div>`;
    }).join("");

    grid.querySelectorAll("[data-mkidx]").forEach((row) => {
      row.addEventListener("click", () => {
        const chk = latestChecks[Number(row.dataset.mkidx)];
        if (!chk?.el) return;
        const sel = ensureId(chk.el);
        const hit = chk.regex ? findNextRegexMatch(chk.el.value, chk.regex, `mk_${chk.id}`) : null;
        pointToProblem(workspace, {
          selector: sel,
          start: hit?.start ?? -1,
          end: hit?.end ?? -1,
          message: chk.fixHint,
          severity: chk.status === "warn" ? "warn" : "miss",
          onFix: chk.pass ? null : () => { snapshot(res.fields); const m = applyFix(chk.id, res); renderCoach(); if (m) showToast(m); },
          fixLabel: "✨ Fix Field"
        });
      });
    });

    grid.querySelectorAll("[data-mkfix]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const chk = latestChecks[Number(btn.dataset.mkfix)];
        if (!chk) return;
        snapshot(res.fields);
        const m = applyFix(chk.id, res);
        renderCoach();
        if (m) showToast(m);
      });
    });
  }

  card.querySelector("#mkNextBtn").addEventListener("click", () => {
    const issues = latestChecks.filter((c) => !c.pass && c.el);
    if (!issues.length) { showToast("All marketing checks passed!"); return; }
    const target = issues[nextIdx % issues.length];
    nextIdx++;
    card.querySelector(`[data-mkidx="${latestChecks.indexOf(target)}"]`)?.click();
  });

  card.querySelector("#mkFixAllBtn").addEventListener("click", () => {
    const res = evaluate();
    snapshot(res.fields);
    const msgs = [];
    res.checks.filter((c) => !c.pass).forEach((c) => {
      const m = applyFix(c.id, res);
      if (m) msgs.push(m);
    });
    renderCoach();
    showToast(msgs.length ? `Fixed: ${msgs.slice(0, 3).join(" • ")}` : "Campaign fields already clean!");
  });

  card.querySelector("#mkUndoBtn").addEventListener("click", () => {
    if (!undoList.length) return;
    undoList.forEach(({ el, val }) => { if (document.body.contains(el)) { el.value = val; fire(el); } });
    undoList = [];
    card.querySelector("#mkUndoBtn").style.display = "none";
    renderCoach();
    showToast("Reverted marketing auto-fix!");
  });

  let deb = null;
  const trigger = () => { clearTimeout(deb); deb = setTimeout(renderCoach, 180); };
  workspace.addEventListener("input", trigger);
  workspace.addEventListener("change", trigger);
  workspace.addEventListener("click", (e) => { if (!e.target.closest("#mktCoachCard")) setTimeout(renderCoach, 140); });

  renderCoach();
  setTimeout(renderCoach, 450);
}










