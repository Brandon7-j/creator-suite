import { PRO_LUT_PRESETS, drawProGlowShape, applyGlobalPostFx } from "./proGlowPack.js?v=45";
import { safeLoad, safeSave, showToast } from "./safe.js?v=45";

export function mountCarouselGlowFx(workspace) {
  if (!workspace || workspace.querySelector("#carouselGlowFxBar")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const anchor = workspace.querySelector("#carouselCoachCard") || host.querySelector(".card");
  if (!anchor) return;

  let fx = safeLoad("carouselProGlowFx", {
    sunburst: false, bokeh: false, haze: false, kenyaWave: false,
    vignette: false, cmykSafe: false, lut: "none", glowColor: "#FFD700"
  });

  const bar = document.createElement("div");
  bar.className = "card";
  bar.id = "carouselGlowFxBar";
  bar.style.borderColor = "#f59e0b";
  bar.innerHTML = `
    <h3>✨ Carousel Pro Glow, Depth &amp; Lighting Studio</h3>
    <div class="row" style="margin-top:0;align-items:center;">
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.76rem;"><input type="checkbox" id="cfxSun" style="width:auto;" /> Sunburst Rays</label>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.76rem;"><input type="checkbox" id="cfxBokeh" style="width:auto;" /> Bokeh Lights</label>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.76rem;"><input type="checkbox" id="cfxHaze" style="width:auto;" /> Atmos Haze</label>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.76rem;"><input type="checkbox" id="cfxKenya" style="width:auto;" /> 🇰🇪 Flag Wave</label>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.76rem;"><input type="checkbox" id="cfxVig" style="width:auto;" /> Vignette</label>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.76rem;"><input type="checkbox" id="cfxCmyk" style="width:auto;" /> CMYK Check</label>
      <input type="color" id="cfxCol" value="#FFD700" style="width:36px;height:28px;" title="Glow Color" />
      <select id="cfxLut" style="width:170px;font-size:0.75rem;">
        ${Object.entries(PRO_LUT_PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}
      </select>
      <button id="cfxExportBtn" class="btn-sm" style="background:#f59e0b;color:#0f172a;">⬇ Export Slide + Glow FX</button>
    </div>
  `;
  anchor.parentNode.insertBefore(bar, anchor.nextSibling);

  // Restore saved toggles
  bar.querySelector("#cfxSun").checked = fx.sunburst;
  bar.querySelector("#cfxBokeh").checked = fx.bokeh;
  bar.querySelector("#cfxHaze").checked = fx.haze;
  bar.querySelector("#cfxKenya").checked = fx.kenyaWave;
  bar.querySelector("#cfxVig").checked = fx.vignette;
  bar.querySelector("#cfxCmyk").checked = fx.cmykSafe;
  bar.querySelector("#cfxCol").value = fx.glowColor || "#FFD700";
  bar.querySelector("#cfxLut").value = fx.lut || "none";

  // Dedicated non-destructive transparent FX overlay canvas positioned right over the live slide canvas
  function syncOverlayCanvas() {
    const base = host.querySelector("canvas:not(#carouselFxOverlay)");
    if (!base) return null;
    const parent = base.parentElement;
    if (parent && getComputedStyle(parent).position === "static") parent.style.position = "relative";

    let ov = parent.querySelector("#carouselFxOverlay");
    if (!ov) {
      ov = document.createElement("canvas");
      ov.id = "carouselFxOverlay";
      ov.style.cssText = "position:absolute;pointer-events:none;border-radius:inherit;";
      parent.appendChild(ov);
    }
    ov.width = base.width || 1080;
    ov.height = base.height || 1350;
    ov.style.left = `${base.offsetLeft}px`;
    ov.style.top = `${base.offsetTop}px`;
    ov.style.width = `${base.clientWidth}px`;
    ov.style.height = `${base.clientHeight}px`;
    return { base, ov };
  }

  function renderFxPass(targetCtx, W, H) {
    if (fx.sunburst) {
      targetCtx.save(); targetCtx.globalAlpha = 0.42; targetCtx.globalCompositeOperation = "screen";
      drawProGlowShape(targetCtx, { shape: "sunburst", x: 0, y: -H * 0.1, w: W, h: H * 0.72, fill: fx.glowColor });
      targetCtx.restore();
    }
    if (fx.bokeh) {
      targetCtx.save(); targetCtx.globalAlpha = 0.52; targetCtx.globalCompositeOperation = "screen";
      drawProGlowShape(targetCtx, { shape: "bokeh", x: 0, y: 0, w: W, h: H * 0.75, fill: fx.glowColor });
      targetCtx.restore();
    }
    if (fx.haze) {
      targetCtx.save(); targetCtx.globalAlpha = 0.36;
      drawProGlowShape(targetCtx, { shape: "atmos_haze", x: 0, y: H * 0.58, w: W, h: H * 0.42, fill: "#FFFFFF" });
      targetCtx.restore();
    }
    if (fx.kenyaWave) {
      drawProGlowShape(targetCtx, { shape: "kenya_wave", x: 0, y: H - Math.round(H * 0.085), w: W, h: Math.round(H * 0.085), fill: "#006837" });
    }
    applyGlobalPostFx(targetCtx, W, H, fx);
  }

  function repaint() {
    safeSave("carouselProGlowFx", fx);
    const pair = syncOverlayCanvas();
    if (!pair) return;
    const { ov } = pair;
    const ctx = ov.getContext("2d");
    ctx.clearRect(0, 0, ov.width, ov.height);
    renderFxPass(ctx, ov.width, ov.height);
  }

  const readAndPaint = () => {
    fx = {
      sunburst: bar.querySelector("#cfxSun").checked,
      bokeh: bar.querySelector("#cfxBokeh").checked,
      haze: bar.querySelector("#cfxHaze").checked,
      kenyaWave: bar.querySelector("#cfxKenya").checked,
      vignette: bar.querySelector("#cfxVig").checked,
      cmykSafe: bar.querySelector("#cfxCmyk").checked,
      glowColor: bar.querySelector("#cfxCol").value,
      lut: bar.querySelector("#cfxLut").value
    };
    repaint();
  };

  bar.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("change", readAndPaint);
    el.addEventListener("input", readAndPaint);
  });

  bar.querySelector("#cfxExportBtn").addEventListener("click", () => {
    const pair = syncOverlayCanvas();
    if (!pair) return;
    const { base } = pair;
    const out = document.createElement("canvas");
    out.width = base.width; out.height = base.height;
    const octx = out.getContext("2d");
    octx.drawImage(base, 0, 0);
    renderFxPass(octx, out.width, out.height);
    const a = document.createElement("a");
    a.href = out.toDataURL("image/png");
    a.download = `carousel-slide-pro-fx.png`;
    a.click();
    showToast("Exported slide PNG with Pro Glow & LUT effects baked in!");
  });

  window.addEventListener("resize", repaint);
  host.addEventListener("click", (e) => { if (!e.target.closest("#carouselGlowFxBar")) setTimeout(repaint, 120); });
  setTimeout(repaint, 250);
}
