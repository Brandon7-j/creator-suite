import { safeLoad, safeSave, sanitizeFilename, showToast } from "../utils/safe.js?v=8";

const DEFAULT_SLIDES = [
  { title: "5 Design Rules That Double LinkedIn Saves", body: "Stop shipping generic templates. Swipe for the exact 4:5 carousel blueprint →" },
  { title: "1. Design at 1080 × 1350 Portrait", body: "4:5 vertical slides occupy 25% more mobile feed height than square graphics." },
  { title: "2. Apply the 60-30-10 Color Rule", body: "60% clean background, 30% primary typography, 10% high-contrast accent strictly for cues." },
  { title: "3. Keep Every Slide Under 25 Words", body: "One crisp insight per slide. If a reader needs more than 3 seconds, split it." },
  { title: "Want Us to Systemize Your Brand?", body: "Save this blueprint for your next sprint and send a DM to get started." }
];

const THEMES = {
  midnight: { bg: "#0f172a", fg: "#f8fafc", acc: "#38bdf8" },
  editorial: { bg: "#f8fafc", fg: "#0f172a", acc: "#2563eb" },
  emerald: { bg: "#052e16", fg: "#ecfdf5", acc: "#22c55e" },
  amber: { bg: "#1c1917", fg: "#fafaf9", acc: "#f59e0b" },
  royal: { bg: "#1e1b4b", fg: "#eef2ff", acc: "#a78bfa" }
};

export function renderCarousel(root) {
  let slides = safeLoad("carouselSlides", DEFAULT_SLIDES);
  let brandCfg = safeLoad("carouselBrand", { bg: "#0f172a", fg: "#f8fafc", acc: "#38bdf8", handle: "@OchiengDev" });
  let idx = 0;
  let logoImg = null;

  root.innerHTML = `
    <h2 class="page-title">2. Carousel Studio (1080×1350 Client PDF & PNG Exporter)</h2>
    <p class="page-sub">Auto-fit typography, client logo watermark, bulk text-to-slides, and LinkedIn-optimized multi-page PDF export.</p>

    <div class="grid-2">
      <div>
        <div class="card">
          <h3>Brand Theme & Client Logo</h3>
          <div class="row">
            ${Object.keys(THEMES).map((k) => `<button class="btn-outline btn-sm theme-btn" data-t="${k}">${k.toUpperCase()}</button>`).join("")}
          </div>
          <div class="row">
            <div style="flex:1;"><label>Bg (60%)</label><input type="color" id="cBg" value="${brandCfg.bg}" /></div>
            <div style="flex:1;"><label>Text (30%)</label><input type="color" id="cText" value="${brandCfg.fg}" /></div>
            <div style="flex:1;"><label>Accent (10%)</label><input type="color" id="cAcc" value="${brandCfg.acc}" /></div>
          </div>
          <div class="row">
            <div style="flex:1;"><label>Brand / Handle</label><input id="cBrand" value="${brandCfg.handle}" /></div>
            <div style="flex:1;"><label>Upload Logo (PNG/JPG)</label><input type="file" id="cLogo" accept="image/*" /></div>
          </div>
        </div>

        <div class="card">
          <h3>Slide Editor <span id="slideCounter" style="color:var(--muted);font-size:0.85rem;"></span></h3>
          <label>Slide Headline</label>
          <input id="sTitle" />
          <label>Slide Body (auto-shrinks if long)</label>
          <textarea id="sBody"></textarea>
          <div class="row">
            <button class="btn-outline btn-sm" id="prevBtn">← Prev</button>
            <button class="btn-outline btn-sm" id="nextBtn">Next →</button>
            <button class="btn-outline btn-sm" id="addBtn">+ Slide</button>
            <button class="btn-outline btn-sm" id="dupBtn">Duplicate</button>
            <button class="btn-danger btn-sm" id="delBtn">Delete</button>
          </div>
          <div class="row" style="margin-top:14px;">
            <button id="exportPdfBtn">Export Multi-Page PDF</button>
            <button id="exportPngBtn" class="btn-outline">Save Slide PNG</button>
          </div>
          <p id="cStatus" style="font-size:0.8rem;color:var(--muted);margin-top:8px;"></p>
        </div>

        <div class="card">
          <h3>Bulk Slide Importer (Canva Bulk-Create Killer)</h3>
          <label>Paste 1 slide per line using: Headline | Body</label>
          <textarea id="bulkInput" placeholder="Slide 1 Title | Swipe to learn how...&#10;Slide 2 Title | Keep copy punchy."></textarea>
          <div class="row"><button id="bulkBtn" class="btn-outline">Generate All Slides</button></div>
        </div>
      </div>

      <div class="card" style="position:sticky;top:20px;">
        <h3>Live 4:5 Preview (1080×1350)</h3>
        <canvas id="slideCanvas" width="1080" height="1350" style="max-width:400px;"></canvas>
      </div>
    </div>
  `;

  const canvas = root.querySelector("#slideCanvas");
  const ctx = canvas.getContext("2d");

  function breakLines(text, maxW) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (const rawWord of words) {
      // Break ultra-long unbroken strings (URLs)
      if (ctx.measureText(rawWord).width > maxW) {
        if (current) { lines.push(current); current = ""; }
        let chunk = "";
        for (const ch of rawWord) {
          if (ctx.measureText(chunk + ch).width > maxW && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else { chunk += ch; }
        }
        current = chunk;
        continue;
      }
      const test = current ? `${current} ${rawWord}` : rawWord;
      if (ctx.measureText(test).width > maxW && current) {
        lines.push(current);
        current = rawWord;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawAutoFit(text, x, startY, maxW, maxH, maxFont, minFont, weight) {
    let size = maxFont;
    let lines = [];
    while (size >= minFont) {
      ctx.font = `${weight} ${size}px system-ui, sans-serif`;
      lines = breakLines(text, maxW);
      if (lines.length * (size * 1.28) <= maxH) break;
      size -= 4;
    }
    const lineH = Math.round(size * 1.28);
    let y = startY;
    for (const l of lines) {
      if (y > startY + maxH) break;
      ctx.fillText(l, x, y);
      y += lineH;
    }
    return y;
  }

  function drawSlide(i) {
    const s = slides[i];
    const bg = root.querySelector("#cBg").value;
    const fg = root.querySelector("#cText").value;
    const acc = root.querySelector("#cAcc").value;
    const brand = root.querySelector("#cBrand").value;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle geometric corner glow
    ctx.fillStyle = acc;
    ctx.globalAlpha = 0.08;
    ctx.beginPath();
    ctx.arc(980, 140, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Top accent pill & page counter
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.roundRect(80, 88, 130, 14, 7);
    ctx.fill();

    ctx.font = "800 32px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`, 1000, 108);
    ctx.textAlign = "left";

    // Auto-fitted Headline & Body (guaranteed zero overlap)
    ctx.fillStyle = fg;
    const nextY = drawAutoFit(s.title, 80, 290, 920, 340, 76, 40, 800);

    ctx.globalAlpha = 0.86;
    drawAutoFit(s.body, 80, Math.max(nextY + 50, 620), 920, 460, 44, 26, 400);
    ctx.globalAlpha = 1;

    // Footer divider
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(80, 1175, 920, 2);
    ctx.globalAlpha = 1;

    // Logo + Brand Handle
    let textX = 80;
    if (logoImg) {
      const lh = 56;
      const lw = (logoImg.width / logoImg.height) * lh;
      ctx.drawImage(logoImg, 80, 1212, Math.min(180, lw), lh);
      textX = 80 + Math.min(180, lw) + 20;
    }
    ctx.fillStyle = acc;
    ctx.font = "700 32px system-ui, sans-serif";
    ctx.fillText(brand, textX, 1252);

    // Swipe cue on non-final slides
    if (i < slides.length - 1) {
      ctx.textAlign = "right";
      ctx.fillStyle = fg;
      ctx.globalAlpha = 0.7;
      ctx.font = "700 28px system-ui, sans-serif";
      ctx.fillText("SWIPE →", 1000, 1252);
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
    }
  }

  function syncUI() {
    brandCfg = {
      bg: root.querySelector("#cBg").value,
      fg: root.querySelector("#cText").value,
      acc: root.querySelector("#cAcc").value,
      handle: root.querySelector("#cBrand").value
    };
    safeSave("carouselSlides", slides);
    safeSave("carouselBrand", brandCfg);
    root.querySelector("#sTitle").value = slides[idx].title;
    root.querySelector("#sBody").value = slides[idx].body;
    root.querySelector("#slideCounter").textContent = `Slide ${idx + 1} / ${slides.length}`;
    drawSlide(idx);
  }

  root.querySelectorAll(".theme-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      const t = THEMES[btn.dataset.t];
      root.querySelector("#cBg").value = t.bg;
      root.querySelector("#cText").value = t.fg;
      root.querySelector("#cAcc").value = t.acc;
      syncUI();
    })
  );

  root.querySelector("#cLogo").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => { logoImg = img; drawSlide(idx); showToast("Client logo applied"); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  ["cBg", "cText", "cAcc", "cBrand"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", syncUI));
  root.querySelector("#sTitle").addEventListener("input", (e) => { slides[idx].title = e.target.value; syncUI(); });
  root.querySelector("#sBody").addEventListener("input", (e) => { slides[idx].body = e.target.value; syncUI(); });
  root.querySelector("#prevBtn").addEventListener("click", () => { idx = Math.max(0, idx - 1); syncUI(); });
  root.querySelector("#nextBtn").addEventListener("click", () => { idx = Math.min(slides.length - 1, idx + 1); syncUI(); });
  root.querySelector("#addBtn").addEventListener("click", () => {
    slides.push({ title: "New Slide Headline", body: "Add one clear takeaway here." });
    idx = slides.length - 1;
    syncUI();
  });
  root.querySelector("#dupBtn").addEventListener("click", () => {
    slides.splice(idx + 1, 0, { ...slides[idx] });
    idx++;
    syncUI();
  });
  root.querySelector("#delBtn").addEventListener("click", () => {
    if (slides.length <= 1) return;
    slides.splice(idx, 1);
    idx = Math.max(0, idx - 1);
    syncUI();
  });

  root.querySelector("#bulkBtn").addEventListener("click", () => {
    const lines = root.querySelector("#bulkInput").value.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    slides = lines.map((l) => {
      const [t, ...rest] = l.split("|");
      return { title: (t || "Headline").trim(), body: rest.join("|").trim() || "" };
    });
    idx = 0;
    syncUI();
    showToast(`Generated ${slides.length} slides`);
  });

  root.querySelector("#exportPngBtn").addEventListener("click", () => {
    drawSlide(idx);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `slide-${idx + 1}.png`;
    a.click();
    showToast(`Saved slide-${idx + 1}.png`);
  });

  root.querySelector("#exportPdfBtn").addEventListener("click", async () => {
    if (!window.jspdf) { showToast("PDF engine offline — check internet connection."); return; }
    const btn = root.querySelector("#exportPdfBtn");
    const status = root.querySelector("#cStatus");
    btn.disabled = true;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "p", unit: "px", format: [1080, 1350], hotfixes: ["px_scaling"] });

    for (let i = 0; i < slides.length; i++) {
      status.textContent = `Rendering slide ${i + 1} of ${slides.length}...`;
      await new Promise((r) => setTimeout(r, 0));
      if (i > 0) pdf.addPage([1080, 1350], "p");
      drawSlide(i);
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, 1080, 1350);
    }
    drawSlide(idx);
    const fname = `${sanitizeFilename(slides[0].title, "linkedin-carousel")}.pdf`;
    pdf.save(fname);
    status.textContent = `Exported ${fname} (${slides.length} slides).`;
    btn.disabled = false;
    showToast("Carousel PDF exported!");
  });

  syncUI();
}



