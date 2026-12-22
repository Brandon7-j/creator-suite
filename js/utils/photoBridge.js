function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Blob read failed"));
    reader.readAsDataURL(blob);
  });
}

async function fetchAsDataUrl(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { mode: "cors", signal: ctrl.signal });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/") && blob.size < 64) return null;
    return await blobToDataUrl(blob);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Converts an online photo URL to a local Data URL so Magic Delete, BG Remover, Edit Text & Merge work with zero CORS errors
export async function loadEditableImageSrc(src) {
  if (!src) return "";
  if (src.startsWith("data:") || src.startsWith("blob:")) return src;

  // 1. Direct CORS fetch (works for Wikimedia Commons & CORS-enabled hosts)
  const direct = await fetchAsDataUrl(src, 6500);
  if (direct) return direct;

  // 2. Free open-source CORS image bridge (wsrv.nl) for hotlink/CORS-restricted online photos
  const cleanUrl = src.replace(/^https?:\/\//i, "");
  const proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(cleanUrl)}&output=png&n=-1`;
  const proxied = await fetchAsDataUrl(proxiedUrl, 9000);
  if (proxied) return proxied;

  // 3. Final fallback to original URL
  return src;
}
