import { generateQrDataUrl } from "./designTemplates.js?v=38";

export const MPESA_THEMES = {
  safaricom: { name: "Safaricom Green", primary: "#00A651", dark: "#006837", accent: "#E31E24", tint: "#F0FDF4" },
  kcb:       { name: "KCB Emerald",     primary: "#006837", dark: "#052E16", accent: "#84CC16", tint: "#F0FDF4" },
  equity:    { name: "Equity Maroon",   primary: "#8C1D40", dark: "#581028", accent: "#F59E0B", tint: "#FFF1F2" },
  coop:      { name: "Co-op Deep Green",primary: "#046307", dark: "#023B04", accent: "#FACC15", tint: "#ECFDF5" },
  ncba:      { name: "NCBA Navy Blue",  primary: "#0B1F3A", dark: "#061224", accent: "#38BDF8", tint: "#EFF6FF" },
  absa:      { name: "Absa Crimson",    primary: "#AF144B", dark: "#6D0B2D", accent: "#F97316", tint: "#FFF1F2" }
};

export const MPESA_TYPES = {
  till:    { title: "LIPA NA M-PESA", sub: "BUY GOODS AND SERVICES", numLabel: "TILL NUMBER",     accLabel: "",               defNum: "123 456",    defAcc: "" },
  paybill: { title: "LIPA NA M-PESA", sub: "PAYBILL NUMBER",         numLabel: "BUSINESS NO.",    accLabel: "ACCOUNT NO.",    defNum: "522 533",    defAcc: "YOUR SHOP" },
  pochi:   { title: "POCHI LA BIASHARA", sub: "SEND MONEY TO BUSINESS", numLabel: "PHONE NUMBER", accLabel: "",               defNum: "0700 000 000", defAcc: "" },
  agent:   { title: "M-PESA AGENT",   sub: "DEPOSIT • WITHDRAW • FLOAT", numLabel: "AGENT NUMBER", accLabel: "STORE NUMBER",  defNum: "458 920",    defAcc: "901 122" }
};

const qrCache = new Map();

function getCachedQrImg(payload, darkHex, onReady) {
  const key = `${payload}\vert{}${darkHex}`;
  if (qrCache.has(key)) return qrCache.get(key);
  const url = generateQrDataUrl(payload, darkHex, "#FFFFFF");
  const img = new Image();
  img.onload = () => { qrCache.set(key, img); onReady?.(); };
  img.src = url;
  return null;
}

function fitText(ctx, text, maxW, maxPx, minPx, weight, fontFam) {
  let sz = Math.max(minPx, Math.round(maxPx));
  const str = String(text || "");
  while (sz > minPx) {
    ctx.font = `${weight}${sz}px "${fontFam}", Montserrat, Arial, sans-serif`; if (ctx.measureText(str).width <= maxW) break; sz -= 2; } ctx.font = `${weight} ${sz}px "${fontFam}", Montserrat, Arial, sans-serif`;
  return sz;
}

export function drawMpesaCardLayer(ctx, el, onQrReady) {
  const x = el.x, y = el.y, w = Math.max(120, el.w), h = Math.max(90, el.h);
  const tSpec = MPESA_TYPES[el.mpesaType] || MPESA_TYPES.till;
  const theme = MPESA_THEMES[el.mpesaTheme] || MPESA_THEMES.safaricom;
  const r = Math.min(28, Math.round(Math.min(w, h) * 0.08));
  const title = (el.mpesaTitle || tSpec.title).toUpperCase();
  const numVal = el.mpesaNumber || tSpec.defNum;
  const accVal = el.mpesaAccount || tSpec.defAcc;
  const merchant = (el.mpesaMerchant || "OCHIENG'S SHOP").toUpperCase();
  const footer = (el.mpesaFooter || "FAST • CASHLESS • INSTANT").toUpperCase();
  const hasAcc = Boolean(tSpec.accLabel);
  const showQr = el.mpesaShowQr !== false;

  ctx.save();

  // Outer card background + crisp theme border
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.save();
  ctx.clip();

  const aspect = w / h;

  if (aspect >= 1.35) {
    // --- HORIZONTAL / WIDE SQUEEZED BANNER MODE (fits neatly above or below any photo) ---
    const leftW = Math.round(w * 0.31);
    const qrSide = showQr ? Math.min(Math.round(h * 0.78), Math.round(w * 0.22)) : 0;
    const midX = x + leftW + 12;
    const midW = w - leftW - (showQr ? qrSide + 28 : 24);

    // Left colored brand panel + accent strip
    ctx.fillStyle = theme.primary;
    ctx.fillRect(x, y, leftW, h);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x + leftW - 7, y, 7, h);

    // Left title + sublabel + merchant
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    fitText(ctx, title, leftW - 22, h * 0.22, 11, 900, "Montserrat");
    ctx.fillText(title, x + leftW / 2 - 3, y + h * 0.36);

    ctx.fillStyle = "#DCFCE7";
    fitText(ctx, tSpec.sub, leftW - 22, h * 0.11, 8, 800, "Montserrat");
    ctx.fillText(tSpec.sub, x + leftW / 2 - 3, y + h * 0.56);

    ctx.fillStyle = "#FEF08A";
    fitText(ctx, merchant, leftW - 22, h * 0.13, 9, 900, "Montserrat");
    ctx.fillText(merchant, x + leftW / 2 - 3, y + h * 0.80);

    // Middle number pill(s)
    const padY = Math.max(8, Math.round(h * 0.10));
    const boxH = hasAcc ? Math.round((h - padY * 3) * 0.54) : Math.round(h - padY * 2);
    ctx.fillStyle = theme.tint;
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = Math.max(2, Math.round(Math.min(w, h) * 0.014));
    ctx.beginPath();
    ctx.roundRect(midX, y + padY, midW, boxH, Math.min(14, boxH * 0.25));
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = theme.dark;
    fitText(ctx, tSpec.numLabel, midW - 14, boxH * 0.26, 8, 800, "Oswald");
    ctx.fillText(tSpec.numLabel, midX + midW / 2, y + padY + boxH * 0.31);

    ctx.fillStyle = "#0F172A";
    fitText(ctx, numVal, midW - 16, boxH * 0.56, 12, 900, "Anton");
    ctx.fillText(numVal, midX + midW / 2, y + padY + boxH * 0.84);

    if (hasAcc) {
      const ay = y + padY * 2 + boxH;
      const ah = h - (ay - y) - padY;
      ctx.fillStyle = theme.dark;
      ctx.beginPath();
      ctx.roundRect(midX, ay, midW, ah, Math.min(12, ah * 0.25));
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      const accLine = `${tSpec.accLabel}:${accVal}`;
      fitText(ctx, accLine, midW - 16, ah * 0.52, 9, 800, "Montserrat");
      ctx.fillText(accLine, midX + midW / 2, ay + ah * 0.68);
    }

    if (showQr && qrSide >= 34) {
      const qx = x + w - qrSide - 12, qy = y + Math.round((h - qrSide) / 2);
      const qrImg = getCachedQrImg(`${title}:${numVal}${hasAcc ? " ACC:" + accVal : ""} \vert{} ${merchant}`, theme.dark, onQrReady);
      if (qrImg) ctx.drawImage(qrImg, qx, qy, qrSide, qrSide);
    }
  } else {
    // --- VERTICAL / SQUARE / NARROW SIDEBAR CARD MODE (squeezes cleanly beside any image) ---
    const padX = Math.max(10, Math.round(w * 0.075));
    const headH = Math.round(h * 0.22);
    const footH = Math.round(h * 0.085);
    const bodyTop = y + headH + Math.max(8, Math.round(h * 0.025));
    const bodyH = h - headH - footH - Math.max(14, Math.round(h * 0.04));

    // Curved top header + accent stripe
    ctx.fillStyle = theme.primary;
    ctx.fillRect(x, y, w, headH);
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x, y + headH - Math.max(5, Math.round(h * 0.015)), w, Math.max(5, Math.round(h * 0.015)));

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    fitText(ctx, title, w - padX * 1.4, headH * 0.44, 12, 900, "Montserrat");
    ctx.fillText(title, x + w / 2, y + headH * 0.52);

    ctx.fillStyle = "#DCFCE7";
    fitText(ctx, tSpec.sub, w - padX * 1.4, headH * 0.19, 8, 800, "Montserrat");
    ctx.fillText(tSpec.sub, x + w / 2, y + headH * 0.80);

    // Primary Number Box
    const numBoxH = Math.round(bodyH * (hasAcc ? 0.30 : showQr ? 0.36 : 0.52));
    ctx.fillStyle = theme.tint;
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = Math.max(2, Math.round(Math.min(w, h) * 0.012));
    ctx.beginPath();
    ctx.roundRect(x + padX, bodyTop, w - padX * 2, numBoxH, Math.min(18, numBoxH * 0.2));
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = theme.dark;
    fitText(ctx, tSpec.numLabel, w - padX * 2.5, numBoxH * 0.25, 9, 800, "Oswald");
    ctx.fillText(tSpec.numLabel, x + w / 2, bodyTop + numBoxH * 0.30);

    ctx.fillStyle = "#0F172A";
    fitText(ctx, numVal, w - padX * 2.4, numBoxH * 0.54, 14, 900, "Anton");
    ctx.fillText(numVal, x + w / 2, bodyTop + numBoxH * 0.82);

    let cursorY = bodyTop + numBoxH + Math.max(8, Math.round(bodyH * 0.035));

    // Optional Account / Store Box (for Paybill & Agent)
    if (hasAcc) {
      const accBoxH = Math.round(bodyH * (showQr ? 0.22 : 0.30));
      ctx.fillStyle = theme.dark;
      ctx.beginPath();
      ctx.roundRect(x + padX, cursorY, w - padX * 2, accBoxH, Math.min(14, accBoxH * 0.22));
      ctx.fill();

      ctx.fillStyle = "#BBF7D0";
      fitText(ctx, tSpec.accLabel, w - padX * 2.5, accBoxH * 0.28, 8, 800, "Oswald");
      ctx.fillText(tSpec.accLabel, x + w / 2, cursorY + accBoxH * 0.34);

      ctx.fillStyle = "#FFFFFF";
      fitText(ctx, accVal, w - padX * 2.4, accBoxH * 0.48, 11, 900, "Montserrat");
      ctx.fillText(accVal, x + w / 2, cursorY + accBoxH * 0.82);
      cursorY += accBoxH + Math.max(8, Math.round(bodyH * 0.04));
    }

    // Merchant Name
    const remainH = (y + h - footH) - cursorY;
    ctx.fillStyle = theme.dark;
    const mSz = fitText(ctx, merchant, w - padX * 1.8, Math.min(remainH * 0.26, w * 0.085), 10, 900, "Montserrat");
    ctx.fillText(merchant, x + w / 2, cursorY + mSz + 4);
    cursorY += mSz + Math.max(8, Math.round(remainH * 0.08));

    // Optional Scannable QR Code (auto-fits whatever vertical room remains)
    if (showQr) {
      const availH = (y + h - footH - 8) - cursorY;
      const qrSize = Math.min(availH, w - padX * 2.4, Math.round(w * 0.54));
      if (qrSize >= 44) {
        const qrImg = getCachedQrImg(`${title}:${numVal}${hasAcc ? " ACC:" + accVal : ""} \vert{} ${merchant}`, theme.dark, onQrReady);
        if (qrImg) ctx.drawImage(qrImg, Math.round(x + (w - qrSize) / 2), Math.round(cursorY + (availH - qrSize) / 2), qrSize, qrSize);
      }
    }

    // Bottom Dark Bar
    ctx.fillStyle = theme.dark;
    ctx.fillRect(x, y + h - footH, w, footH);
    ctx.fillStyle = "#FFFFFF";
    fitText(ctx, footer, w - padX * 1.4, footH * 0.44, 8, 800, "Montserrat");
    ctx.fillText(footer, x + w / 2, y + h - footH * 0.34);
  }

  ctx.restore();

  // Crisp outer stroke
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = Math.max(3, Math.round(Math.min(w, h) * 0.01));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();

  ctx.restore();
}


