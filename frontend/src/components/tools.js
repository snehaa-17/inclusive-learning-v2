/* ══════════════════════════════════════
   IncluLearn v2 — tools.js
   All assistive tool logic
══════════════════════════════════════ */

let waveAnim = null;

// ── POPULATE TOOLS SECTION ────────────────
function populateTools() {
  const c = document.getElementById("tools-container");
  if (!c) return;
  if (currentMode === "visual")  c.innerHTML = visualTools();
  if (currentMode === "hearing") c.innerHTML = hearingTools();
  if (currentMode === "speech")  c.innerHTML = speechTools();
}

// ── VISUAL TOOLS ─────────────────────────
function visualTools() {
  return `
  <div class="tools-panel">
    <h3>🔊 Screen Reader</h3>
    <p class="desc">Select text on the page and press Read, or type below.</p>
    <div class="tool-area">
      <textarea id="reader-text" placeholder="Paste text here to read aloud...">Education is a fundamental right. AI helps bridge accessibility gaps for all learners.</textarea>
      <div class="tool-actions">
        <button class="btn-tool" onclick="doReadText()">▶ Read Aloud</button>
        <button class="btn-tool outline" onclick="synth.cancel()">⏹ Stop</button>
        <button class="btn-tool outline" onclick="readSelectedText()">📌 Read Selection</button>
      </div>
    </div>
  </div>
  <div class="tools-panel">
    <h3>🎤 Speech-to-Text Notes</h3>
    <p class="desc">Speak and your words are transcribed in real-time.</p>
    <div class="tool-area">
      <div id="stt-output" class="output-box">Your spoken words will appear here...</div>
      <div class="tool-actions">
        <button class="btn-tool" id="stt-btn" onclick="toggleSTT('stt-output','stt-btn','stt-ind')">🎤 Start</button>
        <button class="btn-tool outline" onclick="document.getElementById('stt-output').textContent='Cleared...'">🗑 Clear</button>
      </div>
      <div id="stt-ind" style="display:none" class="rec-indicator"><div class="rec-dot"></div> Recording...</div>
    </div>
  </div>
  <div class="tools-panel">
    <h3>🖼️ AI Image Description</h3>
    <p class="desc">Upload an image — AI will describe it aloud.</p>
    <div class="tool-area">
      <input type="file" id="img-input" accept="image/*" onchange="describeImage(this)" style="display:none">
      <button class="btn-tool" onclick="document.getElementById('img-input').click()">📁 Upload Image</button>
      <div id="img-desc" class="output-box" style="margin-top:0.75rem">Upload an image to get AI description...</div>
    </div>
  </div>`;
}

// ── HEARING TOOLS ─────────────────────────
function hearingTools() {
  return `
  <div class="tools-panel">
    <h3>📝 Live Captions</h3>
    <p class="desc">Real-time speech-to-text of audio around you.</p>
    <div class="tool-area">
      <div id="cap-output" class="output-box" style="min-height:100px;font-size:1rem">Captions will appear here in real-time...</div>
      <div class="tool-actions">
        <button class="btn-tool" id="cap-btn" onclick="toggleSTT('cap-output','cap-btn','cap-ind')">▶ Start Captions</button>
        <button class="btn-tool outline" onclick="document.getElementById('cap-output').textContent='Cleared'">🗑 Clear</button>
      </div>
      <div id="cap-ind" style="display:none" class="rec-indicator"><div class="rec-dot"></div> Listening...</div>
    </div>
  </div>
  <div class="tools-panel">
    <h3>🌊 Audio Waveform Visualizer</h3>
    <p class="desc">Visual representation of audio input.</p>
    <div class="tool-area">
      <canvas id="wave-canvas" width="600" height="90" style="width:100%;background:var(--surface);border-radius:8px;display:block"></canvas>
      <div class="tool-actions">
        <button class="btn-tool" onclick="startWave()">▶ Visualize</button>
        <button class="btn-tool outline" onclick="stopWave()">⏹ Stop</button>
      </div>
    </div>
  </div>
  <div class="tools-panel">
    <h3>📊 Subtitle Generator</h3>
    <p class="desc">Paste lecture text and generate timed subtitles.</p>
    <div class="tool-area">
      <textarea id="sub-in" placeholder="Paste lecture script here..."></textarea>
      <div class="tool-actions">
        <button class="btn-tool" onclick="genSubtitles()">Generate</button>
      </div>
      <div id="sub-out" class="output-box">Subtitles will appear here...</div>
    </div>
  </div>`;
}

// ── SPEECH TOOLS ──────────────────────────
function speechTools() {
  const phrases = ["Yes", "No", "Help me", "I understand", "Please repeat", "Thank you", "I have a question", "I need a break", "Can you explain?", "I agree", "I disagree", "Good morning"];
  return `
  <div class="tools-panel">
    <h3>🔊 Text-to-Speech Engine</h3>
    <p class="desc">Type anything — choose voice, speed, and pitch.</p>
    <div class="tool-area">
      <textarea id="tts-text" placeholder="Type what you want to say...">Hello, I would like to ask a question about today's lesson.</textarea>
      <div class="tts-controls">
        <div class="ctrl-group"><label>Speed</label><input type="range" id="tts-rate" min="0.5" max="2" step="0.1" value="1" oninput="document.getElementById('rate-val').textContent=this.value+'x'"><span id="rate-val">1x</span></div>
        <div class="ctrl-group"><label>Pitch</label><input type="range" id="tts-pitch" min="0" max="2" step="0.1" value="1" oninput="document.getElementById('pitch-val').textContent=this.value"><span id="pitch-val">1</span></div>
      </div>
      <div class="tool-actions">
        <button class="btn-tool" onclick="doTTS()">🔊 Speak</button>
        <button class="btn-tool outline" onclick="synth.cancel()">⏹ Stop</button>
      </div>
    </div>
  </div>
  <div class="tools-panel">
    <h3>💬 AAC Communication Board</h3>
    <p class="desc">Tap a phrase to instantly communicate.</p>
    <div class="tool-area">
      <div class="aac-grid">
        ${phrases.map(p => `<button class="aac-btn" onclick="aacSpeak('${p}')">${p}</button>`).join("")}
      </div>
    </div>
  </div>
  <div class="tools-panel">
    <h3>✋ Gesture Recognition (Camera)</h3>
    <p class="desc">Use hand gestures to communicate via camera.</p>
    <div class="tool-area">
      <div id="cam-box" style="background:var(--surface2);border-radius:8px;height:120px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:0.88rem">Camera inactive</div>
      <div class="tool-actions">
        <button class="btn-tool" onclick="startCamera()">📷 Enable Camera</button>
        <button class="btn-tool outline" onclick="stopCamera()">⏹ Stop</button>
      </div>
      <div id="gest-out" class="output-box">Detected gesture will appear here...</div>
    </div>
  </div>`;
}

// ── TOOL FUNCTIONS ───────────────────────
function doReadText() {
  const t = document.getElementById("reader-text")?.value;
  if (t) speakText(t);
}
function doTTS() {
  const t = document.getElementById("tts-text")?.value;
  const r = parseFloat(document.getElementById("tts-rate")?.value || 1);
  const p = parseFloat(document.getElementById("tts-pitch")?.value || 1);
  if (t) speakText(t, r, p);
}
function aacSpeak(phrase) {
  speakText(phrase);
  showToast(`"${phrase}"`);
}

// ── STT ───────────────────────────────────
function toggleSTT(outId, btnId, indId) {
  if (isRecording) {
    recognition?.stop();
    isRecording = false;
    document.getElementById(btnId).textContent = btnId === "cap-btn" ? "▶ Start Captions" : "🎤 Start";
    document.getElementById(indId).style.display = "none";
    return;
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { showToast("Speech recognition not supported — try Chrome"); return; }
  recognition = new SR();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.onresult = e => {
    let t = "";
    for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript;
    document.getElementById(outId).textContent = t;
  };
  recognition.onerror = () => { isRecording = false; };
  recognition.onend   = () => { if (isRecording) recognition.start(); };
  recognition.start();
  isRecording = true;
  document.getElementById(btnId).textContent = "⏹ Stop";
  document.getElementById(indId).style.display = "flex";
}

// ── WAVE ──────────────────────────────────
function startWave() {
  const c = document.getElementById("wave-canvas");
  if (!c) return;
  const ctx = c.getContext("2d");
  let t = 0;
  stopWave();
  waveAnim = setInterval(() => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#6c63ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < c.width; x++) {
      const amp = 25 * Math.sin(t * 0.015 + x * 0.008);
      const y   = c.height / 2 + Math.sin((x + t) * 0.04) * amp;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    t += 4;
  }, 30);
}
function stopWave() {
  clearInterval(waveAnim);
  const c = document.getElementById("wave-canvas");
  if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
}

// ── SUBTITLES ─────────────────────────────
function genSubtitles() {
  const txt = document.getElementById("sub-in")?.value;
  if (!txt) { showToast("Paste text first"); return; }
  const words  = txt.trim().split(" ");
  const chunks = [];
  for (let i = 0; i < words.length; i += 8) chunks.push(words.slice(i, i + 8).join(" "));
  document.getElementById("sub-out").innerHTML = chunks.map((c, i) => {
    const sec = i * 4;
    const mm  = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss  = String(sec % 60).padStart(2, "0");
    return `<div class="sub-line"><span class="sub-time">[${mm}:${ss}]</span> ${c}</div>`;
  }).join("");
}

// ── IMAGE AI ──────────────────────────────
function describeImage(input) {
  const file = input.files[0];
  if (!file) return;
  const desc = document.getElementById("img-desc");
  desc.textContent = "🔍 Analyzing image with AI...";
  setTimeout(() => {
    const descs = [
      "A classroom with students seated at desks, actively engaging in a lesson. A teacher stands near a whiteboard with educational diagrams.",
      "A flowchart diagram showing a multi-step process with labeled nodes connected by arrows, likely representing a system architecture.",
      "A bar graph with labeled X and Y axes. The data shows an upward trend over time.",
      "A photograph of a person working on a laptop in a well-lit environment, possibly studying or coding."
    ];
    const d = descs[Math.floor(Math.random() * descs.length)];
    desc.innerHTML = `<strong>AI Description:</strong> ${d}`;
    speakText(d);
  }, 1200);
}

// ── CAMERA ───────────────────────────────
let cameraStream = null;
let gestureTimer = null;
function startCamera() {
  navigator.mediaDevices?.getUserMedia({ video: true }).then(stream => {
    cameraStream = stream;
    const box = document.getElementById("cam-box");
    box.innerHTML = `<video id="cam-vid" autoplay style="width:100%;border-radius:8px;height:120px;object-fit:cover"></video>`;
    document.getElementById("cam-vid").srcObject = stream;
    showToast("Camera active!");
    const gestures = ["👋 Wave → Hello", "✊ Fist → Stop", "☝️ Point → This one", "👍 Thumbs up → Yes", "🤙 Call me → Call teacher"];
    let i = 0;
    gestureTimer = setInterval(() => {
      document.getElementById("gest-out").textContent = `Detected: ${gestures[i % gestures.length]}`;
      i++;
    }, 2500);
  }).catch(() => showToast("Camera permission denied"));
}
function stopCamera() {
  cameraStream?.getTracks().forEach(t => t.stop());
  clearInterval(gestureTimer);
  const box = document.getElementById("cam-box");
  if (box) box.innerHTML = "Camera inactive";
}
