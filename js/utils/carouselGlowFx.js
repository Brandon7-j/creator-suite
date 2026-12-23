import { bakeUniversalCanvasText } from "./universalCanvasText.js?v=54";
import { STAR_GLOW_50, PRO_LUT_PRESETS, findStarGlowById, drawProGlowShape, applyGlobalPostFx } from "./proGlowPack.js?v=54";
import { safeLoad, safeSave, showToast } from "./safe.js?v=54";

function buildOptionsHtml(noneLabel) {
  return `<option value="none">${noneLabel}</option>` + Object.values(STAR_GLOW_50).map((cat) =>
    `<optgroup label="${cat.group}">${cat.items.filter((i) => !i.isTextPreset).map((it) => `<option value="${it.id}">${it.label}</option>`).join("")}</optgroup>`
  ).join("");
}

export function mountCarouselGlowFx(workspace) {
  if (!workspace || workspace.querySelector("#carouselGlowFxBar")) return;
  const host = workspace.querySelector(".subpanel") || workspace;
  const anchor = workspace.querySelector("#carouselCoachCard") || host.querySelector(".card");
  if (!anchor) return;

  let fx = safeLoad("carouselStarGlowFx_v46", {
    style1: "none", style2: "none", lut: "none", vignette: false, cmykSafe: false
  });

  const bar = document.createElement("div");
  bar.className = "card";
  bar.id = "carouselGlowFxBar";
  bar.style.borderColor = "#f59e0b";
  bar.innerHTML = `
    <h3>✨ Carousel 50 Star &amp; Glow Styles <span class="pill pill-ok" style="font-size:0.7rem;">Max 2 Styles (Clean)</span></h3>
    <div class="row" style="margin-top:0;align-items:center;">
      <select id="cfxS1" style="flex:1.2;font-size:0.75rem;">${buildOptionsHtml("Primary Glow Style: None")}</select>
      <select id="cfxS2" style="flex:1.2;font-size:0.75rem;">${buildOptionsHtml("Accent Glint Style: None")}</select>
      <select id="cfxLut" style="flex:0.9;font-size:0.75rem;">${Object.entries(PRO_LUT_PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.75rem;"><input type="checkbox" id="cfxVig" style="width:auto;" /> Vignette</label>
      <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer;font-size:0.75rem;"><input type="checkbox" id="cfxCmyk" style="width:auto;" /> CMYK</label>
      <button id="cfxExportBtn" class="btn-sm" style="background:#f59e0b;color:#0f172a;">⬇ Export PNG</button>
    </div>
  `;
  anchor.parentNode.insertBefore(bar, anchor.nextSibling);

  bar.querySelector("#cfxS1").value = fx.style1 || "none";
  bar.querySelector("#cfxS2").value = fx.style2 || "none";
  bar.querySelector("#cfxLut").value = fx.lut || "none";
  bar.querySelector("#cfxVig").checked = Boolean(fx.vignette);
  bar.querySelector("#cfxCmyk").checked = Boolean(fx.cmykSafe);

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
    ov.width = base.width || 1080; ov.height = base.height || 1350;
    ov.style.left = `${base.offsetLeft}px`; ov.style.top = `${base.offsetTop}px`;
    ov.style.width = `${base.clientWidth}px`; ov.style.height = `${base.clientHeight}px`;
    return { base, ov };
  }

  function renderStyleId(targetCtx, id, W, H) {
    if (!id || id === "none") return;
    const spec = findStarGlowById(id);
    if (!spec) return;
    const sw = Math.round(W * spec.w), sh = Math.round(H * spec.h);
    const sx = Math.round((W - sw) / 2);
    const sy = id === "flag_ribbon_gloss" || id === "backlit_papercut" ? H - sh
      : id === "glitter_cascade" || id === "stadium_floodlight" || id === "aurora_borealis" ? 0
      : Math.round((H - sh) / 2);
    targetCtx.save();
    targetCtx.globalAlpha = Math.min(0.65, spec.op ?? 0.6);
    if (spec.blend && spec.blend !== "source-over") targetCtx.globalCompositeOperation = spec.blend;
    drawProGlowShape(targetCtx, { shape: id, x: sx, y: sy, w: sw, h: sh, fill: spec.fill });
    targetCtx.restore();
  }

  function renderFxPass(targetCtx, W, H) {
    renderStyleId(targetCtx, fx.style1, W, H);
    renderStyleId(targetCtx, fx.style2, W, H);
    applyGlobalPostFx(targetCtx, W, H, fx);
  }

  function repaint() {
    safeSave("carouselStarGlowFx_v46", fx);
    const pair = syncOverlayCanvas();
    if (!pair) return;
    const ctx = pair.ov.getContext("2d");
    ctx.clearRect(0, 0, pair.ov.width, pair.ov.height);
    renderFxPass(ctx, pair.ov.width, pair.ov.height);
  }

  bar.querySelectorAll("input, select").forEach((el) => {
    el.addEventListener("change", () => {
      fx = {
        style1: bar.querySelector("#cfxS1").value,
        style2: bar.querySelector("#cfxS2").value,
        lut: bar.querySelector("#cfxLut").value,
        vignette: bar.querySelector("#cfxVig").checked,
        cmykSafe: bar.querySelector("#cfxCmyk").checked
      };
      repaint();
    });
  });

  bar.querySelector("#cfxExportBtn").addEventListener("click", () => {
    const pair = syncOverlayCanvas();
    if (!pair) return;
    const out = document.createElement("canvas");
    out.width = pair.base.width; out.height = pair.base.height;
    const octx = out.getContext("2d");
    octx.drawImage(pair.base, 0, 0);
    renderFxPass(octx, out.width, out.height);
    const activeThumb = host.querySelector(".slide-thumb.active, [data-slide-idx].active");
    const sKey = activeThumb ? `slide_${activeThumb.dataset.slideIdx || activeThumb.textContent.trim()}` : "slide_1";
    bakeUniversalCanvasText("carousel_utx_v51", octx, out.width, out.height, sKey);
    const a = document.createElement("a");
    a.href = out.toDataURL("image/png"); a.download = "carousel-slide-glow.png"; a.click();
    showToast("Exported slide PNG with your Star & Glow styles!");
  });

  window.addEventListener("resize", repaint);
  host.addEventListener("click", (e) => { if (!e.target.closest("#carouselGlowFxBar")) setTimeout(repaint, 120); });
  setTimeout(repaint, 250);
}








