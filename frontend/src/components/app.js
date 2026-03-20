/* ══════════════════════════════════════
   IncluLearn v2 — app.js
   JWT Auth + API integration + routing
══════════════════════════════════════ */

const API = "http://localhost:5000/api";
let token = localStorage.getItem("il_token") || null;
let currentUser = JSON.parse(localStorage.getItem("il_user") || "null");
let currentMode = currentUser?.disability_mode || "visual";
let synth = window.speechSynthesis;
let recognition = null;
let isRecording = false;

// ── PAGE ROUTING ─────────────────────────
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
    p.style.display = "none";
  });
  const el = document.getElementById(id);
  el.style.display = "flex";
  setTimeout(() => el.classList.add("active"), 10);
}

function showSection(id, el) {
  document.querySelectorAll(".dash-section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  document.getElementById(`section-${id}`).classList.add("active");
  el?.classList.add("active");
  if (id === "tools") populateTools();
}

// ── AUTH: REGISTER ───────────────────────
async function handleRegister() {
  const name     = document.getElementById("reg-name").value.trim();
  const email    = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const errEl    = document.getElementById("reg-error");
  const btnText  = document.getElementById("reg-btn-text");

  errEl.textContent = "";
  if (!name || !email || !password) { errEl.textContent = "All fields required"; return; }

  btnText.textContent = "Creating account...";
  try {
    const res  = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error; btnText.textContent = "Create Account"; return; }
    saveSession(data);
    showPage("page-select");
    showToast("Account created! Choose your mode 🎉");
  } catch {
    errEl.textContent = "Backend offline — using demo mode";
    demoLogin(name, email);
  }
  btnText.textContent = "Create Account";
}

// ── AUTH: LOGIN ──────────────────────────
async function handleLogin() {
  const email    = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const errEl    = document.getElementById("login-error");
  const btnText  = document.getElementById("login-btn-text");

  errEl.textContent = "";
  if (!email || !password) { errEl.textContent = "Email and password required"; return; }

  btnText.textContent = "Signing in...";
  try {
    const res  = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error; btnText.textContent = "Sign In"; return; }
    saveSession(data);
    showPage("page-select");
    showToast(`Welcome back, ${data.user.name}! 👋`);
  } catch {
    errEl.textContent = "Backend offline — entering demo mode";
    demoLogin("Sneha", email);
  }
  btnText.textContent = "Sign In";
}

function demoLogin(name, email) {
  const demoUser = {
    name, email,
    disability_mode: "visual",
    progress: { lessons_completed: 7, learning_time_mins: 204, accuracy_score: 92, streak_days: 5, courses: {} }
  };
  currentUser = demoUser;
  currentMode = "visual";
  localStorage.setItem("il_user", JSON.stringify(demoUser));
  showPage("page-select");
}

function saveSession(data) {
  token       = data.token;
  currentUser = data.user;
  currentMode = data.user.disability_mode || "visual";
  localStorage.setItem("il_token", token);
  localStorage.setItem("il_user", JSON.stringify(currentUser));
}

// ── ENTER PLATFORM ───────────────────────
async function enterPlatform(mode) {
  currentMode = mode;
  if (currentUser) currentUser.disability_mode = mode;
  localStorage.setItem("il_user", JSON.stringify(currentUser));

  // Try to update mode in backend
  if (token) {
    try {
      await fetch(`${API}/auth/mode`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ disability_mode: mode })
      });
    } catch { /* offline — fine */ }
  }

  showPage("page-dashboard");
  setupDashboard();
  checkAPIStatus();
  showToast(`${modeName(mode)} activated ✓`);
}

function modeName(m) {
  return { visual: "Visual Mode", hearing: "Hearing Mode", speech: "Speech Mode" }[m];
}

function setupDashboard() {
  // Mode badge
  const icons  = { visual: "👁️", hearing: "👂", speech: "🗣️" };
  document.getElementById("mode-icon").textContent  = icons[currentMode];
  document.getElementById("mode-label").textContent = modeName(currentMode);

  // User info
  const name    = currentUser?.name || "Student";
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  document.getElementById("s-name").textContent      = name;
  document.getElementById("s-avatar").textContent    = initials;
  document.getElementById("top-avatar").textContent  = initials;

  // Greeting
  const h = new Date().getHours();
  const g = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  document.getElementById("dash-greeting").textContent = `${g}, ${name} 👋`;

  loadProgress();
  populateQuickTools();
}

// ── PROGRESS ─────────────────────────────
async function loadProgress() {
  let progress = currentUser?.progress || { lessons_completed: 0, learning_time_mins: 0, accuracy_score: 0, streak_days: 0 };

  if (token) {
    try {
      const res  = await fetch(`${API}/progress/`, { headers: { "Authorization": `Bearer ${token}` } });
      if (res.ok) progress = await res.json();
    } catch { /* use local */ }
  }

  document.getElementById("s-lessons").textContent = progress.lessons_completed;
  document.getElementById("s-time").textContent    = progress.learning_time_mins > 59
    ? `${Math.floor(progress.learning_time_mins / 60)}h ${progress.learning_time_mins % 60}m`
    : `${progress.learning_time_mins}m`;
  document.getElementById("s-acc").textContent    = `${progress.accuracy_score}%`;
  document.getElementById("s-streak").textContent = `${progress.streak_days}🔥`;

  document.getElementById("sf-lessons").style.width = `${Math.min(progress.lessons_completed * 10, 100)}%`;
  document.getElementById("sf-time").style.width    = `${Math.min(progress.learning_time_mins / 3, 100)}%`;
  document.getElementById("sf-acc").style.width     = `${progress.accuracy_score}%`;
  document.getElementById("sf-streak").style.width  = `${Math.min(progress.streak_days * 10, 100)}%`;
}

async function completeLesson(course, timeMins, score) {
  showToast(`✅ Lesson logged! +${timeMins}min, ${score}% score`);
  if (token) {
    try {
      await fetch(`${API}/progress/lesson-complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ course, time_mins: timeMins, score })
      });
      await loadProgress();
    } catch { /* offline */ }
  }
}

// ── API STATUS CHECK ─────────────────────
async function checkAPIStatus() {
  const badge = document.getElementById("api-status");
  try {
    const res = await fetch(`${API.replace("/api","")}`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) { badge.textContent = "● Backend Online"; badge.className = "api-badge online"; return; }
  } catch {}
  badge.textContent = "● Demo Mode"; badge.className = "api-badge offline";
}

// ── QUICK TOOLS ───────────────────────────
const toolMap = {
  visual:  [
    { icon: "🔊", label: "Screen Reader", fn: "readSelectedText()" },
    { icon: "🎤", label: "Speech-to-Text", fn: "showSection('tools',null)" },
    { icon: "🖼️", label: "Image AI",       fn: "showSection('tools',null)" },
    { icon: "📝", label: "Read Notes",      fn: "speakText('Opening your notes now')" },
  ],
  hearing: [
    { icon: "📝", label: "Live Captions",  fn: "showSection('tools',null)" },
    { icon: "📄", label: "Transcription",  fn: "showSection('tools',null)" },
    { icon: "🌊", label: "Waveform",       fn: "showSection('tools',null)" },
    { icon: "📊", label: "Subtitles",      fn: "showSection('tools',null)" },
  ],
  speech: [
    { icon: "🔊", label: "Text-to-Speech", fn: "showSection('tools',null)" },
    { icon: "💬", label: "AAC Board",      fn: "showSection('tools',null)" },
    { icon: "🤖", label: "TF.js Voice",    fn: "showSection('tfjs',null)" },
    { icon: "✋", label: "Gesture Input",  fn: "showSection('tools',null)" },
  ]
};

function populateQuickTools() {
  const c = document.getElementById("quick-tools");
  c.innerHTML = toolMap[currentMode].map(t =>
    `<div class="tool-btn" onclick="${t.fn}"><div class="t-icon">${t.icon}</div><div class="t-label">${t.label}</div></div>`
  ).join("");
}

// ── SPEECH UTILS ─────────────────────────
function speakText(text, rate = 1, pitch = 1) {
  if (!synth) return showToast("Speech not supported");
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate; u.pitch = pitch;
  synth.speak(u);
}
function readSelectedText() {
  const sel = window.getSelection()?.toString();
  if (sel) { speakText(sel); showToast("Reading selection..."); }
  else showToast("Select some text first, then click Read");
}

// ── LOGOUT ───────────────────────────────
function handleLogout() {
  token = null; currentUser = null;
  localStorage.removeItem("il_token");
  localStorage.removeItem("il_user");
  showPage("page-login");
  showToast("Signed out");
}

// ── TOAST ─────────────────────────────────
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2800);
}

// ── INIT ──────────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  // Auto-login if token exists
  if (token && currentUser) {
    showPage("page-select");
    showToast(`Welcome back, ${currentUser.name}!`);
  } else {
    showPage("page-login");
  }
});
