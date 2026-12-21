import { copyText, isValidHttpUrl, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=9";

const AUDIT_ITEMS = [
  "Google Business Profile claimed, verified & recent photos added",
  "Clear above-the-fold offer with WhatsApp / Call CTA on landing page",
  "UTM tracking links attached to every bio, ad & carousel link",
  "GA4 & Meta Pixel conversion events verified and firing",
  "Consistent LinkedIn / social cadence (minimum 3 posts/week)",
  "4:5 Portrait carousels & high-contrast branded graphics used for mobile reach",
  "Automated lead follow-up (Email or WhatsApp) within 5 minutes",
  "Website loads in under 3 seconds with clean mobile typography"
];

export function renderMarketing(root) {
  const savedAudit = safeLoad("clientAudit", {});
  let utmHistory = safeLoad("utmHistory", []);

  root.innerHTML = `
    <h2 class="page-title">4. Digital Marketing UTM Engine, ROI & Client Audit PDF</h2>
    <p class="page-sub">Generate validated tracking links, benchmark real ROI metrics, and export branded client discovery PDFs.</p>

    <div class="grid-2">
      <div class="card">
        <h3>UTM Link Builder & Saved History</h3>
        <label>Destination URL (https:// or http:// only)</label>
        <input id="uUrl" value="https://example.com/offer" />
        <div class="row">
          <div style="flex:1;"><label>utm_source</label><input id="uSrc" value="linkedin" /></div>
          <div style="flex:1;"><label>utm_medium</label><input id="uMed" value="carousel" /></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>utm_campaign</label><input id="uCam" value="q1_leads" /></div>
          <div style="flex:1;"><label>utm_content (optional)</label><input id="uCon" placeholder="slide_7_cta" /></div>
        </div>
        <label>Generated Tracking URL</label>
        <input id="uOut" readonly />
        <div class="row">
          <button id="copyUtmBtn">Copy Link</button>
          <button id="saveUtmBtn" class="btn-outline">Save to History</button>
        </div>
        <div id="utmHistList" style="margin-top:10px;"></div>
      </div>

      <div class="card">
        <h3>ROI, CPA & Engagement Benchmark Dashboard</h3>
        <div class="row">
          <div style="flex:1;"><label>Ad Spend ($ / KES)</label><input type="number" id="mSpend" value="500" min="0" /></div>
          <div style="flex:1;"><label>Revenue Generated</label><input type="number" id="mRev" value="2200" min="0" /></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>Qualified Leads</label><input type="number" id="mLeads" value="25" min="0" /></div>
          <div style="flex:1;"><label>Post Impressions</label><input type="number" id="mImp" value="4000" min="0" /></div>
          <div style="flex:1;"><label>Engagements</label><input type="number" id="mEng" value="180" min="0" /></div>
        </div>
        <div id="mCalcOut" style="margin-top:14px;"></div>
      </div>
    </div>

    <div class="card">
      <h3>Branded Client Quick-Audit Report (PDF Lead Magnet)</h3>
      <div class="row">
        <div style="flex:1;"><label>Client / Prospect Business</label><input id="auditClient" value="Acme Local Business" /></div>
        <div style="flex:1;"><label>Prepared By (Your Agency / Name)</label><input id="auditAgency" value="OCHIENG@01 Digital" /></div>
      </div>
      <div class="progress-bar"><div class="progress-fill" id="auditBar"></div></div>
      <p id="auditScoreTxt" style="font-size:0.84rem;color:var(--muted);margin:8px 0;"></p>
      <div id="auditList">
        ${AUDIT_ITEMS.map((item, i) => `
          <label style="display:flex;gap:10px;align-items:center;color:var(--text);cursor:pointer;padding:4px 0;">
            <input type="checkbox" data-i="${i}" style="width:auto;" ${savedAudit[i] ? "checked" : ""} />
            <span>${item}</span>
          </label>`).join("")}
      </div>
      <div class="row" style="margin-top:14px;">
        <button id="pdfAuditBtn">Export Branded Client Audit (.PDF)</button>
        <button id="txtAuditBtn" class="btn-outline">Export Plain Text (.txt)</button>
      </div>
    </div>
  `;

  // UTM Builder (Strict HTTP/HTTPS + Omit Blank Params)
  const buildUtm = () => {
    const raw = root.querySelector("#uUrl").value.trim();
    const out = root.querySelector("#uOut");
    if (!isValidHttpUrl(raw)) {
      out.value = "Enter a valid http:// or https:// URL";
      return null;
    }
    const u = new URL(raw);
    const params = {
      utm_source: root.querySelector("#uSrc").value.trim(),
      utm_medium: root.querySelector("#uMed").value.trim(),
      utm_campaign: root.querySelector("#uCam").value.trim(),
      utm_content: root.querySelector("#uCon").value.trim()
    };
    Object.entries(params).forEach(([k, v]) => {
      if (v) u.searchParams.set(k, v);
      else u.searchParams.delete(k);
    });
    out.value = u.toString();
    return out.value;
  };

  function renderUtmHistory() {
    safeSave("utmHistory", utmHistory);
    const box = root.querySelector("#utmHistList");
    box.innerHTML = "";
    utmHistory.slice(0, 5).forEach((link, i) => {
      const row = document.createElement("div");
      row.className = "list-item";
      const txt = document.createElement("span");
      txt.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%;font-size:0.78rem;";
      txt.textContent = link;
      const btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:5px;";
      const cp = document.createElement("button");
      cp.className = "btn-outline btn-sm"; cp.textContent = "Copy";
      cp.addEventListener("click", () => copyText(link, "Saved UTM copied"));
      const rm = document.createElement("button");
      rm.className = "btn-danger btn-sm"; rm.textContent = "×";
      rm.addEventListener("click", () => { utmHistory.splice(i, 1); renderUtmHistory(); });
      btns.append(cp, rm);
      row.append(txt, btns);
      box.appendChild(row);
    });
  }

  ["uUrl", "uSrc", "uMed", "uCam", "uCon"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", buildUtm));
  root.querySelector("#copyUtmBtn").addEventListener("click", () => {
    const link = buildUtm();
    if (link) copyText(link, "UTM link copied");
    else showToast("Fix the URL before copying.");
  });
  root.querySelector("#saveUtmBtn").addEventListener("click", () => {
    const link = buildUtm();
    if (!link) { showToast("Enter a valid URL first."); return; }
    utmHistory = [link, ...utmHistory.filter((x) => x !== link)].slice(0, 10);
    renderUtmHistory();
    showToast("Saved to UTM history");
  });

  // ROI Calculator (Clamped Non-Negative)
  const updateCalc = () => {
    const spend = Math.max(0, Number(root.querySelector("#mSpend").value) || 0);
    const rev = Math.max(0, Number(root.querySelector("#mRev").value) || 0);
    const leads = Math.max(0, Number(root.querySelector("#mLeads").value) || 0);
    const imp = Math.max(0, Number(root.querySelector("#mImp").value) || 0);
    const eng = Math.max(0, Number(root.querySelector("#mEng").value) || 0);

    const roas = spend > 0 ? rev / spend : 0;
    const cpl = leads > 0 ? spend / leads : 0;
    const er = imp > 0 ? (eng / imp) * 100 : 0;

    const roasCls = roas >= 3 ? "pill-ok" : roas >= 1.5 ? "pill-warn" : "pill-miss";
    const erCls = er >= 3 ? "pill-ok" : er >= 1.5 ? "pill-warn" : "pill-miss";

    root.querySelector("#mCalcOut").innerHTML = `
      <div class="list-item"><span>Return on Ad Spend (ROAS)</span><span class="pill ${roasCls}">${roas.toFixed(2)}x</span></div>
      <div class="list-item"><span>Cost Per Lead (CPL)</span><span class="pill pill-ok">${cpl.toFixed(2)}</span></div>
      <div class="list-item"><span>Organic Engagement Rate</span><span class="pill ${erCls}">${er.toFixed(2)}%</span></div>`;
  };
  ["mSpend", "mRev", "mLeads", "mImp", "mEng"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateCalc));

  // Audit Score + Branded PDF Export
  const updateAuditScore = () => {
    const passed = AUDIT_ITEMS.filter((_, i) => Boolean(savedAudit[i])).length;
    const pct = Math.round((passed / AUDIT_ITEMS.length) * 100);
    const bar = root.querySelector("#auditBar");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 75 ? "#22c55e" : pct >= 45 ? "#f59e0b" : "#ef4444";
    root.querySelector("#auditScoreTxt").textContent = `Audit Score: ${pct}% (${passed}/${AUDIT_ITEMS.length} Growth Foundations Active)`;
    return { passed, pct };
  };

  root.querySelectorAll("#auditList input").forEach((cb) =>
    cb.addEventListener("change", () => {
      savedAudit[cb.dataset.i] = cb.checked;
      safeSave("clientAudit", savedAudit);
      updateAuditScore();
    })
  );

  root.querySelector("#pdfAuditBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline — use Plain Text export."); return; }
    const client = root.querySelector("#auditClient").value.trim() || "Client";
    const agency = root.querySelector("#auditAgency").value.trim() || "Digital Marketing Audit";
    const { pct } = updateAuditScore();

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFillColor(11, 17, 32);
    doc.rect(0, 0, 595, 110, "F");
    doc.setTextColor(56, 189, 248);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(agency.toUpperCase(), 45, 42);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(`Digital Growth Audit: ${client}`, 45, 74);
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    doc.text(`Generated: ${new Date().toLocaleDateString()}   |   Overall Readiness Score: ${pct}%`, 45, 95);

    let y = 148;
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text("Executive Checklist & Priority Gaps", 45, y);
    y += 24;

    AUDIT_ITEMS.forEach((item, i) => {
      const ok = Boolean(savedAudit[i]);
      doc.setFillColor(ok ? 220 : 254, ok ? 252 : 226, ok ? 231 : 226);
      doc.roundedRect(45, y - 14, 505, 32, 6, 6, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(ok ? 22 : 185, ok ? 101 : 28, ok ? 52 : 28);
      doc.text(ok ? "PASS" : "GAP", 58, y + 6);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(item, 108, y + 6);
      y += 42;
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(2, 132, 199);
    doc.text("Recommended Next Step: Fix the red GAP items first for fastest lead conversion lift.", 45, y + 20);

    const fname = `${sanitizeFilename(client, "client")}-growth-audit.pdf`;
    doc.save(fname);
    showToast(`Exported ${fname}`);
  });

  root.querySelector("#txtAuditBtn").addEventListener("click", () => {
    const client = root.querySelector("#auditClient").value.trim() || "Client";
    const { pct } = updateAuditScore();
    const lines = AUDIT_ITEMS.map((t, i) => `[${savedAudit[i] ? "PASS" : "GAP "}] ${t}`).join("\n");
    const report = `DIGITAL GROWTH AUDIT — ${client}\nScore: ${pct}%\nDate: ${new Date().toLocaleDateString()}\n\n${lines}\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([report], { type: "text/plain" }));
    a.download = `${sanitizeFilename(client, "client")}-audit.txt`;
    a.click();
    showToast("Exported plain text audit");
  });

  buildUtm();
  renderUtmHistory();
  updateCalc();
  updateAuditScore();
}




