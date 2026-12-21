export const RESUME_ACCENT_COLORS = [
  { name: "Classic Navy", hex: "#1B365D" },
  { name: "Deep Slate Blue", hex: "#2C4D75" },
  { name: "Executive Teal", hex: "#0F5257" },
  { name: "Steel Blue", hex: "#4682B4" },
  { name: "Midnight Blue", hex: "#191970" },
  { name: "Forest Green", hex: "#1E4D2B" },
  { name: "Deep Emerald", hex: "#046307" },
  { name: "Muted Sage", hex: "#4A6B5D" },
  { name: "Burgundy / Wine", hex: "#722F37" },
  { name: "Terracotta Rust", hex: "#A04030" },
  { name: "Deep Plum", hex: "#4B2E59" }
];

export const RESUME_NEUTRAL_COLORS = [
  { name: "Charcoal Black (Body)", hex: "#222222" },
  { name: "Dark Slate Gray (Subhead)", hex: "#334155" },
  { name: "Cool Gray (Dates/Meta)", hex: "#64748B" },
  { name: "Pure Crisp White (Page)", hex: "#FFFFFF" }
];

export const LINKEDIN_BG_COLORS = [
  { name: "LinkedIn Dark Navy", hex: "#0F172A" },
  { name: "Obsidian Charcoal", hex: "#121212" },
  { name: "Warm Alabaster", hex: "#F8FAFC" },
  { name: "Soft Cream", hex: "#FAF8F5" },
  { name: "Deep Royal Navy", hex: "#1E293B" }
];

export const LINKEDIN_ACCENT_COLORS = [
  { name: "Electric Blue", hex: "#2563EB" },
  { name: "Vibrant Cyan", hex: "#06B6D4" },
  { name: "Bright Emerald", hex: "#10B981" },
  { name: "Signal Amber / Gold", hex: "#F59E0B" },
  { name: "Coral Red", hex: "#EF4444" },
  { name: "Electric Violet", hex: "#7C3AED" },
  { name: "Lime Mint", hex: "#84CC16" }
];

export const LINKEDIN_CARD_COLORS = [
  { name: "Soft Ice Blue", hex: "#EFF6FF" },
  { name: "Muted Slate Border", hex: "#CBD5E1" },
  { name: "Dark Card Slate", hex: "#1E293B" }
];

export function hexToRgbArray(hex, fallback = [27, 54, 93]) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return fallback;
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
