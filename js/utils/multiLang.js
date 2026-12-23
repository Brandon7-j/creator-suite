import { translateTextBetweenEnSw } from "./kiswahiliHelper.js?v=54";

export const TOP_LANGUAGES = [
  { code: "sw", label: "🇰🇪 Kiswahili (Swahili)", rtl: false, latinPdf: true },
  { code: "en", label: "🇬🇧 English", rtl: false, latinPdf: true },
  { code: "fr", label: "🇫🇷 Français (French)", rtl: false, latinPdf: true },
  { code: "es", label: "🇪🇸 Español (Spanish)", rtl: false, latinPdf: true },
  { code: "ar", label: "🇸🇦 العربية (Arabic)", rtl: true, latinPdf: false },
  { code: "zh-CN", label: "🇨🇳 中文 (Mandarin Chinese)", rtl: false, latinPdf: false },
  { code: "hi", label: "🇮🇳 हिन्दी (Hindi)", rtl: false, latinPdf: false },
  { code: "pt", label: "🇵🇹 Português (Portuguese)", rtl: false, latinPdf: true },
  { code: "bn", label: "🇧🇩 বাংলা (Bengali)", rtl: false, latinPdf: false },
  { code: "ru", label: "🇷🇺 Русский (Russian)", rtl: false, latinPdf: false },
  { code: "ur", label: "🇵🇰 اردو (Urdu)", rtl: true, latinPdf: false },
  { code: "id", label: "🇮🇩 Bahasa Indonesia", rtl: false, latinPdf: true },
  { code: "de", label: "🇩🇪 Deutsch (German)", rtl: false, latinPdf: true },
  { code: "ja", label: "🇯🇵 日本語 (Japanese)", rtl: false, latinPdf: false },
  { code: "tr", label: "🇹🇷 Türkçe (Turkish)", rtl: false, latinPdf: true },
  { code: "it", label: "🇮🇹 Italiano (Italian)", rtl: false, latinPdf: true }
];

const LANG_LABELS = {
  sw: { toc: "YALIYOMO", page: "Ukurasa", of: "kati ya", descIntro: "Muhtasari:" },
  en: { toc: "TABLE OF CONTENTS", page: "Page", of: "of", descIntro: "Overview:" },
  fr: { toc: "TABLE DES MATIÈRES", page: "Page", of: "sur", descIntro: "Aperçu :" },
  es: { toc: "ÍNDICE", page: "Página", of: "de", descIntro: "Resumen:" },
  ar: { toc: "جدول المحتويات", page: "صفحة", of: "من", descIntro: "ملخص:" },
  "zh-CN": { toc: "目录", page: "第", of: "页 / 共", descIntro: "简介：" },
  hi: { toc: "विषय-सूची", page: "पृष्ठ", of: "में से", descIntro: "सारांश:" },
  pt: { toc: "ÍNDICE", page: "Página", of: "de", descIntro: "Resumo:" },
  bn: { toc: "সূচীপত্র", page: "পৃষ্ঠা", of: "এর", descIntro: "সারাংশ:" },
  ru: { toc: "СОДЕРЖАНИЕ", page: "Стр.", of: "из", descIntro: "Обзор:" },
  ur: { toc: "فہرست", page: "صفحہ", of: "از", descIntro: "خلاصہ:" },
  id: { toc: "DAFTAR ISI", page: "Halaman", of: "dari", descIntro: "Ringkasan:" },
  de: { toc: "INHALTSVERZEICHNIS", page: "Seite", of: "von", descIntro: "Überblick:" },
  ja: { toc: "目次", page: "ページ", of: "/", descIntro: "概要：" },
  tr: { toc: "İÇİNDEKİLER", page: "Sayfa", of: "/", descIntro: "Özet:" },
  it: { toc: "INDICE", page: "Pagina", of: "di", descIntro: "Panoramica:" }
};

export function getLangMeta(code) {
  return TOP_LANGUAGES.find((l) => l.code === code) || TOP_LANGUAGES[0];
}

export function getLangLabels(code) {
  return LANG_LABELS[code] || LANG_LABELS.en;
}

export function formatPageFooter(code, page, total) {
  const lbl = getLangLabels(code);
  if (code === "zh-CN") return `第 ${page} 页 / 共 ${total} 页`;
  if (code === "ja") return `${page} / ${total} ページ`;
  return `${lbl.page} ${page} ${lbl.of} ${total}`;
}

export function detectSimpleLang(text) {
  const t = (text || "").trim();
  if (!t) return "en";
  if (/[\u0600-\u06FF]/.test(t)) return /[\u0679\u067E\u0686\u06BA\u06C1\u06D2]/.test(t) ? "ur" : "ar";
  if (/[\u4E00-\u9FFF]/.test(t)) return "zh-CN";
  if (/[\u3040-\u30FF]/.test(t)) return "ja";
  if (/[\u0900-\u097F]/.test(t)) return "hi";
  if (/[\u0980-\u09FF]/.test(t)) return "bn";
  if (/[\u0400-\u04FF]/.test(t)) return "ru";
  const low = " " + t.toLowerCase() + " ";
  if (/\b(na|kwa|ya|wa|hii|sana|karibu|huduma|bei|nambari|ukurasa|shule|maisha|piga|simu|bure|leo|asante)\b/.test(low)) return "sw";
  if (/\b(le|la|les|pour|avec|dans|bonjour|merci|nous|vous|est|des|une)\b/.test(low)) return "fr";
  if (/\b(el|la|los|para|con|hola|gracias|este|esta|una|por)\b/.test(low)) return "es";
  if (/\b(não|para|com|obrigado|você|uma|dos|das)\b/.test(low)) return "pt";
  if (/\b(und|der|die|das|mit|für|ist|nicht|ein|eine)\b/.test(low)) return "de";
  return "en";
}

async function translateChunk(text, fromCode, toCode) {
  const clean = (text || "").trim();
  if (!clean) return text;
  const src = fromCode && fromCode !== "auto" ? fromCode : detectSimpleLang(clean);
  if (src === toCode) return text;

  // Protect URLs and emails from getting mangled during translation
  const tokens = [];
  const masked = clean.replace(/(https?:\/\/[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, (m) => {
    const key = `__URL${tokens.length}__`;
    tokens.push(m);
    return key;
  });

  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(masked)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(toCode)}`);
    if (res.ok) {
      const data = await res.json();
      let translated = data?.responseData?.translatedText;
      if (translated && !/MYMEMORY WARNING|INVALID LANGUAGE/i.test(translated)) {
        tokens.forEach((orig, i) => { translated = translated.replace(new RegExp(`__URL${i}__`, "gi"), orig); });
        return translated;
      }
    }
  } catch {}

  // Offline Kenyan Kiswahili fallback when En <-> Sw
  if ((src === "en" && toCode === "sw") || (src === "sw" && toCode === "en")) {
    return translateTextBetweenEnSw(clean, toCode);
  }
  return text;
}

export async function translateTextOnline(text, fromCode = "auto", toCode = "sw") {
  if (!text || !text.trim()) return text;
  const lines = String(text).split("\n");
  const out = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { out.push(""); continue; }

    // Preserve markdown/table structure while translating cell/line text
    const headingMatch = line.match(/^(\s*##\s+)(.+)$/);
    const bulletMatch = line.match(/^(\s*-\s+)(.+)$/);
    if (headingMatch) {
      out.push(headingMatch[1] + (await translateChunk(headingMatch[2], fromCode, toCode)));
      continue;
    }
    if (bulletMatch) {
      out.push(bulletMatch[1] + (await translateChunk(bulletMatch[2], fromCode, toCode)));
      continue;
    }
    if (trimmed.includes("|") && trimmed.split("|").length >= 2) {
      const cells = trimmed.split("|");
      const translatedCells = [];
      for (const c of cells) translatedCells.push(await translateChunk(c.trim(), fromCode, toCode));
      out.push(translatedCells.join(" | "));
      continue;
    }

    // Split long paragraphs safely under 420 chars for MyMemory API
    if (trimmed.length > 420) {
      const sents = trimmed.split(/(?<=[.!?])\s+/);
      const tSents = [];
      for (const s of sents) tSents.push(await translateChunk(s, fromCode, toCode));
      out.push(tSents.join(" "));
    } else {
      out.push(await translateChunk(trimmed, fromCode, toCode));
    }
  }
  return out.join("\n");
}

export async function generateAutoDescription(title, rawText, fromCode = "auto", targetCode = "en") {
  const plainLines = (rawText || "")
    .split("\n")
    .map((l) => l.replace(/^##\s+|^-\s+|^NOTE:\s*/i, "").trim())
    .filter((l) => l && !l.includes("|"));
  const keySnippet = plainLines.slice(0, 2).join(" ").slice(0, 220);
  const baseDesc = keySnippet
    ? `${(title || "Document").trim()} — ${keySnippet}`
    : `${(title || "Document").trim()}: Structured guide and key takeaways.`;
  const translated = await translateChunk(baseDesc, fromCode, targetCode);
  return translated.length > 180 ? translated.slice(0, 177).trim() + "..." : translated;
}





















