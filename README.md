# ◈ IncluLearn v2 – AI-Powered Inclusive Learning Platform

> A full-stack, AI-driven learning platform for students with disabilities — built with Python Flask, MongoDB, JWT Auth, and TensorFlow.js.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Python 3.x + Flask |
| **Database** | MongoDB (via PyMongo) |
| **Auth** | JWT (JSON Web Tokens) via flask-jwt-extended |
| **AI / ML** | TensorFlow.js Speech Commands Model (on-device) |
| **Accessibility APIs** | Web Speech API (SpeechRecognition, SpeechSynthesis) |
| **Visual AI** | Canvas API (waveform), MediaDevices API (camera) |

---

## ✨ Features

### 🔐 Authentication
- JWT-based secure login and registration
- Passwords hashed with Werkzeug
- Token stored in localStorage, auto-login on revisit
- Protected API routes with `@jwt_required`

### 👁️ Visual Impairment Mode
- Screen reader (Web Speech API TTS)
- Real-time speech-to-text notes
- AI image description (upload & describe)
- Read selected text feature

### 👂 Hearing Impairment Mode
- Live captions (SpeechRecognition API)
- Audio waveform visualizer (Canvas API)
- Subtitle generator from lecture text

### 🗣️ Speech Impairment Mode
- Text-to-speech with speed + pitch control
- AAC (Augmentative & Alternative Communication) board
- Real TensorFlow.js speech command recognition
- Gesture recognition via camera (MediaPipe-ready)

### 🤖 TensorFlow.js Integration
- Real `@tensorflow-models/speech-commands` model
- On-device inference — no API key, no server needed
- Recognizes: yes, no, up, down, left, right, go, stop, 0-9
- Visual waveform animation during recognition
- Detection history with confidence scores

### 📊 Progress Tracking
- Lessons completed, learning time, accuracy, streak
- API saves progress to MongoDB
- Visual charts and skill bars

---

## 📁 Project Structure

```
inclusive-learning-v2/
├── backend/
│   ├── app.py                  ← Flask app entry point
│   ├── requirements.txt        ← Python dependencies
│   ├── .env.example            ← Environment variables template
│   ├── models/
│   │   └── user.py             ← MongoDB User model
│   └── routes/
│       ├── auth.py             ← Register, Login, Profile, Mode update
│       └── progress.py         ← Get/Update/Log progress
│
└── frontend/
    ├── index.html              ← Main SPA entry point
    └── src/
        ├── styles/
        │   └── main.css        ← Full UI styling
        └── components/
            ├── app.js          ← Auth + routing + API integration
            ├── tools.js        ← All assistive tools
            └── tfmodel.js      ← TensorFlow.js speech recognition
```

---

## 🚀 Setup & Run

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Setup environment
copy .env.example .env      # Windows
# cp .env.example .env      # Mac/Linux
# Edit .env with your MongoDB URI and JWT secret

# Run server
python app.py
# Server runs at http://localhost:5000
```

### Frontend

```bash
cd frontend
# Open index.html with Live Server (VS Code extension)
# OR just open index.html in Chrome
```

> **Note:** Frontend works in Demo Mode even without the backend running.

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login, get JWT |
| GET | `/api/auth/profile` | ✅ | Get user profile |
| PUT | `/api/auth/mode` | ✅ | Update disability mode |
| GET | `/api/progress/` | ✅ | Get progress data |
| POST | `/api/progress/update` | ✅ | Update progress |
| POST | `/api/progress/lesson-complete` | ✅ | Log a completed lesson |

---

## 🧠 TensorFlow.js Model

The app uses the official `@tensorflow-models/speech-commands` model:
- Loads directly from CDN in browser
- ~3MB model download on first use
- Runs entirely on-device (no backend needed)
- Recognizes 20 commands including: yes, no, up, down, left, right, go, stop, zero–nine

---

## 📌 Future Scope

- [ ] MediaPipe real gesture recognition (hand landmark detection)
- [ ] OpenAI/Gemini API for smart NLP responses
- [ ] React.js migration for better component architecture
- [ ] Socket.io for real-time collaborative captions
- [ ] Mobile PWA version
- [ ] Multi-language support
- [ ] Deployment: Frontend → Vercel, Backend → Render

---

## 👩‍💻 Team

**Batch: CSM-7** | Department of Computer Science & Engineering

| Name | Roll No |
|------|---------|
| K. Sneha Madhuri | 23FE1A4229 |
| B. Durga Bhavani | 23FE1A4206 |
| G. Manoj Bhargav | 23FE1A4217 |
| SK. Sameer | 24FE5A4205 |

**Guide:** Ms. K. Vineela M.Tech, Assistant Professor, CSE Dept.
