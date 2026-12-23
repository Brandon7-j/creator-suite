import { MPESA_THEMES, drawMpesaCardLayer, normalizeKePhone } from "./mpesaCardWidget.js?v=45";
import { PRO_LUT_PRESETS, drawProGlowShape, applyGlobalPostFx } from "./proGlowPack.js?v=45";
import { showToast, sanitizeFilename, copyText } from "./safe.js?v=45";

export function mountMarketingMpesaQr(workspace) {
  if (!workspace || workspace.querySelector("#mktMpesaQrCard")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const card = document.createElement("div");
  card.className = "card";
  card.id = "mktMpesaQrCard";
  card.style.borderColor = "#00A651";
  card.innerHTML = `
    <h3>💚 Pro Glowing Lipa na M-Pesa + WhatsApp Confirmation Card &amp; Client Promo Pitch</h3>
    <p style="font-size:0.78rem;color:var(--muted);margin-bottom:8px;">Street-psychology high-contrast M-Pesa card with Sunburst Glow, Bokeh Lights, Kenyan Flag Wave, LUT Grading, CMYK Check &amp; instant WhatsApp sales copy.</p>
    <div class="grid-2">
      <div>
        <div class="row" style="margin-top:0;">
          <div style="flex:1;"><label>Service</label><select id="mqType"><option value="till">Buy Goods Till</option><option value="paybill">Paybill + Account</option><option value="pochi">Pochi la Biashara</option><option value="agent">M-Pesa Agent</option><option value="send_money">Send Money</option></select></div>
          <div style="flex:1;"><label>Theme</label><select id="mqTheme">${Object.entries(MPESA_THEMES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></div>
          <div style="flex:1;"><label>Style</label><select id="mqStyle"><option value="classic">Classic Band</option><option value="bold">Bold Color</option><option value="modern">Modern Card</option><option value="minimal">Minimal</option></select></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>Till / Paybill / Phone</label><input id="mqNum" value="418 433" /></div>
          <div style="flex:1;"><label>Account / Store No.</label><input id="mqAcc" value="INVOICE 01" /></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>Shop / Candidate Name</label><input id="mqMerch" value="Ochieng's Shop" /></div>
          <div style="flex:1;"><label>Name to Confirm (Before PIN)</label><input id="mqConfirm" value="BRANDON OCHIENG ENTERPRISES" /></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>WhatsApp SMS Confirm Phone</label><input id="mqWa" value="0700000000" placeholder="07XX XXX XXX" /></div>
          <div style="flex:1;"><label>Footer / Slogan / CTA</label><input id="mqFoot" value="Kazi Safi • Forward M-Pesa SMS on WhatsApp!" /></div>
        </div>
        <div class="row" style="gap:8px;">
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.75rem;"><input type="checkbox" id="mqDiv" checked style="width:auto;" /> Digit Boxes</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.75rem;"><input type="checkbox" id="mqBlank" style="width:auto;" /> Blank Acc</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.75rem;"><input type="checkbox" id="mqSteps" checked style="width:auto;" /> Steps</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.75rem;"><input type="checkbox" id="mqCross" checked style="width:auto;" /> Airtel/T-Kash</label>
        </div>
        <!-- PRO GLOW & STREET PSYCHOLOGY FX -->
        <div class="row" style="gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--border);align-items:center;">
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;color:#fbbf24;"><input type="checkbox" id="mqSun" checked style="width:auto;" /> ✨ Sunburst</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;color:#fbbf24;"><input type="checkbox" id="mqBokeh" style="width:auto;" /> 🌟 Bokeh</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mqKenya" style="width:auto;" /> 🇰🇪 Flag Wave</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mqVig" style="width:auto;" /> Vignette</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mqCmyk" style="width:auto;" /> CMYK Check</label>
          <select id="mqLut" style="width:155px;font-size:0.73rem;">${Object.entries(PRO_LUT_PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select>
        </div>
        <div class="row" style="margin-top:10px;">
          <button id="mqDualBtn" style="background:#00A651;color:#fff;">🖨+🖼 Download 1200×1200 PNG + Print PDF</button>
          <button id="mqCopyWaBtn" class="btn-outline btn-sm">Copy WA Link</button>
          <button id="mqPitchBtn" class="btn-outline btn-sm" title="Copy ready-to-send WhatsApp sales pitch for shop owners & MCA candidates">💬 Copy Poster Pitch</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <canvas id="mqCanvas" width="1200" height="1200" style="max-width:320px;border-radius:12px;border:1px solid var(--border);"></canvas>
      </div>
    </div>
  `;

  host.appendChild(card);
  const cv = card.querySelector("#mqCanvas");
  const cx = cv.getContext("2d");

  const getCfg = () => ({
    x: 42, y: 42, w: 1116, h: 1116,
    mpesaType: card.querySelector("#mqType").value,
    mpesaTheme: card.querySelector("#mqTheme").value,
    mpesaStyle: card.querySelector("#mqStyle").value,
    mpesaNumber: card.querySelector("#mqNum").value,
    mpesaAccount: card.querySelector("#mqAcc").value,
    mpesaMerchant: card.querySelector("#mqMerch").value,
    mpesaConfirmName: card.querySelector("#mqConfirm").value,
    mpesaWaPhone: card.querySelector("#mqWa").value,
    mpesaFooter: card.querySelector("#mqFoot").value,
    mpesaDividedBoxes: card.querySelector("#mqDiv").checked,
    mpesaBlankAccBoxes: card.querySelector("#mqBlank").checked,
    mpesaShowSteps: card.querySelector("#mqSteps").checked,
    mpesaCrossNet: card.querySelector("#mqCross").checked,
    mpesaShowQr: true,
    mpesaShowWaQr: Boolean(normalizeKePhone(card.querySelector("#mqWa").value)),
    mpesaUpperCase: true
  });

  const draw = () => {
    cx.fillStyle = "#064E3B";
    cx.fillRect(0, 0, 1200, 1200);
    if (card.querySelector("#mqSun").checked) {
      cx.save(); cx.globalAlpha = 0.62;
      drawProGlowShape(cx, { shape: "sunburst", x: 0, y: 0, w: 1200, h: 1200, fill: "#FFD700" });
      cx.restore();
    }
    drawMpesaCardLayer(cx, getCfg(), draw);
    if (card.querySelector("#mqBokeh").checked) {
      cx.save(); cx.globalAlpha = 0.48; cx.globalCompositeOperation = "screen";
      drawProGlowShape(cx, { shape: "bokeh", x: 0, y: 0, w: 1200, h: 420, fill: "#FEF08A" });
      cx.restore();
    }
    if (card.querySelector("#mqKenya").checked) {
      drawProGlowShape(cx, { shape: "kenya_wave", x: 42, y: 1094, w: 1116, h: 64, fill: "#006837" });
    }
    applyGlobalPostFx(cx, 1200, 1200, {
      lut: card.querySelector("#mqLut").value,
      vignette: card.querySelector("#mqVig").checked,
      cmykSafe: card.querySelector("#mqCmyk").checked
    });
  };

  card.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("input", draw);
    el.addEventListener("change", draw);
  });

  card.querySelector("#mqDualBtn").addEventListener("click", () => {
    draw();
    const base = sanitizeFilename(card.querySelector("#mqMerch").value || "lipa-na-mpesa", "lipa-na-mpesa");
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `${base}-1200x1200-pro.png`;
    a.click();
    if (window.jspdf) {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "p", unit: "px", format: [1200, 1200], hotfixes: ["px_scaling"] });
      pdf.addImage(cv.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 1200, 1200);
      pdf.save(`${base}-print.pdf`);
    }
    showToast("Downloaded 1200×1200 Glowing PNG + Print PDF!");
  });

  card.querySelector("#mqCopyWaBtn").addEventListener("click", async () => {
    const ph = normalizeKePhone(card.querySelector("#mqWa").value);
    if (!ph) { showToast("Enter a valid WhatsApp phone number first."); return; }
    copyText(`https://wa.me/${ph}?text=${encodeURIComponent("Hello, here is my M-Pesa confirmation SMS.")}`, "Copied WhatsApp confirmation link!");
  });

  card.querySelector("#mqPitchBtn").addEventListener("click", () => {
    const shop = card.querySelector("#mqMerch").value || "your business";
    const pitch = `Habari! Need a sharp, high-contrast Lipa na M-Pesa (Till / Paybill / Pochi) sticker or 2027 Campaign Poster that customers can read from across the street?\n\n✅ Divided digit boxes (zero customer typos)\n✅ Name-to-Confirm & Scan-to-Pay / WhatsApp SMS QR\n✅ Studio lighting, glowing accents & 300 DPI print-ready PDF + WhatsApp Square PNG\n✅ Fast same-day delivery in Nairobi & Ruiru\n\nReply with your Till/Paybill or campaign details for ${shop} and I'll send a clean preview today!`;
    copyText(pitch, "Copied WhatsApp Poster Design Sales Pitch!");
  });

  draw();
}
