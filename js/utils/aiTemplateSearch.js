import { buildPromptTemplate, generateQrDataUrl } from "./designTemplates.js?v=36";

export const LOCAL_BUSINESS_PRESETS = [
  { id: "matatu", label: "🚌 Matatu Route & Fare Poster", query: "Matatu Route & Fare Poster" },
  { id: "matatu_parcel", label: "📦 Matatu Sacco Parcel & Booking", query: "Matatu Sacco Parcel & Express Booking" },
  { id: "sacco", label: "🏦 Sacco Savings, Loans & Chama", query: "Sacco Savings & Loans Membership" },
  { id: "mpesa_till", label: "💚 Lipa na M-Pesa (Buy Goods Till)", query: "Lipa na M-Pesa Buy Goods Till" },
  { id: "mpesa_paybill", label: "💚 Lipa na M-Pesa (Paybill)", query: "Lipa na M-Pesa Paybill" },
  { id: "mpesa_agent", label: "💵 M-Pesa Agent Float Stand", query: "M-Pesa Agent Float Shop" },
  { id: "restaurant", label: "🍖 Hotel / Restaurant / Nyama Choma Menu", query: "Hotel & Restaurant Menu" },
  { id: "butchery", label: "🥩 Butchery & Fresh Meat Price List", query: "Fresh Meat Butchery Price List" },
  { id: "kinyozi", label: "✂ Kinyozi & Salon Price List", query: "Royal Kinyozi & Salon Price List" },
  { id: "chemist", label: "💊 Chemist / Pharmacy & Clinic", query: "24/7 Chemist & Pharmacy" },
  { id: "hardware", label: "🛠 Hardware & Timber Yard", query: "Hardware & Building Materials" },
  { id: "boutique", label: "👗 Boutique, Mtumba & Shoe Shop", query: "Boutique & Mtumba New Arrivals" },
  { id: "carwash", label: "🚗 Car Wash, Detailing & Garage", query: "Executive Car Wash & Garage" },
  { id: "delivery", label: "🏍 Boda Boda / Courier Errands", query: "Same-Day Boda & Parcel Delivery" },
  { id: "realestate", label: "🏡 Real Estate 50x100 Plots", query: "Prime 50x100 Plots For Sale" },
  { id: "laundry", label: "🧺 Laundry & Dry Cleaning Flyer", query: "Aqualine Laundry Services" },
  { id: "cyber", label: "💻 Cyber Cafe & eCitizen Price List", query: "Cyber Cafe Price List" },
  { id: "crusade", label: "✝ Church Crusade & Revival", query: "Great Gospel Crusade Campaign" },
  { id: "school_admission", label: "🏫 School Admission & Intake", query: "School Admission 2027 Intake" },
  { id: "graduation", label: "🎓 Graduation Celebration & Invite", query: "Graduation Celebration Invite" },
  { id: "memorial", label: "🕊 Memorial & Eulogy Program", query: "Memorial Eulogy Program" },
  { id: "mca_campaign", label: "🗳 Political Campaign & Lipa na M-Pesa", query: "Support Our Campaign MCA Lipa na M-Pesa" }
];

function cleanLabel(raw, regex, fallback) {
  const out = (raw || "").replace(regex, "").trim().toUpperCase();
  return out.length >= 3 ? out.slice(0, 28) : fallback;
}

export function buildMatatuRouteTemplate(rawQuery = "Metro Express Matatu", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /matatu|route|fare|template|poster|flyer/gi, "METRO EXPRESS SACCO");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.07);
  return {
    id: "matatu_route_" + Date.now(), name: `Matatu Route & Fares — ${name}`, category: "matatu",
    width, height, bg: "#0B1120", bgStyle: "dark_tech_grid",
    layers: [
      { type: "shape", name: "Reflective Yellow Strip", shape: "rect", x: 0, y: 0, w: width, h: 24, fill: "#FACC15", radius: 0 },
      { type: "shape", name: "Route Pill", shape: "rect", x: Math.round(width * 0.2), y: 54, w: Math.round(width * 0.6), h: 52, fill: "#FACC15", radius: 26 },
      { type: "text", name: "Route Tag", text: "🚌  SAFE  •  FAST  •  RELIABLE TRANSIT", x: cx, y: 89, fontSize: 24, font: "Montserrat", fontWeight: 900, color: "#0B1120", align: "center" },
      { type: "text", name: "Matatu Name", text: name, x: cx, y: 196, fontSize: 74, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Corridor Line", text: "CBD  ⇄  ROYSAMBU  ⇄  RUIRU  ⇄  JUJA  ⇄  THIKA", x: cx, y: 254, fontSize: 28, font: "Oswald", fontWeight: 700, color: "#38BDF8", align: "center", letterSpacing: 2 },
      { type: "shape", name: "Matatu Photo Frame", shape: "rect", x: pad, y: 292, w: width - pad * 2, h: 380, fill: "#1E293B", radius: 24, strokeWidth: 4, strokeColor: "#FACC15" },
      { type: "text", name: "Photo Hint", text: "CLICK 'REPLACE' TO ADD YOUR MATATU / NGANYA PHOTO", x: cx, y: 486, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#94A3B8", align: "center" },
      { type: "shape", name: "Fare Card", shape: "rect", x: pad, y: 704, w: width - pad * 2, h: 320, fill: "#131C31", radius: 24, strokeWidth: 3, strokeColor: "#38BDF8" },
      { type: "text", name: "Fares Header", text: "STANDARD ROUTE FARES & STAGES", x: cx, y: 760, fontSize: 30, font: "Oswald", fontWeight: 800, color: "#FACC15", align: "center", letterSpacing: 3 },
      { type: "text", name: "R1", text: "CBD  →  TRM / Roysambu", x: pad + 32, y: 824, fontSize: 32, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P1", text: "KES 70", x: width - pad - 32, y: 824, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#4ADE80", align: "right" },
      { type: "text", name: "R2", text: "CBD  →  Ruiru / Bypass", x: pad + 32, y: 892, fontSize: 32, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P2", text: "KES 100", x: width - pad - 32, y: 892, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#4ADE80", align: "right" },
      { type: "text", name: "R3", text: "CBD  →  Juja / Thika Town", x: pad + 32, y: 960, fontSize: 32, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P3", text: "KES 150", x: width - pad - 32, y: 960, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#4ADE80", align: "right" },
      { type: "text", name: "Stage Info", text: "📍 STAGE: ARCHIVES / KOJA  •  LIPA NA M-PESA ACCEPTED", x: cx, y: 1086, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#CBD5E1", align: "center" },
      { type: "shape", name: "CTA Pill", shape: "rect", x: Math.round(width * 0.14), y: 1138, w: Math.round(width * 0.72), h: 104, fill: "#FACC15", radius: 52 },
      { type: "text", name: "CTA Phone", text: "PARCELS & CUSTOMER CARE: 0700 000 000", x: cx, y: 1202, fontSize: 31, font: "Montserrat", fontWeight: 900, color: "#0B1120", align: "center" }
    ]
  };
}

export function buildMatatuParcelTemplate(rawQuery = "Sacco Parcel & Express", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /parcel|booking|template|poster|flyer/gi, "RIFT & METRO SACCO");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.075);
  const qr = generateQrDataUrl(`BOOK / PARCEL: ${name} | 0700000000`, "#1D4ED8", "#FFFFFF");
  return {
    id: "matatu_parcel_" + Date.now(), name: `Matatu Sacco Parcel & Booking — ${name}`, category: "matatu",
    width, height, bg: "#FFFFFF", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Header Band", shape: "rect", x: 0, y: 0, w: width, h: 270, fill: "#1D4ED8", radius: 0 },
      { type: "shape", name: "Yellow Stripe", shape: "rect", x: 0, y: 270, w: width, h: 16, fill: "#FACC15", radius: 0 },
      { type: "text", name: "Kicker", text: "EXPRESS PASSENGER BOOKING & SAME-DAY PARCELS", x: cx, y: 84, fontSize: 26, font: "Montserrat", fontWeight: 800, color: "#FEF08A", align: "center", letterSpacing: 2 },
      { type: "text", name: "Sacco Name", text: name, x: cx, y: 182, fontSize: 72, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Destinations", text: "NAIROBI  •  NAKURU  •  ELDORET  •  KISUMU  •  MOMBASA", x: cx, y: 240, fontSize: 25, font: "Oswald", fontWeight: 700, color: "#DBEAFE", align: "center", letterSpacing: 2 },
      { type: "shape", name: "Fleet Photo Frame", shape: "rect", x: pad, y: 324, w: width - pad * 2, h: 360, fill: "#EFF6FF", radius: 24, strokeWidth: 4, strokeColor: "#1D4ED8" },
      { type: "text", name: "Fleet Hint", text: "CLICK 'REPLACE' TO ADD SACCO VAN / BUS PHOTO", x: cx, y: 508, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#1D4ED8", align: "center" },
      { type: "text", name: "Service Highlights", text: "✔  Hourly Departures From 5:30 AM\n✔  Tracked Same-Day Parcel Delivery\n✔  Executive 14-Seater & Shuttle Fleet\n✔  Instant M-Pesa Seat Reservation", x: pad, y: 760, fontSize: 33, font: "Montserrat", fontWeight: 700, color: "#0F172A", align: "left" },
      { type: "image", name: "Booking QR", src: qr, origSrc: qr, x: width - pad - 210, y: 735, w: 210, h: 210, frame: "rounded" },
      { type: "shape", name: "M-Pesa Paybill Bar", shape: "rect", x: pad, y: 1005, w: width - pad * 2, h: 95, fill: "#00A651", radius: 20 },
      { type: "text", name: "Paybill Copy", text: "BOOK VIA M-PESA PAYBILL: 522 533  |  ACC: YOUR NAME", x: cx, y: 1064, fontSize: 29, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "shape", name: "Call Bar", shape: "rect", x: pad, y: 1135, w: width - pad * 2, h: 104, fill: "#0F172A", radius: 52 },
      { type: "text", name: "Hotline", text: "BOOKING & PARCEL OFFICE: 0700 000 000", x: cx, y: 1198, fontSize: 33, font: "Montserrat", fontWeight: 900, color: "#FACC15", align: "center" }
    ]
  };
}

export function buildSaccoFinanceTemplate(rawQuery = "Sacco Savings & Loans", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /savings|loans|chama|template|poster|flyer/gi, "UWEZO COMMUNITY SACCO");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.075);
  return {
    id: "sacco_finance_" + Date.now(), name: `Sacco Savings & Loans — ${name}`, category: "sacco",
    width, height, bg: "#0F172A", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Emerald Header", shape: "rect", x: 0, y: 0, w: width, h: 280, fill: "#046307", radius: 0 },
      { type: "text", name: "Badge", text: "🏦  LICENSED SAVINGS & CREDIT CO-OPERATIVE", x: cx, y: 80, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#FEF08A", align: "center", letterSpacing: 2 },
      { type: "text", name: "Sacco Title", text: name, x: cx, y: 175, fontSize: 66, font: "Cinzel", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Tagline", text: "GROW YOUR WEALTH  •  LOW-INTEREST MEMBER LOANS", x: cx, y: 238, fontSize: 26, font: "Montserrat", fontWeight: 700, color: "#BBF7D0", align: "center" },
      { type: "shape", name: "Rate Card 1", shape: "rect", x: pad, y: 330, w: Math.round((width - pad * 2 - 24) / 2), h: 230, fill: "#1E293B", radius: 22, strokeWidth: 3, strokeColor: "#10B981" },
      { type: "text", name: "Div Stat", text: "14.5%", x: pad + Math.round((width - pad * 2 - 24) / 4), y: 445, fontSize: 82, font: "Anton", fontWeight: 900, color: "#4ADE80", align: "center" },
      { type: "text", name: "Div Label", text: "ANNUAL DIVIDENDS", x: pad + Math.round((width - pad * 2 - 24) / 4), y: 515, fontSize: 26, font: "Montserrat", fontWeight: 800, color: "#F8FAFC", align: "center" },
      { type: "shape", name: "Rate Card 2", shape: "rect", x: cx + 12, y: 330, w: Math.round((width - pad * 2 - 24) / 2), h: 230, fill: "#1E293B", radius: 22, strokeWidth: 3, strokeColor: "#F59E0B" },
      { type: "text", name: "Loan Stat", text: "3×", x: cx + 12 + Math.round((width - pad * 2 - 24) / 4), y: 445, fontSize: 82, font: "Anton", fontWeight: 900, color: "#FBBF24", align: "center" },
      { type: "text", name: "Loan Label", text: "INSTANT LOAN MULTIPLIER", x: cx + 12 + Math.round((width - pad * 2 - 24) / 4), y: 515, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#F8FAFC", align: "center" },
      { type: "shape", name: "Benefits Card", shape: "rect", x: pad, y: 600, w: width - pad * 2, h: 370, fill: "#131C31", radius: 24, strokeWidth: 2, strokeColor: "#334155" },
      { type: "text", name: "Products List", text: "✔  Development & Biashara Loans (1% p.m.)\n✔  Instant Mobile Emergency Loans via USSD\n✔  School Fees & Asset Financing\n✔  Chama & Group Investment Accounts\n✔  Minimum Monthly Deposit: KES 1,000", x: pad + 38, y: 676, fontSize: 32, font: "Inter", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "Join Prompt", text: "JOIN TODAY WITH YOUR NATIONAL ID & KRA PIN", x: cx, y: 1046, fontSize: 27, font: "Montserrat", fontWeight: 800, color: "#4ADE80", align: "center" },
      { type: "shape", name: "Join Button", shape: "rect", x: Math.round(width * 0.14), y: 1110, w: Math.round(width * 0.72), h: 106, fill: "#F59E0B", radius: 53 },
      { type: "text", name: "Join CTA", text: "WHATSAPP TO REGISTER: 0700 000 000", x: cx, y: 1175, fontSize: 32, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" }
    ]
  };
}

export function buildRestaurantMenuTemplate(rawQuery = "Hotel & Grill Menu", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /menu|template|poster|flyer/gi, "SAVANNAH GRILL & HOTEL");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "restaurant_menu_" + Date.now(), name: `Hotel / Restaurant Menu — ${name}`, category: "menu",
    width, height, bg: "#1C0F0A", bgStyle: "soft_mesh",
    layers: [
      { type: "shape", name: "Warm Header", shape: "rect", x: 0, y: 0, w: width, h: 240, fill: "#991B1B", radius: 0 },
      { type: "text", name: "Top Label", text: "🔥  FRESHLY PREPARED DAILY  •  DINE-IN & DELIVERY", x: cx, y: 74, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#FDE68A", align: "center" },
      { type: "text", name: "Hotel Title", text: name, x: cx, y: 170, fontSize: 68, font: "Lobster", fontWeight: 700, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "shape", name: "Food Photo Frame", shape: "rect", x: pad, y: 272, w: width - pad * 2, h: 270, fill: "#2E1710", radius: 22, strokeWidth: 3, strokeColor: "#F59E0B" },
      { type: "text", name: "Food Photo Hint", text: "CLICK 'REPLACE' TO ADD NYAMA CHOMA / MEAL PHOTO", x: cx, y: 412, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#FCD34D", align: "center" },
      { type: "text", name: "Menu Section", text: "TODAY'S SPECIALS (KES)", x: pad, y: 608, fontSize: 34, font: "Oswald", fontWeight: 800, color: "#F59E0B", align: "left", letterSpacing: 3 },
      { type: "text", name: "M1", text: "Mbuzi Choma (1 Kg) + Ugali & Kachumbari", x: pad, y: 676, fontSize: 32, font: "Montserrat", fontWeight: 600, color: "#FFFBEB", align: "left" },
      { type: "text", name: "MP1", text: "KES 1,100", x: width - pad, y: 676, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "M2", text: "Beef Wet Fry / Dry Fry + Chapati / Ugali", x: pad, y: 746, fontSize: 32, font: "Montserrat", fontWeight: 600, color: "#FFFBEB", align: "left" },
      { type: "text", name: "MP2", text: "KES 350", x: width - pad, y: 746, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "M3", text: "Swahili Beef Pilau + Kachumbari", x: pad, y: 816, fontSize: 32, font: "Montserrat", fontWeight: 600, color: "#FFFBEB", align: "left" },
      { type: "text", name: "MP3", text: "KES 300", x: width - pad, y: 816, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "M4", text: "Full Tilapia Fish (Wet/Dry) + Greens", x: pad, y: 886, fontSize: 32, font: "Montserrat", fontWeight: 600, color: "#FFFBEB", align: "left" },
      { type: "text", name: "MP4", text: "KES 650", x: width - pad, y: 886, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "M5", text: "Chai Special + 2 Chapatis / Mandazi", x: pad, y: 956, fontSize: 32, font: "Montserrat", fontWeight: 600, color: "#FFFBEB", align: "left" },
      { type: "text", name: "MP5", text: "KES 150", x: width - pad, y: 956, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "shape", name: "Order CTA", shape: "rect", x: Math.round(width * 0.14), y: 1125, w: Math.round(width * 0.72), h: 104, fill: "#F59E0B", radius: 52 },
      { type: "text", name: "Order Text", text: "ORDER FAST DELIVERY: 0700 000 000", x: cx, y: 1188, fontSize: 33, font: "Montserrat", fontWeight: 900, color: "#1C0F0A", align: "center" }
    ]
  };
}

export function buildButcheryTemplate(rawQuery = "Prime Fresh Butchery", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /butchery|price\s*list|template|poster|flyer/gi, "PRIME FRESH BUTCHERY");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "butchery_" + Date.now(), name: `Butchery Price List — ${name}`, category: "price_list",
    width, height, bg: "#FFFFFF", bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "Butcher Red Header", shape: "rect", x: 0, y: 0, w: width, h: 250, fill: "#B91C1C", radius: 0 },
      { type: "text", name: "Badge", text: "100% FRESH INSPECTED MEAT  •  DAILY CUTS", x: cx, y: 82, fontSize: 26, font: "Montserrat", fontWeight: 800, color: "#FEE2E2", align: "center", letterSpacing: 2 },
      { type: "text", name: "Shop Title", text: name, x: cx, y: 178, fontSize: 70, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Cut 1", text: "Fresh Beef (On Bone / Steak)", x: pad, y: 365, fontSize: 38, font: "Montserrat", fontWeight: 700, color: "#111827", align: "left" },
      { type: "text", name: "CP1", text: "KES 640 / KG", x: width - pad, y: 365, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#B91C1C", align: "right" },
      { type: "text", name: "Cut 2", text: "Fresh Goat Meat (Mbuzi)", x: pad, y: 475, fontSize: 38, font: "Montserrat", fontWeight: 700, color: "#111827", align: "left" },
      { type: "text", name: "CP2", text: "KES 750 / KG", x: width - pad, y: 475, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#B91C1C", align: "right" },
      { type: "text", name: "Cut 3", text: "Minced Meat (Prime Beef)", x: pad, y: 585, fontSize: 38, font: "Montserrat", fontWeight: 700, color: "#111827", align: "left" },
      { type: "text", name: "CP3", text: "KES 700 / KG", x: width - pad, y: 585, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#B91C1C", align: "right" },
      { type: "text", name: "Cut 4", text: "Kienyeji / Broiler Chicken", x: pad, y: 695, fontSize: 38, font: "Montserrat", fontWeight: 700, color: "#111827", align: "left" },
      { type: "text", name: "CP4", text: "KES 600 / KG", x: width - pad, y: 695, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#B91C1C", align: "right" },
      { type: "text", name: "Cut 5", text: "Matumbo / Liver (Cleaned Fresh)", x: pad, y: 805, fontSize: 38, font: "Montserrat", fontWeight: 700, color: "#111827", align: "left" },
      { type: "text", name: "CP5", text: "KES 450 / KG", x: width - pad, y: 805, fontSize: 42, font: "Oswald", fontWeight: 800, color: "#006837", align: "right" },
      { type: "shape", name: "Choma Note", shape: "rect", x: pad, y: 920, w: width - pad * 2, h: 110, fill: "#FEF2F2", radius: 20, strokeWidth: 3, strokeColor: "#B91C1C" },
      { type: "text", name: "Choma Text", text: "🔥 FREE CHOMA ROASTING & SLICING ON ORDER!", x: cx, y: 988, fontSize: 32, font: "Montserrat", fontWeight: 900, color: "#991B1B", align: "center" },
      { type: "shape", name: "Call Pill", shape: "rect", x: Math.round(width * 0.14), y: 1125, w: Math.round(width * 0.72), h: 104, fill: "#111827", radius: 52 },
      { type: "text", name: "Call Copy", text: "CALL / WHATSAPP DELIVERY: 0700 000 000", x: cx, y: 1188, fontSize: 31, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function buildChemistTemplate(rawQuery = "CarePlus Chemist & Pharmacy", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /chemist|pharmacy|clinic|template|poster|flyer/gi, "CAREPLUS PHARMACY");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "chemist_" + Date.now(), name: `Chemist / Pharmacy — ${name}`, category: "health",
    width, height, bg: "#F8FAFC", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Medical Teal Header", shape: "rect", x: 0, y: 0, w: width, h: 270, fill: "#0F5257", radius: 0 },
      { type: "text", name: "Badge", text: "✚  PPB LICENSED PHARMACY  •  OPEN 24 HOURS", x: cx, y: 84, fontSize: 26, font: "Montserrat", fontWeight: 800, color: "#99F6E4", align: "center", letterSpacing: 2 },
      { type: "text", name: "Pharmacy Name", text: name, x: cx, y: 184, fontSize: 70, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "shape", name: "Photo Slot", shape: "rect", x: pad, y: 315, w: width - pad * 2, h: 320, fill: "#E6FFFA", radius: 24, strokeWidth: 4, strokeColor: "#0F5257" },
      { type: "text", name: "Photo Hint", text: "CLICK 'REPLACE' TO ADD PHARMACY / CLINIC PHOTO", x: cx, y: 480, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#0F5257", align: "center" },
      { type: "text", name: "Services", text: "✔  Genuine Prescription & OTC Medicines\n✔  Free Blood Pressure & Sugar Checks\n✔  Baby Care, Skincare & Wellness Vitamins\n✔  Confidential Pharmacist Consultation\n✔  Fast Discreet Doorstep Delivery", x: pad, y: 718, fontSize: 32, font: "Inter", fontWeight: 700, color: "#0F172A", align: "left" },
      { type: "shape", name: "CTA Pill", shape: "rect", x: Math.round(width * 0.14), y: 1125, w: Math.round(width * 0.72), h: 106, fill: "#10B981", radius: 53 },
      { type: "text", name: "CTA Text", text: "SEND PRESCRIPTION ON WHATSAPP: 0700 000 000", x: cx, y: 1188, fontSize: 28, font: "Montserrat", fontWeight: 900, color: "#052E16", align: "center" }
    ]
  };
}

export function buildHardwareTemplate(rawQuery = "Jenga Hardware & Timber", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /hardware|timber|materials|template|poster|flyer/gi, "JENGA HARDWARE & TIMBER");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "hardware_" + Date.now(), name: `Hardware & Timber Yard — ${name}`, category: "hardware",
    width, height, bg: "#0F172A", bgStyle: "dark_tech_grid",
    layers: [
      { type: "shape", name: "Safety Yellow Top", shape: "rect", x: 0, y: 0, w: width, h: 250, fill: "#F59E0B", radius: 0 },
      { type: "text", name: "Kicker", text: "🛠  WHOLESALE & RETAIL BUILDING SUPPLIES", x: cx, y: 80, fontSize: 26, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center", letterSpacing: 2 },
      { type: "text", name: "Title", text: name, x: cx, y: 178, fontSize: 66, font: "Anton", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "shape", name: "Yard Photo", shape: "rect", x: pad, y: 295, w: width - pad * 2, h: 330, fill: "#1E293B", radius: 22, strokeWidth: 4, strokeColor: "#F59E0B" },
      { type: "text", name: "Yard Hint", text: "CLICK 'REPLACE' TO ADD HARDWARE / STOCK PHOTO", x: cx, y: 465, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#FDE68A", align: "center" },
      { type: "text", name: "Stock List", text: "▪  Cement (Bamburi / Simba / Savanah)\n▪  Coloured Mabati, Steel Bars & Wire Mesh\n▪  Paints, Plumbing Pipes & Electricals\n▪  Treated Timber, Plywood & Doors\n▪  Bulk Site Delivery Available!", x: pad, y: 710, fontSize: 33, font: "Roboto", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "shape", name: "Quote CTA", shape: "rect", x: Math.round(width * 0.14), y: 1125, w: Math.round(width * 0.72), h: 106, fill: "#F59E0B", radius: 53 },
      { type: "text", name: "Quote Phone", text: "WHATSAPP YOUR BQ FOR QUOTE: 0700 000 000", x: cx, y: 1190, fontSize: 29, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" }
    ]
  };
}

export function buildBoutiqueTemplate(rawQuery = "Urban Styles Boutique", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /boutique|mtumba|shoe|shop|template|poster|flyer/gi, "URBAN STYLES BOUTIQUE");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "boutique_" + Date.now(), name: `Boutique & Mtumba Drop — ${name}`, category: "fashion",
    width, height, bg: "#FAF8F5", bgStyle: "soft_mesh",
    layers: [
      { type: "text", name: "Drop Tag", text: "✦  NEW BALE & FRESH COLLECTION JUST LANDED  ✦", x: cx, y: 88, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#722F37", align: "center", letterSpacing: 3 },
      { type: "text", name: "Brand Name", text: name, x: cx, y: 176, fontSize: 66, font: "Playfair Display", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "shape", name: "Fashion Photo", shape: "rect", x: pad, y: 225, w: width - pad * 2, h: 610, fill: "#E2E8F0", radius: 28, strokeWidth: 4, strokeColor: "#722F37" },
      { type: "text", name: "Fashion Hint", text: "CLICK 'REPLACE' TO ADD OUTFIT / SNEAKER PHOTO", x: cx, y: 532, fontSize: 29, font: "Montserrat", fontWeight: 800, color: "#475569", align: "center" },
      { type: "text", name: "Offer Line", text: "DRESSES • SNEAKERS • JEANS • HANDBAGS FROM KES 500", x: cx, y: 920, fontSize: 28, font: "Oswald", fontWeight: 700, color: "#722F37", align: "center", letterSpacing: 2 },
      { type: "text", name: "Delivery Note", text: "Countrywide Parcel Delivery  •  Pay on Delivery Within Nairobi", x: cx, y: 982, fontSize: 27, font: "DM Sans", fontWeight: 700, color: "#334155", align: "center" },
      { type: "shape", name: "Shop Pill", shape: "rect", x: Math.round(width * 0.16), y: 1095, w: Math.round(width * 0.68), h: 106, fill: "#722F37", radius: 53 },
      { type: "text", name: "Shop CTA", text: "ORDER VIA WHATSAPP: 0700 000 000", x: cx, y: 1160, fontSize: 32, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function buildCarWashTemplate(rawQuery = "Sparkle Car Wash & Garage", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /car\s*wash|detailing|garage|template|poster|flyer/gi, "SPARKLE CAR WASH & AUTO");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "carwash_" + Date.now(), name: `Car Wash & Auto Garage — ${name}`, category: "auto",
    width, height, bg: "#0B1120", bgStyle: "dark_tech_grid",
    layers: [
      { type: "text", name: "Top Kicker", text: "🚗  EXECUTIVE AUTO DETAILING & SERVICE BAY", x: cx, y: 84, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#06B6D4", align: "center", letterSpacing: 2 },
      { type: "text", name: "Title", text: name, x: cx, y: 175, fontSize: 68, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "neon" },
      { type: "shape", name: "Car Photo Slot", shape: "rect", x: pad, y: 220, w: width - pad * 2, h: 350, fill: "#1E293B", radius: 24, strokeWidth: 4, strokeColor: "#06B6D4" },
      { type: "text", name: "Car Hint", text: "CLICK 'REPLACE' TO ADD CAR WASH / GARAGE PHOTO", x: cx, y: 398, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#94A3B8", align: "center" },
      { type: "text", name: "S1", text: "Full Body Wash + Interior Vacuum", x: pad, y: 660, fontSize: 34, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P1", text: "KES 300", x: width - pad, y: 660, fontSize: 38, font: "Oswald", fontWeight: 800, color: "#06B6D4", align: "right" },
      { type: "text", name: "S2", text: "Underwash + Engine Steam Clean", x: pad, y: 745, fontSize: 34, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P2", text: "KES 600", x: width - pad, y: 745, fontSize: 38, font: "Oswald", fontWeight: 800, color: "#06B6D4", align: "right" },
      { type: "text", name: "S3", text: "Full Buffing & Interior Detailing", x: pad, y: 830, fontSize: 34, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P3", text: "KES 2,500", x: width - pad, y: 830, fontSize: 38, font: "Oswald", fontWeight: 800, color: "#F59E0B", align: "right" },
      { type: "text", name: "S4", text: "Oil Service, Brake Pads & Diagnostics", x: pad, y: 915, fontSize: 34, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "left" },
      { type: "text", name: "P4", text: "ASK QUOTE", x: width - pad, y: 915, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#4ADE80", align: "right" },
      { type: "shape", name: "CTA Pill", shape: "rect", x: Math.round(width * 0.14), y: 1115, w: Math.round(width * 0.72), h: 106, fill: "#06B6D4", radius: 53 },
      { type: "text", name: "CTA Text", text: "DRIVE IN OR CALL: 0700 000 000", x: cx, y: 1180, fontSize: 33, font: "Montserrat", fontWeight: 900, color: "#0B1120", align: "center" }
    ]
  };
}

export function buildDeliveryTemplate(rawQuery = "Swift Boda & Parcel Errands", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /boda|courier|delivery|errands|template|poster|flyer/gi, "SWIFT ERRANDS & COURIER");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "delivery_" + Date.now(), name: `Boda & Courier Delivery — ${name}`, category: "delivery",
    width, height, bg: "#FFFFFF", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Orange Header", shape: "rect", x: 0, y: 0, w: width, h: 270, fill: "#EA580C", radius: 0 },
      { type: "text", name: "Badge", text: "🏍  SAME-DAY DOORSTEP PARCEL & ERRAND RUNNERS", x: cx, y: 82, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#FFEDD5", align: "center" },
      { type: "text", name: "Brand Title", text: name, x: cx, y: 184, fontSize: 66, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "shape", name: "Rider Photo Slot", shape: "rect", x: pad, y: 315, w: width - pad * 2, h: 330, fill: "#FFF7ED", radius: 24, strokeWidth: 4, strokeColor: "#EA580C" },
      { type: "text", name: "Rider Hint", text: "CLICK 'REPLACE' TO ADD RIDER / DELIVERY PHOTO", x: cx, y: 484, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#C2410C", align: "center" },
      { type: "text", name: "Zones", text: "✔  CBD / Westlands / Kilimani — From KES 250\n✔  Thika Road / Ruiru / Kasarani — From KES 300\n✔  Online Shop Pay-on-Delivery Collection\n✔  Matatu Stage Parcel Drop-Off & Pickups", x: pad, y: 725, fontSize: 32, font: "Montserrat", fontWeight: 700, color: "#0F172A", align: "left" },
      { type: "shape", name: "Dispatch CTA", shape: "rect", x: Math.round(width * 0.14), y: 1120, w: Math.round(width * 0.72), h: 108, fill: "#EA580C", radius: 54 },
      { type: "text", name: "Dispatch Phone", text: "CALL / WHATSAPP RIDER: 0700 000 000", x: cx, y: 1186, fontSize: 32, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function buildLipaNaMpesaTemplates(rawQuery = "Lipa na M-Pesa", width = 1080, height = 1350) {
  const cleanShop = cleanLabel(rawQuery, /lipa\s*na\s*m-?pesa|m-?pesa|template|poster|flyer|till|paybill|buy\s*goods/gi, "OCHIENG'S ENTERPRISES");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.075);
  const qrImg = generateQrDataUrl(`M-PESA TILL: 123456 | ${cleanShop}`, "#006837", "#ffffff");
  const buyGoods = {
    id: "mpesa_till_" + Date.now(), name: `Lipa na M-Pesa (Buy Goods Till) — ${cleanShop}`, category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "subtle_paper",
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
    id: "mpesa_paybill_" + (Date.now() + 1), name: `Lipa na M-Pesa (Paybill) — ${cleanShop}`, category: "mpesa",
    width, height, bg: "#052E16", bgStyle: "dark_tech_grid",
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
  const shopName = cleanLabel(rawQuery, /m-?pesa|agent|float|cash|template|poster|flyer|shop/gi, "OCHIENG'S M-PESA SHOP");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.07);
  const qrImg = generateQrDataUrl(`M-PESA AGENT: 458920 | STORE: 901122 | ${shopName}`, "#006837", "#ffffff");
  return {
    id: "mpesa_agent_" + Date.now(), name: `M-Pesa Agent Float — ${shopName}`, category: "mpesa",
    width, height, bg: "#FFFFFF", bgStyle: "subtle_paper",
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
  const shopName = cleanLabel(rawQuery, /price\s*list|template|poster|flyer/gi, "ROYAL KINYOZI & SALON");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.085);
  return {
    id: "kinyozi_salon_" + Date.now(), name: `${shopName} — Price List`, category: "price_list",
    width, height, bg: "#111114", bgStyle: "soft_mesh",
    layers: [
      { type: "shape", name: "Gold Outer Border", shape: "rect", x: 36, y: 36, w: width - 72, h: height - 72, fill: "#18181B", radius: 28, strokeWidth: 4, strokeColor: "#F59E0B" },
      { type: "text", name: "Top Kicker", text: "♛  EXECUTIVE GROOMING & BEAUTY STUDIO  ♛", x: cx, y: 105, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#F59E0B", align: "center", letterSpacing: 3 },
      { type: "text", name: "Brand Title", text: shopName, x: cx, y: 190, fontSize: 66, font: "Cinzel", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "shape", name: "Gold Divider", shape: "rect", x: cx - 160, y: 222, w: 320, h: 6, fill: "#F59E0B", radius: 3 },
      { type: "text", name: "Section 1 Header", text: "BARBERSHOP / KINYOZI", x: pad, y: 292, fontSize: 32, font: "Oswald", fontWeight: 800, color: "#F59E0B", align: "left", letterSpacing: 3 },
      { type: "text", name: "K1 Service", text: "Executive Skin Fade / Taper", x: pad, y: 356, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K1 Price", text: "KES 300", x: width - pad, y: 356, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "K2 Service", text: "Beard Trim, Line-Up & Hot Towel", x: pad, y: 422, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K2 Price", text: "KES 200", x: width - pad, y: 422, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "K3 Service", text: "Full Cut + Facial Scrub & Massage", x: pad, y: 488, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "K3 Price", text: "KES 600", x: width - pad, y: 488, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "Section 2 Header", text: "SALON, BRAIDING & NAILS", x: pad, y: 636, fontSize: 32, font: "Oswald", fontWeight: 800, color: "#F59E0B", align: "left", letterSpacing: 3 },
      { type: "text", name: "S1 Service", text: "Wash, Deep Treatment & Blowdry", x: pad, y: 702, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S1 Price", text: "KES 700", x: width - pad, y: 702, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "S2 Service", text: "Knotless Braids / Box Braids", x: pad, y: 768, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S2 Price", text: "KES 1,800", x: width - pad, y: 768, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "S3 Service", text: "Gel Manicure & Pedicure", x: pad, y: 834, fontSize: 34, font: "Montserrat", fontWeight: 600, color: "#F8FAFC", align: "left" },
      { type: "text", name: "S3 Price", text: "KES 1,200", x: width - pad, y: 834, fontSize: 36, font: "Oswald", fontWeight: 800, color: "#FBBF24", align: "right" },
      { type: "text", name: "Location & Hours", text: "📍  RUIRU / EASTERN BYPASS  •  OPEN DAILY 8 AM – 9 PM", x: cx, y: 1030, fontSize: 26, font: "Montserrat", fontWeight: 700, color: "#D4D4D8", align: "center" },
      { type: "shape", name: "Booking CTA Pill", shape: "rect", x: Math.round(width * 0.16), y: 1105, w: Math.round(width * 0.68), h: 102, fill: "#F59E0B", radius: 51 },
      { type: "text", name: "Booking Copy", text: "BOOK VIA WHATSAPP: 0700 000 000", x: cx, y: 1168, fontSize: 33, font: "Montserrat", fontWeight: 900, color: "#111114", align: "center" }
    ]
  };
}

export function buildRealEstatePlotsTemplate(rawQuery = "Prime Plots For Sale", width = 1080, height = 1350) {
  const headline = cleanLabel(rawQuery, /template|poster|flyer/gi, "PRIME 50×100 PLOTS FOR SALE");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.07);
  return {
    id: "realestate_plots_" + Date.now(), name: `Real Estate Plots — ${headline}`, category: "realestate",
    width, height, bg: "#052E16", bgStyle: "dark_tech_grid",
    layers: [
      { type: "shape", name: "Top Gold Bar", shape: "rect", x: 0, y: 0, w: width, h: 18, fill: "#F59E0B", radius: 0 },
      { type: "shape", name: "Title Deed Pill", shape: "rect", x: Math.round(width * 0.24), y: 54, w: Math.round(width * 0.52), h: 52, fill: "#F59E0B", radius: 26 },
      { type: "text", name: "Title Deed Tag", text: "✔  READY INDIVIDUAL TITLE DEEDS", x: cx, y: 89, fontSize: 24, font: "Montserrat", fontWeight: 900, color: "#052E16", align: "center", letterSpacing: 1 },
      { type: "text", name: "Main Plot Title", text: headline, x: cx, y: 190, fontSize: 70, font: "Anton", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Location Subtitle", text: "📍  RUIRU KAMAKIS / JUJA FARM — 50×100 FT (1/8 ACRE)", x: cx, y: 248, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#86EFAC", align: "center" },
      { type: "shape", name: "Land Photo Frame", shape: "rect", x: pad, y: 286, w: width - pad * 2, h: 430, fill: "#14532D", radius: 26, strokeWidth: 4, strokeColor: "#4ADE80" },
      { type: "text", name: "Site Photo Hint", text: "CLICK 'REPLACE' TO UPLOAD SITE / PLOT PHOTO", x: cx, y: 505, fontSize: 30, font: "Montserrat", fontWeight: 800, color: "#BBF7D0", align: "center" },
      { type: "shape", name: "Pricing Panel", shape: "rect", x: pad, y: 748, w: width - pad * 2, h: 205, fill: "#FFFFFF", radius: 24 },
      { type: "text", name: "Cash Price Label", text: "CASH OFFER PRICE", x: pad + 36, y: 804, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#065F46", align: "left" },
      { type: "text", name: "Cash Price Value", text: "KES 850,000", x: pad + 36, y: 882, fontSize: 64, font: "Oswald", fontWeight: 800, color: "#DC2626", align: "left" },
      { type: "text", name: "Deposit Terms", text: "DEPOSIT: KES 250,000\nBALANCE IN 6 MONTHS\n0% INTEREST", x: width - pad - 36, y: 816, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#0F172A", align: "right" },
      { type: "text", name: "Amenities Line", text: "⚡ ELECTRICITY   •   💧 PIPED WATER   •   🛣 GRADED ROADS   •   🛡 GATED", x: cx, y: 1022, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#FEF08A", align: "center" },
      { type: "shape", name: "CTA Call Button", shape: "rect", x: Math.round(width * 0.14), y: 1125, w: Math.round(width * 0.72), h: 106, fill: "#F59E0B", radius: 53 },
      { type: "text", name: "CTA Phone", text: "BOOK FREE SITE VISIT: 0700 000 000", x: cx, y: 1190, fontSize: 34, font: "Montserrat", fontWeight: 900, color: "#052E16", align: "center" }
    ]
  };
}

export function buildLaundryTemplate(rawQuery = "Aqualine Laundry Services", width = 1080, height = 1080) {
  const title = cleanLabel(rawQuery, /template|poster|flyer/gi, "AQUALINE LAUNDRY SERVICES");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.07);
  return {
    id: "laundry_" + Date.now(), name: title, category: "flyer",
    width, height, bg: "#FFFFFF", bgStyle: "corporate_wave",
    layers: [
      { type: "text", name: "Laundry Title", text: title, x: cx, y: Math.round(height * 0.13), fontSize: Math.round(width * 0.068), font: "Rubik", fontWeight: 900, color: "#38BDF8", strokeWidth: 5, strokeColor: "#1D4ED8", align: "center", effect: "lift" },
      { type: "text", name: "Laundry Subtitle", text: "FRESH WASH  •  STEAM PRESS  •  FREE PICKUP & DELIVERY", x: cx, y: Math.round(height * 0.20), fontSize: Math.round(width * 0.026), font: "Montserrat", fontWeight: 800, color: "#1E3A8A", align: "center" },
      { type: "shape", name: "Photo Slot Frame", shape: "rect", x: pad, y: Math.round(height * 0.25), w: width - pad * 2, h: Math.round(height * 0.52), fill: "#DBEAFE", radius: 22, strokeWidth: 4, strokeColor: "#2563EB" },
      { type: "text", name: "Photo Hint", text: "CLICK 'REPLACE' TO INSERT YOUR LAUNDRY PHOTO", x: cx, y: Math.round(height * 0.51), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 800, color: "#1D4ED8", align: "center" },
      { type: "shape", name: "CTA Pill", shape: "rect", x: Math.round(width * 0.18), y: Math.round(height * 0.83), w: Math.round(width * 0.64), h: Math.round(height * 0.095), fill: "#1D4ED8", radius: 48 },
      { type: "text", name: "CTA Text", text: "WHATSAPP TO BOOK: 0700 000 000", x: cx, y: Math.round(height * 0.89), fontSize: Math.round(width * 0.03), font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" }
    ]
  };
}

export function buildCyberPriceListTemplate(rawQuery = "Cyber Cafe Price List", width = 1080, height = 1350) {
  const title = cleanLabel(rawQuery, /template|poster|flyer/gi, "CYBER CAFE & OFFICE SERVICES");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "cyber_" + Date.now(), name: title, category: "price_list",
    width, height, bg: "#FFFFFF", bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "Header Band", shape: "rect", x: 0, y: 0, w: width, h: 240, fill: "#1B365D", radius: 0 },
      { type: "text", name: "Main Title", text: title, x: cx, y: 125, fontSize: 66, font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center" },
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


export function buildSchoolAdmissionTemplate(rawQuery = "St. Joseph Academy", width = 1080, height = 1350) {
  const name = cleanLabel(rawQuery, /admission|intake|2026|2027|enrollment|template|poster|flyer/gi, "EXCELLENCE ACADEMY KENYA");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.075);
  const qr = generateQrDataUrl(`ADMISSIONS INQUIRY: ${name} | 0700000000`, "#1B365D", "#FFFFFF");
  return {
    id: "school_adm_" + Date.now(), name: `School Admission — ${name}`, category: "education",
    width, height, bg: "#FFFFFF", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Academic Navy Header", shape: "rect", x: 0, y: 0, w: width, h: 270, fill: "#1B365D", radius: 0 },
      { type: "shape", name: "Gold Strip", shape: "rect", x: 0, y: 270, w: width, h: 16, fill: "#F59E0B", radius: 0 },
      { type: "shape", name: "Intake Pill", shape: "rect", x: Math.round(width * 0.22), y: 42, w: Math.round(width * 0.56), h: 48, fill: "#F59E0B", radius: 24 },
      { type: "text", name: "Intake Tag", text: "🏫  JAN 2027 ADMISSIONS NOW OPEN", x: cx, y: 74, fontSize: 23, font: "Montserrat", fontWeight: 900, color: "#1B365D", align: "center", letterSpacing: 1 },
      { type: "text", name: "School Name", text: name, x: cx, y: 168, fontSize: 64, font: "Cinzel", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Curriculum Levels", text: "PP1–PP2  •  GRADE 1–6  •  JUNIOR SCHOOL (JSS)  •  BOARDING", x: cx, y: 234, fontSize: 23, font: "Montserrat", fontWeight: 800, color: "#DBEAFE", align: "center", letterSpacing: 1 },
      { type: "shape", name: "Campus Photo Frame", shape: "rect", x: pad, y: 318, w: width - pad * 2, h: 350, fill: "#EFF6FF", radius: 24, strokeWidth: 4, strokeColor: "#1B365D" },
      { type: "text", name: "Campus Photo Hint", text: "CLICK 'REPLACE' TO ADD STUDENTS / CAMPUS PHOTO", x: cx, y: 496, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#1B365D", align: "center" },
      { type: "text", name: "Why Choose Us", text: "WHY CHOOSE OUR SCHOOL?", x: pad, y: 734, fontSize: 30, font: "Oswald", fontWeight: 800, color: "#1B365D", align: "left", letterSpacing: 2 },
      { type: "text", name: "Highlights List", text: "✔  Dedicated TSC-Registered Teachers\n✔  Modern CBC Science, ICT & Robotics Labs\n✔  Safe School Transport & Nutritious Meals\n✔  Sports, Music, Scouts & Holistic Mentorship\n✔  Affordable Termly Fee Plans", x: pad, y: 794, fontSize: 29, font: "Inter", fontWeight: 700, color: "#222222", align: "left" },
      { type: "image", name: "Admissions QR", src: qr, origSrc: qr, x: width - pad - 195, y: 765, w: 195, h: 195, frame: "rounded" },
      { type: "text", name: "Location Info", text: "📍  RUIRU / THIKA ROAD  •  INTERVIEWS MON–SAT 8 AM – 4 PM", x: cx, y: 1082, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#475569", align: "center" },
      { type: "shape", name: "Admissions CTA", shape: "rect", x: Math.round(width * 0.14), y: 1132, w: Math.round(width * 0.72), h: 106, fill: "#1B365D", radius: 53 },
      { type: "text", name: "Admissions Phone", text: "ADMISSIONS OFFICE: 0700 000 000", x: cx, y: 1196, fontSize: 33, font: "Montserrat", fontWeight: 900, color: "#FACC15", align: "center" }
    ]
  };
}

export function buildGraduationTemplate(rawQuery = "Graduation Celebration", width = 1080, height = 1350) {
  const gradName = cleanLabel(rawQuery, /graduation|celebration|invite|party|thanksgiving|template|poster|flyer/gi, "BRANDON OCHIENG");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.08);
  return {
    id: "grad_celebrate_" + Date.now(), name: `Graduation Celebration — ${gradName}`, category: "celebration",
    width, height, bg: "#0B1120", bgStyle: "soft_mesh",
    layers: [
      { type: "shape", name: "Gold Royal Frame", shape: "rect", x: 34, y: 34, w: width - 68, h: height - 68, fill: "#111A30", radius: 28, strokeWidth: 5, strokeColor: "#F59E0B" },
      { type: "text", name: "Top Kicker", text: "🎓  CONGRATULATIONS  •  CLASS OF 2026  🎓", x: cx, y: 106, fontSize: 26, font: "Montserrat", fontWeight: 800, color: "#FBBF24", align: "center", letterSpacing: 3 },
      { type: "text", name: "Main Heading", text: "GRADUATION", x: cx, y: 196, fontSize: 82, font: "Cinzel", fontWeight: 900, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "text", name: "Sub Heading", text: "THANKSGIVING & CELEBRATION DINNER", x: cx, y: 248, fontSize: 27, font: "Montserrat", fontWeight: 800, color: "#FDE68A", align: "center", letterSpacing: 3 },
      { type: "shape", name: "Graduate Portrait Frame", shape: "rect", x: Math.round(width * 0.22), y: 286, w: Math.round(width * 0.56), h: 410, fill: "#1E293B", radius: 28, strokeWidth: 5, strokeColor: "#F59E0B" },
      { type: "text", name: "Portrait Hint", text: "CLICK 'REPLACE' TO ADD GRADUATE PHOTO", x: cx, y: 496, fontSize: 27, font: "Montserrat", fontWeight: 800, color: "#CBD5E1", align: "center" },
      { type: "text", name: "Graduate Name", text: gradName, x: cx, y: 786, fontSize: 58, font: "Cinzel", fontWeight: 900, color: "#FBBF24", align: "center" },
      { type: "text", name: "Award & University", text: "DIPLOMA / DEGREE IN BUSINESS INFORMATION TECHNOLOGY\nSTRATHMORE UNIVERSITY", x: cx, y: 848, fontSize: 25, font: "Montserrat", fontWeight: 700, color: "#F8FAFC", align: "center" },
      { type: "shape", name: "Event Details Card", shape: "rect", x: pad, y: 938, w: width - pad * 2, h: 165, fill: "#1E293B", radius: 20, strokeWidth: 2, strokeColor: "#F59E0B" },
      { type: "text", name: "Event Date & Time", text: "📅  SATURDAY, 26 DEC 2026  |  1:00 PM ONWARDS", x: cx, y: 998, fontSize: 28, font: "Oswald", fontWeight: 700, color: "#FFFFFF", align: "center", letterSpacing: 1 },
      { type: "text", name: "Event Venue & Dress", text: "📍  FAMILY GARDENS, NAIROBI  •  DRESS CODE: TOUCH OF GOLD", x: cx, y: 1058, fontSize: 24, font: "Montserrat", fontWeight: 700, color: "#FDE68A", align: "center" },
      { type: "shape", name: "RSVP Button", shape: "rect", x: Math.round(width * 0.18), y: 1142, w: Math.round(width * 0.64), h: 92, fill: "#F59E0B", radius: 46 },
      { type: "text", name: "RSVP Phone", text: "RSVP & CONGRATS: 0700 000 000", x: cx, y: 1199, fontSize: 31, font: "Montserrat", fontWeight: 900, color: "#0B1120", align: "center" }
    ]
  };
}

export function buildMemorialTemplates(rawQuery = "In Loving Memory", width = 1080, height = 1350) {
  const personName = cleanLabel(rawQuery, /memorial|eulogy|funeral|program|programme|burial|sunset|sunrise|in\s*loving\s*memory|template|poster/gi, "LATE MZEI / MAMA FULL NAME");
  const cx = Math.round(width / 2), pad = Math.round(width * 0.085);

  const cover = {
    id: "memorial_cover_" + Date.now(), name: `Memorial Cover — ${personName}`, category: "memorial",
    width, height, bg: "#FAF8F5", bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "Outer Plum Frame", shape: "rect", x: 34, y: 34, w: width - 68, h: height - 68, fill: "#FAF8F5", radius: 22, strokeWidth: 5, strokeColor: "#4B2E59" },
      { type: "shape", name: "Inner Gold Hairline", shape: "rect", x: 52, y: 52, w: width - 104, h: height - 104, fill: "#FAF8F5", radius: 16, strokeWidth: 2, strokeColor: "#B45309" },
      { type: "text", name: "Memorial Header", text: "🕊   CELEBRATION OF A LIFE WELL LIVED   🕊", x: cx, y: 122, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#B45309", align: "center", letterSpacing: 3 },
      { type: "text", name: "Loving Memory", text: "IN LOVING MEMORY OF", x: cx, y: 186, fontSize: 34, font: "Cinzel", fontWeight: 700, color: "#4B2E59", align: "center", letterSpacing: 4 },
      { type: "shape", name: "Portrait Frame", shape: "rect", x: Math.round(width * 0.25), y: 226, w: Math.round(width * 0.50), h: 430, fill: "#EFECE6", radius: 24, strokeWidth: 5, strokeColor: "#B45309" },
      { type: "text", name: "Portrait Hint", text: "CLICK 'REPLACE' TO ADD PORTRAIT PHOTO", x: cx, y: 446, fontSize: 25, font: "Montserrat", fontWeight: 700, color: "#64748B", align: "center" },
      { type: "text", name: "Deceased Full Name", text: personName, x: cx, y: 742, fontSize: 54, font: "Cinzel", fontWeight: 900, color: "#4B2E59", align: "center" },
      { type: "shape", name: "Dates Band", shape: "rect", x: Math.round(width * 0.14), y: 780, w: Math.round(width * 0.72), h: 66, fill: "#4B2E59", radius: 33 },
      { type: "text", name: "Sunrise Sunset", text: "SUNRISE: 12 MAR 1954   •   SUNSET: 14 DEC 2026", x: cx, y: 822, fontSize: 25, font: "Montserrat", fontWeight: 800, color: "#FDE68A", align: "center", letterSpacing: 1 },
      { type: "text", name: "Scripture Quote", text: "\"I have fought the good fight, I have finished the race,\nI have kept the faith.\" — 2 Timothy 4:7", x: cx, y: 924, fontSize: 29, font: "Playfair Display", fontWeight: 700, color: "#334155", align: "center" },
      { type: "shape", name: "Gold Rule", shape: "rect", x: cx - 140, y: 1018, w: 280, h: 4, fill: "#B45309", radius: 2 },
      { type: "text", name: "Service Heading", text: "FUNERAL & THANKSGIVING SERVICE", x: cx, y: 1084, fontSize: 28, font: "Oswald", fontWeight: 700, color: "#4B2E59", align: "center", letterSpacing: 3 },
      { type: "text", name: "Service Details", text: "Tuesday, 29 December 2026  •  10:00 AM\nFamily Home / Local Church Grounds, Kenya\nRest in Eternal Peace", x: cx, y: 1142, fontSize: 27, font: "Montserrat", fontWeight: 600, color: "#222222", align: "center" }
    ]
  };

  const orderOfService = {
    id: "memorial_program_" + (Date.now() + 1), name: `Order of Service — ${personName}`, category: "memorial",
    width, height, bg: "#FAF8F5", bgStyle: "subtle_paper",
    layers: [
      { type: "shape", name: "Header Band", shape: "rect", x: 0, y: 0, w: width, h: 195, fill: "#4B2E59", radius: 0 },
      { type: "shape", name: "Gold Line", shape: "rect", x: 0, y: 195, w: width, h: 10, fill: "#B45309", radius: 0 },
      { type: "text", name: "Program Title", text: "ORDER OF SERVICE & EULOGY", x: cx, y: 98, fontSize: 52, font: "Cinzel", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Person Subtitle", text: `IN LOVING MEMORY OF ${personName}`, x: cx, y: 156, fontSize: 24, font: "Montserrat", fontWeight: 700, color: "#FDE68A", align: "center", letterSpacing: 2 },
      { type: "text", name: "T1", text: "08:00 AM  —  Cortege Leaves Mortuary & Arrival at Home", x: pad, y: 300, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#1E293B", align: "left" },
      { type: "text", name: "T2", text: "09:30 AM  —  Viewing of the Body & Family Prayers", x: pad, y: 382, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#1E293B", align: "left" },
      { type: "text", name: "T3", text: "10:30 AM  —  Opening Hymn, Scripture & Welcome Remarks", x: pad, y: 464, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#1E293B", align: "left" },
      { type: "text", name: "T4", text: "11:15 AM  —  Reading of the Eulogy (English / Kiswahili)", x: pad, y: 546, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#4B2E59", align: "left" },
      { type: "text", name: "T5", text: "11:45 AM  —  Tributes (Family, Friends, Church & Leaders)", x: pad, y: 628, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#1E293B", align: "left" },
      { type: "text", name: "T6", text: "12:45 PM  —  Sermon, Prayers for the Family & Benediction", x: pad, y: 710, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#1E293B", align: "left" },
      { type: "text", name: "T7", text: "01:45 PM  —  Procession to Graveside, Final Rites & Wreaths", x: pad, y: 792, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#4B2E59", align: "left" },
      { type: "text", name: "T8", text: "02:45 PM  —  Vote of Thanks & Refreshments", x: pad, y: 874, fontSize: 30, font: "Montserrat", fontWeight: 700, color: "#1E293B", align: "left" },
      { type: "shape", name: "Appreciation Box", shape: "rect", x: pad, y: 970, w: width - pad * 2, h: 240, fill: "#F3EEF6", radius: 20, strokeWidth: 3, strokeColor: "#4B2E59" },
      { type: "text", name: "Appreciation Header", text: "FAMILY APPRECIATION", x: cx, y: 1030, fontSize: 28, font: "Cinzel", fontWeight: 900, color: "#4B2E59", align: "center" },
      { type: "text", name: "Appreciation Body", text: "We sincerely thank all relatives, friends, neighbours, and church members\nfor your prayers, presence, and generous support during this period.\nMay the Almighty God bless you abundantly.", x: cx, y: 1094, fontSize: 25, font: "Playfair Display", fontWeight: 600, color: "#334155", align: "center" }
    ]
  };

  return [cover, orderOfService];
}


export function buildPoliticalCampaignTemplate(rawQuery = "Support Our Campaign", width = 1080, height = 1350) {
  const cand = cleanLabel(rawQuery, /support|our|campaign|mca|mp|vote|lipa|m-?pesa|template|poster|flyer/gi, "HON. CANDIDATE NAME");
  const cx = Math.round(width / 2), pad = 64;
  return {
    id: "mca_campaign_" + Date.now(), name: `Political Campaign + M-Pesa — ${cand}`, category: "campaign",
    width, height, bg: "#F8FAFC", bgStyle: "corporate_wave",
    layers: [
      { type: "shape", name: "Top Dark Green Header", shape: "rect", x: 0, y: 0, w: width, h: 245, fill: "#0F3D3E", radius: 0 },
      { type: "shape", name: "Kenyan Flag Ribbon", shape: "kenya_ribbon", x: 0, y: 245, w: width, h: 36 },
      { type: "shape", name: "Headline Box", shape: "rect", x: pad, y: 38, w: width - pad * 2, h: 122, fill: "#0F294A", radius: 22, strokeWidth: 3, strokeColor: "#38BDF8", glowColor: "#38BDF8", glowBlur: 18 },
      { type: "text", name: "Main Title", text: "SUPPORT OUR CAMPAIGN", x: cx, y: 120, fontSize: 66, font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center", effect: "lift" },
      { type: "shape", name: "Slogan Pill", shape: "rect", x: 180, y: 174, w: width - 360, h: 52, fill: "#0B1F3A", radius: 26 },
      { type: "text", name: "Slogan", text: "JOIN THE MOVEMENT FOR PROGRESS", x: cx, y: 209, fontSize: 28, font: "Montserrat", fontWeight: 800, color: "#F8FAFC", align: "center", letterSpacing: 2 },
      { type: "shape", name: "Candidate Photo Circle", shape: "circle", x: 76, y: 345, w: 390, h: 390, fill: "#E2E8F0", strokeWidth: 14, strokeColor: "#F59E0B", glowColor: "#F59E0B", glowBlur: 22 },
      { type: "text", name: "Photo Hint", text: "CLICK 'PHOTO IN CIRCLE'\nTO DROP CANDIDATE", x: 271, y: 530, fontSize: 24, font: "Montserrat", fontWeight: 800, color: "#475569", align: "center" },
      { type: "text", name: "Hon Label", text: "HON.", x: 271, y: 805, fontSize: 38, font: "Montserrat", fontWeight: 900, color: "#0F294A", align: "center" },
      { type: "text", name: "Candidate Name", text: cand, x: 271, y: 865, fontSize: 44, font: "Oswald", fontWeight: 800, color: "#D97706", align: "center" },
      { type: "text", name: "Seat Role", text: "— FOR MCA —", x: 271, y: 922, fontSize: 36, font: "Montserrat", fontWeight: 900, color: "#0F294A", align: "center" },
      { type: "text", name: "Ward Name", text: "YOUR WARD NAME ☑", x: 271, y: 974, fontSize: 29, font: "Montserrat", fontWeight: 800, color: "#0F172A", align: "center" },
      { type: "shape", name: "M-Pesa White Card", shape: "rect", x: 515, y: 345, w: 500, h: 590, fill: "#FFFFFF", radius: 28, strokeWidth: 4, strokeColor: "#00A651", shadow: "lift" },
      { type: "shape", name: "M-Pesa Green Top", shape: "rect", x: 515, y: 345, w: 500, h: 112, fill: "#00A651", radius: 24 },
      { type: "shape", name: "M-Pesa Red Stripe", shape: "rect", x: 515, y: 448, w: 500, h: 14, fill: "#E31E24", radius: 0 },
      { type: "text", name: "M-Pesa Header", text: "LIPA NA M-PESA", x: 765, y: 416, fontSize: 44, font: "Montserrat", fontWeight: 900, color: "#FFFFFF", align: "center" },
      { type: "text", name: "Paybill Label", text: "PAYBILL NO.", x: 765, y: 520, fontSize: 28, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "shape", name: "Paybill Box", shape: "rect", x: 550, y: 538, w: 430, h: 96, fill: "#F0FDF4", radius: 18, strokeWidth: 4, strokeColor: "#00A651" },
      { type: "text", name: "Paybill Number", text: "000000", x: 765, y: 612, fontSize: 66, font: "Anton", fontWeight: 900, color: "#0F172A", align: "center", letterSpacing: 6 },
      { type: "text", name: "Acc Label", text: "ACCOUNT NO.", x: 765, y: 682, fontSize: 26, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "shape", name: "Acc Box", shape: "rect", x: 550, y: 698, w: 430, h: 66, fill: "#F0FDF4", radius: 14, strokeWidth: 3, strokeColor: "#00A651" },
      { type: "text", name: "Account Name", text: "CANDIDATE NAME", x: 765, y: 742, fontSize: 30, font: "Montserrat", fontWeight: 900, color: "#0F172A", align: "center" },
      { type: "text", name: "Contribution Note", text: "YOUR CONTRIBUTION\nMAKES A DIFFERENCE!\n• Campaign Materials\n• Community Outreaches\n• Logistical Support", x: 765, y: 808, fontSize: 22, font: "Inter", fontWeight: 700, color: "#1E293B", align: "center" },
      { type: "shape", name: "Vote Seal Glow", shape: "seal_badge", x: cx - 64, y: 985, w: 128, h: 128, fill: "#F59E0B", glowColor: "#F59E0B", glowBlur: 20 },
      { type: "text", name: "Vote Text", text: "VOTE", x: cx, y: 1060, fontSize: 30, font: "Oswald", fontWeight: 800, color: "#0F294A", align: "center" },
      { type: "shape", name: "Bottom Footer Band", shape: "rect", x: 0, y: 1125, w: width, h: 225, fill: "#0F294A", radius: 0 },
      { type: "shape", name: "Bottom Green Glow", shape: "spotlight", x: 640, y: 1040, w: 480, h: 360, fill: "#00A651", opacity: 0.45 },
      { type: "text", name: "Footer Slogan", text: "TOGETHER WE BUILD OUR WARD", x: cx, y: 1205, fontSize: 44, font: "Oswald", fontWeight: 800, color: "#FFFFFF", align: "center", letterSpacing: 2 },
      { type: "text", name: "Social Handles", text: "f @CandidateName   •   𝕏 @CandidateName   •   💬 0700 000 000", x: cx, y: 1270, fontSize: 24, font: "Montserrat", fontWeight: 700, color: "#93C5FD", align: "center" },
      { type: "text", name: "Auth Line", text: "Promoted & Authorized by the Campaign Secretariat", x: cx, y: 1318, fontSize: 19, font: "Inter", fontWeight: 600, color: "#CBD5E1", align: "center" }
    ]
  };
}

export function generateAiTemplatesForQuery(query, width = 1080, height = 1350) {
  const q = (query || "").trim();
  const low = q.toLowerCase();
  if (/mca|mp\b|governor|senator|campaign|vote|ward|candidate|election|movement/.test(low)) return [buildPoliticalCampaignTemplate(q, width, height), ...buildLipaNaMpesaTemplates(q, width, height)];
  if (/school|admission|intake|academy|college|cbc|jss|kindergarten|enroll/.test(low)) return [buildSchoolAdmissionTemplate(q, width, height), buildPromptTemplate(q, width, height, "others")];
  if (/graduat|convocat|class\s*of|degree|diploma|congrat/.test(low)) return [buildGraduationTemplate(q, width, height), buildPromptTemplate(q, width, height, "celebration")];
  if (/memorial|eulogy|funeral|burial|rip|rest\s*in\s*peace|sunset|sunrise|tribute|condolence/.test(low)) return buildMemorialTemplates(q, width, height);
  if (/parcel|shuttle|express\s*booking/.test(low)) return [buildMatatuParcelTemplate(q, width, height), buildMatatuRouteTemplate(q, width, height)];
  if (/matatu|nganya|super\s*metro|bus|stage|fare|psv|route/.test(low)) return [buildMatatuRouteTemplate(q, width, height), buildMatatuParcelTemplate(q, width, height)];
  if (/sacco|chama|dividend|savings|loan|bosa|fosa/.test(low)) return [buildSaccoFinanceTemplate(q, width, height), buildMatatuParcelTemplate(q, width, height)];
  if (/agent|float|withdraw|deposit|super[- ]?agent/.test(low)) return [buildMpesaAgentFloatTemplate(q, width, height), ...buildLipaNaMpesaTemplates(q, width, height)];
  if (/paybill/.test(low)) { const mp = buildLipaNaMpesaTemplates(q, width, height); return [mp[1], mp[0], buildMpesaAgentFloatTemplate(q, width, height)]; }
  if (/m-?pesa|lipa|till|safaricom|buy goods/.test(low)) return [...buildLipaNaMpesaTemplates(q, width, height), buildMpesaAgentFloatTemplate(q, width, height)];
  if (/hotel|restaurant|kibandaski|nyama\s*choma|pilau|cafe|food|menu|catering|eatery/.test(low)) return [buildRestaurantMenuTemplate(q, width, height), buildButcheryTemplate(q, width, height)];
  if (/butcher|butchery|meat|beef|mbuzi|nyama|chicken/.test(low)) return [buildButcheryTemplate(q, width, height), buildRestaurantMenuTemplate(q, width, height)];
  if (/chemist|pharmacy|clinic|hospital|dental|medical|doctor|health/.test(low)) return [buildChemistTemplate(q, width, height), buildPromptTemplate(q, width, height, "others")];
  if (/hardware|timber|cement|mabati|plumbing|paint|construction|building/.test(low)) return [buildHardwareTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  if (/boutique|mtumba|clothes|fashion|dress|shoe|sneaker|bale|mitumba/.test(low)) return [buildBoutiqueTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  if (/car\s*wash|detailing|garage|mechanic|auto|tyre|buffing/.test(low)) return [buildCarWashTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  if (/boda|courier|errand|rider|dispatch|delivery/.test(low)) return [buildDeliveryTemplate(q, width, height), buildMatatuParcelTemplate(q, width, height)];
  if (/kinyozi|barber|salon|braid|hair|manicure|pedicure|dreadlock|shave|grooming/.test(low)) return [buildKinyoziSalonTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  if (/plot|real\s*estate|land|shamba|title\s*deed|ruiru|juja|kamakis|joska|50\s*x\s*100|acre|property/.test(low)) return [buildRealEstatePlotsTemplate(q, width, height), buildPromptTemplate(q, width, height, "realestate")];
  if (/laundry|dry\s*clean|aqualine|duvet|wash/.test(low)) return [buildLaundryTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  if (/cyber|price\s*list|printing|ecitizen|kra/.test(low)) return [buildCyberPriceListTemplate(q, width, height), buildPromptTemplate(q, width, height, "promo")];
  return [buildPromptTemplate(q || "Custom Campaign", width, height, "auto"), buildPromptTemplate(q || "Custom Campaign", width, height, "others")];
}

export function generateCarouselDeckFromQuery(query) {
  const q = (query || "Local Business").trim();
  const low = q.toLowerCase();
  if (/mca|mp\b|governor|senator|campaign|vote|ward|candidate|election|movement/.test(low)) return [buildPoliticalCampaignTemplate(q, width, height), ...buildLipaNaMpesaTemplates(q, width, height)];
  if (/school|admission|intake|academy|college|cbc|jss/.test(low)) {
    return {
      brandPatch: { bg: "#F8FAFC", card: "#EFF6FF", fg: "#0F172A", acc: "#1B365D", bgStyle: "corporate_wave" },
      slides: [
        { role: "cover", tag: "SCHOOL ADMISSIONS OPEN", title: `${q}: Enroll for Jan 2027`, body: "Quality CBC education, dedicated TSC teachers, and holistic mentorship. Swipe for details →" },
        { role: "content", tag: "01 • LEVELS OFFERED", title: "PP1–PP2, Primary & Junior School", body: "Structured learning pathways with modern science labs, ICT classes, and co-curricular clubs." },
        { role: "content", tag: "02 • CAMPUS CARE", title: "Safe Transport & Balanced Meals", body: "Reliable bus routes, secure grounds, and flexible termly fee payment plans." },
        { role: "cta", tag: "BOOK INTERVIEW", title: "Visit Our Admissions Office", body: "Call or WhatsApp 0700 000 000 Monday–Saturday (8 AM – 4 PM) to reserve a slot." }
      ]
    };
  }
  if (/graduat|convocat|class\s*of|degree|diploma/.test(low)) {
    return {
      brandPatch: { bg: "#0B1120", card: "#1E293B", fg: "#FFFFFF", acc: "#F59E0B", bgStyle: "soft_mesh" },
      slides: [
        { role: "cover", tag: "CLASS OF 2026", title: `${q}: Celebrating a Milestone`, body: "Hard work, late nights, and grace paid off. Swipe for thanksgiving & dinner details →" },
        { role: "content", tag: "01 • GRATITUDE", title: "Thank You Family, Mentors & Friends", body: "Every word of encouragement and prayer carried this journey across the finish line." },
        { role: "cta", tag: "YOU ARE INVITED", title: "Join the Celebration Dinner", body: "Saturday 26 Dec 2026 at 1:00 PM • Touch of Gold dress code • RSVP: 0700 000 000." }
      ]
    };
  }
  if (/memorial|eulogy|funeral|burial|sunset|sunrise/.test(low)) {
    return {
      brandPatch: { bg: "#FAF8F5", card: "#F3EEF6", fg: "#1E293B", acc: "#4B2E59", bgStyle: "subtle_paper" },
      slides: [
        { role: "cover", tag: "IN LOVING MEMORY", title: `${q}: Celebrating a Life Well Lived`, body: "Forever cherished in our hearts. Swipe for funeral service and order of programme →" },
        { role: "content", tag: "01 • SERVICE DETAILS", title: "Funeral & Thanksgiving Service", body: "Tuesday, 29 December 2026 at 10:00 AM • Family Home / Church Grounds." },
        { role: "cta", tag: "REST IN PEACE", title: "2 Timothy 4:7", body: "I have fought the good fight, I have finished the race, I have kept the faith." }
      ]
    };
  }
  if (/matatu|nganya|stage|route|parcel|shuttle/.test(low)) {
    return {
      brandPatch: { bg: "#0B1120", card: "#1E293B", fg: "#FFFFFF", acc: "#FACC15", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "MATATU & SACCO TRANSIT", title: `${q}: Safe, Fast & Cashless`, body: "Daily departures, transparent stage fares, and same-day parcel delivery. Swipe for routes →" },
        { role: "content", tag: "01 • ROUTES & FARES", title: "CBD ↔ Roysambu ↔ Ruiru ↔ Thika", body: "Clear, standardized fares (KES 70 – 150) with instant Lipa na M-Pesa checkout onboard." },
        { role: "content", tag: "02 • PARCEL EXPRESS", title: "Send Parcels Same Day", body: "Drop your package at our stage office and track delivery to your recipient within hours." },
        { role: "cta", tag: "BOOK OR INQUIRE", title: "Save Our Stage Hotline", body: "Call or WhatsApp 0700 000 000 for seat reservations, lost items, or parcel dispatch." }
      ]
    };
  }
  if (/sacco|chama|savings|loan|dividend/.test(low)) {
    return {
      brandPatch: { bg: "#0F172A", card: "#1E293B", fg: "#FFFFFF", acc: "#10B981", bgStyle: "corporate_wave" },
      slides: [
        { role: "cover", tag: "SACCO WEALTH BUILDER", title: `${q}: Save Monthly, Borrow 3×`, body: "Earn competitive annual dividends and unlock low-interest development loans. Swipe to join →" },
        { role: "content", tag: "01 • EASY SAVINGS", title: "Start From KES 1,000 / Month", body: "Deposit conveniently via M-Pesa Paybill and build your share capital automatically." },
        { role: "content", tag: "02 • MEMBER LOANS", title: "1% Monthly Interest on Reducing Balance", body: "Access Biashara, School Fees, and Instant Mobile Emergency loans with fast approval." },
        { role: "cta", tag: "BECOME A MEMBER", title: "Join With Your ID & KRA PIN", body: "WhatsApp 0700 000 000 today to receive your digital registration form." }
      ]
    };
  }
  if (/hotel|restaurant|nyama|butcher|food|menu/.test(low)) {
    return {
      brandPatch: { bg: "#1C0F0A", card: "#2E1710", fg: "#FFFBEB", acc: "#F59E0B", bgStyle: "soft_mesh" },
      slides: [
        { role: "cover", tag: "FRESH DAILY MENU", title: `${q}: Hot, Fresh & Affordable`, body: "From sizzling Mbuzi Choma to home-style Pilau and fresh cuts. Swipe for KES prices →" },
        { role: "content", tag: "01 • BESTSELLERS", title: "Mbuzi Choma & Beef Wet Fry", body: "Served hot with soft ugali, layered chapati, greens, and fresh kachumbari." },
        { role: "content", tag: "02 • FAST DELIVERY", title: "Hot Delivery to Your Office or Home", body: "Order on WhatsApp and pay smoothly via Lipa na M-Pesa Till." },
        { role: "cta", tag: "ORDER NOW", title: "Craving Great Food Today?", body: "Call or WhatsApp 0700 000 000 now for fast dispatch." }
      ]
    };
  }
  if (/chemist|pharmacy|clinic|hardware|boutique|mtumba|car\s*wash|boda|courier/.test(low)) {
    return {
      brandPatch: { bg: "#0F172A", card: "#1E293B", fg: "#F8FAFC", acc: "#06B6D4", bgStyle: "corporate_wave" },
      slides: [
        { role: "cover", tag: "LOCAL BUSINESS SPOTLIGHT", title: `${q}: Quality You Can Trust`, body: "Transparent KES pricing, friendly service, and instant WhatsApp ordering. Swipe for details →" },
        { role: "content", tag: "01 • WHAT WE OFFER", title: "Top Services & Daily Deals", body: `Everything you need under one roof for ${q} — inspected, genuine, and fairly priced.` },
        { role: "content", tag: "02 • EASY PAYMENT", title: "Cashless Lipa na M-Pesa & Delivery", body: "Skip the traffic—order from your phone and get fast same-day doorstep delivery." },
        { role: "cta", tag: "VISIT OR ORDER", title: "Ready to Get Started?", body: "WhatsApp 0700 000 000 today to book, request a quote, or place your order." }
      ]
    };
  }
  if (/agent|float|withdraw|deposit/.test(low)) {
    return {
      brandPatch: { bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#4ADE80", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "M-PESA AGENT SERVICES", title: `${q}: Instant Cash & Float`, body: "Fast deposits, withdrawals, and bulk float rebalancing without queues →" },
        { role: "content", tag: "01 • AGENT DETAILS", title: "Agent No: 458 920 | Store: 901 122", body: "Verify the agent and store number on your phone before confirming." },
        { role: "cta", tag: "VISIT US TODAY", title: "Carry Your Original National ID", body: "WhatsApp 0700 000 000 to confirm large float availability before coming." }
      ]
    };
  }
  if (/kinyozi|barber|salon|braid|hair/.test(low)) {
    return {
      brandPatch: { bg: "#121212", card: "#18181B", fg: "#F8FAFC", acc: "#F59E0B", bgStyle: "soft_mesh" },
      slides: [
        { role: "cover", tag: "GROOMING & BEAUTY", title: `${q}: Fresh Look, Sharp Rates`, body: "Clean fades, hot-towel shaves, knotless braids, and gel nails under one roof →" },
        { role: "content", tag: "01 • KINYOZI & SALON", title: "Cuts From KES 300 | Braids KES 1,800", body: "Open daily 8 AM – 9 PM with clean tools and experienced stylists." },
        { role: "cta", tag: "BOOK YOUR CHAIR", title: "Skip the Weekend Queue", body: "WhatsApp 0700 000 000 to reserve your slot today." }
      ]
    };
  }
  if (/plot|real\s*estate|land|shamba|title\s*deed|ruiru|juja|kamakis/.test(low)) {
    return {
      brandPatch: { bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#F59E0B", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "READY TITLE DEEDS", title: `${q}: Own a 50×100 Plot Today`, body: "Prime plots along Ruiru / Eastern Bypass with flexible 6-month plans →" },
        { role: "content", tag: "01 • FLEXIBLE PAYMENT", title: "Cash KES 850K or Deposit KES 250K", body: "Water, electricity, and graded roads already on site with ready freehold titles." },
        { role: "cta", tag: "FREE SITE VISIT", title: "Tour Every Wednesday & Saturday", body: "Call or WhatsApp 0700 000 000 to book your free seat." }
      ]
    };
  }
  if (/m-?pesa|lipa|till|paybill/.test(low)) {
    return {
      brandPatch: { bg: "#052E16", card: "#14532D", fg: "#FFFFFF", acc: "#4ADE80", bgStyle: "dark_tech_grid" },
      slides: [
        { role: "cover", tag: "LIPA NA M-PESA GUIDE", title: `Pay Faster with ${q}`, body: "Simple cashless checkout for our customers. Swipe for Till & Paybill details →" },
        { role: "content", tag: "01 • ENTER TILL", title: "Till Number: 123 456", body: "Confirm the merchant name on screen before entering your PIN." },
        { role: "cta", tag: "NEED HELP?", title: "Save This Payment Card", body: "WhatsApp us at 0700 000 000 for instant order confirmation." }
      ]
    };
  }
  return {
    brandPatch: null,
    slides: [
      { role: "cover", tag: "SWIPE GUIDE", title: `${q}: Complete Breakdown`, body: "Everything you need to know in 4 quick, mobile-friendly slides →" },
      { role: "content", tag: "01 • KEY INSIGHT", title: "Focus on Clarity & Action", body: `Standardize your ${q} workflow with clean templates so quality stays 10/10 every time.` },
      { role: "content", tag: "02 • PROOF", title: "Track Real Results", body: "Measure saves, WhatsApp inquiries, and conversions weekly instead of guessing." },
      { role: "cta", tag: "NEXT STEP", title: "Save & Share This Guide", body: "Bookmark this carousel and follow for more practical frameworks." }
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
        if (item.url) results.push({ title: (item.title || q).slice(0, 38), thumb: item.thumbnail || item.url, url: item.url, source: item.source || "Openverse" });
      });
    }).catch(() => {});

  const wikiFetch = fetch(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&origin=*`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
      pages.forEach((p) => {
        const info = p.imageinfo?.[0], url = info?.thumburl || info?.url;
        if (url && /\.(png|jpg|jpeg|webp)/i.test(url)) results.push({ title: (p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, "").slice(0, 38), thumb: info.thumburl || url, url, source: "Wikimedia" });
      });
    }).catch(() => {});

  await Promise.allSettled([openverseFetch, wikiFetch]);
  return results.slice(0, 10);
}












