export const ICON_QUICK_CHIPS = [
  { label: "WhatsApp", q: "whatsapp" },
  { label: "Phone", q: "phone" },
  { label: "Location", q: "map-marker" },
  { label: "Money / Pay", q: "cash" },
  { label: "Bus / Matatu", q: "bus" },
  { label: "Scissors", q: "scissors" },
  { label: "Home / Land", q: "home" },
  { label: "Food", q: "food" },
  { label: "School / Grad", q: "school" },
  { label: "Cross / Faith", q: "cross" },
  { label: "Car", q: "car" },
  { label: "Verified", q: "check-decagram" }
];

export async function searchIconifyIcons(query, limit = 18) {
  const q = (query || "").trim();
  if (!q) return [];
  try {
    const res = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.icons) ? data.icons : [];
  } catch {
    return [];
  }
}

export function getIconifyPreviewUrl(iconName, colorHex = "#f8fafc") {
  const [prefix, name] = (iconName || "").split(":");
  if (!prefix || !name) return "";
  return `https://api.iconify.design/${encodeURIComponent(prefix)}/${encodeURIComponent(name)}.svg?color=${encodeURIComponent(colorHex)}&width=96&height=96`;
}

// Fetches SVG XML and converts to a non-tainted data URL so Canvas exports & Photo Merge always work
export async function fetchIconSvgDataUrl(iconName, colorHex = "#ffffff") {
  const [prefix, name] = (iconName || "").split(":");
  if (!prefix || !name) return null;
  try {
    const url = `https://api.iconify.design/${encodeURIComponent(prefix)}/${encodeURIComponent(name)}.svg?color=${encodeURIComponent(colorHex)}&width=256&height=256`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const svgText = await res.text();
    if (!svgText.includes("<svg")) return null;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
  } catch {
    return null;
  }
}
