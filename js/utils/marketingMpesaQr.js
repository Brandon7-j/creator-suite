import { MPESA_THEMES, drawMpesaCardLayer, normalizeKePhone } from "./mpesaCardWidget.js?v=44";
import { showToast, sanitizeFilename } from "./safe.js?v=44";

export function mountMarketingMpesaQr(workspace) {
  if (!workspace || workspace.querySelector("#mktMpesaQrCard")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const card = document.createElement("div");
  card.className = "card";
  card.id = "mktMpesaQrCard";
  card.style.borderColor = "#00A651";
  card.innerHTML = `
    <h3>💚 Quick Lipa na M-Pesa + WhatsApp Confirmation QR Card (1200×1200 & Print PDF)</h3>
    <p style="font-size:0.78rem;color:var(--muted);margin-bottom:8px;">Generate an instant client payment sticker with Divided Digit Boxes, Name-to-Confirm, Cross-Network USSD, and a scannable WhatsApp Confirmation SMS QR.</p>
    <div class="grid-2">
      <div>
        <div class="row" style="margin-top:0;">
          <div style="flex:1;"><label>Service</label><select id="mqType"><option value="till">Buy Goods Till</option><option value="paybill">Paybill + Account</option><option value="pochi">Pochi la Biashara</option><option value="agent">M-Pesa Agent</option><option value="send_money">Send Money</option></select></div>
          <div style="flex:1;"><label>Theme</label><select id="mqTheme">${Object.entries(MPESA_THEMES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></div>
          <div style="flex:1;"><label>Style</label><select id="mqStyle"><option value="classic">Classic Band</option><option value="bold">Bold Color</option><option value="modern">Modern Card</option><option value="minimal">Minimal</option></select></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>Till / Paybill / Phone</label><input id="mqNum" value="418433" /></div>
          <div style="flex:1;"><label>Account / Store No.</label><input id="mqAcc" value="INVOICE 01" /></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>Shop Name</label><input id="mqMerch" value="Ochieng's Shop" /></div>
          <div style="flex:1;"><label>Name to Confirm (Before PIN)</label><input id="mqConfirm" value="BRANDON OCHIENG ENTERPRISES" /></div>
        </div>
        <div class="row">
          <div style="flex:1;"><label>WhatsApp SMS Confirm Phone</label><input id="mqWa" value="0700000000" placeholder="07XX XXX XXX" /></div>
          <div style="flex:1;"><label>Footer / Wi-Fi / CTA</label><input id="mqFoot" value="Forward M-Pesa SMS on WhatsApp • Asante!" /></div>
        </div>
        <div class="row" style="gap:10px;">
          <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="mqDiv" checked style="width:auto;" /> Digit Boxes</label>
          <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="mqBlank" style="width:auto;" /> Blank Write-In Acc</label>
          <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="mqSteps" checked style="width:auto;" /> How-to-Pay Steps</label>
          <label style="display:flex;align-items:center;gap:5px;margin:0;cursor:pointer;"><input type="checkbox" id="mqCross" checked style="width:auto;" /> Airtel/T-Kash USSD</label>
        </div>
        <div class="row" style="margin-top:10px;">
          <button id="mqDualBtn" style="background:#00A651;color:#fff;">🖨+🖼 Download 1200×1200 PNG + Print PDF</button>
          <button id="mqCopyWaBtn" class="btn-outline btn-sm">Copy WhatsApp Confirm Link</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <canvas id="mqCanvas" width="1200" height="1200" style="max-width:300px;border-radius:12px;border:1px solid var(--border);"></canvas>
      </div>
    </div>
  `;

  host.appendChild(card);
  const cv = card.querySelector("#mqCanvas");
  const cx = cv.getContext("2d");

  const getCfg = () => ({
    x: 24, y: 24, w: 1152, h: 1152,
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
    cx.fillStyle = "#FFFFFF";
    cx.fillRect(0, 0, 1200, 1200);
    drawMpesaCardLayer(cx, getCfg(), draw);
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
    a.download = `${base}-1200x1200.png`;
    a.click();
    if (window.jspdf) {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "p", unit: "px", format: [1200, 1200], hotfixes: ["px_scaling"] });
      pdf.addImage(cv.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 1200, 1200);
      pdf.save(`${base}-print.pdf`);
    }
    showToast("Downloaded both 1200×1200 PNG and Print PDF!");
  });

  card.querySelector("#mqCopyWaBtn").addEventListener("click", async () => {
    const ph = normalizeKePhone(card.querySelector("#mqWa").value);
    if (!ph) { showToast("Enter a valid WhatsApp phone number first."); return; }
    const url = `https://wa.me/${ph}?text=${encodeURIComponent("Hello, here is my M-Pesa confirmation SMS.")}`;
    try { await navigator.clipboard.writeText(url); showToast("Copied WhatsApp M-Pesa confirmation URL!"); } catch {}
  });

  draw();
}





