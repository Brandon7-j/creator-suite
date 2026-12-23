import { generateQrDataUrl } from "./designTemplates.js?v=54";

export const MPESA_THEMES = {
  safaricom: { name: "Safaricom Green", primary: "#00A651", dark: "#006837", accent: "#E31E24", tint: "#F0FDF4" },
  equity:    { name: "Equity Red",      primary: "#991B1B", dark: "#5C0F14", accent: "#F59E0B", tint: "#FEF2F2" },
  kcb_blue:  { name: "KCB Blue",        primary: "#004B87", dark: "#002B54", accent: "#84CC16", tint: "#EFF6FF" },
  kcb:       { name: "KCB Emerald",     primary: "#006837", dark: "#052E16", accent: "#84CC16", tint: "#F0FDF4" },
  airtel:    { name: "Airtel Red",      primary: "#ED1C24", dark: "#8B0000", accent: "#111827", tint: "#FEF2F2" },
  coop:      { name: "Co-op Green",     primary: "#046307", dark: "#023B04", accent: "#FACC15", tint: "#ECFDF5" },
  ncba:      { name: "NCBA Navy Blue",  primary: "#0B1F3A", dark: "#061224", accent: "#38BDF8", tint: "#EFF6FF" },
  absa:      { name: "Absa Crimson",    primary: "#AF144B", dark: "#6D0B2D", accent: "#F97316", tint: "#FFF1F2" }
};

export const MPESA_STYLES = {
  classic: "Classic Band (Official Header)",
  bold:    "Bold Color (Full-Bleed Brand)",
  modern:  "Modern Card (Soft Pill & Tint)",
  minimal: "Minimal (Ink-Saver Clean Print)"
};

export const MPESA_TYPES = {
  till: {
    title: "LIPA NA M-PESA",
    sub: "BUY GOODS AND SERVICES",
    numLabel: "TILL NUMBER",
    accLabel: "",
    defNum: "418433",
    defAcc: "",
    steps: "1. M-Pesa → 2. Lipa na M-Pesa → 3. Buy Goods → 4. Enter Till → 5. Amount & PIN",
    crossNet: "Other Networks: Airtel Money *222#  •  T-Kash *160# (Pay Till)"
  },
  paybill: {
    title: "LIPA NA M-PESA",
    sub: "PAYBILL NUMBER",
    numLabel: "BUSINESS NO.",
    accLabel: "ACCOUNT NO.",
    defNum: "522533",
    defAcc: "INVOICE 01",
    steps: "1. M-Pesa → 2. Lipa na M-Pesa → 3. Paybill → 4. Business & Account No. → 5. PIN",
    crossNet: "Other Networks: Airtel Money *222#  •  T-Kash *160# (Paybill)"
  },
  pochi: {
    title: "POCHI LA BIASHARA",
    sub: "LIPA KWA POCHI LA BIASHARA",
    numLabel: "BUSINESS PHONE NO.",
    accLabel: "",
    defNum: "0742790442",
    defAcc: "",
    steps: "1. M-Pesa → 2. Lipa na M-Pesa → 3. Pochi la Biashara → 4. Phone No. → 5. PIN",
    crossNet: "Fast Direct Business Wallet  •  Instant M-Pesa SMS Receipt"
  },
  agent: {
    title: "M-PESA AGENT",
    sub: "DEPOSIT • WITHDRAW • FLOAT",
    numLabel: "AGENT NUMBER",
    accLabel: "STORE NUMBER",
    defNum: "458920",
    defAcc: "901122",
    steps: "1. M-Pesa → 2. Withdraw Cash → 3. From Agent → 4. Agent & Store No. → 5. PIN",
    crossNet: "Carry Original National ID for Withdrawals  •  Cash & Float Ready"
  },
  send_money: {
    title: "M-PESA SEND MONEY",
    sub: "DIRECT MOBILE TRANSFER",
    numLabel: "PHONE NUMBER",
    accLabel: "",
    defNum: "0700000000",
    defAcc: "",
    steps: "1. M-Pesa → 2. Send Money → 3. Enter Phone Number → 4. Confirm Name → 5. PIN",
    crossNet: "Other Networks: Airtel Money *222#  •  Confirm Name Before PIN"
  }
};

const assetCache = new Map();

function getCachedImg(src, onReady) {
  if (!src) return null;
  if (assetCache.has(src)) return assetCache.get(src);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => { assetCache.set(src, img); onReady?.(); };
  img.src = src;
  return null;
}

function getCachedQrImg(payload, darkHex, onReady) {
  const key = `qr|${payload}|${darkHex}`;
  if (assetCache.has(key)) return assetCache.get(key);
  const url = generateQrDataUrl(payload, darkHex, "#FFFFFF");
  const img = new Image();
  img.onload = () => { assetCache.set(key, img); onReady?.(); };
  img.src = url;
  return null;
}

export function normalizeKePhone(raw) {
  const d = String(raw || "").replace(/[^\d]/g, "");
  if (!d) return "";
  if (d.startsWith("254") && d.length >= 12) return d;
  if (d.startsWith("0") && d.length >= 10) return "254" + d.slice(1);
  if ((d.startsWith("7") || d.startsWith("1")) && d.length >= 9) return "254" + d;
  return d;
}

function hexToRgb(hex) {
  const h = /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#00A651";
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
function shadeHex(hex, factor) {
  const [r, g, b] = hexToRgb(hex);
  const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r * factor)}${c(g * factor)}${c(b * factor)}`;
}
function tintHex(hex, mix = 0.90) {
  const [r, g, b] = hexToRgb(hex);
  const c = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r + (255 - r) * mix)}${c(g + (255 - g) * mix)}${c(b + (255 - b) * mix)}`;
}

function resolveTheme(el) {
  if (el.mpesaUseCustomColor && /^#[0-9a-f]{6}$/i.test(el.mpesaCustomColor || "")) {
    const p = el.mpesaCustomColor;
    return { name: "Custom Brand", primary: p, dark: shadeHex(p, 0.62), accent: "#E31E24", tint: tintHex(p, 0.91) };
  }
  return MPESA_THEMES[el.mpesaTheme] || MPESA_THEMES.safaricom;
}

function formatCase(text, upper = true) {
  const s = String(text || "");
  return upper ? s.toUpperCase() : s;
}

function fitText(ctx, text, maxW, maxPx, minPx, weight, fontFam) {
  let sz = Math.max(minPx, Math.round(maxPx));
  const str = String(text || "");
  while (sz > minPx) {
    ctx.font = `${weight} ${sz}px "${fontFam}", Montserrat, Arial, sans-serif`;
    if (ctx.measureText(str).width <= maxW) break;
    sz -= 1;
  }
  ctx.font = `${weight} ${sz}px "${fontFam}", Montserrat, Arial, sans-serif`;
  return sz;
}

// Dynamic Auto-Scaling Divided Digit Boxes (handles 5, 6, 7, 10+ digits OR blank write-in boxes)
function drawDigitRow(ctx, value, x, y, w, h, opts) {
  const { divided, blankCount, borderColor, fillColor, textColor } = opts;
  const chars = blankCount > 0
    ? Array.from({ length: blankCount }, () => "")
    : String(value || "").replace(/\s+/g, "").split("");

  if (divided && chars.length > 0 && chars.length <= 14) {
    const n = chars.length;
    const gap = Math.max(3, Math.min(12, Math.round(w / (n * 7))));
    const rawBoxW = (w - gap * (n - 1)) / n;
    const boxW = Math.min(rawBoxW, h * 1.02);
    const totalW = boxW * n + gap * (n - 1);
    const startX = x + (w - totalW) / 2;
    const r = Math.min(10, Math.round(Math.min(boxW, h) * 0.18));
    const fSize = Math.max(11, Math.min(Math.round(h * 0.68), Math.round(boxW * 0.78)));

    for (let i = 0; i < n; i++) {
      const bx = startX + i * (boxW + gap);
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = Math.max(2, Math.round(Math.min(boxW, h) * 0.055));
      ctx.beginPath();
      ctx.roundRect(bx, y, boxW, h, r);
      ctx.fill();
      ctx.stroke();

      if (chars[i]) {
        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        ctx.font = `900 ${fSize}px "Anton", "Montserrat", Arial, sans-serif`;
        ctx.fillText(chars[i], bx + boxW / 2, y + h * 0.74);
      }
    }
    return;
  }

  // Unified Pill Box (when Divided Digit Boxes is toggled OFF)
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(2, Math.round(h * 0.05));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(14, h * 0.24));
  ctx.fill();
  ctx.stroke();

  if (blankCount > 0) return;
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  fitText(ctx, value, w - 18, h * 0.64, 12, 900, "Anton");
  ctx.fillText(value, x + w / 2, y + h * 0.74);
}

function drawDualLogos(ctx, el, leftX, rightX, centerY, maxH, onReady) {
  const logoSize = Math.min(maxH, Math.max(22, Number(el.mpesaLogoSize) || 56));
  const drawOne = (src, cx) => {
    const img = getCachedImg(src, onReady);
    if (!img || !img.naturalWidth) return;
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    let dw = logoSize, dh = logoSize;
    if (ratio > 1) dh = dw / ratio; else dw = dh * ratio;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.beginPath();
    ctx.roundRect(cx - dw / 2 - 4, centerY - dh / 2 - 4, dw + 8, dh + 8, 8);
    ctx.fill();
    ctx.drawImage(img, cx - dw / 2, centerY - dh / 2, dw, dh);
    ctx.restore();
  };
  if (el.mpesaLogo1) drawOne(el.mpesaLogo1, leftX + logoSize / 2);
  if (el.mpesaLogo2) drawOne(el.mpesaLogo2, rightX - logoSize / 2);
}

export function drawMpesaCardLayer(ctx, el, onReady) {
  const x = el.x, y = el.y, w = Math.max(140, el.w), h = Math.max(100, el.h);
  const tSpec = MPESA_TYPES[el.mpesaType] || MPESA_TYPES.till;
  const theme = resolveTheme(el);
  const style = el.mpesaStyle || "classic";
  const upper = el.mpesaUpperCase !== false;
  const divided = el.mpesaDividedBoxes !== false;
  const blankAcc = Boolean(el.mpesaBlankAccBoxes);
  const blankAccCount = Math.max(4, Math.min(12, Number(el.mpesaBlankAccCount) || 7));
  const showSteps = Boolean(el.mpesaShowSteps);
  const showCrossNet = Boolean(el.mpesaCrossNet);
  const showQr = el.mpesaShowQr !== false;
  const waDigits = normalizeKePhone(el.mpesaWaPhone || "");
  const showWaQr = Boolean(el.mpesaShowWaQr && waDigits);

  const title = formatCase(el.mpesaTitle || tSpec.title, upper);
  const subText = el.mpesaHideSub ? "" : formatCase(el.mpesaSub !== undefined && el.mpesaSub !== "" ? el.mpesaSub : tSpec.sub, upper);
  const subScale = Math.max(0.6, Math.min(1.8, Number(el.mpesaSubScale) || 1));
  const numVal = el.mpesaNumber || tSpec.defNum;
  const accVal = el.mpesaAccount || tSpec.defAcc;
  const merchant = formatCase(el.mpesaMerchant || "Ochieng's Shop", upper);
  const confirmName = formatCase(el.mpesaConfirmName || "", upper);
  const footer = formatCase(el.mpesaFooter || "Fast • Cashless • Instant Confirmation", upper);
  const hasAcc = Boolean(tSpec.accLabel);

  const isBold = style === "bold";
  const isMinimal = style === "minimal";
  const isModern = style === "modern";
  const r = isMinimal ? 12 : Math.min(28, Math.round(Math.min(w, h) * 0.065));

  const cardBg = isBold ? theme.primary : "#FFFFFF";
  const bodyText = isBold ? "#FFFFFF" : "#0F172A";
  const labelText = isBold ? "#FEF08A" : theme.dark;
  const boxFill = isBold ? "#FFFFFF" : isMinimal ? "#FFFFFF" : theme.tint;
  const boxBorder = isBold ? "#FFFFFF" : isMinimal ? "#111827" : theme.primary;

  ctx.save();
  ctx.fillStyle = cardBg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  ctx.save();
  ctx.clip();

  const aspect = w / h;

  if (aspect >= 1.32) {
    // ================= HORIZONTAL / LANDSCAPE BANNER MODE =================
    const leftW = Math.round(w * 0.30);
    const qrCount = (showQr ? 1 : 0) + (showWaQr ? 1 : 0);
    const rightW = qrCount > 0 ? Math.min(Math.round(w * (qrCount === 2 ? 0.28 : 0.19)), Math.round(h * (qrCount === 2 ? 1.1 : 0.78))) : 0;
    const midX = x + leftW + 14;
    const midW = Math.max(80, w - leftW - rightW - 26);

    // Left Brand Panel
    ctx.fillStyle = isMinimal ? "#F8FAFC" : isBold ? theme.dark : theme.primary;
    ctx.fillRect(x, y, leftW, h);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x + leftW - 7, y, 7, h);

    if (el.mpesaLogo1 || el.mpesaLogo2) {
      drawDualLogos(ctx, el, x + 10, x + leftW - 14, y + Math.round(h * 0.18), Math.round(h * 0.24), onReady);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = isMinimal ? theme.primary : "#FFFFFF";
    const titleY = (el.mpesaLogo1 || el.mpesaLogo2) ? y + h * 0.45 : y + h * 0.34;
    fitText(ctx, title, leftW - 22, h * 0.16, 11, 900, "Montserrat");
    ctx.fillText(title, x + leftW / 2 - 3, titleY);

    ctx.fillStyle = isMinimal ? "#475569" : "#DCFCE7";
    fitText(ctx, formatCase(tSpec.sub, upper), leftW - 22, h * 0.085, 8, 800, "Montserrat");
    ctx.fillText(formatCase(tSpec.sub, upper), x + leftW / 2 - 3, titleY + h * 0.14);

    ctx.fillStyle = isMinimal ? "#0F172A" : "#FEF08A";
    fitText(ctx, merchant, leftW - 22, h * 0.11, 9, 900, "Montserrat");
    ctx.fillText(merchant, x + leftW / 2 - 3, y + h * 0.78);

    if (footer) {
      ctx.fillStyle = isMinimal ? "#64748B" : "#E2E8F0";
      fitText(ctx, footer, leftW - 20, h * 0.068, 7, 700, "Inter");
      ctx.fillText(footer, x + leftW / 2 - 3, y + h * 0.91);
    }

    // Middle Column: Numbers + Confirm Name + Steps/CrossNet
    let cy = y + Math.max(10, Math.round(h * 0.07));
    const numH = Math.round(h * (hasAcc ? 0.26 : 0.36));

    ctx.textAlign = "center";
    ctx.fillStyle = labelText;
    const lblSz = fitText(ctx, formatCase(tSpec.numLabel, upper), midW, h * 0.085, 9, 800, "Oswald");
    ctx.fillText(formatCase(tSpec.numLabel, upper), midX + midW / 2, cy + lblSz);
    cy += lblSz + 6;

    drawDigitRow(ctx, numVal, midX, cy, midW, numH, {
      divided, blankCount: 0, borderColor: boxBorder, fillColor: boxFill, textColor: "#0F172A"
    });
    cy += numH + Math.max(8, Math.round(h * 0.04));

    if (hasAcc) {
      const accH = Math.round(h * 0.21);
      ctx.fillStyle = labelText;
      const aSz = fitText(ctx, formatCase(tSpec.accLabel, upper) + (blankAcc ? " (WRITE IN)" : ""), midW, h * 0.075, 8, 800, "Oswald");
      ctx.fillText(formatCase(tSpec.accLabel, upper) + (blankAcc ? " (WRITE IN)" : ""), midX + midW / 2, cy + aSz);
      cy += aSz + 5;

      drawDigitRow(ctx, accVal, midX, cy, midW, accH, {
        divided: divided || blankAcc,
        blankCount: blankAcc ? blankAccCount : 0,
        borderColor: isBold ? "#FEF08A" : theme.dark,
        fillColor: "#FFFFFF",
        textColor: "#0F172A"
      });
      cy += accH + Math.max(6, Math.round(h * 0.03));
    }

    if (confirmName) {
      const ch = Math.max(22, Math.round(h * 0.11));
      ctx.fillStyle = isBold ? "rgba(0,0,0,0.28)" : theme.tint;
      ctx.beginPath(); ctx.roundRect(midX, cy, midW, ch, 8); ctx.fill();
      ctx.fillStyle = isBold ? "#FEF08A" : theme.dark;
      const line = `NAME TO CONFIRM: ${confirmName}`;
      fitText(ctx, line, midW - 14, ch * 0.56, 8, 900, "Montserrat");
      ctx.fillText(line, midX + midW / 2, cy + ch * 0.70);
      cy += ch + 5;
    }

    if (showSteps && cy < y + h - 18) {
      ctx.fillStyle = bodyText;
      const sSz = fitText(ctx, tSpec.steps, midW, h * 0.062, 8, 700, "Inter");
      ctx.fillText(tSpec.steps, midX + midW / 2, cy + sSz);
      cy += sSz + 4;
    }
    if (showCrossNet && cy < y + h - 10) {
      ctx.fillStyle = isBold ? "#DCFCE7" : theme.accent;
      const cSz = fitText(ctx, tSpec.crossNet, midW, h * 0.058, 7, 800, "Inter");
      ctx.fillText(tSpec.crossNet, midX + midW / 2, cy + cSz);
    }

    // Right QR Panel (Supports Scan-to-Pay QR + WhatsApp Confirmation QR side-by-side or stacked)
    if (qrCount > 0 && rightW >= 42) {
      const qx = x + w - rightW - 8;
      const slotH = qrCount === 2 ? Math.round((h - 26) / 2) : h - 20;
      const qSize = Math.min(rightW - 10, slotH - 18);
      let qy = y + 10;

      const drawQrBlock = (imgObj, caption) => {
        if (!imgObj || qSize < 30) return;
        const bx = qx + Math.round((rightW - qSize) / 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(bx - 4, qy - 2, qSize + 8, qSize + 18, 8); ctx.fill();
        ctx.drawImage(imgObj, bx, qy, qSize, qSize);
        ctx.fillStyle = theme.dark;
        ctx.textAlign = "center";
        fitText(ctx, caption, qSize + 6, 10, 7, 900, "Montserrat");
        ctx.fillText(caption, bx + qSize / 2, qy + qSize + 12);
        qy += slotH + 6;
      };

      if (showQr) {
        const payQr = el.mpesaCustomQr
          ? getCachedImg(el.mpesaCustomQr, onReady)
          : getCachedQrImg(`${title}: ${numVal}${hasAcc ? " ACC:" + accVal : ""} | ${confirmName || merchant}`, theme.dark, onReady);
        drawQrBlock(payQr, "SCAN TO PAY");
      }
      if (showWaQr) {
        const waMsg = encodeURIComponent(`Hello ${merchant}, here is my M-Pesa confirmation SMS for ${tSpec.numLabel} ${numVal}.`);
        const waQr = getCachedQrImg(`https://wa.me/${waDigits}?text=${waMsg}`, "#15803D", onReady);
        drawQrBlock(waQr, "WHATSAPP SMS");
      }
    }
  } else {
    // ================= VERTICAL / PORTRAIT / SQUARE CARD MODE =================
    const padX = Math.max(12, Math.round(w * 0.065));
    const innerW = w - padX * 2;
    const headH = Math.round(h * (isMinimal ? 0.16 : 0.195));
    const footH = Math.round(h * 0.072);

    // Header Area (varies by Style Theme: Classic Band, Bold Color, Modern Card, Minimal)
    if (style === "classic") {
      ctx.fillStyle = theme.primary;
      ctx.fillRect(x, y, w, headH);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(x, y + headH - Math.max(5, Math.round(h * 0.012)), w, Math.max(5, Math.round(h * 0.012)));
    } else if (style === "modern") {
      ctx.fillStyle = theme.primary;
      ctx.beginPath();
      ctx.roundRect(x + padX, y + Math.round(h * 0.025), innerW, headH - Math.round(h * 0.03), 18);
      ctx.fill();
    } else if (style === "bold") {
      ctx.fillStyle = theme.dark;
      ctx.fillRect(x, y, w, headH);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(x, y + headH - 6, w, 6);
    } else if (style === "minimal") {
      ctx.fillStyle = theme.primary;
      ctx.fillRect(x + padX, y + headH - 4, innerW, 4);
    }

    // Dual Logos inside Header (Left = Shop Logo, Right = Partner/Bank Logo)
    const hasLogos = Boolean(el.mpesaLogo1 || el.mpesaLogo2);
    if (hasLogos) {
      drawDualLogos(ctx, el, x + padX, x + w - padX, y + headH / 2, Math.round(headH * 0.68), onReady);
    }

    const titleAvailW = hasLogos ? Math.max(100, innerW - (Number(el.mpesaLogoSize) || 56) * 2 - 24) : innerW - 12;
    ctx.textAlign = "center";
    ctx.fillStyle = isMinimal ? theme.primary : "#FFFFFF";
    fitText(ctx, title, titleAvailW, headH * 0.42, 13, 900, "Montserrat");
    ctx.fillText(title, x + w / 2, y + headH * 0.50);

    ctx.fillStyle = isMinimal ? "#475569" : "#DCFCE7";
    fitText(ctx, formatCase(tSpec.sub, upper), titleAvailW, headH * 0.18, 9, 800, "Montserrat");
    ctx.fillText(formatCase(tSpec.sub, upper), x + w / 2, y + headH * 0.78);

    // Body Vertical Flow
    let cy = y + headH + Math.max(10, Math.round(h * 0.028));
    const bottomLimit = y + h - footH - 8;

    // 1. Primary Number Label + Divided Auto-Scaling Digit Boxes
    ctx.fillStyle = labelText;
    const nLblSz = fitText(ctx, formatCase(tSpec.numLabel, upper), innerW, h * 0.034, 10, 800, "Oswald");
    ctx.fillText(formatCase(tSpec.numLabel, upper), x + w / 2, cy + nLblSz);
    cy += nLblSz + Math.max(6, Math.round(h * 0.01));

    const numH = Math.round(h * (hasAcc ? 0.115 : 0.135));
    drawDigitRow(ctx, numVal, x + padX, cy, innerW, numH, {
      divided, blankCount: 0, borderColor: boxBorder, fillColor: boxFill, textColor: "#0F172A"
    });
    cy += numH + Math.max(10, Math.round(h * 0.022));

    // 2. Account / Store Number (with Blank Write-In Boxes support!)
    if (hasAcc) {
      ctx.fillStyle = labelText;
      const accLbl = formatCase(tSpec.accLabel, upper) + (blankAcc ? " (WRITE IN)" : "");
      const aLblSz = fitText(ctx, accLbl, innerW, h * 0.030, 9, 800, "Oswald");
      ctx.fillText(accLbl, x + w / 2, cy + aLblSz);
      cy += aLblSz + Math.max(5, Math.round(h * 0.008));

      const accH = Math.round(h * 0.095);
      drawDigitRow(ctx, accVal, x + padX, cy, innerW, accH, {
        divided: divided || blankAcc,
        blankCount: blankAcc ? blankAccCount : 0,
        borderColor: isBold ? "#FEF08A" : theme.dark,
        fillColor: "#FFFFFF",
        textColor: "#0F172A"
      });
      cy += accH + Math.max(10, Math.round(h * 0.02));
    }

    // 3. Auto-Fitting Business / Merchant Name
    ctx.fillStyle = isBold ? "#FFFFFF" : theme.dark;
    const mSz = fitText(ctx, merchant, innerW, h * 0.044, 12, 900, "Montserrat");
    ctx.fillText(merchant, x + w / 2, cy + mSz);
    cy += mSz + Math.max(8, Math.round(h * 0.016));

    // 4. "Name to Confirm" Verification Pill
    if (confirmName) {
      const pillH = Math.max(28, Math.round(h * 0.052));
      ctx.fillStyle = isBold ? "rgba(0,0,0,0.32)" : theme.tint;
      ctx.strokeStyle = isBold ? "#FEF08A" : theme.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x + padX, cy, innerW, pillH, Math.round(pillH / 2));
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = isBold ? "#FEF08A" : theme.dark;
      const cLine = `✔ NAME TO CONFIRM: ${confirmName}`;
      fitText(ctx, cLine, innerW - 22, pillH * 0.48, 9, 900, "Montserrat");
      ctx.fillText(cLine, x + w / 2, cy + pillH * 0.67);
      cy += pillH + Math.max(8, Math.round(h * 0.016));
    }

    // Reserve space at bottom for Steps & Cross-Network USSD
    let reservedBottom = 0;
    if (showSteps) reservedBottom += Math.max(22, Math.round(h * 0.036));
    if (showCrossNet) reservedBottom += Math.max(22, Math.round(h * 0.036));

    // 5. QR Zone (Scan-to-Pay QR &/or WhatsApp Confirmation SMS QR)
    const qrCount = (showQr ? 1 : 0) + (showWaQr ? 1 : 0);
    const availQrH = (bottomLimit - reservedBottom) - cy - 6;
    if (qrCount > 0 && availQrH >= 52) {
      const maxQrW = qrCount === 2 ? Math.round((innerW - 24) / 2) : Math.round(innerW * 0.48);
      const qSize = Math.min(availQrH - 22, maxQrW, Math.round(h * 0.24));
      if (qSize >= 42) {
        const drawCenteredQr = (imgObj, cxPos, caption, badgeCol) => {
          if (!imgObj) return;
          const qy = cy + Math.max(0, Math.round((availQrH - (qSize + 20)) / 2));
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath(); ctx.roundRect(cxPos - qSize / 2 - 6, qy - 4, qSize + 12, qSize + 24, 10); ctx.fill();
          ctx.drawImage(imgObj, cxPos - qSize / 2, qy, qSize, qSize);
          ctx.fillStyle = badgeCol;
          ctx.textAlign = "center";
          fitText(ctx, caption, qSize + 8, 12, 8, 900, "Montserrat");
          ctx.fillText(caption, cxPos, qy + qSize + 15);
        };

        if (qrCount === 2) {
          const payQr = el.mpesaCustomQr
            ? getCachedImg(el.mpesaCustomQr, onReady)
            : getCachedQrImg(`${title}: ${numVal}${hasAcc ? " ACC:" + accVal : ""} | ${confirmName || merchant}`, theme.dark, onReady);
          const waMsg = encodeURIComponent(`Hello ${merchant}, here is my M-Pesa confirmation SMS for ${tSpec.numLabel} ${numVal}.`);
          const waQr = getCachedQrImg(`https://wa.me/${waDigits}?text=${waMsg}`, "#15803D", onReady);
          drawCenteredQr(payQr, x + padX + innerW * 0.26, "SCAN TO PAY", theme.dark);
          drawCenteredQr(waQr, x + padX + innerW * 0.74, "WHATSAPP SMS", "#15803D");
        } else if (showQr) {
          const payQr = el.mpesaCustomQr
            ? getCachedImg(el.mpesaCustomQr, onReady)
            : getCachedQrImg(`${title}: ${numVal}${hasAcc ? " ACC:" + accVal : ""} | ${confirmName || merchant}`, theme.dark, onReady);
          drawCenteredQr(payQr, x + w / 2, "SCAN TO PAY", theme.dark);
        } else if (showWaQr) {
          const waMsg = encodeURIComponent(`Hello ${merchant}, here is my M-Pesa confirmation SMS for ${tSpec.numLabel} ${numVal}.`);
          const waQr = getCachedQrImg(`https://wa.me/${waDigits}?text=${waMsg}`, "#15803D", onReady);
          drawCenteredQr(waQr, x + w / 2, "SEND M-PESA SMS", "#15803D");
        }
      }
    }

    // 6. Toggleable "How to Pay" Step-by-Step Guide & Cross-Network USSD Prompts
    let infoY = bottomLimit - reservedBottom + 14;
    if (showSteps) {
      ctx.fillStyle = bodyText;
      ctx.textAlign = "center";
      const sSz = fitText(ctx, tSpec.steps, innerW, h * 0.020, 8, 700, "Inter");
      ctx.fillText(tSpec.steps, x + w / 2, infoY);
      infoY += sSz + 10;
    }
    if (showCrossNet) {
      ctx.fillStyle = isBold ? "#FEF08A" : theme.accent;
      ctx.textAlign = "center";
      fitText(ctx, tSpec.crossNet, innerW, h * 0.019, 8, 800, "Montserrat");
      ctx.fillText(tSpec.crossNet, x + w / 2, infoY);
    }

    // 7. Custom Footer / Call-to-Action Line
    ctx.fillStyle = isMinimal ? "#F1F5F9" : theme.dark;
    ctx.fillRect(x, y + h - footH, w, footH);
    ctx.fillStyle = isMinimal ? "#0F172A" : "#FFFFFF";
    ctx.textAlign = "center";
    fitText(ctx, footer, innerW, footH * 0.42, 9, 800, "Montserrat");
    ctx.fillText(footer, x + w / 2, y + h - footH * 0.34);
  }

  ctx.restore();

  // Outer Border Stroke
  ctx.strokeStyle = isBold ? theme.dark : isMinimal ? "#0F172A" : theme.primary;
  ctx.lineWidth = Math.max(3, Math.round(Math.min(w, h) * 0.009));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  ctx.restore();
}















