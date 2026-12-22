import { buildPromptTemplate, generateQrDataUrl } from "./designTemplates.js?v=21";

export function buildLipaNaMpesaTemplates(rawQuery = "Lipa na M-Pesa", width = 1080, height = 1350) {
  const cleanShop = (rawQuery || "")
    .replace(/lipa\s*na\s*m-?pesa|m-?pesa|template|poster|flyer|till|paybill/gi, "")
    .trim()
    .toUpperCase() || "OCHIENG'S ENTERPRISES";
  const cx = Math.round(width / 2);
  const pad = Math.round(width * 0.075);
  const qrImg = generateQrDataUrl(`M-PESA TILL: 123456 | ${cleanShop}`, "#006837", "#ffffff");

  // Variant 1: Buy Goods & Services Till Number Stand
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

  // Variant 2: Paybill + Account Number Counter Poster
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
  if (/m-?pesa|lipa|till|paybill|safaricom|buy goods/.test(low)) {
    return buildLipaNaMpesaTemplates(q, width, height);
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

// Live Online Search (Openverse + Wikimedia Commons — Free, No API Key, CORS-Enabled)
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
