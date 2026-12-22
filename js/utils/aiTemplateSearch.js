import { buildPromptTemplate, generateQrDataUrl } from "./designTemplates.js?v=22";

export function buildLipaNaMpesaTemplates(rawQuery = "Lipa na M-Pesa", width = 1080, height = 1350) {
  const cleanShop = (rawQuery || "")
    .replace(/lipa\s*na\s*m-?pesa|m-?pesa|template|poster|flyer|till|paybill/gi, "")
    .trim()
    .toUpperCase() || "OCHIENG'S ENTERPRISES";
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.075);
  const qrImg = generateQrDataUrl(`M-PESA TILL: 123456 | ${cleanShop}`, "#006837", "#ffffff");

  const buyGoods = {
    id: "mpesa_till_" + Date.now(),
    name: `Lipa na M-Pesa (Buy Goods Till) — ${cleanShop}`,
    category: "mpesa",
    width, height,
    bg: "#FFFFFF",
    bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "M-Pesa Green Header", shape: "rect", x: 0, y: 0, w: width, h: Math.round(height * 0.23), fill: "#00A651", radius: 0 },
      { type: "shape", name: "Red Accent Strip", shape: "rect", x: 0, y: Math.round(height * 0.23), w: width, h: 16, fill: "#E31E24", radius: 0 },
      { type: "text", name: "Lipa Na Header", text: "LIPA NA M-PESA", x: cx, y: Math.round(height * 0.115), fontSize: Math.round(width * 0.088), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Sub Label", text: "BUY GOODS AND SERVICES", x: cx, y: Math.round(height * 0.185), fontSize: Math.round(width * 0.036), font: "Poppins", fontWeight: 800, color: "#DCFCE7", align: "center", letterSpacing: 4 },
      { type: "shape", name: "Till Card Box", shape: "rect", x: pad, y: Math.round(height * 0.29), w: width - pad * 2, h: Math.round(height * 0.25), fill: "#F0FDF4", radius: 28, strokeWidth: 6, strokeColor: "#00A651" },
      { type: "text", name: "Till Heading", text: "TILL NUMBER", x: cx, y: Math.round(height * 0.365), fontSize: Math.round(width * 0.042), font: "Oswald", fontWeight: 700, color: "#006837", align: "center", letterSpacing: 4 },
      { type: "text", name: "Till Digits", text: "1 2 3   4 5 6", x: cx, y: Math.round(height * 0.485), fontSize: Math.round(width * 0.115), font: "Anton", fontWeight: 900, color: "#111827", align: "center", letterSpacing: 4 },
      { type: "text", name: "Business Name Label", text: "MERCHANT / SHOP NAME", x: cx, y: Math.round(height * 0.605), fontSize: Math.round(width * 0.026), font: "Montserrat", fontWeight: 700, color: "#64748B", align: "center", letterSpacing: 3 },
      { type: "text", name: "Business Name", text: cleanShop, x: cx, y: Math.round(height * 0.66), fontSize: Math.round(width * 0.052), font: "Montserrat", fontWeight: 900, color: "#006837", align: "center" },
      { type: "image", name: "M-Pesa QR Code", src: qrImg, origSrc: qrImg, x: cx - 125, y: Math.round(height * 0.70), w: 250, h: 250, frame: "rounded" },
      { type: "shape", name: "Footer Bar", shape: "rect", x: 0, y: Math.round(height * 0.915), w: width, h: Math.round(height * 0.085), fill: "#006837", radius: 0 },
      { type: "text", name: "Footer Note", text: "FAST  •  CASHLESS  •  INSTANT CONFIRMATION", x: cx, y: Math.round(height * 0.968), fontSize: Math.round(width * 0.028), font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center", letterSpacing: 2 }
    ]
  };

  const paybill = {
    id: "mpesa_paybill_" + (Date.now() + 1),
    name: `Lipa na M-Pesa (Paybill & Account) — ${cleanShop}`,
    category: "mpesa",
    width, height,
    bg: "#052E16",
    bgStyle: "dark_tech_grid",
    layers: [
      { type: "shape", name: "Top Accent", shape: "rect", x: 0, y: 0, w: width, h: 20, fill: "#E31E24", radius: 0 },
      { type: "text", name: "Main Title", text: "LIPA NA M-PESA", x: cx, y: Math.round(height * 0.12), fontSize: Math.round(width * 0.09), font: "Bebas Neue", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "shape", name: "Paybill Pill", shape: "rect", x: Math.round(width * 0.25), y: Math.round(height * 0.155), w: Math.round(width * 0.5), h: 58, fill: "#00A651", radius: 29 },
      { type: "text", name: "Paybill Tag", text: "PAYBILL NUMBER", x: cx, y: Math.round(height * 0.194), fontSize: Math.round(width * 0.032), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center", letterSpacing: 3 },
      { type: "shape", name: "Paybill Box", shape: "rect", x: pad, y: Math.round(height * 0.25), w: width - pad * 2, h: Math.round(height * 0.22), fill: "#FFFFFF", radius: 24 },
      { type: "text", name: "Business No Label", text: "BUSINESS NUMBER", x: cx, y: Math.round(height * 0.315), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 800, color: "#006837", align: "center" },
      { type: "text", name: "Business No Digits", text: "522 533", x: cx, y: Math.round(height * 0.425), fontSize: Math.round(width * 0.105), font: "Anton", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "shape", name: "Account Box", shape: "rect", x: pad, y: Math.round(height * 0.51), w: width - pad * 2, h: Math.round(height * 0.20), fill: "#14532D", radius: 24, strokeWidth: 4, strokeColor: "#4ADE80" },
      { type: "text", name: "Account Label", text: "ACCOUNT NUMBER", x: cx, y: Math.round(height * 0.575), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 800, color: "#BBF7D0", align: "center" },
      { type: "text", name: "Account Value", text: "7890123", x: cx, y: Math.round(height * 0.665), fontSize: Math.round(width * 0.088), font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Merchant Name", text: cleanShop, x: cx, y: Math.round(height * 0.80), fontSize: Math.round(width * 0.048), font: "Montserrat", fontWeight: 900, color: "#4ADE80", align: "center" },
      { type: "text", name: "Support Line", text: "NEED HELP? CALL / WHATSAPP: 0700 000 000", x: cx, y: Math.round(height * 0.88), fontSize: Math.round(width * 0.028), font: "Inter", fontWeight: 700, color: "#DCFCE7", align: "center" }
    ]
  };

  return [buyGoods, paybill];
}

export function buildMpesaAgentFloatTemplate(rawQuery = "M-Pesa Agent Float", width = 1080, height = 1350) {
  const shopName = (rawQuery || "")
    .replace(/m-?pesa|agent|float|cash|template|poster|flyer|shop/gi, "")
    .trim()
    .toUpperCase() || "OCHIENG'S M-PESA SHOP";
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.07);
  const qrImg = generateQrDataUrl(`M-PESA AGENT: 458920 | STORE: 901122 | ${shopName}`, "#006837", "#ffffff");

  return {
    id: "mpesa_agent_" + Date.now(),
    name: `M-Pesa Agent Float Stand — ${shopName}`,
    category: "mpesa",
    width, height,
    bg: "#FFFFFF",
    bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "Green Header Banner", shape: "rect", x: 0, y: 0, w: width, h: Math.round(height * 0.21), fill: "#00A651", radius: 0 },
      { type: "shape", name: "Red Accent Line", shape: "rect", x: 0, y: Math.round(height * 0.21), w: width, h: 16, fill: "#E31E24", radius: 0 },
      { type: "text", name: "Agent Title", text: "M-PESA AGENT", x: cx, y: Math.round(height * 0.105), fontSize: Math.round(width * 0.095), font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Agent Subtitle", text: "DEPOSIT  •  WITHDRAW  •  AIRTIME  •  FLOAT READY", x: cx, y: Math.round(height * 0.172), fontSize: Math.round(width * 0.029), font: "Montserrat", fontWeight: 800, color: "#DCFCE7", align: "center", letterSpacing: 2 },
      { type: "shape", name: "Status Badge Pill", shape: "rect", x: Math.round(width * 0.16), y: Math.round(height * 0.248), w: Math.round(width * 0.68), h: 64, fill: "#14532D", radius: 32 },
      { type: "text", name: "Float Status", text: "✔  CASH & FLOAT AVAILABLE NOW", x: cx, y: Math.round(height * 0.289), fontSize: Math.round(width * 0.032), font: "Montserrat", fontWeight: 900, color: "#4ADE80", align: "center", letterSpacing: 1 },
      { type: "shape", name: "Agent Number Card", shape: "rect", x: pad, y: Math.round(height * 0.325), w: width - pad * 2, h: Math.round(height * 0.195), fill: "#F0FDF4", radius: 24, strokeWidth: 5, strokeColor: "#00A651" },
      { type: "text", name: "Agent Label", text: "AGENT NUMBER", x: cx, y: Math.round(height * 0.382), fontSize: Math.round(width * 0.034), font: "Oswald", fontWeight: 700, color: "#006837", align: "center", letterSpacing: 4 },
      { type: "text", name: "Agent Digits", text: "4 5 8   9 2 0", x: cx, y: Math.round(height * 0.482), fontSize: Math.round(width * 0.105), font: "Anton", fontWeight: 900, color: "#111827", align: "center", letterSpacing: 4 },
      { type: "shape", name: "Store Number Card", shape: "rect", x: pad, y: Math.round(height * 0.545), w: width - pad * 2, h: Math.round(height * 0.165), fill: "#FEF2F2", radius: 24, strokeWidth: 4, strokeColor: "#E31E24" },
      { type: "text", name: "Store Label", text: "STORE NUMBER", x: cx, y: Math.round(height * 0.598), fontSize: Math.round(width * 0.032), font: "Oswald", fontWeight: 700, color: "#B91C1C", align: "center", letterSpacing: 4 },
      { type: "text", name: "Store Digits", text: "9 0 1   1 2 2", x: cx, y: Math.round(height * 0.678), fontSize: Math.round(width * 0.088), font: "Anton", fontWeight: 900, color: "#111827", align: "center", letterSpacing: 4 },
      { type: "text", name: "Shop Name", text: shopName, x: pad, y: Math.round(height * 0.78), fontSize: Math.round(width * 0.04), font: "Montserrat", fontWeight: 900, color: "#006837", align: "left" },
      { type: "text", name: "Services Line", text: "Super-Agent Float Top-Up & Bulk Cash\nOpen Daily: 7:00 AM – 9:00 PM\nCall / WhatsApp: 0700 000 000", x: pad, y: Math.round(height * 0.828), fontSize: Math.round(width * 0.026), font: "Inter", fontWeight: 600, color: "#334155", align: "left" },
      { type: "image", name: "Agent QR Code", src: qrImg, origSrc: qrImg, x: width - pad - 200, y: Math.round(height * 0.735), w: 200, h: 200, frame: "rounded" },
      { type: "shape", name: "Footer Bar", shape: "rect", x: 0, y: Math.round(height * 0.92), w: width, h: Math.round(height * 0.08), fill: "#006837", radius: 0 },
      { type: "text", name: "Security Note", text: "CARRY YOUR ORIGINAL NATIONAL ID FOR ALL WITHDRAWALS", x: cx, y: Math.round(height * 0.968), fontSize: Math.round(width * 0.025), font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function buildKinyoziSalonTemplate(rawQuery = "Kinyozi & Salon Price List", width = 1080, height = 1350) {
  const shopName = (rawQuery || "")
    .replace(/price\s*list|template|poster|flyer/gi, "")
    .trim()
    .toUpperCase() || "ROYAL KINYOZI & SALON";
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.085);

  return {
    id: "kinyozi_salon_" + Date.now(),
    name: `${shopName} — Price List`,
    category: "price_list",
    width, height,
    bg: "#111114",
    bgStyle: "soft_mesh",
    layers: [
      { type: "shape", name: "Gold Outer Border", shape: "rect", x: 36, y: 36, w: width - 72, h: height - 72, fill: "#18181B", radius: 28, strokeWidth: 4, strokeColor: "#F59E0B" },
      { type: "text", name: "Top Kicker", text: "♛  EXECUTIVE GROOMING & BEAUTY STUDIO  ♛", x: cx, y: 105, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#F59E0B", align: "center", letterSpacing: 3 },
      { type: "text", name: "Brand Title", text: shopName.slice(0, 26), x: cx, y: 190, fontSize: 66, font: "Cinzel", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "shape", name: "Gold Divider", shape: "rect", x: cx - 160, y: 222, w: 320, h: 6, fill: "#F59E0B", radius: 3 },
      { type: "text", name: "Section 1 Header", text: "BARBERSHOP / KINYOZI", x: pad, y: 292, fontSize: 32, font: "Oswald", fontWeight: 800, color: "#F59E0B", align: "left", letterSpacing: 3 },
      { type: "text", name: "K1 Service", text: "Executive Skin Fade / Taper", x: pad, y: 356, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K1 Price", text: "KES 300", x: width - pad, y: 356, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "K2 Service", text: "Beard Trim, Line-Up & Hot Towel", x: pad, y: 422, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K2 Price", text: "KES 200", x: width - pad, y: 422, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "K3 Service", text: "Full Cut + Facial Scrub & Massage", x: pad, y: 488, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K3 Price", text: "KES 600", x: width - pad, y: 488, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "K4 Service", text: "Kids Cut & Styling", x: pad, y: 554, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K4 Price", text: "KES 200", x: width - pad, y: 554, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "shape", name: "Mid Divider", shape: "rect", x: pad, y: 606, w: width - pad * 2, h: 2, fill: "#3F3F46", radius: 1 },
      { type: "text", name: "Section 2 Header", text: "SALON, BRAIDING & NAILS", x: pad, y: 676, fontSize: 32, font: "Oswald", fontWeight: 800, color: "#F59E0B", align: "left", letterSpacing: 3 },
      { type: "text", name: "S1 Service", text: "Wash, Deep Treatment & Blowdry", x: pad, y: 740, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S1 Price", text: "KES 700", x: width - pad, y: 740, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "S2 Service", text: "Knotless Braids / Box Braids", x: pad, y: 806, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S2 Price", text: "KES 1,800", x: width - pad, y: 806, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "S3 Service", text: "Locs Retouch & Styling", x: pad, y: 872, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S3 Price", text: "KES 1,000", x: width - pad, y: 872, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "S4 Service", text: "Gel Manicure & Pedicure", x: pad, y: 938, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S4 Price", text: "KES 1,200", x: width - pad, y: 938, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "Location & Hours", text: "📍  RUIRU / EASTERN BYPASS  •  OPEN DAILY 8 AM – 9 PM", x: cx, y: 1060, fontSize: 26, font: "Montserrat", fontWeight: 700, color: "#D4D4D8", align: "center" },
      { type: "shape", name: "Booking CTA Pill", shape: "rect", x: Math.round(width * 0.16), y: 1120, w: Math.round(width * 0.68), h: 102, fill: "#F59E0B", radius: 51 },
      { type: "text", name: "Booking Copy", text: "BOOK VIA WHATSAPP: 0700 000 000", x: cx, y: 1184, fontSize: 33, font: "Montserrat", fontWeight: 900, color: "#111114", align: "center" }
    ]
  };
}

export function buildRealEstatePlotsTemplate(rawQuery = "Prime Plots For Sale", width = 1080, height = 1350) {
  const headline = (rawQuery || "PRIME 50×100 PLOTS FOR SALE")
    .replace(/template|poster|flyer/gi, "")
    .trim()
    .toUpperCase() || "PRIME 50×100 PLOTS FOR SALE";
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.07);

  return {
    id: "realestate_plots_" + Date.now(),
    name: `Real Estate Plots — ${headline}`,
    category: "realestate",
    width, height,
    bg: "#052E16",
    bgStyle: "dark_tech_grid",
    layers: [
      { type: "shape", name: "Top Gold Bar", shape: "rect", x: 0, y: 0, w: width, h: 18, fill: "#F59E0B", radius: 0 },
      { type: "shape", name: "Title Deed Pill", shape: "rect", x: Math.round(width * 0.24), y: 54, w: Math.round(width * 0.52), h: 52, fill: "#F59E0B", radius: 26 },
      { type: "text", name: "Title Deed Tag", text: "✔  READY INDIVIDUAL TITLE DEEDS", x: cx, y: 89, fontSize: 24, font: "Montserrat", fontWeight: 900, color: "#052E16", align: "center", letterSpacing: 1 },
      { type: "text", name: "Main Plot Title", text: headline.slice(0, 28), x: cx, y: 190, fontSize: 70, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Location Subtitle", text: "📍  RUIRU KAMAKIS / JUJA FARM — 50×100 FT (1/8 ACRE)", x: cx, y: 248, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#86EFAC", align: "center" },
      { type: "shape", name: "Land Photo Frame", shape: "rect", x: pad, y: 286, w: width - pad * 2, h: 430, fill: "#14532D", radius: 26, strokeWidth: 4, strokeColor: "#4ADE80" },
      { type: "text", name: "Site Photo Hint", text: "CLICK 'REPLACE' TO UPLOAD SITE / PLOT PHOTO", x: cx, y: 505, fontSize: 30, font: "Montserrat", fontWeight: 800, color: "#BBF7D0", align: "center" },
      { type: "shape", name: "Pricing Panel", shape: "rect", x: pad, y: 748, w: width - pad * 2, h: 205, fill: "#FFFFFF", radius: 24 },
      { type: "text", name: "Cash Price Label", text: "CASH OFFER PRICE", x: pad + 36, y: 804, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#065F46", align: "left" },
      { type: "text", name: "Cash Price Value", text: "KES 850,000", x: pad + 36, y: 882, fontSize: 64, font: "Oswald", fontWeight: 800, color: "#DC2626", align: "left" },
      { type: "text", name: "Deposit Terms", text: "DEPOSIT: KES 250,000\nBALANCE IN 6 MONTHS\n0% INTEREST", x: width - pad - 36, y: 816, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#0F172A", align: "right" },
      { type: "text", name: "Amenities Line", text: "⚡ ELECTRICITY   •   💧 PIPED WATER   •   🛣 GRADED ROADS   •   🛡 GATED", x: cx, y: 1022, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#FEF08A", align: "center" },
      { type: "text", name: "Site Visit Banner", text: "FREE SITE VISITS EVERY WEDNESDAY & SATURDAY", x: cx, y: 1082, fontSize: 28, font: "Oswald", fontWeight: 700, color: "#FFFFFF", align: "center", letterSpacing: 2 },
      { type: "shape", name: "CTA Call Button", shape: "rect", x: Math.round(width * 0.14), y: 1135, w: Math.round(width * 0.72), h: 106, fill: "#F59E0B", radius: 53 },
      { type: "text", name: "CTA Phone", text: "BOOK FREE SITE VISIT: 0700 000 000", x: cx, y: 1200, fontSize: 34, font: "Montserrat", fontWeight: 900, color: "#052E16", align: "center" }
    ]
  };
}

export function buildLaundryTemplate(rawQuery = "Aqualine Laundry Services", width = 1080, height = 1080) {
  const title = (rawQuery || "AQUALINE LAUNDRY SERVICES.").toUpperCase();
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.07);
  return {
    id: "laundry_" + Date.now(),
    name: title,
    category: "flyer",
    width, height,
    bg: "#FFFFFF",
    bgStyle: "corporate_wave",
    layers: [
      { type: "text", name: "Laundry Title", text: title.slice(0, 28), x: cx, y: Math.round(height * 0.13), fontSize: Math.round(width * 0.068), font: "Rubik", fontWeight: 900, color: "#38BDF8", strokeWidth: 5, strokeColor: "#1D4ED8", align: "center", effect: "lift" },
      { type: "text", name: "Laundry Subtitle", text: "FRESH WASH  •  STEAM PRESS  •  FREE PICKUP & DELIVERY", x: cx, y: Math.round(height * 0.20), fontSize: Math.round(width * 0.026), font: "Montserrat", fontWeight: 800, color: "#1E3A8A", align: "center" },
      { type: "shape", name: "Photo Slot Frame", shape: "rect", x: pad, y: Math.round(height * 0.25), w: width - pad * 2, h: Math.round(height * 0.52), fill: "#DBEAFE", radius: 22, strokeWidth: 4, strokeColor: "#2563EB" },
      { type: "text", name: "Photo Hint", text: "CLICK 'REPLACE' TO INSERT YOUR LAUNDRY PHOTO", x: cx, y: Math.round(height * 0.51), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 800, color: "#1D4ED8", align: "center" },
      { type: "shape", name: "CTA Pill", shape: "rect", x: Math.round(width * 0.18), y: Math.round(height * 0.83), w: Math.round(width * 0.64), h: Math.round(height * 0.095), fill: "#1D4ED8", radius: 48 },
      { type: "text", name: "CTA Text", text: "WHATSAPP TO BOOK: 0700 000 000", x: cx, y: Math.round(height * 0.89), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function buildCyberPriceListTemplate(rawQuery = "Cyber Cafe Price List", width = 1080, height = 1350) {
  const title = (rawQuery || "CYBER CAFE & OFFICE SERVICES").toUpperCase();
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.08);
  return {
    id: "cyber_" + Date.now(),
    name: title,
    category: "price_list",
    width, height,
    bg: "#FFFFFF",
    bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "Header Band", shape: "rect", x: 0, y: 0, w: width, h: 240, fill: "#1B365D", radius: 0 },
      { type: "text", name: "Main Title", text: title.slice(0, 28), x: cx, y: 125, fontSize: 66, font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Sub Header", text: "FAST  •  RELIABLE  •  AFFORDABLE RATES (KES)", x: cx, y: 190, fontSize: 28, font: "Roboto", fontWeight: 700, color: "#93C5FD", align: "center", letterSpacing: 3 },
      { type: "text", name: "Row 1 Service", text: "B&W PRINTING / PHOTOCOPY", x: pad, y: 360, fontSize: 38, font: "Roboto", fontWeight: 700, color: "#222222", align: "left" },
      { type: "text", name: "Row 1 Price", text: "KES 10", x: width - pad, y: 360, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#EF4444", align: "right" },
      { type: "text", name: "Row 2 Service", text: "COLOR PRINTING & SCANNING", x: pad, y: 470, fontSize: 38, font: "Roboto", fontWeight: 700, color: "#222222", align: "left" },
      { type: "text", name: "Row 2 Price", text: "KES 30", x: width - pad, y: 470, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#EF4444", align: "right" },
      { type: "text", name: "Row 3 Service", text: "LAMINATION & SPIRAL BINDING", x: pad, y: 580, fontSize: 38, font: "Roboto", fontWeight: 700, color: "#222222", align: "left" },
      { type: "text", name: "Row 3 Price", text: "KES 80", x: width - pad, y: 580, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#EF4444", align: "right" },
      { type: "text", name: "Row 4 Service", text: "eCITIZEN / KRA / SHA / NTSA", x: pad, y: 690, fontSize: 38, font: "Roboto", fontWeight: 700, color: "#222222", align: "left" },
      { type: "text", name: "Row 4 Price", text: "KES 150", x: width - pad, y: 690, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#2563EB", align: "right" },
      { type: "text", name: "Row 5 Service", text: "ATS CV WRITING & TYPESETTING", x: pad, y: 800, fontSize: 38, font: "Roboto", fontWeight: 700, color: "#222222", align: "left" },
      { type: "text", name: "Row 5 Price", text: "KES 300", x: width - pad, y: 800, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#2563EB", align: "right" },
      { type: "shape", name: "Footer CTA", shape: "rect", x: pad, y: 1120, w: width - pad * 2, h: 110, fill: "#1B365D", radius: 22 },
      { type: "text", name: "Footer Contact", text: "VISIT US TODAY  •  WHATSAPP: 0700 000 000", x: cx, y: 1188, fontSize: 32, font: "Montserrat", fontWeight: 800, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function generateAiTemplatesForQuery(query, width = 1080, height = 1350) {
  const q = (query || "").trim();
  const low = q.toLowerCase();
  if (/agent|float|withdraw|deposit|super[- ]?agent/.test(low)) {
    return [buildMpesaAgentFloatTemplate(q, width, height), ...buildLipaNaMpesaTemplates(q, width, height)];
  }
  if (/m-?pesa|lipa|till|paybill|safaricom|buy goods/.test(low)) {
    return [...buildLipaNaMpesaTemplates(q, width, height), buildMpesaAgentFloatTemplate(q, width, height)];
  }
  if (/kinyozi|barber|salon|braid|hair|manicure|pedicure|dreadlock|shave|grooming/.test(low)) {
    return [buildKinyoziSalonTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  }
  if (/plot|real\s*estate|land|shamba|title\s*deed|ruiru|juja|kamakis|joska|50\s*x\s*100|acre|property/.test(low)) {
    return [buildRealEstatePlotsTemplate(q, width, height), buildPromptTemplate(q, width, height, "realestate")];
  }
  if (/laundry|dry\s*clean|aqualine|duvet|wash/.test(low)) {
    return [buildLaundryTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  }
  if (/cyber|price\s*list|menu|printing|ecitizen|kra/.test(low)) {
    return [buildCyberPriceListTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  }
  return [
    buildPromptTemplate(q || "Custom Campaign", width, height, "auto"),
    buildPromptTemplate(q || "Custom Campaign", width, height, "others")
  ];
}

export function generateCarouselDeckFromQuery(query) {
  const q = (query || "Digital Marketing").trim();
  const low = q.toLowerCase();
  if (/agent|float|withdraw|deposit/.test(low)) {
    return {
      brandPatch: { bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#4ADE80", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "M-PESA AGENT SERVICES", title: `${q}: Instant Cash & Float Available`, body: "Fast deposits, withdrawals, and bulk float rebalancing without queues. Swipe for details →" },
        { role: "content", tag: "01 • AGENT DETAILS", title: "Agent No: 458 920 | Store: 901 122", body: "Always verify the agent and store number on your phone screen before confirming your PIN." },
        { role: "content", tag: "02 • FAST FLOAT", title: "Bulk Cash & Merchant Support", body: "We serve retail shops, riders, and local businesses daily from 7:00 AM to 9:00 PM." },
        { role: "cta", tag: "VISIT US TODAY", title: "Carry Your Original National ID", body: "Save this card or WhatsApp 0700 000 000 to confirm large float availability before coming." }
      ]
    };
  }
  if (/kinyozi|barber|salon|braid|hair/.test(low)) {
    return {
      brandPatch: { bg: "#121212", card: "#18181B", fg: "#F8FAFC", acc: "#F59E0B", bgStyle: "soft_mesh" },
      slides: [
        { role: "cover", tag: "GROOMING & BEAUTY", title: `${q}: Fresh Look, Sharp Rates`, body: "Clean fades, hot-towel shaves, knotless braids, and gel nails under one roof. Swipe for prices →" },
        { role: "content", tag: "01 • KINYOZI RATES", title: "Executive Cuts From KES 300", body: "Skin fades (KES 300), beard trim & hot towel (KES 200), full cut + scrub package (KES 600)." },
        { role: "content", tag: "02 • SALON & NAILS", title: "Braiding, Wash & Gel Polish", body: "Wash & blowdry (KES 700), knotless braids (KES 1,800), gel manicure & pedicure (KES 1,200)." },
        { role: "cta", tag: "BOOK YOUR CHAIR", title: "Skip the Weekend Queue", body: "WhatsApp 0700 000 000 to reserve your slot today. Open daily 8 AM – 9 PM." }
      ]
    };
  }
  if (/plot|real\s*estate|land|shamba|title\s*deed|ruiru|juja|kamakis/.test(low)) {
    return {
      brandPatch: { bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#F59E0B", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "READY TITLE DEEDS", title: `${q}: Own a 50×100 Plot Today`, body: "Prime residential & investment plots along Ruiru / Eastern Bypass with flexible 6-month plans →" },
        { role: "content", tag: "01 • VERIFIED TITLES", title: "Freehold Ready Individual Titles", body: "Every 1/8-acre plot is beaconed, fenced, and ready for immediate transfer upon completion." },
        { role: "content", tag: "02 • FLEXIBLE PAYMENT", title: "Cash KES 850K or Deposit KES 250K", body: "Pay your balance comfortably over 6 monthly installments with zero hidden fees." },
        { role: "content", tag: "03 • READY AMENITIES", title: "Water, Power & Graded Access Roads", body: "Developed neighborhood near schools, hospitals, and major tarmac links." },
        { role: "cta", tag: "FREE SITE VISIT", title: "Tour Every Wednesday & Saturday", body: "Call or WhatsApp 0700 000 000 to book your complimentary seat for this week's site visit." }
      ]
    };
  }
  if (/m-?pesa|lipa|till|paybill/.test(low)) {
    return {
      brandPatch: { bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#4ADE80", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "LIPA NA M-PESA GUIDE", title: `How to Pay Faster with ${q}`, body: "Simple step-by-step cashless checkout for our customers. Swipe for Till & Paybill details →" },
        { role: "content", tag: "01 • OPEN M-PESA", title: "Go to Lipa na M-Pesa", body: "Open your M-Pesa App or SIM Toolkit menu and select Buy Goods and Services (or Paybill)." },
        { role: "content", tag: "02 • ENTER TILL", title: "Till Number: 123 456", body: "Double-check the merchant name appears cleanly before entering your amount and PIN." },
        { role: "content", tag: "03 • INSTANT RECEIPT", title: "Zero Cash Hassle", body: "Show your confirmation SMS at the counter or forward it on WhatsApp for same-day dispatch." },
        { role: "cta", tag: "NEED HELP?", title: "Save This Payment Card", body: "Bookmark this post for quick checkout next time or WhatsApp us at 0700 000 000." }
      ]
    };
  }
  if (/laundry|aqualine|wash/.test(low)) {
    return {
      brandPatch: { bg: "#F8FAFC", card: "#EFF6FF", fg: "#0F172A", acc: "#2563EB", bgStyle: "corporate_wave" },
      slides: [
        { role: "cover", tag: "LAUNDRY SERVICES", title: `${q}: Fresh Clothes, Zero Stress`, body: "Same-day wash, fold, steam press, and doorstep pickup. Swipe for our rates →" },
        { role: "content", tag: "01 • WASH & FOLD", title: "Everyday Clothing Care", body: "Color-sorted wash with fabric softener, neatly folded and packed ready for your wardrobe." },
        { role: "content", tag: "02 • DUVETS & SUITS", title: "Deep Cleaning & Steam Press", body: "Gentle treatment for heavy duvets, curtains, and sharp office wear." },
        { role: "cta", tag: "BOOK PICKUP", title: "20% Off Your First Order", body: "WhatsApp us your location today for fast doorstep pickup and delivery." }
      ]
    };
  }
  return {
    brandPatch: null,
    slides: [
      { role: "cover", tag: "SWIPE GUIDE", title: `${q}: Complete Breakdown`, body: "Everything you need to know in 5 quick, mobile-friendly slides →" },
      { role: "content", tag: "01 • PROBLEM", title: "Why Most Approaches Stall", body: `People overcomplicate ${q}. Focus on clarity, visual hierarchy, and one clear action.` },
      { role: "content", tag: "02 • SYSTEM", title: "The 3-Step Framework", body: `Standardize your ${q} workflow with reusable templates so quality stays 10/10 every time.` },
      { role: "content", tag: "03 • PROOF", title: "Track Real Results", body: "Measure saves, inquiries, and conversions weekly instead of guessing." },
      { role: "cta", tag: "NEXT STEP", title: "Save & Share This Guide", body: "Bookmark this carousel for later and follow for more practical frameworks." }
    ]
  };
}

export async function searchOnlineAssets(query) {
  const q = (query || "").trim();
  if (!q) return [];
  const results = [];

  const openverseFetch = fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=6`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data?.results) return;
      data.results.forEach((item) => {
        if (item.url) {
          results.push({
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
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&origin=*`
  )
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      pages.forEach((p) => {
        const info = p.imageinfo?.[0];
        const url = info?.thumburl || info?.url;
        if (url && /\.(png|jpg|jpeg|webp)/i.test(url)) {
          results.push({
            title: (p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "").slice(0, 38),
            thumb: info.thumburl || url,
            url,
            source: "Wikimedia"
          });
        }
      });
    })
    .catch(() => {});

  await Promise.allSettled([openverseFetch, wikiFetch]);
  return results.slice(0, 10);
}
