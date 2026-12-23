import { pointToProblem, findNextRegexMatch } from "./problemPointer.js?v=54";
import { showToast } from "./safe.js?v=54";

const TYPO_RULES = [
  [/\bteh\b/gi, "the"], [/\brecieve\b/gi, "receive"], [/\bmanagment\b/gi, "management"],
  [/\bexperiance\b/gi, "experience"], [/\bproffesional\b/gi, "professional"],
  [/\bsucessful\b/gi, "successful"], [/\bbussiness\b/gi, "business"],
  [/\bcomunication\b/gi, "communication"], [/\b(\w+)\s+\1\b/gi, "$1"],
  [/\s+,/g, ","], [/\s+\./g, "."], [/[ \t]{2,}/g, " "]
];
const COMBINED_TYPO_RX = new RegExp(TYPO_RULES.map(([rx]) => `(?:${rx.source})`).join("|"), "i");

function isHex(h) { return /^#[0-9a-f]{6}$/i.test(h || ""); }
function lum(hex) {
  if (!isHex(hex)) return 0.5;
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function fire(el) {
  if (!el) return;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function findCarouselInputs(scope) {
  const all = [...scope.querySelectorAll("input, textarea")].filter((e) => !e.closest("#carouselCoachCard"));
  const byHint = (rx, tag = null, type = null) => all.find((el) => {
    if (tag && el.tagName !== tag) return false;
    if (type && el.type !== type) return false;
    const lbl = el.previousElementSibling?.tagName === "LABEL" ? el.previousElementSibling.textContent : el.parentElement?.querySelector("label")?.textContent || "";
    return rx.test(`${el.id} ${el.placeholder || ""} ${lbl}`.toLowerCase());
  }) || null;

  return {
    tag: byHint(/tag|kicker|label|stag/, "INPUT", "text") || all.find((e) => e.tagName === "INPUT" && (!e.type || e.type === "text")),
    title: byHint(/title|headline|hook|stitle/),
    body: byHint(/body|copy|content|sbody/, "TEXTAREA") || all.find((e) => e.tagName === "TEXTAREA"),
    author: byHint(/author|handle|brand|cauthor/, "INPUT"),
    bgCol: byHint(/bg|background|cbg/, "INPUT", "color") || all.find((e) => e.type === "color"),
    txtCol: byHint(/text\s*col|ctext|fg|ink/, "INPUT", "color") || all.filter((e) => e.type === "color")[1] || null
  };
}

function getSelector(el) {
  if (!el) return "";
  if (el.id) return `#${el.id}`;
  el.id = "cc_auto_" + Math.random().toString(36).slice(2, 7);
  return `#${el.id}`;
}

export function mountCarouselCoach(workspace) {
  if (!workspace || workspace.querySelector("#carouselCoachCard")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const firstCard = host.querySelector(".card") || host.firstElementChild;
  if (!firstCard) return;

  const card = document.createElement("div");
  card.className = "card";
  card.id = "carouselCoachCard";
  card.style.borderColor = "var(--accent)";
  card.innerHTML = `
    <h3>🎯 10/10 Carousel Slide Coach (Click Any Rule to Locate &amp; Fix) <span id="ccScorePill" class="pill pill-ok">--/100</span></h3>
    <div class="row" style="margin-top:0;">
      <button id="ccNextBtn" class="btn-sm" style="background:#ef4444;color:#fff;">👉 Point to Problem</button>
      <button id="ccFixAllBtn" class="btn-sm" style="background:#22c55e;color:#052e16;">✨ Auto-Fix Active Slide</button>
      <button id="ccUndoBtn" class="btn-outline btn-sm" style="display:none;">↩ Undo Fix</button>
      <span id="ccSummary" style="font-size:0.77rem;color:var(--muted);align-self:center;"></span>
    </div>
    <details style="margin-top:6px;" open>
      <summary style="cursor:pointer;font-size:0.76rem;color:var(--accent);font-weight:700;">6 Slide Readability &amp; Hierarchy Rules (Click Row to Locate • Click ✨ Fix) ▾</summary>
      <div id="ccChecksGrid" class="cv-coach-grid"></div>
    </details>
  `;
  firstCard.parentNode.insertBefore(card, firstCard);

  let latestChecks = [], nextIdx = 0, undoSnap = null;

  function saveSnap(f) {
    undoSnap = {
      tag: f.tag?.value, title: f.title?.value, body: f.body?.value,
      author: f.author?.value, bg: f.bgCol?.value, txt: f.txtCol?.value
    };
    card.querySelector("#ccUndoBtn").style.display = "inline-block";
  }

  function evaluate() {
    const f = findCarouselInputs(host);
    const title = (f.title?.value || "").trim();
    const body = (f.body?.value || "").trim();
    const tag = (f.tag?.value || "").trim();
    const author = (f.author?.value || "").trim();
    const bg = f.bgCol?.value || "#0F172A";
    const txt = f.txtCol?.value || "#F8FAFC";
    const checks = [];

    const headW = title.split(/\s+/).filter(Boolean).length;
    checks.push({
      id: "cc_head", pillar: "Hierarchy", name: "Punchy Slide Headline (3–10w)",
      pass: headW >= 2 && headW <= 10,
      status: headW === 0 ? "miss" : headW <= 10 ? "ok" : "warn",
      detail: headW === 0 ? "Add a strong slide headline" : `${headW} words (ideal 3–10 words)`,
      el: f.title, fixHint: "Trim headline to a crisp 3–10 word hook."
    });

    const bodyW = body.split(/\s+/).filter(Boolean).length;
    checks.push({
      id: "cc_body", pillar: "Mobile", name: "Scannable Body Copy (≤40w)",
      pass: bodyW >= 5 && bodyW <= 42,
      status: bodyW > 42 ? "miss" : bodyW >= 5 ? "ok" : "warn",
      detail: `${bodyW} words ${bodyW > 42 ? "(Too dense for phone screens)" : "(Clean mobile density)"}`,
      el: f.body, fixHint: "Tighten body copy under 40 words for fast mobile reading."
    });

    const typoField = [f.tag, f.title, f.body].find((x) => x && COMBINED_TYPO_RX.test(x.value || ""));
    checks.push({
      id: "cc_typo", pillar: "Proofread", name: "Zero Typos & Spacing",
      pass: !typoField,
      status: typoField ? "miss" : "ok",
      detail: typoField ? `Found typo/spacing issue — click ✨ Fix` : "Zero spelling or spacing errors",
      el: typoField || f.body, regex: COMBINED_TYPO_RX, fixHint: "Fix highlighted typo or double space."
    });

    const cr = contrast(txt, bg);
    checks.push({
      id: "cc_contrast", pillar: "Color", name: "High Text/BG Contrast",
      pass: cr >= 4.5,
      status: cr >= 4.5 ? "ok" : "miss",
      detail: `Contrast ${cr.toFixed(1)}:1 (need ≥4.5:1)`,
      el: f.txtCol || f.bgCol, fixHint: "Switch text color to crisp white or dark navy for clear legibility."
    });

    const combined = `${tag} ${title} ${body}`;
    const hasCue = /(swipe|→|->|save|share|comment|dm|call|whatsapp|book|order|follow|scan|m-pesa|till|paybill|telezesha)/i.test(combined);
    checks.push({
      id: "cc_cta", pillar: "Action", name: "Swipe / CTA Cue",
      pass: hasCue,
      status: hasCue ? "ok" : "warn",
      detail: hasCue ? "Action / swipe cue ready" : "Add a 'SWIPE →' or call-to-action cue",
      el: f.tag || f.body, fixHint: "Add a clear 'SWIPE →' or CTA cue."
    });

    checks.push({
      id: "cc_author", pillar: "Brand", name: "Author / Handle Present",
      pass: author.length >= 2,
      status: author.length >= 2 ? "ok" : "warn",
      detail: author.length >= 2 ? `Signed as "${author}"` : "Add your brand name or @handle",
      el: f.author, fixHint: "Add your name or brand handle."
    });

    const passed = checks.filter((c) => c.pass).length;
    return { f, checks, passed, total: checks.length, score: Math.round((passed / checks.length) * 100) };
  }

  function applyRuleFix(id, f) {
    if (id === "cc_typo") {
      [f.tag, f.title, f.body].forEach((el) => {
        if (!el) return;
        let v = el.value;
        TYPO_RULES.forEach(([rx, rep]) => { v = v.replace(rx, rep); });
        if (v !== el.value) { el.value = v.trim(); fire(el); }
      });
      return "Cleaned typos & spacing on slide";
    }
    if (id === "cc_head" && f.title) {
      const words = f.title.value.trim().split(/\s+/).filter(Boolean);
      if (!words.length) f.title.value = "Key Takeaway";
      else if (words.length > 10) f.title.value = words.slice(0, 8).join(" ");
      fire(f.title);
      return "Tightened slide headline for strong hierarchy";
    }
    if (id === "cc_body" && f.body) {
      const words = f.body.value.trim().split(/\s+/).filter(Boolean);
      if (words.length > 40) {
        f.body.value = words.slice(0, 36).join(" ") + ".";
        fire(f.body);
        return "Trimmed body copy under 40 words for mobile scannability";
      }
    }
    if (id === "cc_contrast" && f.txtCol && f.bgCol) {
      f.txtCol.value = lum(f.bgCol.value) > 0.45 ? "#0F172A" : "#FFFFFF";
      fire(f.txtCol);
      return "Adjusted slide text color for high WCAG contrast";
    }
    if (id === "cc_cta") {
      const target = f.tag || f.body;
      if (target) {
        target.value = target.value.trim() ? `${target.value.trim()} • SWIPE →` : "SWIPE →";
        fire(target);
        return "Added 'SWIPE →' cue to slide";
      }
    }
    if (id === "cc_author" && f.author && !f.author.value.trim()) {
      f.author.value = "Brandon Ochieng • @brandonochiengtech";
      fire(f.author);
      return "Added brand author attribution";
    }
    return "";
  }

  function renderCoach() {
    const res = evaluate();
    latestChecks = res.checks;
    const pill = card.querySelector("#ccScorePill");
    pill.className = res.score >= 85 ? "pill pill-ok" : res.score >= 60 ? "pill pill-warn" : "pill pill-miss";
    pill.textContent = `${res.score}/100 (${res.passed}/${res.total})`;

    const issues = res.checks.filter((c) => !c.pass);
    const nb = card.querySelector("#ccNextBtn");
    nb.textContent = issues.length ? `👉 Point to Problem (${issues.length} left)` : "✅ Slide Ready!";
    nb.style.background = issues.length ? "#ef4444" : "#16a34a";
    card.querySelector("#ccSummary").innerHTML = `Passed <strong>${res.passed}/${res.total}</strong> mobile carousel rules.`;

    const grid = card.querySelector("#ccChecksGrid");
    grid.innerHTML = res.checks.map((c, i) => {
      const ico = c.status === "ok" ? "✅" : c.status === "warn" ? "⚠️" : "❌";
      const ctrl = c.pass
        ? `<span class="pill pill-ok">${c.pillar}</span>`
        : `<button type="button" class="dash-fix-btn" data-ccfix="${i}">✨ Fix</button>`;
      return `<div class="cv-check-row clickable-issue" data-ccidx="${i}" title="Click to highlight field"><div><strong>${ico} ${c.name}</strong><div class="cv-check-note">${c.detail}</div></div>${ctrl}</div>`;
    }).join("");

    grid.querySelectorAll("[data-ccidx]").forEach((row) => {
      row.addEventListener("click", () => {
        const chk = latestChecks[Number(row.dataset.ccidx)];
        if (!chk?.el) return;
        const sel = getSelector(chk.el);
        const hit = chk.regex ? findNextRegexMatch(chk.el.value, chk.regex, `cc_${chk.id}`) : null;
        pointToProblem(host, {
          selector: sel,
          start: hit?.start ?? -1,
          end: hit?.end ?? -1,
          message: chk.fixHint,
          severity: chk.status === "warn" ? "warn" : "miss",
          onFix: chk.pass ? null : () => { saveSnap(res.f); const msg = applyRuleFix(chk.id, res.f); renderCoach(); if (msg) showToast(msg); },
          fixLabel: "✨ Fix Slide"
        });
      });
    });

    grid.querySelectorAll("[data-ccfix]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const chk = latestChecks[Number(btn.dataset.ccfix)];
        if (!chk) return;
        saveSnap(res.f);
        const msg = applyRuleFix(chk.id, res.f);
        renderCoach();
        if (msg) showToast(msg);
      });
    });
  }

  card.querySelector("#ccNextBtn").addEventListener("click", () => {
    const issues = latestChecks.filter((c) => !c.pass && c.el);
    if (!issues.length) { showToast("This slide passes all 6 carousel checks!"); return; }
    const target = issues[nextIdx % issues.length];
    nextIdx++;
    const row = card.querySelector(`[data-ccidx="${latestChecks.indexOf(target)}"]`);
    row?.click();
  });

  card.querySelector("#ccFixAllBtn").addEventListener("click", () => {
    const res = evaluate();
    saveSnap(res.f);
    const msgs = [];
    res.checks.filter((c) => !c.pass).forEach((c) => {
      const m = applyRuleFix(c.id, res.f);
      if (m) msgs.push(m);
    });
    renderCoach();
    showToast(msgs.length ? `Auto-Fixed: ${msgs.slice(0, 3).join(" • ")}` : "Slide already passes all checks!");
  });

  card.querySelector("#ccUndoBtn").addEventListener("click", () => {
    if (!undoSnap) return;
    const f = findCarouselInputs(host);
    if (f.tag && undoSnap.tag !== undefined) { f.tag.value = undoSnap.tag; fire(f.tag); }
    if (f.title && undoSnap.title !== undefined) { f.title.value = undoSnap.title; fire(f.title); }
    if (f.body && undoSnap.body !== undefined) { f.body.value = undoSnap.body; fire(f.body); }
    if (f.author && undoSnap.author !== undefined) { f.author.value = undoSnap.author; fire(f.author); }
    if (f.bgCol && undoSnap.bg !== undefined) { f.bgCol.value = undoSnap.bg; fire(f.bgCol); }
    if (f.txtCol && undoSnap.txt !== undefined) { f.txtCol.value = undoSnap.txt; fire(f.txtCol); }
    undoSnap = null;
    card.querySelector("#ccUndoBtn").style.display = "none";
    renderCoach();
    showToast("Reverted slide auto-fix!");
  });

  let deb = null;
  const trigger = () => { clearTimeout(deb); deb = setTimeout(renderCoach, 180); };
  host.addEventListener("input", trigger);
  host.addEventListener("change", trigger);
  host.addEventListener("click", (e) => { if (!e.target.closest("#carouselCoachCard")) setTimeout(renderCoach, 120); });

  renderCoach();
  setTimeout(renderCoach, 450);
}










