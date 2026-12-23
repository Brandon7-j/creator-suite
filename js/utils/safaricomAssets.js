function svgToDataUrl(svg) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
}

// Crisp Offline Vector Safaricom Icon (Red Swoosh Arc + Green Wordmark)
export function getSafaricomLogoSvgDataUrl() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 268 68" width="536" height="136">
      <g fill="none" stroke-linecap="round">
        <path d="M58 10 C34 8, 12 24, 14 44 C15 56, 28 62, 46 56" stroke="#E31E24" stroke-width="5.5"/>
        <path d="M52 17 C36 16, 22 27, 23 41 C24 49, 32 53, 42 50" stroke="#EF4444" stroke-width="2.4" opacity="0.85"/>
      </g>
      <text x="44" y="47" font-family="Arial, Helvetica, sans-serif" font-size="37" font-weight="800" letter-spacing="-0.6" fill="#00A651">Safaricom</text>
    </svg>
  `;
  return svgToDataUrl(svg);
}

// Crisp Offline Vector Lipa na M-Pesa Wordmark (with Phone + Red Note Icon)
export function getLipaNaMpesaHeaderSvgDataUrl() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 96" width="1160" height="192">
      <text x="18" y="66" font-family="Montserrat, Arial, Helvetica, sans-serif" font-size="44" font-weight="600" letter-spacing="2" fill="#FFFFFF">LIPA NA</text>
      <text x="234" y="68" font-family="Montserrat, Arial, Helvetica, sans-serif" font-size="60" font-weight="900" fill="#FFFFFF">m</text>
      <g transform="translate(301, 14)">
        <rect x="0" y="0" width="44" height="68" rx="7" fill="#FFFFFF"/>
        <rect x="15" y="4" width="14" height="2.8" rx="1.4" fill="#00A651"/>
        <rect x="4" y="10" width="36" height="46" rx="2.5" fill="#00A651"/>
        <circle cx="22" cy="62" r="3" fill="#00A651"/>
        <path d="M2 37 C14 27, 30 27, 46 21 L42 36 C28 41, 14 42, 4 47 Z" fill="#E31E24"/>
        <ellipse cx="24" cy="33" rx="5.5" ry="3.2" fill="#FFFFFF" opacity="0.92"/>
      </g>
      <text x="353" y="68" font-family="Montserrat, Arial, Helvetica, sans-serif" font-size="56" font-weight="900" letter-spacing="-1" fill="#FFFFFF">pesa</text>
    </svg>
  `;
  return svgToDataUrl(svg);
}

function cleanMerchantName(raw, fallback = "SAMPLE POSTER") {
  const cleaned = String(raw || "")
    .replace(/lipa\s*na\s*m-?pesa|lipa\s*kwa|m-?pesa|pochi\s*la\s*biashara|pochi|biashara|safaricom|classic|sticker|template|poster|flyer|card|icon/gi, "")
    .trim()
    .toUpperCase();
  return cleaned.length >= 3 ? cleaned.slice(0, 30) : fallback;
}

// Exact Pochi la Biashara Classic Card Template with Safaricom Icon (Every Element Individually Editable)
export function buildPochiClassicSafaricomTemplate(rawQuery = "Pochi la Biashara", width = 1080, height = 1350) {
  const shop = cleanMerchantName(rawQuery, "SAMPLE POSTER");
  const mpesaWordmark = getLipaNaMpesaHeaderSvgDataUrl();
  const safaricomIcon = getSafaricomLogoSvgDataUrl();

  // Keep the crisp classic card proportions cleanly centered on either Portrait or Landscape canvas
  const cardW = Math.round(width * 0.90);
  const cardH = Math.min(Math.round(height * 0.86), Math.round(cardW * 0.78));
  const cardX = Math.round((width - cardW) / 2);
  const cardY = Math.round((height - cardH) / 2);
  const cx = Math.round(cardX + cardW / 2);
  const headH = Math.round(cardH * 0.305);

  const logoW = Math.round(cardW * 0.56);
  const logoH = Math.round(logoW * (96 / 580));

  const pillW = Math.round(cardW * 0.86);
  const pillH = Math.round(cardH * 0.195);
  const pillX = Math.round(cx - pillW / 2);
  const pillY = Math.round(cardY + headH + cardH * 0.155);

  const merchW = Math.round(cardW * 0.82);
  const merchH = Math.round(cardH * 0.13);
  const merchX = Math.round(cx - merchW / 2);
  const merchY = Math.round(pillY + pillH + cardH * 0.095);

  const footTopY = Math.round(cardY + cardH - cardH * 0.11);
  const footBotY = Math.round(cardY + cardH - cardH * 0.025);
  const safW = Math.round(cardW * 0.21);
  const safH = Math.round(safW * (68 / 268));

  return {
    id: "pochi_classic_safaricom_" + Date.now(),
    name: `Pochi Classic (Safaricom Icon) — ${shop}`,
    category: "mpesa",
    width,
    height,
    bg: "#FFFFFF",
    bgStyle: "solid",
    layers: [
      // Outer Framed White Card
      {
        type: "shape", name: "Poster Outer Border", shape: "rect",
        x: cardX, y: cardY, w: cardW, h: cardH,
        fill: "#FFFFFF", radius: 0, strokeWidth: 3, strokeColor: "#111827"
      },
      // Solid Safaricom Green Top Header
      {
        type: "shape", name: "Green Header Banner", shape: "rect",
        x: cardX + 2, y: cardY + 2, w: cardW - 4, h: headH,
        fill: "#00A651", radius: 0
      },
      // Lipa na M-Pesa Phone Wordmark
      {
        type: "image", name: "Lipa na M-Pesa Logo",
        src: mpesaWordmark, origSrc: mpesaWordmark,
        x: Math.round(cx - logoW / 2), y: Math.round(cardY + headH * 0.14),
        w: logoW, h: logoH
      },
      // Pochi la Biashara Subtitle (Editable)
      {
        type: "text", name: "Pochi la Biashara Title",
        text: "Pochi la Biashara",
        x: cx, y: Math.round(cardY + headH * 0.82),
        fontSize: Math.max(24, Math.round(cardW * 0.048)),
        font: "Montserrat", fontWeight: 700, color: "#FFFFFF", align: "center"
      },
      // Phone Number Label (Editable)
      {
        type: "text", name: "Phone Number Label",
        text: "Phone Number",
        x: cx, y: Math.round(pillY - cardH * 0.035),
        fontSize: Math.max(18, Math.round(cardW * 0.030)),
        font: "Inter", fontWeight: 800, color: "#1F2937", align: "center"
      },
      // Rounded Green Number Box (Outer)
      {
        type: "shape", name: "Phone Number Green Box", shape: "rect",
        x: pillX, y: pillY, w: pillW, h: pillH,
        fill: "#FFFFFF", radius: Math.round(pillH * 0.22),
        strokeWidth: 7, strokeColor: "#38B05B"
      },
      // Subtle Inner Outline inside Green Box
      {
        type: "shape", name: "Phone Box Inner Line", shape: "rect",
        x: pillX + 12, y: pillY + 9, w: pillW - 24, h: pillH - 18,
        fill: "#FFFFFF", radius: Math.round(pillH * 0.15),
        strokeWidth: 2, strokeColor: "#D1D5DB"
      },
      // Phone Number Digits (Clickable & Editable)
      {
        type: "text", name: "Phone Number Digits",
        text: "0707637143",
        x: cx, y: Math.round(pillY + pillH * 0.70),
        fontSize: Math.max(38, Math.round(cardW * 0.088)),
        font: "Inter", fontWeight: 600, color: "#0F172A", align: "center", letterSpacing: 2
      },
      // Merchant / Shop Name Box
      {
        type: "shape", name: "Business Name Box", shape: "rect",
        x: merchX, y: merchY, w: merchW, h: merchH,
        fill: "#FFFFFF", radius: 2, strokeWidth: 2, strokeColor: "#CBD5E1"
      },
      // Merchant / Business Name Text (Clickable & Editable)
      {
        type: "text", name: "Business / Poster Name",
        text: shop,
        x: cx, y: Math.round(merchY + merchH * 0.70),
        fontSize: Math.max(24, Math.round(cardW * 0.048)),
        font: "Inter", fontWeight: 500, color: "#111827", align: "center", letterSpacing: 1
      },
      // Footer Top Rule
      {
        type: "shape", name: "Footer Top Divider", shape: "rect",
        x: Math.round(cardX + cardW * 0.055), y: footTopY,
        w: Math.round(cardW * 0.89), h: 3, fill: "#111827"
      },
      // Swahili Instructions Line (Clickable & Editable)
      {
        type: "text", name: "Swahili Payment Steps",
        text: "Chagua Lipa na Mpesa >> Pochi La Biashara >> Weka namba",
        x: Math.round(cardX + cardW * 0.43), y: Math.round(footTopY + (footBotY - footTopY) * 0.68),
        fontSize: Math.max(13, Math.round(cardW * 0.0195)),
        font: "Inter", fontWeight: 800, color: "#111827", align: "center"
      },
      // Footer Bottom Rule (left side leading into Safaricom icon)
      {
        type: "shape", name: "Footer Bottom Divider", shape: "rect",
        x: Math.round(cardX + cardW * 0.055), y: footBotY,
        w: Math.round(cardW * 0.72), h: 2.5, fill: "#111827"
      },
      // Safaricom Vector Icon (Bottom Right — Clickable, Movable & Resizable!)
      {
        type: "image", name: "Safaricom Icon",
        src: safaricomIcon, origSrc: safaricomIcon,
        x: Math.round(cardX + cardW - safW - cardW * 0.02),
        y: Math.round(footTopY + (footBotY - footTopY) * 0.50 - safH * 0.46),
        w: safW, h: safH
      }
    ]
  };
}




