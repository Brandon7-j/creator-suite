import { copyText, safeLoad, safeSave, showToast } from "../utils/safe.js?v=6";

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

function tokenizeTerms(raw) {
  const cleaned = (raw || "").toLowerCase();
  const matches = cleaned.match(/(?:^|[\s,;/()\[\]])([a-z0-9][a-z0-9+#.-]{1,})(?=$|[\s,;/()\[\]:!?])/g) || [];
  const words = matches
    .map((m) => m.replace(/^[\s,;/()\[\]]+/, "").replace(/[.-]+$/, ""))
    .filter((w) => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w));

  const unigrams = [...new Set(words)];
  const bigrams = [];
  for (let i = 0; i < words.length - 1; i++) {
    const pair = `${words[i]} ${words[i + 1]}`;
    if (words[i] !== words[i + 1]) bigrams.push(pair);
  }
  return { unigrams, bigrams: [...new Set(bigrams)] };
}

function splitAtCutoff(text, maxChars) {
  const chars = [...text];
  let newlineCount = 0;
  let cutIndex = chars.length;
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === "\n") newlineCount++;
    if (i >= maxChars || newlineCount >= 3) {
      cutIndex = i;
      break;
    }
  }
  return {
    head: chars.slice(0, cutIndex).join(""),
    tail: chars.slice(cutIndex).join(""),
    cutByLine: newlineCount >= 3 && cutIndex < maxChars
  };
}

export function renderResumeLinkedin(root) {
  let calendar = safeLoad("liCalendar", [
    { id: 1, title: "3-Step Client Onboarding Carousel", pillar: "How-To", status: "Draft" },
    { id: 2, title: "Why Daily Posting Fails Without Hooks", pillar: "Contrarian", status: "Ready" }
  ]);

  root.innerHTML = `
    <h2 class="page-title">1. Resume ATS Scanner & LinkedIn Content Engine</h2>
    <p class="page-sub">Match exact ATS skills & phrases, generate X-Y-Z bullets, preview true LinkedIn cutoffs, and manage your 4-pillar calendar.</p>

    <div class="grid-2">
      <div>
        <div class="card">
          <h3>ATS Resume Keyword & Phrase Scanner</h3>
          <label>Target Job Description</label>
          <textarea id="jdInput" placeholder="Paste job description (supports C++, C#, AI, UI/UX, Google Analytics)..."></textarea>
          <label>Your Resume Text</label>
          <textarea id="resInput" placeholder="Paste resume text here..."></textarea>
          <div class="row">
            <button id="scanBtn">Run ATS Scan</button>
            <button id="sampleAtsBtn" class="btn-outline">Load Sample</button>
          </div>
          <div class="progress-bar"><div class="progress-fill" id="atsBar"></div></div>
          <div id="atsOut" style="margin-top:12px;"></div>
        </div>

        <div class="card">
          <h3>X-Y-Z Resume Impact Bullet Builder</h3>
          <label>Accomplished [X] (What result?)</label>
          <input id="xyzX" value="Increased qualified B2B LinkedIn leads" />
          <label>As measured by [Y] (Concrete metric)</label>
          <input id="xyzY" value="38% within 60 days" />
          <label>By doing [Z] (Specific action / tool)</label>
          <input id="xyzZ" value="implementing a 4-pillar carousel calendar and UTM tracking" />
          <div id="xyzOut" class="list-item" style="margin-top:12px;"></div>
          <div class="row"><button id="copyXyzBtn" class="btn-outline">Copy X-Y-Z Bullet</button></div>
        </div>
      </div>

      <div>
        <div class="card">
          <h3>LinkedIn Post Architect & True Cutoff Preview</h3>
          <div class="row">
            <button class="btn-outline btn-sm tpl-btn" data-tpl="PAS">PAS</button>
            <button class="btn-outline btn-sm tpl-btn" data-tpl="BAB">Before-After</button>
            <button class="btn-outline btn-sm tpl-btn" data-tpl="HOWTO">How-To</button>
            <button class="btn-outline btn-sm tpl-btn" data-tpl="CONTRARIAN">Contrarian</button>
          </div>
          <div class="row">
            <select id="postMode" style="flex:1;">
              <option value="140">PDF Carousel / Media Cutoff (140 chars / 3 lines)</option>
              <option value="210">Text-Only Post Cutoff (210 chars / 3 lines)</option>
            </select>
            <select id="deviceMode" style="width:140px;">
              <option value="360px">Mobile View</option>
              <option value="100%">Desktop View</option>
            </select>
          </div>
          <label>Post Copy (XSS-Safe Live Preview)</label>
          <textarea id="liInput" style="min-height:150px;"></textarea>
          <div class="row">
            <button id="copyLiBtn">Copy Post</button>
            <span id="liMeta" style="color:var(--muted);font-size:0.8rem;"></span>
          </div>
          <label>Feed Preview (Exact "...see more" Fold)</label>
          <div id="liPreview" class="preview-box"></div>
        </div>

        <div class="card">
          <h3>Weekly 4-Pillar Content Planner</h3>
          <div class="row">
            <input id="calTitle" placeholder="Post idea or client topic..." style="flex:2;" />
            <select id="calPillar" style="flex:1;">
              <option>How-To</option>
              <option>Contrarian</option>
              <option>Behind-the-Scenes</option>
              <option>Case Study</option>
            </select>
            <button id="calAddBtn">+ Add</button>
          </div>
          <div id="calList" style="margin-top:10px;"></div>
        </div>
      </div>
    </div>
  `;

  // ATS Logic (DOM-safe)
  function runAts() {
    const jd = tokenizeTerms(root.querySelector("#jdInput").value);
    const res = tokenizeTerms(root.querySelector("#resInput").value);
    const out = root.querySelector("#atsOut");
    out.innerHTML = "";
    if (!jd.unigrams.length) { showToast("Paste a job description first."); return; }

    const resSet = new Set(res.unigrams);
    const matched = jd.unigrams.filter((w) => resSet.has(w));
    const missing = jd.unigrams.filter((w) => !resSet.has(w)).slice(0, 24);
    const resBi = new Set(res.bigrams);
    const matchedBi = jd.bigrams.filter((b) => resBi.has(b)).slice(0, 8);
    const pct = Math.round((matched.length / jd.unigrams.length) * 100);

    const bar = root.querySelector("#atsBar");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 70 ? "#22c55e" : pct >= 45 ? "#f59e0b" : "#ef4444";

    const scoreEl = document.createElement("p");
    scoreEl.innerHTML = `<strong>Match Score: ${pct}%</strong> (${matched.length}/${jd.unigrams.length} key terms)`;
    out.appendChild(scoreEl);

    const addGroup = (label, list, cls) => {
      const wrap = document.createElement("div");
      wrap.style.marginTop = "8px";
      const title = document.createElement("strong");
      title.style.fontSize = "0.82rem";
      title.textContent = label;
      wrap.append(title, document.createElement("br"));
      if (!list.length) {
        const none = document.createElement("span");
        none.className = "pill pill-ok";
        none.textContent = "None missing";
        wrap.appendChild(none);
      } else {
        list.forEach((item) => {
          const span = document.createElement("span");
          span.className = `pill ${cls}`;
          span.textContent = item;
          wrap.appendChild(span);
        });
      }
      out.appendChild(wrap);
    };

    addGroup("Missing Keywords (Add Verbatim):", missing, "pill-miss");
    addGroup("Matched Keywords:", matched.slice(0, 18), "pill-ok");
    if (matchedBi.length) addGroup("Matched Multi-Word Phrases:", matchedBi, "pill-ok");
  }

  root.querySelector("#scanBtn").addEventListener("click", runAts);
  root.querySelector("#sampleAtsBtn").addEventListener("click", () => {
    root.querySelector("#jdInput").value = "Seeking a Digital Marketing & Full-Stack Specialist skilled in SEO, GA4, UI/UX, Canva, JavaScript, C++, LinkedIn Lead Generation, and Conversion Rate Optimization.";
    root.querySelector("#resInput").value = "Built JavaScript web apps, ran LinkedIn Lead Generation campaigns, designed Canva carousels, and audited SEO and GA4 metrics.";
    runAts();
  });

  // X-Y-Z Builder
  const updateXyz = () => {
    const x = root.querySelector("#xyzX").value.trim();
    const y = root.querySelector("#xyzY").value.trim();
    const z = root.querySelector("#xyzZ").value.trim();
    root.querySelector("#xyzOut").textContent = `• ${x || "[Result]"} by ${y || "[Metric]"}, by ${z || "[Action]"}.`;
  };
  ["xyzX", "xyzY", "xyzZ"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateXyz));
  root.querySelector("#copyXyzBtn").addEventListener("click", () => copyText(root.querySelector("#xyzOut").textContent, "X-Y-Z bullet copied"));
  updateXyz();

  // LinkedIn Preview (100% XSS-Safe)
  const liInput = root.querySelector("#liInput");
  const postMode = root.querySelector("#postMode");
  const deviceMode = root.querySelector("#deviceMode");
  liInput.value = safeLoad("liDraft", TEMPLATES.PAS);

  const updateLi = () => {
    const text = liInput.value;
    safeSave("liDraft", text);
    const limit = Number(postMode.value);
    const { head, tail, cutByLine } = splitAtCutoff(text, limit);
    const preview = root.querySelector("#liPreview");
    preview.style.maxWidth = deviceMode.value;
    preview.innerHTML = "";

    const headNode = document.createTextNode(head);
    preview.appendChild(headNode);
    if (tail) {
      const more = document.createElement("span");
      more.style.cssText = "color:#64748b;font-weight:700;";
      more.textContent = " ...see more";
      const hr = document.createElement("hr");
      hr.style.cssText = "margin:8px 0;border:none;border-top:1px dashed #cbd5e1;";
      const tailSpan = document.createElement("span");
      tailSpan.style.opacity = "0.62";
      tailSpan.textContent = tail;
      preview.append(more, hr, tailSpan);
    }
    const charLen = [...text].length;
    root.querySelector("#liMeta").textContent = `${charLen} chars ${cutByLine ? "(folded early at line 3)" : ""}`;
  };

  root.querySelectorAll(".tpl-btn").forEach((b) =>
    b.addEventListener("click", () => { liInput.value = TEMPLATES[b.dataset.tpl]; updateLi(); })
  );
  liInput.addEventListener("input", updateLi);
  postMode.addEventListener("change", updateLi);
  deviceMode.addEventListener("change", updateLi);
  root.querySelector("#copyLiBtn").addEventListener("click", () => copyText(liInput.value, "LinkedIn post copied"));
  updateLi();

  // 4-Pillar Content Planner
  const STATUSES = ["Idea", "Draft", "Ready", "Posted"];
  function renderCal() {
    safeSave("liCalendar", calendar);
    const list = root.querySelector("#calList");
    list.innerHTML = "";
    calendar.forEach((item) => {
      const row = document.createElement("div");
      row.className = "list-item";
      const left = document.createElement("div");
      const pill = document.createElement("span");
      pill.className = "pill pill-ok";
      pill.textContent = item.pillar;
      const title = document.createElement("span");
      title.textContent = " " + item.title;
      left.append(pill, title);

      const actions = document.createElement("div");
      actions.style.cssText = "display:flex;gap:6px;flex-shrink:0;";
      const stBtn = document.createElement("button");
      stBtn.className = "btn-outline btn-sm";
      stBtn.textContent = item.status;
      stBtn.addEventListener("click", () => {
        item.status = STATUSES[(STATUSES.indexOf(item.status) + 1) % STATUSES.length];
        renderCal();
      });
      const delBtn = document.createElement("button");
      delBtn.className = "btn-danger btn-sm";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", () => {
        calendar = calendar.filter((c) => c.id !== item.id);
        renderCal();
      });
      actions.append(stBtn, delBtn);
      row.append(left, actions);
      list.appendChild(row);
    });
  }

  root.querySelector("#calAddBtn").addEventListener("click", () => {
    const val = root.querySelector("#calTitle").value.trim();
    if (!val) return;
    calendar.unshift({ id: Date.now(), title: val, pillar: root.querySelector("#calPillar").value, status: "Idea" });
    root.querySelector("#calTitle").value = "";
    renderCal();
    showToast("Added to content planner");
  });
  renderCal();
}

