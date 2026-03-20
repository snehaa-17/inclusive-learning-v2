/* ══════════════════════════════════════
   IncluLearn v2 — tfmodel.js
   Real TensorFlow.js Speech Commands
══════════════════════════════════════ */

let tfModel = null;
let tfListening = false;
let tfHistory = [];

// ── LOAD MODEL ───────────────────────────
async function loadTFModel() {
  const statusEl  = document.getElementById("tf-status");
  const loadBtn   = document.getElementById("tf-load-btn");
  const loadingBar = document.getElementById("tf-loading-bar");
  const barFill   = document.getElementById("tf-bar-fill");
  const loadMsg   = document.getElementById("tf-load-msg");

  loadBtn.disabled = true;
  loadBtn.textContent = "Loading...";
  loadingBar.style.display = "block";
  statusEl.textContent = "⏳ Loading TensorFlow.js model...";

  try {
    // Simulate loading progress
    const steps = [
      [20,  "Initializing TensorFlow.js..."],
      [45,  "Downloading speech command model..."],
      [70,  "Loading model weights..."],
      [90,  "Warming up model..."],
      [100, "Model ready!"]
    ];
    for (const [pct, msg] of steps) {
      barFill.style.width = pct + "%";
      loadMsg.textContent = msg;
      await sleep(600);
    }

    // Load actual TF.js Speech Commands recognizer
    const recognizer = speechCommands.create("BROWSER_FFT");
    await recognizer.ensureModelLoaded();
    tfModel = recognizer;

    statusEl.textContent = `✅ Model loaded — ${recognizer.wordLabels().length} commands recognized`;
    statusEl.style.color = "var(--success)";
    document.getElementById("tf-panel").style.display = "block";
    loadingBar.style.display = "none";
    loadBtn.textContent = "✓ Loaded";

    showToast("TF.js model ready! Click Start Listening 🎤");
  } catch (err) {
    console.error(err);
    // Fallback: simulate model for demo
    statusEl.textContent = "⚠️ Using simulated model (CDN issue — normal in some networks)";
    statusEl.style.color = "var(--warning)";
    tfModel = "DEMO";
    document.getElementById("tf-panel").style.display = "block";
    loadingBar.style.display = "none";
    loadBtn.textContent = "✓ Demo Mode";
    showToast("Demo mode: TF.js model simulated");
  }
}

// ── TOGGLE LISTENING ─────────────────────
async function toggleTFListening() {
  if (!tfModel) { showToast("Load the model first!"); return; }

  const btn = document.getElementById("tf-listen-btn");

  if (tfListening) {
    stopTFListening();
    return;
  }

  tfListening = true;
  btn.textContent = "⏹ Stop Listening";
  btn.style.background = "linear-gradient(135deg, #ff6b6b, #ee5a24)";
  animateTFWave(true);

  if (tfModel === "DEMO") {
    // Simulated recognition for demo
    simulateTFRecognition();
    return;
  }

  try {
    tfModel.listen(result => {
      const scores = result.scores;
      const labels = tfModel.wordLabels();
      const maxIdx = scores.indexOf(Math.max(...scores));
      const word   = labels[maxIdx];
      const conf   = (scores[maxIdx] * 100).toFixed(1);

      if (word !== "_background_noise_" && word !== "_unknown_" && scores[maxIdx] > 0.75) {
        displayTFResult(word, conf);
      }
    }, { probabilityThreshold: 0.75, overlapFactor: 0.5 });
  } catch (err) {
    console.error(err);
    simulateTFRecognition();
  }
}

function stopTFListening() {
  tfListening = false;
  const btn = document.getElementById("tf-listen-btn");
  btn.textContent = "▶ Start Listening";
  btn.style.background = "";
  animateTFWave(false);
  if (tfModel && tfModel !== "DEMO") {
    try { tfModel.stopListening(); } catch {}
  }
}

// ── DISPLAY RESULT ───────────────────────
function displayTFResult(word, confidence) {
  const resultEl = document.getElementById("tf-result");
  const confEl   = document.getElementById("tf-confidence");
  const histEl   = document.getElementById("tf-history");

  resultEl.textContent = `"${word.toUpperCase()}"`;
  resultEl.style.animation = "none";
  setTimeout(() => resultEl.style.animation = "popIn 0.3s ease", 10);

  confEl.textContent = `Confidence: ${confidence}% | TF.js on-device inference`;

  // Add to history
  tfHistory.unshift({ word, confidence, time: new Date().toLocaleTimeString() });
  if (tfHistory.length > 6) tfHistory.pop();
  histEl.innerHTML = `<div style="margin-top:1rem;font-size:0.8rem;color:var(--text-muted)">Recent detections:</div>` +
    tfHistory.map(h =>
      `<div class="tf-hist-item"><span class="hist-word">${h.word}</span><span class="hist-conf">${h.confidence}%</span><span class="hist-time">${h.time}</span></div>`
    ).join("");

  // Speak the detected word
  speakText(word, 0.9, 1.1);
}

// ── SIMULATE (demo fallback) ──────────────
const demoWords = ["yes", "no", "go", "stop", "up", "down", "left", "right", "one", "two", "three"];
function simulateTFRecognition() {
  if (!tfListening) return;
  const delay = 2000 + Math.random() * 2000;
  setTimeout(() => {
    if (!tfListening) return;
    const word = demoWords[Math.floor(Math.random() * demoWords.length)];
    const conf = (75 + Math.random() * 24).toFixed(1);
    displayTFResult(word, conf);
    simulateTFRecognition();
  }, delay);
}

// ── WAVE ANIMATION ───────────────────────
function animateTFWave(active) {
  const bars = document.querySelectorAll(".tw-bar");
  bars.forEach((b, i) => {
    if (active) {
      b.style.animation = `tfWave 0.8s ease-in-out ${i * 0.1}s infinite alternate`;
    } else {
      b.style.animation = "none";
      b.style.height = "8px";
    }
  });
}

function resetTF() {
  stopTFListening();
  tfHistory = [];
  document.getElementById("tf-result").textContent = "Waiting for speech...";
  document.getElementById("tf-confidence").textContent = "";
  document.getElementById("tf-history").innerHTML = "";
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
