function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function escHtml(s) {
  return (s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function escXml(s) {
  return (s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[m]));
}

function escRtf(s) {
  return (s || "")
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/[^\x00-\x7F]/g, (ch) => `\\u${ch.charCodeAt(0)}?`);
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function extractRows(blocks, state) {
  const tables = blocks.filter((b) => b.type === "table");
  if (tables.length) return tables.flatMap((t) => t.rows);
  const rows = [["Section", "Type", "Content"]];
  let sec = state.title || "Overview";
  blocks.forEach((b) => {
    if (b.type === "heading") { sec = b.text; }
    else if (b.type === "list") { b.items.forEach((it) => rows.push([sec, "Bullet", it])); }
    else if (b.type === "callout") { rows.push([sec, "Callout", b.text]); }
    else if (b.type === "para") { rows.push([sec, "Paragraph", b.text]); }
  });
  return rows;
}

export function exportByFormat(format, state, blocks, previewHtml, palette, baseName) {
  const title = state.title || "Ochieng's Notes";
  const fontCss = state.font === "times" ? "Georgia, serif" : "Inter, Calibri, Arial, sans-serif";

  if (format === "doc") {
    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${escHtml(title)}</title></head><body style="font-family:${fontCss};font-size:11pt;color:${palette.body};line-height:1.45;">${previewHtml}</body></html>`;
    triggerDownload(new Blob(["\ufeff", docHtml], { type: "application/msword;charset=utf-8" }), `${baseName}.doc`);
    return `${baseName}.doc`;
  }

  if (format === "rtf") {
    let rtf = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\fs22\\b\\fs36 ${escRtf(title)}\\b0\\fs22\\par\n`;
    if (state.subtitle) rtf += `\\i ${escRtf(state.subtitle)}\\i0\\par\\par\n`;
    blocks.forEach((b) => {
      if (b.type === "heading") rtf += `\\par\\b\\fs28 ${escRtf(b.text)}\\b0\\fs22\\par\n`;
      else if (b.type === "list") b.items.forEach((it) => { rtf += `\\bullet  ${escRtf(it)}\\par\n`; });
      else if (b.type === "table") b.rows.forEach((r) => { rtf += `${r.map(escRtf).join("  |  ")}\\par\n`; });
      else rtf += `${escRtf(b.text)}\\par\\par\n`;
    });
    if (state.author) rtf += `\\par\\fs18 ${escRtf(state.author)}\\par`;
    rtf += "}";
    triggerDownload(new Blob([rtf], { type: "application/rtf" }), `${baseName}.rtf`);
    return `${baseName}.rtf`;
  }

  if (format === "txt") {
    const lines = [title.toUpperCase(), state.subtitle || "", "=".repeat(48), ""];
    blocks.forEach((b) => {
      if (b.type === "heading") lines.push("", b.text.toUpperCase(), "-".repeat(b.text.length));
      else if (b.type === "list") b.items.forEach((it) => lines.push(`* ${it}`));
      else if (b.type === "table") b.rows.forEach((r) => lines.push(r.join(" | ")));
      else lines.push(b.text, "");
    });
    if (state.author) lines.push("", `— ${state.author}`);
    triggerDownload(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }), `${baseName}.txt`);
    return `${baseName}.txt`;
  }

  if (format === "md") {
    const lines = [`# ${title}`, state.subtitle ? `_${state.subtitle}_` : "", ""];
    blocks.forEach((b) => {
      if (b.type === "heading") lines.push(`## ${b.text}`, "");
      else if (b.type === "callout") lines.push(`> ${b.text}`, "");
      else if (b.type === "list") { b.items.forEach((it) => lines.push(`- ${it}`)); lines.push(""); }
      else if (b.type === "table" && b.rows.length) {
        lines.push(`| ${b.rows[0].join(" | ")} |`, `| ${b.rows[0].map(() => "---").join(" | ")} |`);
        b.rows.slice(1).forEach((r) => lines.push(`| ${r.join(" | ")} |`));
        lines.push("");
      } else lines.push(b.text, "");
    });
    triggerDownload(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }), `${baseName}.md`);
    return `${baseName}.md`;
  }

  if (format === "html") {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${escHtml(title)}</title><style>body{font-family:${fontCss};background:#f1f5f9;color:${palette.body};margin:0;padding:32px 16px}.page{max-width:820px;margin:0 auto;background:#fff;padding:42px 48px;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.08)}.doc-callout{border-left:4px solid ${palette.primary};background:#f1f5f9;padding:12px 16px;border-radius:0 8px 8px 0;margin:14px 0}.doc-table{width:100%;border-collapse:collapse;margin:14px 0}.doc-table th,.doc-table td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left}.doc-table th{background:${palette.primary};color:#fff}</style></head><body><main class="page">${previewHtml}</main></body></html>`;
    triggerDownload(new Blob([html], { type: "text/html;charset=utf-8" }), `${baseName}.html`);
    return `${baseName}.html`;
  }

  if (format === "slides") {
    const slideGroups = [];
    let cur = { title, items: state.subtitle ? [state.subtitle] : [] };
    blocks.forEach((b) => {
      if (b.type === "heading") { slideGroups.push(cur); cur = { title: b.text, items: [] }; }
      else if (b.type === "list") cur.items.push(...b.items);
      else if (b.type === "table") cur.items.push(...b.rows.map((r) => r.join(" — ")));
      else cur.items.push(b.text);
    });
    slideGroups.push(cur);
    const slidesHtml = slideGroups.map((sl, i) => `<section class="slide"><div><small>${i + 1} / ${slideGroups.length}</small><h1>${escHtml(sl.title)}</h1><ul>${sl.items.map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul><footer>${escHtml(state.author || "")}</footer></div></section>`).join("");
    const deck = `<!doctype html><html><head><meta charset="utf-8"/><title>${escHtml(title)} — Slides</title><style>body{margin:0;font-family:${fontCss};background:#0f172a;color:#f8fafc}.slide{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:48px;box-sizing:border-box;border-bottom:2px solid #1e293b;page-break-after:always}.slide>div{max-width:900px;width:100%;background:#131c31;padding:48px;border-radius:18px;border-top:6px solid ${palette.accent}}h1{color:#fff;margin-top:8px}li{font-size:1.2rem;margin:12px 0;line-height:1.5}small,footer{color:#94a3b8}</style></head><body>${slidesHtml}</body></html>`;
    triggerDownload(new Blob([deck], { type: "text/html;charset=utf-8" }), `${baseName}-slides.html`);
    return `${baseName}-slides.html`;
  }

  if (format === "csv" || format === "tsv") {
    const sep = format === "tsv" ? "\t" : ",";
    const rows = extractRows(blocks, state);
    const text = rows.map((r) => r.map((c) => (format === "tsv" ? String(c ?? "").replace(/\t|\n/g, " ") : csvCell(c))).join(sep)).join("\n");
    const mime = format === "tsv" ? "text/tab-separated-values;charset=utf-8" : "text/csv;charset=utf-8";
    triggerDownload(new Blob(["\ufeff", text], { type: mime }), `${baseName}.${format}`);
    return `${baseName}.${format}`;
  }

  if (format === "xls") {
    const rows = extractRows(blocks, state);
    const tableHtml = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1">${rows.map((r, i) => `<tr>${r.map((c) => (i === 0 ? `<th style="background:${palette.primary};color:#fff;">${escHtml(c)}</th>` : `<td>${escHtml(c)}</td>`)).join("")}</tr>`).join("")}</table></body></html>`;
    triggerDownload(new Blob(["\ufeff", tableHtml], { type: "application/vnd.ms-excel;charset=utf-8" }), `${baseName}.xls`);
    return `${baseName}.xls`;
  }

  if (format === "json") {
    const payload = { title, subtitle: state.subtitle, author: state.author, generatedAt: new Date().toISOString(), blocks };
    triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" }), `${baseName}.json`);
    return `${baseName}.json`;
  }

  if (format === "xml") {
    const xmlBlocks = blocks.map((b) => {
      if (b.type === "list") return `    <list>${b.items.map((it) => `<item>${escXml(it)}</item>`).join("")}</list>`;
      if (b.type === "table") return `    <table>${b.rows.map((r) => `<row>${r.map((c) => `<cell>${escXml(c)}</cell>`).join("")}</row>`).join("")}</table>`;
      return `    <${b.type}>${escXml(b.text)}</${b.type}>`;
    }).join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<document>\n  <meta>\n    <title>${escXml(title)}</title>\n    <subtitle>${escXml(state.subtitle)}</subtitle>\n    <author>${escXml(state.author)}</author>\n  </meta>\n  <content>\n${xmlBlocks}\n  </content>\n</document>`;
    triggerDownload(new Blob([xml], { type: "application/xml;charset=utf-8" }), `${baseName}.xml`);
    return `${baseName}.xml`;
  }

  if (format === "yaml") {
    const q = (s) => JSON.stringify(s || "");
    const lines = [`title: ${q(title)}`, `subtitle: ${q(state.subtitle)}`, `author: ${q(state.author)}`, "blocks:"];
    blocks.forEach((b) => {
      lines.push(`  - type: ${b.type}`);
      if (b.type === "list") { lines.push("    items:"); b.items.forEach((it) => lines.push(`      - ${q(it)}`)); }
      else if (b.type === "table") { lines.push("    rows:"); b.rows.forEach((r) => lines.push(`      - [${r.map(q).join(", ")}]`)); }
      else lines.push(`    text: ${q(b.text)}`);
    });
    triggerDownload(new Blob([lines.join("\n")], { type: "text/yaml;charset=utf-8" }), `${baseName}.yaml`);
    return `${baseName}.yaml`;
  }

  if (format === "svg") {
    let y = 130;
    const svgLines = [
      `<rect width="100%" height="100%" fill="#ffffff"/>`,
      `<rect width="100%" height="12" fill="${palette.accent}"/>`,
      `<text x="60" y="72" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="${palette.primary}">${escXml(title.slice(0, 62))}</text>`,
      `<text x="60" y="102" font-family="Arial, sans-serif" font-size="16" fill="#64748b">${escXml((state.subtitle || "").slice(0, 90))}</text>`
    ];
    blocks.slice(0, 18).forEach((b) => {
      const txt = b.type === "list" ? b.items.map((it) => `• ${it}`).join("  ") : b.type === "table" ? b.rows[0].join(" | ") : b.text;
      const isH = b.type === "heading";
      y += isH ? 34 : 24;
      svgLines.push(`<text x="60" y="${y}" font-family="Arial, sans-serif" font-size="${isH ? 20 : 14}" font-weight="${isH ? 700 : 400}" fill="${isH ? palette.primary : palette.body}">${escXml((txt || "").slice(0, 95))}</text>`);
    });
    const h = Math.max(760, y + 90);
    svgLines.push(`<text x="60" y="${h - 32}" font-family="Arial, sans-serif" font-size="13" fill="#64748b">${escXml(state.author || "")}</text>`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${h}" width="900" height="${h}">\n  ${svgLines.join("\n  ")}\n</svg>`;
    triggerDownload(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `${baseName}.svg`);
    return `${baseName}.svg`;
  }

  return "";
}
