# 🚀 DT-Dyslexia (Dys-Learn) — AI-Powered Dyslexia Learning Platform

A child-facing, accessibility-first web application designed to help kids with dyslexia improve English literacy through guided lessons, interactive games, and formal tests — all wrapped in a fun **space exploration** theme.

The project features a **React/Vite** frontend, a **Django REST Framework** backend, an **XGBoost Machine Learning model** for dyslexia risk prediction, and **Google Gemini AI** for a real-time tutoring assistant, AI-generated parent reports, and contextual hints.

> Built for the **AI Summit** programme — demonstrating how generative AI can make education more personalised, accessible, and effective for children with learning differences.

---

## 📑 Table of Contents
- [Features](#-features)
- [AI Features](#-ai-features-powered-by-google-gemini)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start Guide](#-quick-start-guide)
- [API Endpoints](#-api-endpoints)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔐 Auth & User Management
- Django JWT-based authentication (username + password)
- Secure per-learner profiles with individual progress tracking
- Pre-screening test shown **once only** on first registration — skipped on all future logins

### 🌍 Bilingual UI (EN / தமிழ்)
- Toggle between **English** and **Tamil** UI from the Dashboard at any time
- All chrome (labels, navigation, zone headers, buttons, feedback messages) switches instantly
- **Taught content stays in English** — Tamil is the language of instruction, not the subject
- Tamil text rendered via **Noto Sans Tamil** font

### 🤖 ML-Powered Dyslexia Risk Prediction
- **XGBoost Model** trained on 10 learner features (test scores, game completion, streaks, session gaps)
- Predicts risk levels: **Low / Moderate / High**
- Runs at login and after the pre-screening test
- Generates personalised lesson recommendations based on predicted risk

### 🎮 Gamified Dashboard ("My Learning Planet")
- **Identity Bar**: Avatar, username, rank badge, day streak counter, language toggle
- **Hero Planet**: Animated planet that evolves visually as tasks are completed (4 stages)
- **Today's Quests**: Clickable task checklist with XP rewards, burst animation on completion
- **Progress Vault**: Alphabet (A–Z) and Number (1–10) tiles that unlock as you learn
- **Rank progression:** ⭐ Star Cadet → 🚀 Galaxy Explorer → 🌌 Cosmic Master

### 📚 Lessons (9 modules)
Alphabets, Numbers, Phonics Basics, Simple Words, Sight Words, Word Building, Sentences, Reading Practice, Listening & Matching.
- **Alphabet Tracing** — interactive canvas with real hit-detection; 40% coverage = pass

### 🎮 Games (6 mini-games)
Memory Match, Letter Match, Sound Match, Word Builder, Missing Letter, Quick Tap.

### 📝 Tests (7 formal tests)
Evaluates skills across alphabets, phonics, words, and reading comprehension. Scores are saved to the database and tracked over time.

### 👨‍👩‍👧 Parents Portal (PIN-gated)
- Accessible via the dashboard portal card with a 4-digit parent PIN
- Live skill bars, test history table, activity timeline
- Pre-screening skill report with risk level
- **AI-generated narrative progress report** (see AI Features below)

### 🔊 Text-to-Speech (TTS)
Every label, lesson card, task, and navigation item has a 🔊 button with adjustable speeds (Normal / Slow). Optimised for Microsoft Edge's Indian English neural voice (Neerja).

---

## 🧠 AI Features — Powered by Google Gemini

Three distinct AI integrations using **Google Gemini 2.0 Flash**, each with intelligent fallbacks so the app works even without an API key.

### 1. 🚀 Cosmo — AI Tutor Chatbot
A floating rocket button appears on every screen after login. Click it to open a chat with **Cosmo**, the child's personal AI learning buddy.

- Cosmo knows the child's name, XP, streak, and test scores
- Answers questions about letters, words, phonics, and learning progress
- Quick-reply chips get kids started immediately
- Child-safe responses — Cosmo never discusses anything off-topic
- Typing indicator while Gemini is thinking

### 2. 📊 AI Parent Report
Inside the Parents Portal, parents can click **"Generate AI Report"** to get a warm, narrative progress report written by Gemini — not raw data.

The report includes:
- 2–3 paragraph plain-English summary of the child's learning journey
- Identified strengths
- Areas to focus on
- 3 actionable next steps for parents at home
- An encouraging closing message

### 3. 💡 AI Hints (Pre-Screening Test)
Every question in the pre-screening test has a **"Get AI Hint 🤖"** button.

- Gemini generates a child-friendly nudge specific to the question and skill being tested
- Does **not** give away the answer — guides thinking instead
- Hint is also spoken aloud via TTS
- Works for all 6 skill categories: alphabet, phonics, reading, numbers, memory, writing

### Fallback behaviour
All three features have hardcoded rule-based fallbacks. If the Gemini API key is missing or the daily quota is exceeded, the app continues to work normally — users just receive pre-written responses instead of Gemini-generated ones.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 + Vite 8 | UI framework and build tool |
| Vanilla CSS | Styling (no Tailwind) |
| Lucide React | Icons |
| Google Fonts (Nunito + Noto Sans Tamil) | Dyslexia-friendly typography |

### Backend
| Technology | Purpose |
|---|---|
| Django 5.0.4 + DRF | REST API framework |
| SQLite | Local development database |
| PostgreSQL (Supabase) | Production-ready database |
| XGBoost + Scikit-learn | Dyslexia risk prediction ML model |
| Google Gemini 2.0 Flash | Generative AI (chatbot, reports, hints) |
| PyJWT | JWT token authentication |
| python-dotenv | Environment variable management |

### Requirements
- **Node.js** 18+
- **Python** 3.11+ (tested on 3.13)
- **pip** latest version recommended

---

## 📁 Project Structure

```text
DT-Dyslexia/
├── backend/                        # Django REST API Backend
│   ├── apps/
│   │   ├── activities/             # Test results, game stats, activity logs
│   │   ├── authentication/         # JWT login & register views
│   │   ├── ai_coach/               # ✨ NEW: Gemini AI endpoints
│   │   │   ├── gemini.py           #   Gemini client with auto model detection
│   │   │   └── views.py            #   /chat/, /parent-report/, /hint/
│   │   ├── ml_service/             # XGBoost prediction views
│   │   └── profiles/               # User profiles & progress API
│   ├── dyslearn/                   # Django settings & URL config
│   ├── ml_model/
│   │   └── model.pkl               # Trained XGBoost model
│   ├── ml_pipeline/
│   │   ├── data_gen.py             # Synthetic data generator
│   │   └── train.py                # XGBoost model training script
│   ├── manage.py
│   └── requirements.txt
│
├── src/                            # React Frontend
│   ├── components/
│   │   ├── AICoach.jsx             # ✨ NEW: Cosmo chatbot bubble
│   │   ├── Dashboard.jsx
│   │   ├── ParentsPortal.jsx       # ✨ UPGRADED: AI Report card
│   │   ├── PreScreeningTest.jsx    # ✨ UPGRADED: AI hints per question
│   │   ├── Lessons.jsx
│   │   ├── Games.jsx
│   │   └── Tests.jsx
│   ├── services/
│   │   ├── aiService.js            # ✨ NEW: Gemini API calls
│   │   ├── api.js                  # Django REST API calls
│   │   ├── authService.js          # JWT auth helpers
│   │   └── lessonGenerator.js      # Rule-based lesson personalisation
│   ├── i18n/
│   │   └── translations.js         # EN / Tamil strings
│   ├── App.jsx
│   └── main.jsx
│
├── .env                            # Frontend env (Supabase keys)
├── package.json
└── vite.config.js
```

---

## 🚀 Quick Start Guide

### 1. Clone the repository
```bash
git clone https://github.com/Kovendhan-B/DT-Dyslexia.git
cd DT-Dyslexia
```

### 2. Configure environment variables

**Backend** — create `backend/.env` (copy from `backend/.env.example`):
```env
# backend/.env
DJANGO_SECRET_KEY=your_django_secret_key_here

# Supabase (optional for local SQLite development — leave blank)
SUPABASE_URL=
SUPABASE_JWT_SECRET=
SUPABASE_ANON_KEY=

# Google Gemini AI — get a FREE key at https://aistudio.google.com/app/apikey
# App works without this key — AI features use smart fallbacks
GEMINI_API_KEY=your_gemini_api_key_here
```

**Frontend** — create `.env` in the root directory (optional for local dev):
```env
# .env (root)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

> **Getting a Gemini API key:** Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey), click **"Create API key"** → **"Create API key in new project"**, then click **"Copy key"** from the dialog. The free tier gives 1,500 requests/day.

### 3. Run the backend
```bash
cd backend

# Install dependencies (first time only)
pip install -r requirements.txt

# Run database migrations (first time only)
python manage.py migrate

# Start Django server
python manage.py runserver
```

Backend available at **http://127.0.0.1:8000/**

### 4. Run the frontend
Open a **new terminal** in the project root:
```bash
# Install dependencies (first time only)
npm install

# Start Vite dev server
npm run dev
```

### 5. Open the app
For the best TTS experience (Indian English neural voice), use **Microsoft Edge**:

👉 **[http://localhost:5173](http://localhost:5173)**

Register a new account → complete the pre-screening test once → start learning!

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Register a new learner |
| POST | `/api/auth/login/` | Login and receive JWT token |

### Machine Learning
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ml/predict/` | XGBoost dyslexia risk prediction from live DB data |
| POST | `/api/ml/pre_screening/` | Risk prediction from pre-screening scores |

### AI Coach (Gemini)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/chat/` | Cosmo tutor chatbot response |
| POST | `/api/ai/parent-report/` | AI-generated parent narrative report |
| POST | `/api/ai/hint/` | Contextual hint for a question |

### User Progress & Activities
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/progress/` | Fetch full learner progress |
| PUT | `/api/progress/` | Update progress fields |
| POST | `/api/activities/test/` | Log a test result |
| POST | `/api/activities/game/` | Log a game played |
| POST | `/api/activities/lesson/` | Log a lesson completed |
| POST | `/api/activities/task/` | Toggle a daily task |
| POST | `/api/activities/log/` | Log a general activity |

### Admin
- `/admin/` — Django admin panel

---

## 🐛 Troubleshooting

### Session expired / token error
Open browser console (F12 → Console) and run:
```javascript
localStorage.clear(); sessionStorage.clear(); location.reload();
```

### Cosmo says "couldn't connect" or AI features show fallback responses
- Make sure the Django backend is running on port 8000
- Check that `GEMINI_API_KEY` is set in `backend/.env`
- The free Gemini quota resets daily at midnight — if quota is exhausted, fallback responses are used automatically

### Backend not responding
```bash
cd backend
python manage.py runserver
```
You should see: `Starting development server at http://127.0.0.1:8000/`

### Missing dependencies
```bash
# Frontend
npm install

# Backend
cd backend
pip install -r requirements.txt
```

### Database errors
```bash
cd backend
python manage.py migrate
```
For a clean slate, delete `db.sqlite3` and run migrations again.

### Pre-screening test showing every login
This was a known bug (fixed). If it happens after clearing storage, run:
```bash
cd backend
python manage.py migrate
```

### Port already in use
```bash
# Backend on a different port
python manage.py runserver 8001

# Frontend — Vite auto-picks an available port
npm run dev
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

### Areas we'd love help with
- 🎮 New lesson modules and games
- 🌍 Additional language translations (beyond EN / Tamil)
- ♿ Accessibility improvements (WCAG compliance)
- 🤖 Expanded AI features (adaptive difficulty, voice-based interaction)
- 🐛 Bug fixes and testing

---

## 📄 License

This project was built as part of the **DTI (Design Thinking & Innovation)** programme and submitted to the **AI Summit**.
