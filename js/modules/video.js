import { formatSrtTime, sanitizeFilename, showToast } from "../utils/safe.js?v=5";

function getSupportedMime(kind = "video") {
  const list = kind === "audio"
    ? ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
    : ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  return list.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
}

function wrapCanvasText(ctx, text, cx, cy, maxWidth, lineHeight, bgFill = null) {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else { line = test; }
  }
  if (line) lines.push(line);

  const totalH = lines.length * lineHeight;
  let y = cy - totalH / 2 + lineHeight * 0.75;

  if (bgFill) {
    const padX = 24, padY = 14;
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.fillStyle = bgFill;
    ctx.beginPath();
    ctx.roundRect(cx - maxLineW / 2 - padX, cy - totalH / 2 - padY, maxLineW + padX * 2, totalH + padY * 2, 16);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  for (const l of lines) { ctx.fillText(l, cx, y); y += lineHeight; }
  return lines.length;
}

export function renderVideo(root) {
  root.innerHTML = `
    <h2 class="page-title">4. Video Generator & Voiceover Studio</h2>
    <p class="page-sub">Record or upload your voice with real-time Studio Refiner EQ/compression, edit clips, add watermarks, and render videos.</p>

    <div class="grid-2">
      <div>
        <div class="card">
          <h3>1. Video Mode & Source</h3>
          <div class="row">
            <button id="modeGenBtn">Generate From Script</button>
            <button id="modeEditBtn" class="btn-outline">Edit Uploaded Video</button>
          </div>
          <div class="row">
            <div style="flex:2;">
              <label>Output Format</label>
              <select id="vAspect">
                <option value="720x1280">9:16 Vertical (Reels / TikTok — 720×1280)</option>
                <option value="1280x720">16:9 Landscape (YouTube / LinkedIn — 1280×720)</option>
              </select>
            </div>
            <div style="flex:1;">
              <label>Brand Watermark</label>
              <input id="vBrand" value="@OchiengDev" />
            </div>
          </div>

          <div id="editControls" style="display:none;">
            <label>Upload Video (.mp4 / .webm)</label>
            <input type="file" id="vFile" accept="video/*" />
            <div class="row">
              <div style="flex:1;"><label>Trim Start (s)</label><input type="number" id="vStart" value="0" min="0" step="0.5" /></div>
              <div style="flex:1;"><label>Trim End (s)</label><input type="number" id="vEnd" value="10" min="0.5" step="0.5" /></div>
              <div style="flex:1;"><label>Speed</label>
                <select id="vSpeed"><option value="1">1.0x</option><option value="1.25">1.25x</option><option value="1.5">1.5x</option><option value="0.75">0.75x</option></select>
              </div>
            </div>
            <label>Color Filter</label>
            <select id="vFilter">
              <option value="none">Original (None)</option>
              <option value="contrast(1.18) saturate(1.2)">Punchy Marketing Pop</option>
              <option value="grayscale(1) contrast(1.2)">High-Contrast B&W</option>
              <option value="brightness(1.1) sepia(0.25)">Warm Cinematic</option>
            </select>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:10px;">
              <input type="checkbox" id="muteOrigVid" checked style="width:auto;" /> Mute original video audio when voiceover is active
            </label>
          </div>

          <div id="genControls">
            <div class="row">
              <div style="flex:1;"><label>Background</label><input type="color" id="gBg" value="#0f172a" /></div>
              <div style="flex:1;"><label>Accent</label><input type="color" id="gAcc" value="#38bdf8" /></div>
              <div style="flex:1;"><label>Sec / Scene</label><input type="number" id="gSec" value="3" min="1" max="15" /></div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>2. Explainer Voiceover & Studio Refiner</h3>
          <div class="row">
            <button id="recBtn">Record Voice</button>
            <button id="stopRecBtn" class="btn-danger" disabled>Stop</button>
            <button id="clearVoiceBtn" class="btn-outline" disabled>Clear</button>
          </div>
          <label>Or Upload Voice Audio (.mp3 / .wav / .m4a / .webm)</label>
          <input type="file" id="voiceFile" accept="audio/*" />
          <label>Studio Voice Refiner Preset</label>
          <select id="voicePreset">
            <option value="smooth">Smooth Explainer (Warmth + Hum Cut + Broadcast Compression)</option>
            <option value="deep">Deep Podcast (Extra Warmth + Smooth De-harsh)</option>
            <option value="crisp">Crisp & Bright (Extra Vocal Clarity)</option>
            <option value="raw">Raw Original (Bypass Refiner)</option>
          </select>
          <div class="row">
            <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;">
              <input type="checkbox" id="showWave" checked style="width:auto;" /> Animated voice waveform
            </label>
          </div>
          <p id="voiceStatus" style="font-size:0.82rem;color:var(--muted);margin-top:8px;">No voiceover loaded (using scene timer).</p>
          <div id="voiceTestWrap" style="margin-top:8px;"></div>
        </div>

        <div class="card">
          <h3>3. Hook, Captions & Export</h3>
          <label>Top Hook Banner (Aim under 3 seconds / 8 words)</label>
          <input id="vHook" value="3 WAYS TO DOUBLE YOUR LEADS" />
          <label>Explainer Captions (1 line = 1 timed beat; auto-synced to voice)</label>
          <textarea id="vLines">Most brands lose viewers in the first 3 seconds.
Cut the slow logo intro immediately.
Show the result first, then explain the system.
Follow for daily marketing workflows.</textarea>
          <div class="row">
            <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;">
              <input type="checkbox" id="vSafeToggle" checked style="width:auto;" /> Show 9:16 Safe Zone (preview only)
            </label>
          </div>
          <div id="vStats" style="margin-top:8px;"></div>
          <div class="row" style="margin-top:14px;">
            <button id="previewBtn" class="btn-outline">Play Preview</button>
            <button id="stopPlayBtn" class="btn-outline">Stop</button>
            <button id="renderBtn">Render & Download</button>
            <button id="srtBtn" class="btn-outline">.SRT</button>
          </div>
          <div class="progress-bar"><div class="progress-fill" id="vProg"></div></div>
          <p id="vStatus" style="font-size:0.82rem;color:var(--muted);margin-top:6px;">Ready.</p>
        </div>
      </div>

      <div class="card" style="position:sticky;top:20px;">
        <h3>Live Render Canvas</h3>
        <canvas id="vCanvas" width="720" height="1280" style="max-height:560px;"></canvas>
        <div id="dlWrap" style="margin-top:12px;text-align:center;"></div>
      </div>
    </div>
  `;

  const canvas = root.querySelector("#vCanvas");
  const ctx = canvas.getContext("2d");
  const videoEl = document.createElement("video");
  videoEl.playsInline = true; videoEl.crossOrigin = "anonymous";
  const voiceEl = document.createElement("audio");
  voiceEl.crossOrigin = "anonymous";

  let mode = "gen", videoUrl = null, voiceUrl = null, voiceDuration = 0, animId = null, isRendering = false;
  let micRecorder = null, micStream = null, micTimer = null, micStartTs = 0;
  let audioCtx = null, recordDest = null, voiceSource = null, videoSource = null, videoGain = null;
  let hpFilter = null, warmEq = null, mudEq = null, presenceEq = null, compressor = null, makeupGain = null, analyser = null, waveData = null;

  const getLines = () => root.querySelector("#vLines").value.split("\n").map((s) => s.trim()).filter(Boolean);

  function ensureAudioGraph() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      recordDest = audioCtx.createMediaStreamDestination();
      hpFilter = audioCtx.createBiquadFilter(); hpFilter.type = "highpass";
      warmEq = audioCtx.createBiquadFilter(); warmEq.type = "peaking"; warmEq.frequency.value = 180; warmEq.Q.value = 1.0;
      mudEq = audioCtx.createBiquadFilter(); mudEq.type = "peaking"; mudEq.frequency.value = 340; mudEq.Q.value = 1.4;
      presenceEq = audioCtx.createBiquadFilter(); presenceEq.type = "peaking"; presenceEq.frequency.value = 3400; presenceEq.Q.value = 1.1;
      compressor = audioCtx.createDynamicsCompressor();
      makeupGain = audioCtx.createGain();
      analyser = audioCtx.createAnalyser(); analyser.fftSize = 128;
      waveData = new Uint8Array(analyser.frequencyBinCount);

      voiceSource = audioCtx.createMediaElementSource(voiceEl);
      voiceSource.connect(hpFilter).connect(warmEq).connect(mudEq).connect(presenceEq).connect(compressor).connect(makeupGain).connect(analyser);
      analyser.connect(audioCtx.destination);
      analyser.connect(recordDest);
    }
    if (mode === "edit" && videoUrl && !videoSource) {
      videoSource = audioCtx.createMediaElementSource(videoEl);
      videoGain = audioCtx.createGain();
      videoSource.connect(videoGain);
      videoGain.connect(audioCtx.destination);
      videoGain.connect(recordDest);
    }
    applyVoicePreset();
  }

  function applyVoicePreset() {
    if (!hpFilter) return;
    const p = root.querySelector("#voicePreset").value;
    const presets = {
      raw: [10, 0, 0, 0, 0, 1, 1.0],
      deep: [75, 4.5, -3.0, 2.0, -22, 4.5, 1.3],
      crisp: [95, 1.5, -2.5, 4.5, -20, 4.0, 1.25],
      smooth: [85, 3.0, -2.5, 3.0, -20, 3.8, 1.25]
    };
    const [hp, wG, mG, pG, thr, rat, mk] = presets[p] || presets.smooth;
    hpFilter.frequency.value = hp;
    warmEq.gain.value = wG;
    mudEq.gain.value = mG;
    presenceEq.gain.value = pG;
    compressor.threshold.value = thr;
    compressor.knee.value = 18;
    compressor.ratio.value = rat;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.15;
    makeupGain.gain.value = mk;
    if (videoGain) videoGain.gain.value = (Boolean(voiceUrl) && root.querySelector("#muteOrigVid").checked) ? 0 : 1;
  }

  function setCanvasSize() {
    const [w, h] = root.querySelector("#vAspect").value.split("x").map(Number);
    canvas.width = w; canvas.height = h;
  }

  function getOutputDuration() {
    const lines = getLines();
    if (mode === "gen") {
      if (voiceUrl && voiceDuration > 0) return voiceDuration;
      return Math.max(1, lines.length * Math.max(1, Number(root.querySelector("#gSec").value) || 3));
    }
    const startSec = Math.max(0, Number(root.querySelector("#vStart").value) || 0);
    const endSec = Math.min(videoEl.duration || 10, Math.max(startSec + 0.5, Number(root.querySelector("#vEnd").value) || 10));
    const speed = Number(root.querySelector("#vSpeed").value) || 1;
    return Math.max(0.5, (endSec - startSec) / speed);
  }

  function updateStats(hookLineCount = 1) {
    const hookWords = root.querySelector("#vHook").value.trim().split(/\s+/).filter(Boolean).length;
    const hookSec = (hookWords / 2.5).toFixed(1);
    const totalSec = getOutputDuration();
    const out = root.querySelector("#vStats");
    out.innerHTML = "";
    const addPill = (txt, cls) => {
      const s = document.createElement("span"); s.className = `pill ${cls}`; s.textContent = txt; out.appendChild(s);
    };
    addPill(`Hook: ~${hookSec}s`, hookSec <= 3.2 ? "pill-ok" : "pill-warn");
    addPill(voiceUrl && mode === "gen" ? `Voice-Synced: ${totalSec.toFixed(1)}s` : `Length: ~${totalSec.toFixed(1)}s`, "pill-ok");
    if (hookLineCount > 2) addPill("Hook too tall for Safe Zone — shorten", "pill-miss");
  }

  function drawFrame(elapsed, totalDuration, showGuides) {
    const w = canvas.width, h = canvas.height;
    const lines = getLines();
    const hook = root.querySelector("#vHook").value.trim();
    const brand = root.querySelector("#vBrand").value.trim();
    const acc = root.querySelector("#gAcc").value;
    const bg = root.querySelector("#gBg").value;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    if (mode === "edit" && videoEl.readyState >= 2) {
      ctx.filter = root.querySelector("#vFilter").value;
      const vw = videoEl.videoWidth || w, vh = videoEl.videoHeight || h;
      const scale = Math.max(w / vw, h / vh);
      const dw = vw * scale, dh = vh * scale;
      ctx.drawImage(videoEl, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.filter = "none";
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, bg); grad.addColorStop(1, "#020617");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = acc;
      ctx.fillRect(0, 0, w * Math.min(1, elapsed / Math.max(0.1, totalDuration)), 12);
    }

    let hookLines = 0;
    if (hook) {
      ctx.textAlign = "center";
      ctx.font = `800 ${Math.round(w * 0.05)}px system-ui, sans-serif`;
      hookLines = wrapCanvasText(ctx, hook, w / 2, h * 0.16, w * 0.78, Math.round(w * 0.066), acc);
    }

    if (lines.length) {
      const idx = Math.min(lines.length - 1, Math.floor((elapsed / Math.max(0.1, totalDuration)) * lines.length));
      ctx.textAlign = "center";
      ctx.font = `800 ${Math.round(w * 0.06)}px system-ui, sans-serif`;
      wrapCanvasText(ctx, lines[idx], w / 2, mode === "gen" ? h * 0.50 : h * 0.64, w * 0.78, Math.round(w * 0.08), "rgba(0,0,0,0.74)");
    }

    if (root.querySelector("#showWave").checked && voiceUrl) {
      const bars = 28, totalW = w * 0.6, sx = (w - totalW) / 2, by = h * 0.80, gap = 6, bw = (totalW - gap * (bars - 1)) / bars;
      if (analyser && waveData) analyser.getByteFrequencyData(waveData);
      ctx.fillStyle = acc;
      for (let i = 0; i < bars; i++) {
        const val = waveData ? waveData[i + 2] : 22;
        const bh = Math.max(8, (val / 255) * (h * 0.075));
        ctx.beginPath(); ctx.roundRect(sx + i * (bw + gap), by - bh / 2, bw, bh, 6); ctx.fill();
      }
    }

    if (brand) {
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      ctx.font = `700 ${Math.round(w * 0.032)}px system-ui, sans-serif`;
      ctx.fillText(brand, w / 2, h * 0.075);
    }

    if (showGuides && root.querySelector("#vSafeToggle").checked && h > w) {
      ctx.strokeStyle = "rgba(34,197,94,0.9)";
      ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
      ctx.strokeRect(w * 0.05, h * 0.1, w * 0.78, h * 0.68);
      ctx.setLineDash([]);
    }
    ctx.restore();
    return hookLines;
  }

  function renderStaticPreview() {
    setCanvasSize();
    const hl = drawFrame(0, getOutputDuration(), true);
    updateStats(hl);
  }

  function stopPlayback() {
    cancelAnimationFrame(animId);
    videoEl.pause();
    voiceEl.pause();
    root.querySelector("#vProg").style.width = "0%";
    if (!isRendering) root.querySelector("#vStatus").textContent = "Stopped.";
  }

  function attachVoiceBlob(blob, label, knownDuration = 0) {
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    voiceUrl = URL.createObjectURL(blob);
    voiceEl.src = voiceUrl;
    const finalize = (dur) => {
      voiceDuration = Number.isFinite(dur) && dur > 0 ? dur : Math.max(1, knownDuration);
      root.querySelector("#voiceStatus").textContent = `Voice ready: ${label} (${voiceDuration.toFixed(1)}s) — Studio Refiner active.`;
      root.querySelector("#clearVoiceBtn").disabled = false;
      const wrap = root.querySelector("#voiceTestWrap");
      wrap.innerHTML = "";
      const btn = document.createElement("button");
      btn.className = "btn-outline btn-sm";
      btn.textContent = "Test Refined Voice";
      btn.addEventListener("click", async () => {
        ensureAudioGraph();
        if (audioCtx.state === "suspended") await audioCtx.resume();
        voiceEl.currentTime = 0;
        await voiceEl.play();
      });
      wrap.appendChild(btn);
      renderStaticPreview();
    };
    voiceEl.onloadedmetadata = () => finalize(voiceEl.duration);
    voiceEl.load();
    if (knownDuration > 0) finalize(knownDuration);
  }

  root.querySelector("#recBtn").addEventListener("click", async () => {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
      const mime = getSupportedMime("audio"), chunks = [];
      micRecorder = mime ? new MediaRecorder(micStream, { mimeType: mime }) : new MediaRecorder(micStream);
      micRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      micRecorder.onstop = () => {
        const elapsed = (performance.now() - micStartTs) / 1000;
        clearInterval(micTimer);
        micStream.getTracks().forEach((t) => t.stop());
        attachVoiceBlob(new Blob(chunks, { type: mime || "audio/webm" }), "Mic Recording", elapsed);
        root.querySelector("#recBtn").disabled = false;
        root.querySelector("#stopRecBtn").disabled = true;
      };
      micStartTs = performance.now();
      micRecorder.start();
      root.querySelector("#recBtn").disabled = true;
      root.querySelector("#stopRecBtn").disabled = false;
      micTimer = setInterval(() => {
        root.querySelector("#voiceStatus").textContent = `Recording voice... ${((performance.now() - micStartTs) / 1000).toFixed(1)}s`;
      }, 100);
    } catch { showToast("Microphone access denied or unavailable."); }
  });

  root.querySelector("#stopRecBtn").addEventListener("click", () => { if (micRecorder?.state !== "inactive") micRecorder?.stop(); });
  root.querySelector("#voiceFile").addEventListener("change", (e) => { if (e.target.files[0]) attachVoiceBlob(e.target.files[0], e.target.files[0].name, 0); });
  root.querySelector("#clearVoiceBtn").addEventListener("click", () => {
    voiceEl.pause(); if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    voiceUrl = null; voiceDuration = 0;
    root.querySelector("#voiceFile").value = "";
    root.querySelector("#clearVoiceBtn").disabled = true;
    root.querySelector("#voiceTestWrap").innerHTML = "";
    root.querySelector("#voiceStatus").textContent = "Voiceover cleared.";
    renderStaticPreview();
  });

  async function runPlayback(record = false) {
    if (isRendering) return;
    stopPlayback();
    setCanvasSize();
    const lines = getLines();
    if (mode === "gen" && !lines.length && !voiceUrl) { showToast("Add captions or record voice first."); return; }
    if (mode === "edit" && !videoUrl) { showToast("Upload a video file first."); return; }

    const totalDuration = getOutputDuration();
    const startSec = mode === "edit" ? Math.max(0, Number(root.querySelector("#vStart").value) || 0) : 0;
    const endSec = mode === "edit" ? Math.min(videoEl.duration || 10, Math.max(startSec + 0.5, Number(root.querySelector("#vEnd").value) || 10)) : totalDuration;
    const speed = mode === "edit" ? Number(root.querySelector("#vSpeed").value) || 1 : 1;

    if (voiceUrl || mode === "edit") {
      ensureAudioGraph();
      if (audioCtx.state === "suspended") await audioCtx.resume();
    }

    let recorder = null; const chunks = [];
    if (record) {
      const mimeType = getSupportedMime("video");
      if (!mimeType) { showToast("MediaRecorder unsupported in this browser."); return; }
      isRendering = true;
      root.querySelector("#renderBtn").disabled = true;
      root.querySelector("#dlWrap").innerHTML = "";
      const stream = canvas.captureStream(30);
      if ((voiceUrl || mode === "edit") && recordDest) recordDest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 192_000 });
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const fname = `${sanitizeFilename(root.querySelector("#vHook").value, "explainer-video")}.${ext}`;
        const a = document.createElement("a"); a.href = url; a.download = fname; a.click();

        const wrap = root.querySelector("#dlWrap");
        wrap.innerHTML = "";
        const vid = document.createElement("video");
        vid.src = url; vid.controls = true;
        vid.style.cssText = "max-width:100%;max-height:240px;border-radius:8px;margin:0 auto 8px;display:block;";
        const link = document.createElement("a");
        link.href = url; link.download = fname; link.style.cssText = "color:var(--accent);font-weight:700;";
        link.textContent = `Download ${fname} (${(blob.size / 1024 / 1024).toFixed(2)} MB)`;
        wrap.append(vid, link);
        root.querySelector("#vStatus").textContent = `Exported ${fname}.`;
        root.querySelector("#renderBtn").disabled = false;
        isRendering = false;
        showToast("Video exported!");
      };
      recorder.start();
    }

    if (mode === "edit") { videoEl.currentTime = startSec; videoEl.playbackRate = speed; await videoEl.play(); }
    if (voiceUrl) { voiceEl.currentTime = 0; await voiceEl.play(); }

    const t0 = performance.now();
    root.querySelector("#vStatus").textContent = record ? "Rendering video..." : "Playing preview...";
    const tick = (now) => {
      const elapsed = (now - t0) / 1000;
      root.querySelector("#vProg").style.width = `${Math.min(100, (elapsed / totalDuration) * 100)}%`;
      drawFrame(elapsed, totalDuration, !record);
      const done = elapsed >= totalDuration || (mode === "edit" && (videoEl.currentTime >= endSec || videoEl.ended)) || (mode === "gen" && voiceUrl && voiceEl.ended);
      if (done) {
        if (mode === "edit") videoEl.pause();
        if (voiceUrl) voiceEl.pause();
        if (recorder?.state !== "inactive") recorder?.stop();
        if (!record) root.querySelector("#vStatus").textContent = "Preview finished.";
        return;
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
  }

  root.querySelector("#modeGenBtn").addEventListener("click", () => {
    mode = "gen"; root.querySelector("#modeGenBtn").className = ""; root.querySelector("#modeEditBtn").className = "btn-outline";
    root.querySelector("#genControls").style.display = "block"; root.querySelector("#editControls").style.display = "none";
    renderStaticPreview();
  });
  root.querySelector("#modeEditBtn").addEventListener("click", () => {
    mode = "edit"; root.querySelector("#modeEditBtn").className = ""; root.querySelector("#modeGenBtn").className = "btn-outline";
    root.querySelector("#genControls").style.display = "none"; root.querySelector("#editControls").style.display = "block";
    renderStaticPreview();
  });
  root.querySelector("#vFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file); videoEl.src = videoUrl;
    videoEl.onloadedmetadata = () => {
      root.querySelector("#vStart").value = 0;
      root.querySelector("#vEnd").value = Math.min(15, Math.floor(videoEl.duration));
      videoEl.currentTime = 0; videoEl.onseeked = () => renderStaticPreview();
      root.querySelector("#vStatus").textContent = `Loaded: ${file.name} (${videoEl.duration.toFixed(1)}s)`;
    };
  });
  root.querySelector("#srtBtn").addEventListener("click", () => {
    const lines = getLines();
    if (!lines.length) { showToast("Add at least one caption line first."); return; }
    const step = getOutputDuration() / lines.length;
    const srt = lines.map((l, i) => `${i + 1}\n${formatSrtTime(i * step)} --> ${formatSrtTime((i + 1) * step)}\n${l}\n`).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([srt], { type: "text/plain" }));
    a.download = "captions.srt"; a.click();
    showToast("Exported captions.srt");
  });

  ["vAspect", "vBrand", "gBg", "gAcc", "gSec", "vHook", "vLines", "vFilter", "vStart", "vEnd", "vSafeToggle", "showWave"].forEach((id) =>
    root.querySelector(`#${id}`).addEventListener("input", renderStaticPreview)
  );
  root.querySelector("#voicePreset").addEventListener("change", applyVoicePreset);
  root.querySelector("#muteOrigVid").addEventListener("change", applyVoicePreset);
  root.querySelector("#previewBtn").addEventListener("click", () => runPlayback(false));
  root.querySelector("#stopPlayBtn").addEventListener("click", stopPlayback);
  root.querySelector("#renderBtn").addEventListener("click", () => runPlayback(true));

  renderStaticPreview();
}
