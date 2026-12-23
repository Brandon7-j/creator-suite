import { buildPochiClassicSafaricomTemplate } from "./safaricomAssets.js?v=54";
import { generateQrDataUrl } from "./designTemplates.js?v=54";

export const MPESA_CHROME_CHIPS = [
  { label: "🟢 Pochi Classic (Safaricom)", q: "Pochi la Biashara Safaricom classic" },
  { label: "Till number sticker", q: "Lipa na M-Pesa Till number sticker" },
  { label: "Buy goods", q: "Lipa na M-Pesa Buy goods till" },
  { label: "Paybill poster", q: "Lipa na M-Pesa Paybill poster" },
  { label: "Paybill sticker", q: "Lipa na M-Pesa Paybill sticker" },
  { label: "Pochi la biashara sticker", q: "Lipa kwa Pochi la Biashara sticker" },
  { label: "Send money poster", q: "M-Pesa Send money poster" },
  { label: "Bank paybill number", q: "Bank Paybill number poster" },
  { label: "Biashara poster", q: "Lipa na M-Pesa Biashara poster" }
];

function cleanShop(raw, fallback = "YOUR BUSINESS NAME") {
  const cleaned = (raw || "")
    .replace(/lipa\s*na\s*m-?pesa|lipa\s*kwa|m-?pesa|pochi\s*la\s*biashara|send\s*money|bank\s*paybill|paybill|buy\s*goods|till\s*number|biashara|sticker|template|poster|flyer|rel|number/gi, "")
    .trim()
    .toUpperCase();
  return cleaned.length >= 3 ? cleaned.slice(0, 28) : fallback;
}

// Helper: generates crisp individual bordered digit boxes (exactly like official Lipa na M-Pesa stickers)
function buildDigitBoxes(digitsStr, startX, y, totalW, boxH, borderHex = "#00A651", textHex = "#111827", prefix = "Digit") {
  const chars = String(digitsStr || "000000").replace(/\s+/g, "").split("");
  const count = Math.max(1, chars.length);
  const gap = count >= 10 ? 10 : 16;
  const boxW = Math.floor((totalW - gap * (count - 1)) / count);
  const layers = [];
  const fSize = Math.min(Math.round(boxH * 0.66), Math.round(boxW * 0.78));

  chars.forEach((ch, i) => {
    const bx = Math.round(startX + i * (boxW + gap));
    layers.push({
      type: "shape", name: `${prefix} Box ${i + 1}`, shape: "rect",
      x: bx, y, w: boxW, h: boxH, fill: "#FFFFFF", radius: 10,
      strokeWidth: 4, strokeColor: borderHex
    });
    layers.push({
      type: "text", name: `${prefix} ${i + 1}`, text: ch,
      x: Math.round(bx + boxW / 2), y: Math.round(y + boxH * 0.72),
      fontSize: fSize, font: "Anton", fontWeight: 900, color: textHex, align: "center"
    });
  });
  return layers;
}

export function buildMpesaStyleGallery(rawQuery = "Lipa na M-Pesa", width = 1080, height = 1350) {
  const shop = cleanShop(rawQuery, "OCHIENG'S SHOP");
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.07);
  const innerW = width - pad * 2;
  const qr = generateQrDataUrl(`LIPA NA M-PESA | ${shop}`, "#006837", "#FFFFFF");

  // 1. Classic Official Digit-Box Buy Goods Till Sticker
  const tillBoxed = {
    id: "mpesa_classic_till_" + Date.now(),
    name: `Buy Goods Till (Digit Boxes) — ${shop}`,
    category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "solid",
    layers: [
      { type: "shape", name: "Outer Green Border", shape: "rect", x: 24, y: 24, w: width - 48, h: height - 48, fill: "#FFFFFF", radius: 28, strokeWidth: 8, strokeColor: "#00A651" },
      { type: "shape", name: "Green Top Header", shape: "rect", x: 24, y: 24, w: width - 48, h: Math.round(height * 0.22), fill: "#00A651", radius: 22 },
      { type: "shape", name: "Red Phone Accent", shape: "rect", x: 24, y: Math.round(height * 0.22) + 12, w: width - 48, h: 14, fill: "#E31E24", radius: 0 },
      { type: "text", name: "M-Pesa Header", text: "LIPA NA M-PESA", x: cx, y: Math.round(height * 0.155), fontSize: Math.round(width * 0.088), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Buy Goods Heading", text: "BUY GOODS TILL NUMBER", x: cx, y: Math.round(height * 0.32), fontSize: Math.round(width * 0.046), font: "Oswald", fontWeight: 800, color: "#00A651", align: "center", letterSpacing: 3 },
      ...buildDigitBoxes("418433", pad + 12, Math.round(height * 0.365), innerW - 24, Math.round(height * 0.125), "#00A651", "#111827", "Till"),
      { type: "shape", name: "Merchant Divider", shape: "rect", x: pad + 20, y: Math.round(height * 0.545), w: innerW - 40, h: 3, fill: "#CBD5E1" },
      { type: "text", name: "Merchant Name", text: shop, x: cx, y: Math.round(height * 0.615), fontSize: Math.round(width * 0.050), font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "image", name: "Till QR Code", src: qr, origSrc: qr, x: cx - 105, y: Math.round(height * 0.66), w: 210, h: 210, frame: "rounded" },
      { type: "text", name: "Simple Honest Line", text: "Simple  •  Transparent  •  Honest", x: cx, y: Math.round(height * 0.865), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 700, color: "#00A651", align: "center" },
      { type: "text", name: "For You Footer", text: "FOR YOU", x: cx, y: Math.round(height * 0.925), fontSize: Math.round(width * 0.044), font: "Oswald", fontWeight: 800, color: "#006837", align: "center", letterSpacing: 6 }
    ]
  };

  // 2. Classic Paybill + Account Number Sticker (Red Paybill Label + 6 Digit Boxes)
  const paybillBoxed = {
    id: "mpesa_classic_paybill_" + (Date.now() + 1),
    name: `Paybill & Account (Digit Boxes) — ${shop}`,
    category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "solid",
    layers: [
      { type: "shape", name: "Outer Green Frame", shape: "rect", x: 24, y: 24, w: width - 48, h: height - 48, fill: "#FFFFFF", radius: 28, strokeWidth: 8, strokeColor: "#00A651" },
      { type: "shape", name: "Green Header", shape: "rect", x: 24, y: 24, w: width - 48, h: Math.round(height * 0.20), fill: "#00A651", radius: 22 },
      { type: "text", name: "M-Pesa Header", text: "LIPA NA M-PESA", x: cx, y: Math.round(height * 0.145), fontSize: Math.round(width * 0.088), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Paybill Red Label", text: "PAYBILL NUMBER", x: cx, y: Math.round(height * 0.295), fontSize: Math.round(width * 0.045), font: "Oswald", fontWeight: 800, color: "#E31E24", align: "center", letterSpacing: 4 },
      ...buildDigitBoxes("522533", pad + 12, Math.round(height * 0.335), innerW - 24, Math.round(height * 0.12), "#E31E24", "#0F172A", "Paybill"),
      { type: "text", name: "Account Red Label", text: "ACCOUNT NUMBER", x: cx, y: Math.round(height * 0.535), fontSize: Math.round(width * 0.042), font: "Oswald", fontWeight: 800, color: "#E31E24", align: "center", letterSpacing: 4 },
      { type: "shape", name: "Account Number Box", shape: "rect", x: pad + 12, y: Math.round(height * 0.565), w: innerW - 24, h: Math.round(height * 0.11), fill: "#F8FAFC", radius: 14, strokeWidth: 4, strokeColor: "#00A651" },
      { type: "text", name: "Account Value", text: "ACCOUNT NUMBER HERE", x: cx, y: Math.round(height * 0.638), fontSize: Math.round(width * 0.050), font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "text", name: "Business Name", text: shop, x: cx, y: Math.round(height * 0.755), fontSize: Math.round(width * 0.046), font: "Montserrat", fontWeight: 900, color: "#006837", align: "center" },
      { type: "shape", name: "Bottom Green Strip", shape: "rect", x: 24, y: Math.round(height * 0.87), w: width - 48, h: Math.round(height * 0.112), fill: "#00A651", radius: 20 },
      { type: "text", name: "Footer Line", text: "FAST  •  SECURE  •  CASHLESS PAYMENT", x: cx, y: Math.round(height * 0.94), fontSize: Math.round(width * 0.030), font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center", letterSpacing: 2 }
    ]
  };

  // 3. Pochi la Biashara 10-Digit Box Sticker
  const pochiBoxed = {
    id: "mpesa_classic_pochi_" + (Date.now() + 2),
    name: `Pochi la Biashara (10-Digit Boxes) — ${shop}`,
    category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "solid",
    layers: [
      { type: "shape", name: "Outer Green Frame", shape: "rect", x: 24, y: 24, w: width - 48, h: height - 48, fill: "#FFFFFF", radius: 28, strokeWidth: 8, strokeColor: "#00A651" },
      { type: "shape", name: "Green Header", shape: "rect", x: 24, y: 24, w: width - 48, h: Math.round(height * 0.23), fill: "#00A651", radius: 22 },
      { type: "text", name: "Lipa Kwa Title", text: "LIPA NA M-PESA", x: cx, y: Math.round(height * 0.125), fontSize: Math.round(width * 0.084), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Pochi Sub", text: "POCHI LA BIASHARA", x: cx, y: Math.round(height * 0.205), fontSize: Math.round(width * 0.044), font: "Oswald", fontWeight: 800, color: "#FEF08A", align: "center", letterSpacing: 5 },
      { type: "text", name: "Phone Label", text: "BUSINESS PHONE NUMBER", x: cx, y: Math.round(height * 0.345), fontSize: Math.round(width * 0.036), font: "Montserrat", fontWeight: 800, color: "#006837", align: "center", letterSpacing: 2 },
      ...buildDigitBoxes("0742790442", pad, Math.round(height * 0.39), innerW, Math.round(height * 0.105), "#00A651", "#111827", "Phone"),
      { type: "text", name: "Owner / Business Name", text: shop, x: cx, y: Math.round(height * 0.585), fontSize: Math.round(width * 0.056), font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "text", name: "Steps Guide", text: "1. Go to M-Pesa  →  Lipa na M-Pesa  →  Pochi la Biashara\n2. Enter Phone Number above  →  Enter Amount  →  PIN", x: cx, y: Math.round(height * 0.675), fontSize: Math.round(width * 0.025), font: "Inter", fontWeight: 700, color: "#475569", align: "center" },
      { type: "text", name: "Tagline", text: "Simple  •  Transparent  •  Honest", x: cx, y: Math.round(height * 0.835), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 700, color: "#00A651", align: "center" },
      { type: "text", name: "For You", text: "FOR YOU", x: cx, y: Math.round(height * 0.905), fontSize: Math.round(width * 0.046), font: "Oswald", fontWeight: 800, color: "#006837", align: "center", letterSpacing: 6 }
    ]
  };

  // 4. M-Pesa Send Money Poster
  const sendMoney = {
    id: "mpesa_send_money_" + (Date.now() + 3),
    name: `M-Pesa Send Money Poster — ${shop}`,
    category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "solid",
    layers: [
      { type: "shape", name: "Green Header", shape: "rect", x: 0, y: 0, w: width, h: Math.round(height * 0.24), fill: "#006837", radius: 0 },
      { type: "shape", name: "Red Accent", shape: "rect", x: 0, y: Math.round(height * 0.24), w: width, h: 14, fill: "#E31E24" },
      { type: "text", name: "Main Title", text: "M-PESA", x: cx, y: Math.round(height * 0.125), fontSize: Math.round(width * 0.095), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "shape", name: "Send Money Pill", shape: "rect", x: Math.round(width * 0.22), y: Math.round(height * 0.16), w: Math.round(width * 0.56), h: 58, fill: "#00A651", radius: 29 },
      { type: "text", name: "Send Money Label", text: "SEND MONEY", x: cx, y: Math.round(height * 0.198), fontSize: Math.round(width * 0.038), font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center", letterSpacing: 5 },
      { type: "text", name: "Phone Heading", text: "PHONE NUMBER", x: cx, y: Math.round(height * 0.355), fontSize: Math.round(width * 0.036), font: "Oswald", fontWeight: 800, color: "#006837", align: "center", letterSpacing: 3 },
      { type: "shape", name: "Phone Box", shape: "rect", x: pad, y: Math.round(height * 0.385), w: innerW, h: Math.round(height * 0.135), fill: "#F0FDF4", radius: 18, strokeWidth: 5, strokeColor: "#00A651" },
      { type: "text", name: "Phone Digits", text: "0700 000 000", x: cx, y: Math.round(height * 0.478), fontSize: Math.round(width * 0.092), font: "Anton", fontWeight: 900, color: "#0F172A", align: "center", letterSpacing: 4 },
      { type: "text", name: "Name Heading", text: "RECIPIENT NAME", x: cx, y: Math.round(height * 0.605), fontSize: Math.round(width * 0.034), font: "Oswald", fontWeight: 800, color: "#006837", align: "center", letterSpacing: 3 },
      { type: "shape", name: "Name Box", shape: "rect", x: pad, y: Math.round(height * 0.635), w: innerW, h: Math.round(height * 0.11), fill: "#FFFFFF", radius: 18, strokeWidth: 4, strokeColor: "#006837" },
      { type: "text", name: "Recipient Name", text: shop, x: cx, y: Math.round(height * 0.708), fontSize: Math.round(width * 0.052), font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "shape", name: "Footer Bar", shape: "rect", x: 0, y: Math.round(height * 0.89), w: width, h: Math.round(height * 0.11), fill: "#006837" },
      { type: "text", name: "Footer Note", text: "CONFIRM RECIPIENT NAME BEFORE ENTERING PIN", x: cx, y: Math.round(height * 0.955), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center" }
    ]
  };

  // 5. Bank Paybill Number Poster (KCB / Equity / Co-op / NCBA Theme)
  const bankPaybill = {
    id: "mpesa_bank_paybill_" + (Date.now() + 4),
    name: `Bank Paybill Poster (Digit Boxes) — ${shop}`,
    category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Bank Navy Header", shape: "rect", x: 0, y: 0, w: width, h: Math.round(height * 0.24), fill: "#0B1F3A", radius: 0 },
      { type: "shape", name: "M-Pesa Green Accent", shape: "rect", x: 0, y: Math.round(height * 0.24), w: width, h: 16, fill: "#00A651" },
      { type: "text", name: "Bank Header", text: "BANK LIPA NA M-PESA", x: cx, y: Math.round(height * 0.11), fontSize: Math.round(width * 0.064), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Bank Name Sub", text: "KCB  •  EQUITY  •  CO-OP  •  NCBA PAYBILL", x: cx, y: Math.round(height * 0.185), fontSize: Math.round(width * 0.030), font: "Oswald", fontWeight: 700, color: "#4ADE80", align: "center", letterSpacing: 3 },
      { type: "text", name: "Paybill Label", text: "BANK PAYBILL NUMBER", x: cx, y: Math.round(height * 0.33), fontSize: Math.round(width * 0.040), font: "Oswald", fontWeight: 800, color: "#0B1F3A", align: "center", letterSpacing: 4 },
      ...buildDigitBoxes("522522", pad + 12, Math.round(height * 0.365), innerW - 24, Math.round(height * 0.12), "#0B1F3A", "#0B1F3A", "BankPaybill"),
      { type: "text", name: "Account Label", text: "ACCOUNT NUMBER", x: cx, y: Math.round(height * 0.56), fontSize: Math.round(width * 0.040), font: "Oswald", fontWeight: 800, color: "#006837", align: "center", letterSpacing: 4 },
      { type: "shape", name: "Account Box", shape: "rect", x: pad + 12, y: Math.round(height * 0.59), w: innerW - 24, h: Math.round(height * 0.115), fill: "#EFF6FF", radius: 16, strokeWidth: 4, strokeColor: "#0B1F3A" },
      { type: "text", name: "Account Digits", text: "1234 5678 90", x: cx, y: Math.round(height * 0.672), fontSize: Math.round(width * 0.072), font: "Anton", fontWeight: 900, color: "#0B1F3A", align: "center", letterSpacing: 3 },
      { type: "text", name: "Account Holder", text: shop, x: cx, y: Math.round(height * 0.785), fontSize: Math.round(width * 0.046), font: "Montserrat", fontWeight: 900, color: "#006837", align: "center" },
      { type: "shape", name: "Bottom Bar", shape: "rect", x: 0, y: Math.round(height * 0.89), w: width, h: Math.round(height * 0.11), fill: "#0B1F3A" },
      { type: "text", name: "Bottom Note", text: "MAKE PAYMENTS FROM ANY NETWORK  •  INSTANT SETTLEMENT", x: cx, y: Math.round(height * 0.955), fontSize: Math.round(width * 0.025), font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center" }
    ]
  };

  // 6. White-Header / Green-Banner Till Sticker (like PosterMyWall white top card)
  const whiteHeaderTill = {
    id: "mpesa_white_top_" + (Date.now() + 5),
    name: `White-Header Green-Band Till — ${shop}`,
    category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "solid",
    layers: [
      { type: "text", name: "Top Green Brand", text: "LIPA NA M-PESA", x: cx, y: Math.round(height * 0.145), fontSize: Math.round(width * 0.088), font: "Montserrat", fontWeight: 900, color: "#00A651", align: "center" },
      { type: "shape", name: "Red Accent Line", shape: "rect", x: pad, y: Math.round(height * 0.185), w: innerW, h: 10, fill: "#E31E24", radius: 5 },
      { type: "shape", name: "Solid Green Band", shape: "rect", x: 0, y: Math.round(height * 0.23), w: width, h: Math.round(height * 0.20), fill: "#00A651" },
      { type: "text", name: "Till Band Title", text: "TILL NUMBER", x: cx, y: Math.round(height * 0.365), fontSize: Math.round(width * 0.105), font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center", letterSpacing: 6 },
      ...buildDigitBoxes("123456", pad + 12, Math.round(height * 0.50), innerW - 24, Math.round(height * 0.13), "#00A651", "#111827", "WhiteTill"),
      { type: "text", name: "Merchant Title", text: shop, x: cx, y: Math.round(height * 0.725), fontSize: Math.round(width * 0.052), font: "Montserrat", fontWeight: 900, color: "#006837", align: "center" },
      { type: "text", name: "Pay Any Network", text: "BUY GOODS AND SERVICES  •  ALL NETWORKS ACCEPTED", x: cx, y: Math.round(height * 0.805), fontSize: Math.round(width * 0.026), font: "Montserrat", fontWeight: 700, color: "#475569", align: "center" },
      { type: "shape", name: "Bottom Accent", shape: "rect", x: 0, y: Math.round(height * 0.92), w: width, h: Math.round(height * 0.08), fill: "#00A651" }
    ]
  };

  const pochiClassic = buildPochiClassicSafaricomTemplate(rawQuery, width, height);
  // Order the gallery so the user's exact searched variant loads FIRST!
  const low = (rawQuery || "").toLowerCase();
  if (/send\s*money/.test(low)) return [sendMoney, pochiBoxed, tillBoxed, paybillBoxed, bankPaybill, whiteHeaderTill];
  if (/pochi|biashara|safaricom|classic/.test(low)) return [pochiClassic, pochiBoxed, tillBoxed, sendMoney, paybillBoxed, bankPaybill, whiteHeaderTill];
  if (/bank\s*paybill|kcb|equity|co-?op|ncba|absa/.test(low)) return [bankPaybill, paybillBoxed, tillBoxed, pochiBoxed, sendMoney, whiteHeaderTill];
  if (/paybill/.test(low)) return [paybillBoxed, bankPaybill, tillBoxed, pochiBoxed, sendMoney, whiteHeaderTill];
  return [pochiClassic, tillBoxed, whiteHeaderTill, paybillBoxed, pochiBoxed, sendMoney, bankPaybill];
}

// Live Chrome / WWW Template Search Launcher for ANY query (M-Pesa, Matatu, Crusade, Salon, etc.)
export function getWwwSearchLinks(query) {
  const q = (query || "Lipa na M-Pesa").trim();
  const tplQ = /template|poster|flyer|sticker|menu/i.test(q) ? q : `${q} template`;
  const links = [
    { label: "🌐 Google Images", url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(tplQ)}`, primary: true },
    { label: "🔎 Bing Images", url: `https://www.bing.com/images/search?q=${encodeURIComponent(tplQ)}` },
    { label: "📌 Pinterest", url: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(tplQ)}` },
    { label: "🎨 PosterMyWall", url: `https://www.postermywall.com/index.php/posters/search?s=${encodeURIComponent(q)}` }
  ];
  if (/m-?pesa|lipa|till|paybill|pochi|send\s*money/i.test(q)) {
    links.push(
      { label: "💚 Paybills.co.ke", url: "https://paybills.co.ke/lipa-na-mpesa-poster-designer/" },
      { label: "🖨 MwashCyber", url: "https://mwashcyber.co.ke/mpesa-poster/mpesa-paybill-poster/" }
    );
  }
  return links;
}

// Expanded Multi-Source Live WWW Image Search (Openverse + Wikimedia Commons + Internet Archive — Free, CORS-Safe)
export async function searchWwwAssetsExpanded(query) {
  const q = (query || "").trim();
  if (!q) return [];
  const results = [];
  const seen = new Set();

  const pushUnique = (item) => {
    if (!item?.url || seen.has(item.url)) return;
    seen.add(item.url);
    results.push(item);
  };

  const openverseFetch = fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=12`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      (data?.results || []).forEach((item) => {
        if (item.url) {
          pushUnique({
            title: (item.title || q).slice(0, 38),
            thumb: item.thumbnail || item.url,
            url: item.url,
            source: item.source || "Openverse"
          });
        }
      });
    })
    .catch(() => {});

  const wikiFetch = fetch(
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=10&prop=imageinfo&iiprop=url&iiurlwidth=720&format=json&origin=*`
  )
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      pages.forEach((p) => {
        const info = p.imageinfo?.[0];
        const url = info?.thumburl || info?.url;
        if (url && /\.(png|jpg|jpeg|webp)/i.test(url)) {
          pushUnique({
            title: (p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "").slice(0, 38),
            thumb: info.thumburl || url,
            url,
            source: "Wikimedia"
          });
        }
      });
    })
    .catch(() => {});

  const archiveFetch = fetch(
    `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q + " AND mediatype:image")}&fl[]=identifier&fl[]=title&rows=6&page=1&output=json`
  )
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      (data?.response?.docs || []).forEach((doc) => {
        if (!doc.identifier) return;
        const thumb = `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`;
        pushUnique({
          title: (doc.title || doc.identifier).slice(0, 38),
          thumb,
          url: thumb,
          source: "Archive"
        });
      });
    })
    .catch(() => {});

  await Promise.allSettled([openverseFetch, wikiFetch, archiveFetch]);
  return results.slice(0, 18);
}
















