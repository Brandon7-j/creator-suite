import { bakeUniversalCanvasText } from "./universalCanvasText.js?v=54";
import { MPESA_THEMES, drawMpesaCardLayer, normalizeKePhone } from "./mpesaCardWidget.js?v=54";
import { STAR_GLOW_50, PRO_LUT_PRESETS, findStarGlowById, drawProGlowShape, applyGlobalPostFx } from "./proGlowPack.js?v=54";
import { showToast, sanitizeFilename, copyText } from "./safe.js?v=54";

function buildGlowOpts(noneLbl) {
  return `<option value="none">${noneLbl}</option>` + Object.values(STAR_GLOW_50).map((cat) =>
    `<optgroup label="${cat.group}">${cat.items.filter((i) => !i.isTextPreset).map((it) => `<option value="${it.id}">${it.label}</option>`).join("")}</optgroup>`
  ).join("");
}

export function mountMarketingMpesaQr(workspace) {
  if (!workspace || workspace.querySelector("#mktMpesaQrCard")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const card = document.createElement("div");
  card.className = "card";
  card.id = "mktMpesaQrCard";
  card.style.borderColor = "#00A651";
  card.innerHTML = `
    <h3>💚 Glowing Lipa na M-Pesa + WhatsApp QR Card (50 Star &amp; Glow Styles)</h3>
    <p style="font-size:0.78rem;color:var(--muted);margin-bottom:8px;">Combine 1–2 Star &amp; Glow styles so digits stay razor-sharp from 15 meters away.</p>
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
        <div class="row" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);align-items:center;">
          <select id="mqGlow1" style="flex:1;font-size:0.74rem;">${buildGlowOpts("Background Glow: None")}</select>
          <select id="mqGlow2" style="flex:1;font-size:0.74rem;">${buildGlowOpts("Accent Glint: None")}</select>
        </div>
        <div class="row" style="align-items:center;">
          <select id="mqLut" style="flex:1;font-size:0.74rem;">${Object.entries(PRO_LUT_PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mqVig" style="width:auto;" /> Vignette</label>
          <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.74rem;"><input type="checkbox" id="mqCmyk" style="width:auto;" /> CMYK</label>
        </div>
        <div class="row" style="margin-top:10px;">
          <button id="mqDualBtn" style="background:#00A651;color:#fff;">🖨+🖼 Download 1200×1200 PNG + PDF</button>
          <button id="mqCopyWaBtn" class="btn-outline btn-sm">Copy WA Link</button>
          <button id="mqPitchBtn" class="btn-outline btn-sm">💬 Copy Poster Pitch</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <canvas id="mqCanvas" width="1200" height="1200" style="max-width:320px;border-radius:12px;border:1px solid var(--border);"></canvas>
      </div>
    </div>
  `;

  host.appendChild(card);
  card.querySelector("#mqGlow1").value = "rising_sunburst";
  card.querySelector("#mqGlow2").value = "diamond_glint";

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

  const drawGlow = (id, alpha) => {
    if (!id || id === "none") return;
    const spec = findStarGlowById(id);
    if (!spec) return;
    cx.save(); cx.globalAlpha = alpha;
    if (spec.blend && spec.blend !== "source-over") cx.globalCompositeOperation = spec.blend;
    drawProGlowShape(cx, { shape: id, x: 0, y: 0, w: 1200, h: 1200, fill: spec.fill });
    cx.restore();
  };

  const draw = () => {
    cx.fillStyle = "#064E3B";
    cx.fillRect(0, 0, 1200, 1200);
    drawGlow(card.querySelector("#mqGlow1").value, 0.72);
    drawMpesaCardLayer(cx, getCfg(), draw);
    drawGlow(card.querySelector("#mqGlow2").value, 0.48);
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
    bakeUniversalCanvasText("marketing_card_utx_v51", cx, 1200, 1200, "card_main");
    const base = sanitizeFilename(card.querySelector("#mqMerch").value || "lipa-na-mpesa", "lipa-na-mpesa");
    const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `${base}-1200x1200-pro.png`; a.click();
    if (window.jspdf) {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "p", unit: "px", format: [1200, 1200], hotfixes: ["px_scaling"] });
      pdf.addImage(cv.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 1200, 1200);
      pdf.save(`${base}-print.pdf`);
    }
    draw();
    showToast("Downloaded 1200×1200 Glowing PNG + Print PDF (including all custom words)!");
  });

  card.querySelector("#mqCopyWaBtn").addEventListener("click", () => {
    const ph = normalizeKePhone(card.querySelector("#mqWa").value);
    if (!ph) { showToast("Enter a valid WhatsApp phone number first."); return; }
    copyText(`https://wa.me/${ph}?text=${encodeURIComponent("Hello, here is my M-Pesa confirmation SMS.")}`, "Copied WhatsApp confirmation link!");
  });

  card.querySelector("#mqPitchBtn").addEventListener("click", () => {
    const shop = card.querySelector("#mqMerch").value || "your business";
    const pitch = `Habari! Need a sharp, high-contrast Lipa na M-Pesa (Till / Paybill / Pochi) sticker or Campaign Poster that customers can read from across the street?\n\n✅ Divided digit boxes (zero typos)\n✅ Name-to-Confirm + Scan-to-Pay & WhatsApp SMS QR\n✅ Clean Sunburst, Gold Glint & White-Hot Glow finishes (300 DPI PDF + WhatsApp Square PNG)\n\nReply with your details for ${shop} and I'll send a clean preview today!`;
    copyText(pitch, "Copied WhatsApp Poster Design Sales Pitch!");
  });

  draw();
}








