import { copyText, isValidHttpUrl, safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=54";

const AUDIT_ITEMS = [
  "Google Business Profile claimed, verified & recent photos added",
  "Clear above-the-fold offer with WhatsApp / Call CTA on landing page",
  "UTM tracking links attached to every bio, ad & carousel link",
  "GA4 & Google Tag Manager / Meta Pixel conversion events firing cleanly",
  "CRM & WhatsApp Business integrated so leads sync automatically",
  "Consistent LinkedIn / social cadence (minimum 3 posts/week)",
  "Automated lead follow-up (Email or WhatsApp drip) within 5 minutes",
  "Audience segmented by behavior (new leads vs. cart abandoners vs. repeat buyers)"
];

const INTEGRATIONS = [
  { id: "int_ga4", name: "Google Analytics 4 (GA4) + Tag Manager", role: "Tracks website conversions, UTM sources & funnel drop-offs." },
  { id: "int_meta", name: "Meta Ads & Pixel / Conversions API", role: "Connects IG/FB ad spend directly to real leads and ROAS." },
  { id: "int_wa", name: "WhatsApp Business + Quick Replies", role: "Captures high-intent mobile inquiries with instant replies." },
  { id: "int_web", name: "WordPress / Shopify / Landing Page", role: "Syncs forms, checkout events & product catalog automatically." },
  { id: "int_crm", name: "HubSpot / CRM Pipeline", role: "Centralizes contacts, email drips & deal stages in one view." }
];

const UTM_PRESETS = {
  meta: { src: "facebook", med: "paid_social", cam: "lead_gen_promo", con: "video_hook_a" },
  google: { src: "google", med: "cpc", cam: "search_high_intent", con: "ad_group_1" },
  whatsapp: { src: "whatsapp", med: "direct_message", cam: "broadcast_offer", con: "followup_1" },
  linkedin: { src: "linkedin", med: "organic_carousel", cam: "b2b_authority", con: "slide_7_cta" },
  email: { src: "newsletter", med: "email_drip", cam: "welcome_sequence", con: "day_3_offer" }
};

const SEGMENTS = {
  abandoners: {
    label: "Cart / Checkout Abandoners",
    goal: "Recover warm buyers within 24 hours before intent cools.",
    steps: [
      { timing: "After 1 Hour (WhatsApp / Email)", msg: "Hi {{Name}}, noticed you left {{Offer}} in your cart. Reply here if you had a quick question on delivery or M-Pesa/card checkout—we've saved your spot!" },
      { timing: "After 24 Hours (Social Proof)", msg: "Still thinking about {{Offer}}? Here's how recent clients got {{Result}} in their first week. Complete your order here: {{Link}}" },
      { timing: "After 48 Hours (Urgency CTA)", msg: "Final reminder {{Name}}: your saved slot for {{Offer}} expires tonight. Grab it here before pricing resets: {{Link}}" }
    ]
  },
  coldLeads: {
    label: "New Inbound Leads (Form / DM)",
    goal: "Build fast trust and book a call or close within 5 days.",
    steps: [
      { timing: "Within 5 Minutes (Instant Reply)", msg: "Thanks for reaching out, {{Name}}! Here is the quick breakdown for {{Offer}}. What is your #1 goal this month so I can tailor this for you?" },
      { timing: "Day 2 (Case Study Proof)", msg: "Quick share {{Name}} — we recently helped a similar business achieve {{Result}} using {{Offer}}. Want to see how that maps to your setup?" },
      { timing: "Day 5 (Low-Friction Close)", msg: "Hi {{Name}}, keeping it brief: do you want to tackle {{Offer}} this week, or should I circle back next month?" }
    ]
  },
  repeatBuyers: {
    label: "Repeat Buyers & VIP Clients",
    goal: "Increase lifetime value (LTV) with upsells and referrals.",
    steps: [
      { timing: "Day 3 Post-Purchase (Check-In)", msg: "Hi {{Name}}, checking in to make sure you're loving {{Offer}}! Let us know if you need any tips getting the most out of it." },
      { timing: "Day 14 (VIP Cross-Sell)", msg: "Since you already use {{Offer}}, we unlocked a VIP bundle on our next tier that pairs directly with it: {{Link}}" },
      { timing: "Day 30 (Referral Ask)", msg: "Thrilled you got {{Result}} with us, {{Name}}! Know 1 friend or founder who needs this? Share {{Link}} and you both get a VIP bonus." }
    ]
  },
  inactive: {
    label: "Inactive Subscribers (60+ Days)",
    goal: "Re-engage quiet contacts or clean your list for better deliverability.",
    steps: [
      { timing: "Day 1 (Pattern Interrupt)", msg: "Hi {{Name}}, we just upgraded {{Offer}} to help you get {{Result}} twice as fast. Worth a 60-second look? {{Link}}" },
      { timing: "Day 4 (Free Value Gift)", msg: "No pitch today—here's our free checklist to fix the top 3 leaks in your funnel right now: {{Link}}" },
      { timing: "Day 7 (Permission Clean-Up)", msg: "Should we keep sending you updates on {{Offer}}, {{Name}}? Reply YES to stay on our VIP list, otherwise we'll pause messages." }
    ]
  }
};

export function renderMarketing(root) {
  let activeSub = safeLoad("mktSubTab", "roiDash");
  const savedAudit = safeLoad("clientAudit", {});
  const savedInts = safeLoad("mktIntegrations", {});
  let utmHistory = safeLoad("utmHistory", []);
  const savedMetrics = safeLoad("mktMetrics", {
    client: "Acme Local Business",
    agency: "OCHIENG@01 Digital",
    currency: "KES",
    spend: 25000,
    rev: 110000,
    imp: 18000,
    clicks: 720,
    leads: 45,
    eng: 640
  });

  root.innerHTML = `
    <h2 class="page-title">4. 10/10 Digital Marketing ROI, Automation & Reporting Suite</h2>
    <p class="page-sub">Prove exact ROI beyond vanity metrics, standardize UTMs & integrations, automate personalized drips, and export one-click visual client reports.</p>

    <div class="subtabs" id="mTabs">
      <button class="subtab-btn" data-sub="roiDash">1. Actionable ROI & Client Report</button>
      <button class="subtab-btn" data-sub="utmInt">2. UTM Engine & Integrations</button>
      <button class="subtab-btn" data-sub="segAuto">3. Audience & Drip Automation</button>
      <button class="subtab-btn" data-sub="auditTools">4. Client Audit & 10/10 Stack</button>
    </div>

    <!-- SUBTAB 1: ACTIONABLE ANALYTICS, A/B TESTER & ONE-CLICK CLIENT REPORT -->
    <div class="subpanel" data-panel="roiDash">
      <div class="grid-2">
        <div>
          <div class="card">
            <h3>Actionable Campaign Performance Inputs</h3>
            <div class="row">
              <div style="flex:2;"><label>Client / Campaign Name</label><input id="mClient" /></div>
              <div style="flex:1;">
                <label>Currency</label>
                <select id="mCurr">
                  <option value="KES">KES</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Total Ad Spend</label><input type="number" id="mSpend" min="0" /></div>
              <div style="flex:1;"><label>Revenue / Sales Generated</label><input type="number" id="mRev" min="0" /></div>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Impressions (Vanity)</label><input type="number" id="mImp" min="0" /></div>
              <div style="flex:1;"><label>Link Clicks</label><input type="number" id="mClicks" min="0" /></div>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Leads / Conversions</label><input type="number" id="mLeads" min="0" /></div>
              <div style="flex:1;"><label>Total Engagements</label><input type="number" id="mEng" min="0" /></div>
            </div>
            <div id="mCalcOut" style="margin-top:14px;"></div>
            <div class="row" style="margin-top:14px;">
              <button id="oneClickReportBtn">One-Click Visual Client Report (.PDF)</button>
            </div>
          </div>

          <div class="card">
            <h3>Fast A/B Test Winner Calculator (Ads / Landing Pages)</h3>
            <div class="row">
              <div style="flex:1;"><label>Variant A Clicks</label><input type="number" id="abAClicks" value="500" min="0" /></div>
              <div style="flex:1;"><label>Variant A Conversions</label><input type="number" id="abAConv" value="24" min="0" /></div>
            </div>
            <div class="row">
              <div style="flex:1;"><label>Variant B Clicks</label><input type="number" id="abBClicks" value="500" min="0" /></div>
              <div style="flex:1;"><label>Variant B Conversions</label><input type="number" id="abBConv" value="39" min="0" /></div>
            </div>
            <div id="abOut" style="margin-top:12px;"></div>
          </div>
        </div>

        <div class="card" style="position:sticky;top:20px;">
          <h3>Live Visual Funnel Dashboard <span class="pill pill-ok">Client-Ready</span></h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:10px;">Embedded automatically into your One-Click Client Report PDF.</p>
          <canvas id="funnelCanvas" width="760" height="470" style="width:100%;"></canvas>
        </div>
      </div>
    </div>

    <!-- SUBTAB 2: UTM ENGINE & SEAMLESS INTEGRATIONS -->
    <div class="subpanel" data-panel="utmInt">
      <div class="grid-2">
        <div class="card">
          <h3>UTM Campaign Link Builder & History</h3>
          <div class="row" style="margin-top:0;">
            <span style="font-size:0.78rem;color:var(--muted);">Quick Preset:</span>
            <button class="btn-outline btn-sm utm-pre" data-p="meta">Meta Ads</button>
            <button class="btn-outline btn-sm utm-pre" data-p="google">Google Ads</button>
            <button class="btn-outline btn-sm utm-pre" data-p="whatsapp">WhatsApp</button>
            <button class="btn-outline btn-sm utm-pre" data-p="linkedin">LinkedIn</button>
            <button class="btn-outline btn-sm utm-pre" data-p="email">Email Drip</button>
          </div>
          <label>Destination URL (https:// or http:// only)</label>
          <input id="uUrl" value="https://example.com/offer" />
          <div class="row">
            <div style="flex:1;"><label>utm_source</label><input id="uSrc" value="linkedin" /></div>
            <div style="flex:1;"><label>utm_medium</label><input id="uMed" value="organic_carousel" /></div>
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
          <h3>Seamless Integrations Readiness Tracker</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Verify every platform is connected so lead & sales data flows automatically without spreadsheets.</p>
          <div class="progress-bar"><div class="progress-fill" id="intBar"></div></div>
          <p id="intTxt" style="font-size:0.82rem;color:var(--muted);margin:8px 0;"></p>
          <div id="intList"></div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: AUDIENCE SEGMENTATION & DRIP AUTOMATION -->
    <div class="subpanel" data-panel="segAuto">
      <div class="grid-2">
        <div class="card">
          <h3>Behavior-Based Audience & 3-Step Drip Generator</h3>
          <label>Target Behavior Segment</label>
          <select id="segSelect">
            ${Object.entries(SEGMENTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
          </select>
          <div class="row">
            <div style="flex:1;"><label>Your Offer / Service</label><input id="segOffer" value="Free Digital Growth Audit" /></div>
            <div style="flex:1;"><label>Key Result / Proof</label><input id="segResult" value="3x qualified leads in 60 days" /></div>
          </div>
          <label>Tracking Link (Auto-filled from UTM Builder or custom)</label>
          <input id="segLink" value="https://example.com/offer" />
          <div id="segGoalBox" class="list-item" style="margin-top:12px;"></div>
          <div id="segStepsOut" style="margin-top:8px;"></div>
          <div class="row" style="margin-top:12px;">
            <button id="copyAllDripBtn">Copy Full 3-Step Sequence</button>
          </div>
        </div>

        <div class="card">
          <h3>WhatsApp Business Click-to-Chat Link Generator</h3>
          <p style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Create high-converting <code>wa.me</code> links with pre-filled campaign messages for ads, bios, and landing pages.</p>
          <label>WhatsApp Number (Country code, digits only — e.g., 254712345678)</label>
          <input id="waNum" value="254700000000" />
          <label>Pre-Filled Customer Message</label>
          <textarea id="waMsg" style="min-height:80px;">Hi! I saw your LinkedIn post and would like to book the Free Digital Growth Audit.</textarea>
          <label>Generated Click-to-Chat URL</label>
          <input id="waOut" readonly />
          <div class="row">
            <button id="copyWaBtn">Copy WhatsApp Link</button>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 4: CLIENT AUDIT & 10/10 TOOL BENCHMARKS -->
    <div class="subpanel" data-panel="auditTools">
      <div class="grid-2">
        <div class="card">
          <h3>8-Point Client Growth Audit (PDF Lead Magnet)</h3>
          <div class="row">
            <div style="flex:1;"><label>Client / Prospect Business</label><input id="auditClient" /></div>
            <div style="flex:1;"><label>Prepared By (Your Agency)</label><input id="auditAgency" /></div>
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
            <button id="pdfAuditBtn">Export Client Audit (.PDF)</button>
            <button id="txtAuditBtn" class="btn-outline">Export Plain Text (.txt)</button>
          </div>
        </div>

        <div>
          <div class="card">
            <h3>7 Characteristics of a 10/10 Digital Marketing Tool</h3>
            <div class="list-item"><span><strong>1. Actionable Real-Time Analytics:</strong> Tracks Conversions, CPL & ROAS—not just impressions.</span></div>
            <div class="list-item"><span><strong>2. Seamless Integrations:</strong> Connects Meta Ads, GA4, WordPress/Shopify, WhatsApp & CRM.</span></div>
            <div class="list-item"><span><strong>3. Smart Automation & AI:</strong> Runs email drips, scheduling, A/B tests & segmentation automatically.</span></div>
            <div class="list-item"><span><strong>4. Intuitive, Fast Interface:</strong> Launch campaigns & reports in minutes without needing a developer.</span></div>
            <div class="list-item"><span><strong>5. One-Click Client Reporting:</strong> Clean visual dashboards without spreadsheet headaches.</span></div>
            <div class="list-item"><span><strong>6. Audience Personalization:</strong> Segments cart abandoners vs. repeat buyers for tailored copy.</span></div>
            <div class="list-item"><span><strong>7. Fair, Scalable Pricing:</strong> Strong free tier that grows transparently without paywall traps.</span></div>
          </div>

          <div class="card">
            <h3>10/10 Benchmark Tools by Category</h3>
            <div class="list-item"><span><strong>All-in-One CRM & Automation:</strong> <em>HubSpot</em> — connects email, forms, ads & lead tracking in one place.</span></div>
            <div class="list-item"><span><strong>SEO & Competitor Research:</strong> <em>SEMrush / Ahrefs</em> — keyword research, site audits & competitor traffic.</span></div>
            <div class="list-item"><span><strong>Analytics & Conversion Tracking:</strong> <em>GA4 + Google Tag Manager</em> — free, industry-standard funnel tracking.</span></div>
            <div class="list-item"><span><strong>Content & Ad Design:</strong> <em>Canva</em> — fastest way to resize, animate & brand social posts and ads.</span></div>
          </div>
        </div>
      </div>
    </div>
  `;

  // --- SUBTAB ROUTING ---
  function switchSub(name) {
    activeSub = name;
    safeSave("mktSubTab", name);
    root.querySelectorAll(".subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    root.querySelectorAll(".subpanel").forEach((p) => (p.style.display = p.dataset.panel === name ? "block" : "none"));
    if (name === "roiDash") updateMetrics();
  }
  root.querySelectorAll(".subtab-btn").forEach((b) => b.addEventListener("click", () => switchSub(b.dataset.sub)));

  // --- SUBTAB 1: ACTIONABLE ANALYTICS, VISUAL FUNNEL & ONE-CLICK REPORT ---
  root.querySelector("#mClient").value = savedMetrics.client;
  root.querySelector("#mCurr").value = savedMetrics.currency;
  root.querySelector("#mSpend").value = savedMetrics.spend;
  root.querySelector("#mRev").value = savedMetrics.rev;
  root.querySelector("#mImp").value = savedMetrics.imp;
  root.querySelector("#mClicks").value = savedMetrics.clicks;
  root.querySelector("#mLeads").value = savedMetrics.leads;
  root.querySelector("#mEng").value = savedMetrics.eng;
  root.querySelector("#auditClient").value = savedMetrics.client;
  root.querySelector("#auditAgency").value = savedMetrics.agency;

  function computeMetrics() {
    const m = {
      client: root.querySelector("#mClient").value.trim() || "Client Campaign",
      agency: root.querySelector("#auditAgency").value.trim() || "OCHIENG@01 Digital",
      currency: root.querySelector("#mCurr").value,
      spend: Math.max(0, Number(root.querySelector("#mSpend").value) || 0),
      rev: Math.max(0, Number(root.querySelector("#mRev").value) || 0),
      imp: Math.max(0, Number(root.querySelector("#mImp").value) || 0),
      clicks: Math.max(0, Number(root.querySelector("#mClicks").value) || 0),
      leads: Math.max(0, Number(root.querySelector("#mLeads").value) || 0),
      eng: Math.max(0, Number(root.querySelector("#mEng").value) || 0)
    };
    safeSave("mktMetrics", m);
    const roas = m.spend > 0 ? m.rev / m.spend : 0;
    const cpl = m.leads > 0 ? m.spend / m.leads : 0;
    const cpc = m.clicks > 0 ? m.spend / m.clicks : 0;
    const ctr = m.imp > 0 ? (m.clicks / m.imp) * 100 : 0;
    const cvr = m.clicks > 0 ? (m.leads / m.clicks) * 100 : 0;
    const er = m.imp > 0 ? (m.eng / m.imp) * 100 : 0;
    const netProfit = m.rev - m.spend;
    return { ...m, roas, cpl, cpc, ctr, cvr, er, netProfit };
  }

  function drawFunnelChart(d) {
    const c = root.querySelector("#funnelCanvas");
    const ctx = c.getContext("2d");
    const W = c.width, H = c.height;
    ctx.fillStyle = "#080d1a";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "800 18px system-ui, sans-serif";
    ctx.fillText(`CAMPAIGN FUNNEL & ROI — ${d.client.toUpperCase()}`, 28, 38);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText(`ROAS: ${d.roas.toFixed(2)}x   |   CPL: ${d.currency} ${d.cpl.toFixed(2)}   |   CVR: ${d.cvr.toFixed(1)}%`, 28, 62);

    const stages = [
      { label: "1. Impressions (Top)", val: d.imp, pct: 100, color: "#334155", note: "Reach" },
      { label: "2. Engagements", val: d.eng, pct: d.imp > 0 ? Math.min(100, (d.eng / d.imp) * 100 * 6) : 0, color: "#0284c7", note: `ER: ${d.er.toFixed(1)}%` },
      { label: "3. Link Clicks", val: d.clicks, pct: d.imp > 0 ? Math.min(100, (d.clicks / d.imp) * 100 * 6) : 0, color: "#38bdf8", note: `CTR: ${d.ctr.toFixed(1)}%` },
      { label: "4. Qualified Leads", val: d.leads, pct: d.clicks > 0 ? Math.min(100, (d.leads / d.clicks) * 100 * 2.5) : 0, color: "#22c55e", note: `CVR: ${d.cvr.toFixed(1)}%` }
    ];

    let y = 104;
    const barMaxW = W - 260;
    stages.forEach((st) => {
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 14px system-ui, sans-serif";
      ctx.fillText(st.label, 28, y + 22);

      // Background track
      ctx.fillStyle = "#131c31";
      ctx.beginPath(); ctx.roundRect(215, y, barMaxW, 34, 8); ctx.fill();

      // Bar fill
      const bw = Math.max(12, (Math.max(4, st.pct) / 100) * barMaxW);
      ctx.fillStyle = st.color;
      ctx.beginPath(); ctx.roundRect(215, y, bw, 34, 8); ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(`${st.val.toLocaleString()} (${st.note})`, 228, y + 22);
      y += 60;
    });

    // Bottom Revenue vs Spend Summary Card
    ctx.fillStyle = "#131c31";
    ctx.beginPath(); ctx.roundRect(28, 355, W - 56, 90, 12); ctx.fill();
    ctx.strokeStyle = d.roas >= 2 ? "#22c55e" : "#f59e0b";
    ctx.lineWidth = 2;
    ctx.stroke();

    const cols = [
      ["AD SPEND", `${d.currency} ${d.spend.toLocaleString()}`, "#94a3b8"],
      ["REVENUE", `${d.currency} ${d.rev.toLocaleString()}`, "#38bdf8"],
      ["NET RETURN", `${d.currency} ${d.netProfit.toLocaleString()}`, d.netProfit >= 0 ? "#4ade80" : "#f87171"],
      ["ROAS", `${d.roas.toFixed(2)}x`, d.roas >= 3 ? "#4ade80" : d.roas >= 1.5 ? "#fbbf24" : "#f87171"]
    ];
    cols.forEach(([lbl, val, col], idx) => {
      const x = 52 + idx * 174;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillText(lbl, x, 385);
      ctx.fillStyle = col;
      ctx.font = "800 20px system-ui, sans-serif";
      ctx.fillText(val, x, 418);
    });
  }

  function updateMetrics() {
    const d = computeMetrics();
    const roasCls = d.roas >= 3 ? "pill-ok" : d.roas >= 1.5 ? "pill-warn" : "pill-miss";
    const cvrCls = d.cvr >= 5 ? "pill-ok" : d.cvr >= 2 ? "pill-warn" : "pill-miss";
    const erCls = d.er >= 3 ? "pill-ok" : d.er >= 1.5 ? "pill-warn" : "pill-miss";

    root.querySelector("#mCalcOut").innerHTML = `
      <div class="list-item"><span>Return on Ad Spend (ROAS)</span><span class="pill ${roasCls}">${d.roas.toFixed(2)}x (${d.roas >= 3 ? "Scaling" : d.roas >= 1.5 ? "Profitable" : "Optimize"})</span></div>
      <div class="list-item"><span>Cost Per Lead (CPL) / Cost Per Click (CPC)</span><span class="pill pill-ok">${d.currency} ${d.cpl.toFixed(2)} CPL &nbsp;|&nbsp; ${d.currency} ${d.cpc.toFixed(2)} CPC</span></div>
      <div class="list-item"><span>Click-to-Lead Conversion Rate (CVR)</span><span class="pill ${cvrCls}">${d.cvr.toFixed(2)}% (CTR ${d.ctr.toFixed(2)}%)</span></div>
      <div class="list-item"><span>Organic Engagement Rate</span><span class="pill ${erCls}">${d.er.toFixed(2)}%</span></div>`;
    drawFunnelChart(d);
  }

  ["mClient", "mCurr", "mSpend", "mRev", "mImp", "mClicks", "mLeads", "mEng"].forEach((id) =>
    root.querySelector(`#${id}`).addEventListener("input", updateMetrics)
  );

  // One-Click Visual Client Dashboard PDF
  root.querySelector("#oneClickReportBtn").addEventListener("click", () => {
    if (!window.jspdf) { showToast("PDF engine offline."); return; }
    const d = computeMetrics();
    const { pct: auditPct } = updateAuditScore();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });

    doc.setFillColor(11, 17, 32);
    doc.rect(0, 0, 595, 102, "F");
    doc.setTextColor(56, 189, 248);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(`${d.agency.toUpperCase()} — PERFORMANCE DASHBOARD`, 44, 38);
    doc.setTextColor(255, 255, 255); doc.setFontSize(21);
    doc.text(d.client, 44, 68);
    doc.setTextColor(148, 163, 184); doc.setFontSize(10);
    doc.text(`Report Date: ${new Date().toLocaleDateString()}   |   ROAS: ${d.roas.toFixed(2)}x   |   Audit Readiness: ${auditPct}%`, 44, 88);

    // Embed Visual Funnel Chart Canvas
    const chartImg = root.querySelector("#funnelCanvas").toDataURL("image/png");
    doc.addImage(chartImg, "PNG", 44, 120, 507, 314);

    // Actionable Takeaways
    let y = 462;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(15, 23, 42);
    doc.text("Actionable Performance Summary", 44, y);
    y += 22;
    const rows = [
      `• Total Spend vs. Revenue: ${d.currency} ${d.spend.toLocaleString()} spent → ${d.currency} ${d.rev.toLocaleString()} generated (${d.roas.toFixed(2)}x ROAS).`,
      `• Lead Efficiency: ${d.leads.toLocaleString()} leads captured at ${d.currency} ${d.cpl.toFixed(2)} CPL (${d.cvr.toFixed(2)}% conversion rate).`,
      `• Funnel Engagement: ${d.imp.toLocaleString()} impressions drove ${d.clicks.toLocaleString()} clicks (${d.ctr.toFixed(2)}% CTR).`,
      `• Growth Foundation Score: ${auditPct}% of tracking, CRM & conversion best practices active.`,
      d.roas >= 3
        ? "• Next Step: Campaign is above 3.0x ROAS — increase budget gradually and test 2 new ad creatives."
        : "• Next Step: Improve landing page offer clarity and run an A/B hook test to lower CPL."
    ];
    doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(30, 41, 59);
    rows.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, 507);
      doc.text(wrapped, 44, y);
      y += wrapped.length * 16 + 8;
    });

    const fname = `${sanitizeFilename(d.client, "client")}-roi-report.pdf`;
    doc.save(fname);
    showToast(`Exported ${fname}`);
  });

  // A/B Test Winner Calculator
  function updateAb() {
    const aCl = Math.max(0, Number(root.querySelector("#abAClicks").value) || 0);
    const aCv = Math.min(aCl, Math.max(0, Number(root.querySelector("#abAConv").value) || 0));
    const bCl = Math.max(0, Number(root.querySelector("#abBClicks").value) || 0);
    const bCv = Math.min(bCl, Math.max(0, Number(root.querySelector("#abBConv").value) || 0));

    const rA = aCl > 0 ? (aCv / aCl) * 100 : 0;
    const rB = bCl > 0 ? (bCv / bCl) * 100 : 0;
    const lift = rA > 0 ? (((rB - rA) / rA) * 100).toFixed(1) : "0.0";
    let winner = "Tie — keep testing";
    let cls = "pill-warn";
    if (rB > rA) { winner = `Variant B Wins (+${lift}% lift)`; cls = "pill-ok"; }
    else if (rA > rB) { winner = `Variant A Wins (${Math.abs(Number(lift))}% stronger)`; cls = "pill-ok"; }
    root.querySelector("#abOut").innerHTML = `
      <div class="list-item"><span>Variant A: <strong>${rA.toFixed(2)}%</strong> &nbsp;vs.&nbsp; Variant B: <strong>${rB.toFixed(2)}%</strong></span><span class="pill ${cls}">${winner}</span></div>`;
  }
  ["abAClicks", "abAConv", "abBClicks", "abBConv"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateAb));

  // --- SUBTAB 2: UTM BUILDER & SEAMLESS INTEGRATIONS ---
  const buildUtm = () => {
    const raw = root.querySelector("#uUrl").value.trim();
    const out = root.querySelector("#uOut");
    if (!isValidHttpUrl(raw)) { out.value = "Enter a valid http:// or https:// URL"; return null; }
    const u = new URL(raw);
    const params = {
      utm_source: root.querySelector("#uSrc").value.trim(),
      utm_medium: root.querySelector("#uMed").value.trim(),
      utm_campaign: root.querySelector("#uCam").value.trim(),
      utm_content: root.querySelector("#uCon").value.trim()
    };
    Object.entries(params).forEach(([k, v]) => { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); });
    out.value = u.toString();
    root.querySelector("#segLink").value = out.value;
    return out.value;
  };

  root.querySelectorAll(".utm-pre").forEach((b) =>
    b.addEventListener("click", () => {
      const p = UTM_PRESETS[b.dataset.p];
      root.querySelector("#uSrc").value = p.src;
      root.querySelector("#uMed").value = p.med;
      root.querySelector("#uCam").value = p.cam;
      root.querySelector("#uCon").value = p.con;
      buildUtm();
      showToast(`Applied ${b.textContent} UTM preset`);
    })
  );

  function renderUtmHistory() {
    safeSave("utmHistory", utmHistory);
    const box = root.querySelector("#utmHistList");
    box.innerHTML = "";
    utmHistory.slice(0, 6).forEach((link, i) => {
      const row = document.createElement("div"); row.className = "list-item";
      const txt = document.createElement("span");
      txt.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:74%;font-size:0.78rem;";
      txt.textContent = link;
      const btns = document.createElement("div"); btns.style.cssText = "display:flex;gap:5px;";
      const cp = document.createElement("button"); cp.className = "btn-outline btn-sm"; cp.textContent = "Copy";
      cp.addEventListener("click", () => copyText(link, "Saved UTM copied"));
      const rm = document.createElement("button"); rm.className = "btn-danger btn-sm"; rm.textContent = "×";
      rm.addEventListener("click", () => { utmHistory.splice(i, 1); renderUtmHistory(); });
      btns.append(cp, rm); row.append(txt, btns); box.appendChild(row);
    });
  }

  ["uUrl", "uSrc", "uMed", "uCam", "uCon"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", buildUtm));
  root.querySelector("#copyUtmBtn").addEventListener("click", () => {
    const link = buildUtm();
    if (link) copyText(link, "UTM link copied"); else showToast("Fix the URL before copying.");
  });
  root.querySelector("#saveUtmBtn").addEventListener("click", () => {
    const link = buildUtm();
    if (!link) { showToast("Enter a valid URL first."); return; }
    utmHistory = [link, ...utmHistory.filter((x) => x !== link)].slice(0, 10);
    renderUtmHistory(); showToast("Saved to UTM history");
  });

  function renderIntegrations() {
    safeSave("mktIntegrations", savedInts);
    const list = root.querySelector("#intList");
    list.innerHTML = "";
    let connected = 0;
    INTEGRATIONS.forEach((it) => {
      if (savedInts[it.id]) connected++;
      const row = document.createElement("label");
      row.className = "list-item";
      row.style.cssText = "cursor:pointer;justify-content:flex-start;align-items:flex-start;color:var(--text);margin-top:8px;";
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.style.cssText = "width:auto;margin-top:4px;"; cb.checked = Boolean(savedInts[it.id]);
      cb.addEventListener("change", () => { savedInts[it.id] = cb.checked; renderIntegrations(); });
      const wrap = document.createElement("div");
      const strong = document.createElement("strong"); strong.textContent = it.name;
      const small = document.createElement("div"); small.style.cssText = "font-size:0.78rem;color:var(--muted);"; small.textContent = it.role;
      wrap.append(strong, small); row.append(cb, wrap); list.appendChild(row);
    });
    const pct = Math.round((connected / INTEGRATIONS.length) * 100);
    const bar = root.querySelector("#intBar");
    bar.style.width = `${pct}%`;
    bar.style.background = pct >= 80 ? "#22c55e" : pct >= 40 ? "#f59e0b" : "#ef4444";
    root.querySelector("#intTxt").textContent = `Connected Stack: ${pct}% (${connected}/${INTEGRATIONS.length} integrations live)`;
  }

  // --- SUBTAB 3: AUDIENCE SEGMENTATION & WHATSAPP GENERATOR ---
  function renderDrip() {
    const seg = SEGMENTS[root.querySelector("#segSelect").value];
    const offer = root.querySelector("#segOffer").value.trim() || "our service";
    const result = root.querySelector("#segResult").value.trim() || "measurable growth";
    const link = root.querySelector("#segLink").value.trim() || "https://example.com";

    root.querySelector("#segGoalBox").innerHTML = `<span><strong>Goal:</strong> ${seg.goal}</span>`;
    const out = root.querySelector("#segStepsOut");
    out.innerHTML = "";

    const compiled = [];
    seg.steps.forEach((st, i) => {
      const text = st.msg.replace(/\{\{Offer\}\}/g, offer).replace(/\{\{Result\}\}/g, result).replace(/\{\{Link\}\}/g, link);
      compiled.push(`STEP ${i + 1} — ${st.timing}\n${text}`);

      const box = document.createElement("div");
      box.className = "list-item";
      box.style.cssText = "flex-direction:column;align-items:stretch;gap:6px;";
      const top = document.createElement("div");
      top.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
      const lbl = document.createElement("strong"); lbl.style.color = "var(--accent)"; lbl.textContent = `Step ${i + 1}: ${st.timing}`;
      const cp = document.createElement("button"); cp.className = "btn-outline btn-sm"; cp.textContent = "Copy";
      cp.addEventListener("click", () => copyText(text, `Step ${i + 1} copied`));
      top.append(lbl, cp);
      const body = document.createElement("div"); body.style.fontSize = "0.84rem"; body.textContent = text;
      box.append(top, body);
      out.appendChild(box);
    });
    return compiled.join("\n\n");
  }

  ["segSelect", "segOffer", "segResult", "segLink"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", renderDrip));
  root.querySelector("#copyAllDripBtn").addEventListener("click", () => copyText(renderDrip(), "Full 3-step drip sequence copied"));

  const updateWa = () => {
    const num = root.querySelector("#waNum").value.replace(/\D/g, "");
    const msg = root.querySelector("#waMsg").value.trim();
    root.querySelector("#waOut").value = num ? `https://wa.me/${num}${msg ? `?text=${encodeURIComponent(msg)}` : ""}` : "Enter phone digits with country code (e.g., 254...)";
  };
  ["waNum", "waMsg"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", updateWa));
  root.querySelector("#copyWaBtn").addEventListener("click", () => {
    const val = root.querySelector("#waOut").value;
    if (val.startsWith("https://wa.me/")) copyText(val, "WhatsApp link copied");
    else showToast("Enter a valid phone number first.");
  });

  // --- SUBTAB 4: CLIENT AUDIT ---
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
    doc.setFont("helvetica", "bold"); doc.setFontSize(12);
    doc.text(agency.toUpperCase(), 45, 42);
    doc.setTextColor(255, 255, 255); doc.setFontSize(22);
    doc.text(`Digital Growth Audit: ${client}`, 45, 74);
    doc.setFontSize(10); doc.setTextColor(148, 163, 184);
    doc.text(`Generated: ${new Date().toLocaleDateString()}   |   Overall Readiness Score: ${pct}%`, 45, 95);

    let y = 148;
    doc.setFontSize(13); doc.setTextColor(15, 23, 42);
    doc.text("Executive Checklist & Priority Gaps", 45, y);
    y += 24;

    AUDIT_ITEMS.forEach((item, i) => {
      const ok = Boolean(savedAudit[i]);
      doc.setFillColor(ok ? 220 : 254, ok ? 252 : 226, ok ? 231 : 226);
      doc.roundedRect(45, y - 14, 505, 32, 6, 6, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(10);
      doc.setTextColor(ok ? 22 : 185, ok ? 101 : 28, ok ? 52 : 28);
      doc.text(ok ? "PASS" : "GAP", 58, y + 6);
      doc.setFont("helvetica", "normal"); doc.setTextColor(15, 23, 42);
      doc.text(item, 108, y + 6);
      y += 42;
    });

    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(2, 132, 199);
    doc.text("Recommended Next Step: Fix red GAP items first for fastest lead & ROAS lift.", 45, y + 20);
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

  // Init all sub-tabs
  updateMetrics();
  updateAb();
  buildUtm();
  renderUtmHistory();
  renderIntegrations();
  renderDrip();
  updateWa();
  updateAuditScore();
  switchSub(activeSub);
}







































