import { copyText, showToast } from "../utils/safe.js?v=7";

const isHex = (h) => /^#[0-9a-f]{6}$/i.test(h);

function luminance(hex) {
  if (!isHex(hex)) return 0;
  const rgb = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(h1, h2) {
  const l1 = luminance(h1), l2 = luminance(h2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, "0");
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function renderDesign(root) {
  root.innerHTML = `
    <h2 class="page-title">3. Graphic Design Brand Kit, 3-Way WCAG & Squint Tester</h2>
    <p class="page-sub">Generate harmonious 60-30-10 client palettes, verify all 3 accessibility ratios, and run a real Squint Test.</p>

    <div class="grid-2">
      <div class="card">
        <h3>60-30-10 Brand Color System</h3>
        <div class="row">
          <button id="genLightBtn" class="btn-outline btn-sm">Auto-Generate Light Kit from 10%</button>
          <button id="genDarkBtn" class="btn-outline btn-sm">Auto-Generate Dark Kit from 10%</button>
        </div>
        <div class="row">
          <div style="flex:1;"><label>60% Background</label><input type="color" id="d60" value="#f8fafc" /></div>
          <div style="flex:1;"><label>30% Primary / Text</label><input type="color" id="d30" value="#0f172a" /></div>
          <div style="flex:1;"><label>10% CTA Accent</label><input type="color" id="d10" value="#2563eb" /></div>
        </div>
        <label>Typography Pairing</label>
        <select id="dFont">
          <option value="Georgia, serif|system-ui, sans-serif">Editorial Authority (Georgia + System Sans)</option>
          <option value="'Trebuchet MS', sans-serif|system-ui, sans-serif">Modern Tech (Trebuchet + System Sans)</option>
          <option value="Impact, sans-serif|'Segoe UI', sans-serif">Bold Ad Poster (Impact + Segoe UI)</option>
        </select>

        <div id="wcagOut" style="margin-top:14px;"></div>

        <div class="row" style="margin-top:14px;">
          <button id="copyCssBtn" class="btn-outline">Copy CSS Variables</button>
          <button id="dlCardBtn">Download Brand Spec PNG</button>
        </div>
      </div>

      <div class="card">
        <h3>
          Live Visual Hierarchy
          <button id="squintBtn" class="btn-outline btn-sm">Toggle Squint Test</button>
        </h3>
        <div style="display:flex;height:22px;border-radius:8px;overflow:hidden;margin-bottom:14px;border:1px solid var(--border);">
          <div id="bar60" style="width:60%;"></div>
          <div id="bar30" style="width:30%;"></div>
          <div id="bar10" style="width:10%;"></div>
        </div>
        <div id="designMock" style="padding:28px;border-radius:12px;border:1px solid #334155;">
          <span id="mockTag" style="display:inline-block;font-size:0.75rem;font-weight:800;letter-spacing:0.08em;margin-bottom:8px;">FEATURED SERVICE</span>
          <h2 id="mockH" style="font-size:1.75rem;line-height:1.2;margin-bottom:10px;">Clear Visual Hierarchy Closes Clients</h2>
          <p id="mockP" style="margin-bottom:18px;opacity:0.88;">Toggle the Squint Test above. If the headline and CTA button still dominate when blurred, your hierarchy works.</p>
          <span id="mockBtn" style="display:inline-block;padding:11px 20px;border-radius:8px;font-weight:800;">Book a Free Audit →</span>
        </div>
      </div>
    </div>
  `;

  const badge = (label, ratio, target) => {
    const pass = ratio >= target;
    return `<div class="list-item"><span>${label}</span><span class="pill ${pass ? "pill-ok" : "pill-miss"}">${pass ? "PASS" : "FAIL"} (${ratio.toFixed(2)}:1 / ${target}:1)</span></div>`;
  };

  const update = () => {
    const c60 = root.querySelector("#d60").value;
    const c30 = root.querySelector("#d30").value;
    const c10 = root.querySelector("#d10").value;
    const [headF, bodyF] = root.querySelector("#dFont").value.split("|");
    const btnText = contrastRatio(c10, "#ffffff") >= contrastRatio(c10, "#000000") ? "#ffffff" : "#000000";

    root.querySelector("#bar60").style.background = c60;
    root.querySelector("#bar30").style.background = c30;
    root.querySelector("#bar10").style.background = c10;

    const mock = root.querySelector("#designMock");
    mock.style.background = c60;
    mock.style.color = c30;
    root.querySelector("#mockTag").style.color = c10;
    root.querySelector("#mockH").style.fontFamily = headF;
    root.querySelector("#mockP").style.fontFamily = bodyF;
    const btn = root.querySelector("#mockBtn");
    btn.style.background = c10;
    btn.style.color = btnText;

    root.querySelector("#wcagOut").innerHTML =
      badge("Body Text (60% vs 30%)", contrastRatio(c60, c30), 4.5) +
      badge("CTA Visibility (60% vs 10%)", contrastRatio(c60, c10), 3.0) +
      badge("CTA Label (10% vs Text)", contrastRatio(c10, btnText), 4.5);
  };

  root.querySelector("#genLightBtn").addEventListener("click", () => {
    const [h] = hexToHsl(root.querySelector("#d10").value);
    root.querySelector("#d60").value = hslToHex(h, 25, 97);
    root.querySelector("#d30").value = hslToHex(h, 35, 13);
    update();
    showToast("Generated Light 60-30-10 Kit");
  });

  root.querySelector("#genDarkBtn").addEventListener("click", () => {
    const [h] = hexToHsl(root.querySelector("#d10").value);
    root.querySelector("#d60").value = hslToHex(h, 32, 10);
    root.querySelector("#d30").value = hslToHex(h, 20, 96);
    update();
    showToast("Generated Dark 60-30-10 Kit");
  });

  root.querySelector("#squintBtn").addEventListener("click", () => {
    root.querySelector("#designMock").classList.toggle("squint-blur");
  });

  root.querySelector("#copyCssBtn").addEventListener("click", () => {
    const css = `:root {\n  --brand-bg-60: ${root.querySelector("#d60").value};\n  --brand-primary-30: ${root.querySelector("#d30").value};\n  --brand-accent-10: ${root.querySelector("#d10").value};\n}`;
    copyText(css, "CSS variables copied");
  });

  root.querySelector("#dlCardBtn").addEventListener("click", () => {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    const ctx = c.getContext("2d");
    const c60 = root.querySelector("#d60").value, c30 = root.querySelector("#d30").value, c10 = root.querySelector("#d10").value;
    ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 44px system-ui, sans-serif";
    ctx.fillText("BRAND COLOR SYSTEM (60-30-10)", 70, 95);
    [[c60, "60% DOMINANT", 70], [c30, "30% PRIMARY", 435], [c10, "10% ACCENT", 800]].forEach(([hex, lbl, x]) => {
      ctx.fillStyle = hex;
      ctx.beginPath(); ctx.roundRect(x, 150, 325, 320, 20); ctx.fill();
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#f8fafc"; ctx.font = "700 28px system-ui, sans-serif";
      ctx.fillText(lbl, x, 520);
      ctx.fillStyle = "#94a3b8"; ctx.font = "600 26px monospace";
      ctx.fillText(hex.toUpperCase(), x, 560);
    });
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = "brand-kit-60-30-10.png";
    a.click();
    showToast("Downloaded Brand Spec PNG");
  });

  ["d60", "d30", "d10", "dFont"].forEach((id) => root.querySelector(`#${id}`).addEventListener("input", update));
  update();
}


