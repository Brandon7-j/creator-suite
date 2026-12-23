const cycleOffsets = new Map();

export function clearProblemPointers(scope = document) {
  scope.querySelectorAll(".problem-pointer-ring, .problem-pointer-warn").forEach((el) => {
    el.classList.remove("problem-pointer-ring", "problem-pointer-warn");
  });
  scope.querySelectorAll(".problem-callout").forEach((el) => el.remove());
  scope.querySelectorAll(".preview-problem-pulse").forEach((el) => el.classList.remove("preview-problem-pulse"));
}

export function findNextRegexMatch(text, regex, cycleKey = "") {
  const str = String(text || "");
  if (!str || !regex) return null;
  const flags = regex.flags.includes("g") ? regex.flags : regex.flags + "g";
  const rx = new RegExp(regex.source, flags);
  const matches = [];
  let m;
  while ((m = rx.exec(str)) !== null) {
    if (m[0].length === 0) { rx.lastIndex++; continue; }
    matches.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    if (matches.length >= 60) break;
  }
  if (!matches.length) return null;
  const idx = cycleKey ? (cycleOffsets.get(cycleKey) || 0) % matches.length : 0;
  if (cycleKey) cycleOffsets.set(cycleKey, idx + 1);
  return { ...matches[idx], index: idx + 1, total: matches.length };
}

function scrollTextareaToOffset(ta, start, end) {
  try {
    const full = ta.value;
    ta.value = full.slice(0, Math.max(0, start));
    const prefixHeight = ta.scrollHeight;
    ta.value = full;
    ta.scrollTop = Math.max(0, prefixHeight - Math.round(ta.clientHeight * 0.35));
  } catch {}
  ta.focus({ preventScroll: true });
  try { ta.setSelectionRange(start, end); } catch {}
}

export function pointToProblem(root, {
  selector,
  start = -1,
  end = -1,
  message = "Fix this section",
  severity = "miss",
  previewHeading = "",
  previewContainerSelector = "",
  onFix = null,
  fixLabel = "✨ Fix From Document"
}) {
  clearProblemPointers(root);
  const el = root.querySelector(selector);
  if (!el) return false;

  const isWarn = severity === "warn";
  el.classList.add(isWarn ? "problem-pointer-warn" : "problem-pointer-ring");

  const callout = document.createElement("div");
  callout.className = "problem-callout" + (isWarn ? " is-warn" : "");

  const msgSpan = document.createElement("span");
  msgSpan.textContent = `👇 ${message}`;
  callout.appendChild(msgSpan);

  const actions = document.createElement("div");
  actions.className = "problem-callout-actions";

  if (typeof onFix === "function") {
    const fixBtn = document.createElement("button");
    fixBtn.type = "button";
    fixBtn.className = "problem-fix-btn";
    fixBtn.textContent = fixLabel;
    fixBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      clearProblemPointers(root);
      onFix();
    });
    actions.appendChild(fixBtn);
  }

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.title = "Dismiss";
  closeBtn.textContent = "✕";
  closeBtn.addEventListener("click", () => clearProblemPointers(root));
  actions.appendChild(closeBtn);
  callout.appendChild(actions);

  el.parentNode?.insertBefore(callout, el);
  el.scrollIntoView({ behavior: "smooth", block: "center" });

  setTimeout(() => {
    if (el.tagName === "TEXTAREA") {
      if (start >= 0 && end > start) scrollTextareaToOffset(el, start, end);
      else if (start >= 0) scrollTextareaToOffset(el, start, start);
      else {
        el.focus({ preventScroll: true });
        try { el.setSelectionRange(el.value.length, el.value.length); } catch {}
      }
    } else if (el.tagName === "INPUT") {
      el.focus({ preventScroll: true });
      if (start >= 0 && end > start) { try { el.setSelectionRange(start, end); } catch {} }
      else { try { el.select(); } catch {} }
    } else {
      el.focus({ preventScroll: true });
    }
  }, 180);

  if (previewHeading && previewContainerSelector) {
    const pv = root.querySelector(previewContainerSelector);
    if (pv) {
      const targetNode = [...pv.querySelectorAll("div, h1, h2, h3, p, strong")].find((n) =>
        (n.textContent || "").toUpperCase().includes(previewHeading.toUpperCase())
      );
      if (targetNode) {
        targetNode.classList.add("preview-problem-pulse");
        targetNode.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  const cleanup = () => {
    el.classList.remove("problem-pointer-ring", "problem-pointer-warn");
    callout.remove();
    el.removeEventListener("input", cleanup);
    el.removeEventListener("change", cleanup);
  };
  el.addEventListener("input", cleanup, { once: true });
  el.addEventListener("change", cleanup, { once: true });
  return true;
}











