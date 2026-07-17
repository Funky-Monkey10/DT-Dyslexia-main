# Dys-Learn (DT-Dyslexia) — Complete Technical Engineering Report

> AI Summit Submission | DTI (Design Thinking & Innovation) Programme

---

## Table of Contents

1. [Abstract](#1-abstract)
2. [Introduction](#2-introduction)
3. [Problem Statement](#3-problem-statement)
4. [Existing Systems](#4-existing-systems)
5. [Proposed System](#5-proposed-system)
6. [Objectives](#6-objectives)
7. [Scope](#7-scope)
8. [System Requirements](#8-system-requirements)
9. [Architecture Analysis](#9-architecture-analysis)
10. [Technology Stack](#10-technology-stack)
11. [Module Description](#11-module-description)
12. [Database Design](#12-database-design)
13. [API Design](#13-api-design)
14. [AI/ML Analysis](#14-aiml-analysis)
15. [Feature Analysis](#15-feature-analysis)
16. [Algorithms Used](#16-algorithms-used)
17. [Security Analysis](#17-security-analysis)
18. [Performance Analysis](#18-performance-analysis)
19. [Screens Explained](#19-screens-explained)
20. [Results & Advantages](#20-results--advantages)
21. [Limitations](#21-limitations)
22. [Future Enhancements](#22-future-enhancements)
23. [Conclusion](#23-conclusion)
24. [References](#24-references)
25. [Project Metrics](#25-project-metrics)

---

## 1. Abstract

Dys-Learn is an AI-powered, accessibility-first web application designed to support children aged 5–12 who have dyslexia — a neurological condition that makes reading and writing significantly harder. Despite dyslexia affecting an estimated 10–15% of the global population, most digital learning tools are not purpose-built for neurodiverse learners. Dys-Learn addresses this gap by combining structured literacy education with two distinct AI systems.

The platform delivers 9 lesson modules (Alphabets, Numbers, Phonics, Simple Words, Sight Words, Word Building, Sentences, Reading Practice, Listening & Matching), 6 interactive mini-games, and 7 formal assessment tests — all within a gamified space-exploration theme. An XGBoost machine learning classifier analyses learner behaviour across 10 features to predict dyslexia risk levels (Low, Moderate, High) and generate a personalised lesson plan after the one-time pre-screening assessment.

The second AI layer integrates Google Gemini 2.0 Flash — a large language model — into three distinct user experiences: a child-facing tutor chatbot named "Cosmo" that knows each child's individual progress, an AI-generated narrative progress report for parents, and a contextual hint system that guides children through assessment questions without revealing answers.

The system is bilingual (English and Tamil), includes comprehensive Text-to-Speech support optimised for Indian English voices, and features a PIN-gated Parents Portal with live analytics. The backend is built on Django 5 + Django REST Framework with custom JWT authentication, and the frontend on React 19 + Vite 8. The project was built as part of the DTI (Design Thinking & Innovation) programme and submitted to the AI Summit to demonstrate practical, empathetic application of generative AI in special education.

---

## 2. Introduction

Dyslexia is one of the most prevalent specific learning disabilities worldwide, affecting 1 in 10 children. It manifests as difficulty with accurate and fluent word recognition, poor spelling, and weak decoding abilities. Despite its prevalence, most mainstream educational software is designed for neurotypical learners and does not account for the specific challenges dyslexic children face: letter reversal, phoneme-grapheme confusion, short-term memory difficulties, and slow processing speed.

Dys-Learn was conceived as a response to this gap. The platform takes a multi-modal, adaptive approach — combining visual, auditory, and kinaesthetic (tracing) learning pathways, backed by machine learning to identify at-risk learners early and adjust the learning path accordingly. The addition of a conversational AI tutor (Cosmo) provides each child with on-demand, personalised support in the manner of a patient, encouraging teacher — available at any time.

This report provides a complete forensic engineering analysis of the Dys-Learn codebase, covering architecture, technology choices, algorithms, database design, API contracts, AI pipelines, security posture, and future enhancement opportunities.

---

## 3. Problem Statement

Children with dyslexia face three compounded challenges in digital learning:

1. **Inaccessible interfaces** — Standard educational apps use small fonts, dense text, and rapid pacing that overwhelms dyslexic learners.
2. **No personalisation** — Learning paths are identical for all users; children who struggle with phonics receive the same curriculum as children who do not.
3. **No real-time support** — When a child gets stuck, there is no immediate, patient guidance available outside school hours.

Additionally, parents of dyslexic children often lack structured, readable reports on their child's progress — receiving raw scores instead of actionable narratives.

Dys-Learn addresses all four problems:
- Accessibility-first design with dyslexia-friendly fonts, TTS on every element, adjustable speed
- XGBoost risk prediction → personalised lesson ordering
- Gemini AI chatbot (Cosmo) available 24/7
- AI-generated parent reports in plain English

---

## 4. Existing Systems

| System | Strengths | Weaknesses |
|---|---|---|
| Lexia Core5 | Research-backed, structured | Expensive, not AI-personalised, no parent chatbot |
| Nessy | Dyslexia-specific, multi-sensory | Desktop-only, no generative AI, English-only |
| Starfall | Free, engaging | No personalisation, no dyslexia support |
| Khan Academy | Broad curriculum | No dyslexia-specific accommodations |
| Reading Eggs | Gamified | Subscription-based, no LLM, no parent analytics |

None of the existing systems combine: (a) dyslexia-specific design, (b) ML risk prediction, (c) generative AI tutoring, and (d) bilingual support in a single free web application.

---

## 5. Proposed System

Dys-Learn proposes a three-tier intelligent learning system:

**Tier 1 — Structured Curriculum**
Sequential, unlockable lessons and games with TTS on every element. Alphabet tracing with canvas hit-detection. Formal tests that feed scores into the ML model.

**Tier 2 — Predictive ML Layer (XGBoost)**
One-time pre-screening test produces skill scores across 6 dimensions. XGBoost classifier predicts dyslexia risk level and generates a personalised lesson plan that is stored permanently in the database and shown on every login.

**Tier 3 — Generative AI Layer (Gemini)**
- Cosmo AI Tutor: child-facing chatbot aware of individual progress
- AI Parent Report: narrative LLM report with strengths, focus areas, and next steps
- AI Hints: per-question nudges during assessment without answer giveaway

All three tiers are backed by graceful rule-based fallbacks so the app functions fully offline or when the Gemini API quota is exceeded.

---

## 6. Objectives

- Build an accessibility-first web application for dyslexic children aged 5–12
- Implement an XGBoost multi-class classifier for early dyslexia risk detection
- Integrate Google Gemini LLM for personalised AI tutoring and parent reporting
- Provide a bilingual interface (English and Tamil) with full Text-to-Speech support
- Persist all learning data in a structured backend database (Django + SQLite/PostgreSQL)
- Implement a PIN-gated Parents Portal with live analytics and AI-generated reports
- Ensure all AI features degrade gracefully to rule-based fallbacks when unavailable
- Demonstrate practical application of generative AI in a special education context

---

## 7. Scope

**In scope:**
- Web application (browser-based, no native app)
- Children aged 5–12, English literacy focus
- English and Tamil bilingual UI
- Local development environment (SQLite database)
- Google Gemini API integration (free tier)
- XGBoost model trained on synthetic data
- Django REST API backend
- React SPA frontend

**Out of scope:**
- Native iOS/Android applications
- Production deployment (no live server configured)
- Real clinical validation of the ML model
- Multi-language content (Tamil UI only, not Tamil literacy content)
- Offline PWA support

---

## 8. System Requirements

### 8.1 Software Requirements

| Component | Requirement |
|---|---|
| Python | 3.11+ (tested on 3.13) |
| Node.js | 18+ (tested on 22.21.0) |
| npm | 10+ |
| Browser | Microsoft Edge (recommended for neural TTS), Chrome, Firefox |
| OS | Windows / macOS / Linux |

### 8.2 Python Dependencies

| Package | Version | Purpose |
|---|---|---|
| Django | 5.0.4 | Backend framework |
| djangorestframework | 3.15.1 | REST API layer |
| django-cors-headers | 4.3.1 | CORS for React frontend |
| PyJWT | ≥2.8.0 | JWT signing and verification |
| xgboost | ≥3.0.0 | Dyslexia risk ML model |
| pandas | ≥3.0.0 | Feature engineering |
| scikit-learn | ≥1.9.0 | Model evaluation utilities |
| google-generativeai | 0.8.3 | Gemini AI integration |
| python-dotenv | 1.0.1 | .env file loading |
| supabase | ≥2.31.0 | Legacy auth (inactive) |
| dj-database-url | ≥2.1.0 | PostgreSQL URL parsing |
| gunicorn | ≥21.2.0 | Production WSGI |
| whitenoise | ≥6.6.0 | Static file serving |

### 8.3 Frontend Dependencies

| Package | Version | Purpose |
|---|---|---|
| react | 19 | UI framework |
| vite | 8.1.5 | Build tool + dev server |
| lucide-react | latest | Icon library |
| @supabase/supabase-js | latest | Legacy (inactive) |

### 8.4 Hardware Requirements

| Component | Minimum |
|---|---|
| RAM | 4 GB |
| Storage | 500 MB (including node_modules) |
| CPU | Any modern dual-core |
| Internet | Required for Gemini API calls |

### 8.5 Environment Variables

**`backend/.env`**
```
DJANGO_SECRET_KEY=<generated key>
SUPABASE_URL=               # optional legacy
SUPABASE_JWT_SECRET=        # optional legacy
SUPABASE_ANON_KEY=          # optional legacy
CORS_ALLOWED_ORIGINS=http://localhost:5173
GEMINI_API_KEY=<your key from aistudio.google.com>
```

**`.env` (root)**
```
VITE_SUPABASE_URL=          # optional
VITE_SUPABASE_ANON_KEY=     # optional
```

---

## 9. Architecture Analysis

### 9.1 Overall Architecture

Dys-Learn follows a **Client–Server + AI Gateway** architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER                              │
│  React 19 SPA (Vite 8)  ·  localhost:5173                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐  │
│  │ Dashboard│ │ Lessons  │ │  Games   │ │ ParentsPortal │  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐  │
│  │  Tests   │ │PreScreen │ │ AICoach  │ │   App.jsx     │  │
│  └──────────┘ └──────────┘ └──────────┘ │  (State Root) │  │
│                                          └───────────────┘  │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP REST (Bearer JWT)
┌──────────────────────▼──────────────────────────────────────┐
│                   DJANGO REST API                            │
│  localhost:8000                                              │
│  ┌───────────┐ ┌──────────┐ ┌────────────┐ ┌────────────┐  │
│  │   auth/   │ │profiles/ │ │activities/ │ │ ml_service/│  │
│  │login      │ │progress  │ │test·game   │ │XGBoost     │  │
│  │register   │ │GET · PUT │ │lesson·task │ │predict     │  │
│  └───────────┘ └──────────┘ └────────────┘ └────────────┘  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ai_coach/  chat · parent-report · hint  (Gemini)    │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
          ┌────────────┴──────────────┐
          │                           │
   ┌──────▼──────┐           ┌────────▼────────┐
   │   SQLite    │           │  Google Gemini  │
   │ db.sqlite3  │           │  2.0 Flash API  │
   │ (5 tables)  │           │  (cloud LLM)    │
   └─────────────┘           └─────────────────┘
          │
   ┌──────▼──────┐
   │ model.pkl   │
   │ XGBoost     │
   │ (local)     │
   └─────────────┘
```

### 9.2 System Architecture Diagram (Mermaid)

```mermaid
graph TB
    subgraph Browser["Browser — React SPA"]
        APP[App.jsx Root State]
        DASH[Dashboard]
        LESS[Lessons x9]
        GAME[Games x6]
        TEST[Tests x7]
        PP[ParentsPortal]
        PRE[PreScreeningTest]
        AIC[AICoach — Cosmo]
    end

    subgraph Backend["Django REST API :8000"]
        AUTH[authentication/views.py]
        PROF[profiles/views.py]
        ACT[activities/views.py]
        ML[ml_service/views.py]
        AI[ai_coach/views.py]
        GEM[gemini.py]
    end

    subgraph Storage["Storage Layer"]
        DB[(SQLite db.sqlite3)]
        PKL[model.pkl XGBoost]
    end

    subgraph External["External Services"]
        GAPI[Google Gemini API]
    end

    APP --> AUTH & PROF & ACT & ML & AI
    AI --> GEM --> GAPI
    ML --> PKL
    AUTH & PROF & ACT & ML --> DB
```

### 9.3 Data Flow Diagram (Mermaid)

```mermaid
flowchart LR
    U[Child] -->|credentials| AUTH[Login/Register]
    AUTH -->|JWT token| LS[localStorage]
    LS -->|Bearer| API[Django API]
    API -->|progress JSON| FE[React Frontend]
    FE -->|8 screening questions| PST[Pre-Screening]
    PST -->|6 skill scores| XGB[XGBoost Model]
    XGB -->|risk: Low/Mod/High| REC[Lesson Plan]
    REC -->|stored| DB[(Database)]
    DB -->|shown on login| DASH[Dashboard Banner]
    DASH -->|chat| COSMO[Gemini — Cosmo]
    COSMO -->|AI reply| CHAT[Chat Bubble]
    PP[ParentsPortal] -->|learner data| REP[Gemini Report]
    REP -->|narrative JSON| PVIEW[Parent View]
```

### 9.4 Authentication Flow

```mermaid
sequenceDiagram
    participant FE as React Frontend
    participant DJ as Django API
    participant DB as SQLite

    FE->>DJ: POST /api/auth/login/ {username, password}
    DJ->>DB: authenticate(username, password)
    DB-->>DJ: Django User object
    DJ->>DB: Profile.filter(username).first() or create()
    DB-->>DJ: Profile row
    DJ->>DJ: jwt.encode({user_id, username, exp: +7d}, SECRET_KEY, HS256)
    DJ-->>FE: {token, user{id,username,email}, profile{...}}
    FE->>FE: localStorage.setItem('auth_token', token)
    FE->>DJ: GET /api/progress/ Authorization: Bearer <token>
    DJ->>DJ: DjangoJWTAuthentication.authenticate()
    DJ->>DJ: jwt.decode(token, SECRET_KEY, HS256)
    DJ->>DB: User.objects.get(id=user_id)
    DB-->>DJ: User
    DJ->>DB: build_full_progress(profile)
    DB-->>DJ: full progress JSON
    DJ-->>FE: progress object
```

---

## 10. Technology Stack

### 10.1 Complete Stack Table

| Layer | Technology | Version | Justification |
|---|---|---|---|
| Frontend Framework | React | 19 | Component model, hooks, SPA architecture |
| Build Tool | Vite | 8.1.5 | Fastest HMR, native ESM, zero config |
| Icons | Lucide React | Latest | Consistent, accessible SVG icons |
| Fonts | Nunito + Noto Sans Tamil | — | Dyslexia-friendly rounded letterforms; Tamil bilingual |
| CSS | Vanilla CSS + CSS custom properties | — | Full design token control, no framework overhead |
| Backend | Django | 5.0.4 | ORM, admin, auth system, rapid API development |
| REST API | Django REST Framework | 3.15.1 | Authentication classes, ViewSets, serialization |
| CORS | django-cors-headers | 4.3.1 | Allow React dev server cross-origin requests |
| JWT Auth | PyJWT | ≥2.8.0 | HS256 signing with Django SECRET_KEY |
| Static Files | WhiteNoise | ≥6.6.0 | Production static serving without separate CDN |
| ML Model | XGBoost | ≥3.0.0 | Gradient boosted trees — fast, interpretable |
| Data Processing | Pandas + NumPy | ≥3.0.0 | Feature engineering, synthetic data generation |
| ML Utilities | Scikit-learn | ≥1.9.0 | train_test_split, accuracy_score, reporting |
| Generative AI | Google Gemini 2.0 Flash | 0.8.3 SDK | Free-tier LLM, 1,500 req/day, structured JSON output |
| Database (Dev) | SQLite | Built-in | Zero-config local development |
| Database (Prod) | PostgreSQL via Supabase | — | Cloud DB, migration-ready |
| WSGI | Gunicorn | ≥21.2.0 | Production server |
| TTS | Web Speech API | Browser native | No cost; MS Edge neural Indian English voices |
| Environment | python-dotenv | 1.0.1 | 12-factor app config via .env |

### 10.2 Why These Specific Choices

**React 19 over Vue/Angular:** Largest ecosystem, hooks API maps well to complex multi-modal state (TTS, games, tests, progress).

**Django over FastAPI/Flask:** ORM, built-in admin panel, auth system, and migrations are essential for this data-heavy app. DRF adds clean authentication class chaining.

**XGBoost over Neural Networks:** Training data is synthetic and small (1,500 rows). XGBoost generalises better on small tabular datasets. Inference is milliseconds.

**Gemini over OpenAI GPT:** Free tier (no credit card required); 1,500 requests/day; modern model quality (Gemini 2.0 Flash); supports structured JSON output natively.

**Vanilla CSS over Tailwind:** The "Calm Cosmos" design system uses 30+ custom properties and complex animations that benefit from explicit class naming over utility classes.

---

## 11. Module Description

### 11.1 Backend Modules

#### Module 1: Authentication (`apps/authentication/`)

**Purpose:** User registration, login, JWT issuance.

**Key files:**
- `views.py` — `login()` and `register()` functions (both `@permission_classes([AllowAny])`)
- `authentication.py` — Two DRF authentication classes: `DjangoJWTAuthentication` (primary) and `SupabaseJWTAuthentication` (legacy fallback)

**Flow:**
1. `register()` creates `django.contrib.auth.models.User` via `create_user()` then creates a `Profile` with a fresh UUID
2. `login()` calls Django's built-in `authenticate()` then finds/creates the `Profile`
3. Both sign an HS256 JWT with `{user_id, username, profile_id, exp: +7days, iat}`
4. `DjangoJWTAuthentication` decodes tokens using `settings.SECRET_KEY`; returns `None` gracefully on decode error

**Relationships:** Depends on `apps.profiles.models.Profile`

---

#### Module 2: Profiles (`apps/profiles/`)

**Purpose:** Learner progress persistence — the central data store.

**Key files:**
- `models.py` — `Profile` model (13 fields including `pre_screening_results` JSONField)
- `views.py` — `ProgressAPI` with GET (builds full progress from 5 tables) and PUT (partial patch semantics)

**`build_full_progress()` assembles:**
- Daily tasks (completed status from `DailyTask` table, today only)
- `lessonsCompleted` (distinct lesson_ids from `LessonCompleted`)
- `gamesCompleted` (distinct game_ids from `GamePlayed`)
- `testsCompleted` (latest score per test_id from `TestResult`)
- `sessionLog` (last 50 `ActivityLog` entries)
- All `Profile` scalar fields (XP, streak, unlocked counts, language, pre-screening)

**Relationships:** Aggregates from all 5 `activities` models.

---

#### Module 3: Activities (`apps/activities/`)

**Purpose:** Event sourcing — every learner action is persisted.

**Models:**
| Model | Fields | Purpose |
|---|---|---|
| `ActivityLog` | profile, action, detail, created_at | Generic event log |
| `TestResult` | profile, test_id, score, max_score, completed_at | Individual test scores |
| `LessonCompleted` | profile, lesson_id, completed_at | Lesson completion events |
| `GamePlayed` | profile, game_id, score, played_at | Game play events |
| `DailyTask` | profile, task_key, completed, reset_date | Daily quest state (unique per day) |

**Views:** All POST-only. `ToggleDailyTask` also increments `profile.total_xp` and `profile.weekly_stars`.

---

#### Module 4: ML Service (`apps/ml_service/`)

**Purpose:** XGBoost-powered dyslexia risk prediction.

**`PredictDyslexiaRisk` (GET):** Queries live DB for test scores, game completion rate, streak, session count → builds 10-feature vector → loads `model.pkl` → `predict_proba()` → returns risk_level, confidence, recommendation.

**`PreScreeningPredict` (POST):** Maps screening skill scores to the same 10 features (with sensible defaults for first-session data) → same XGBoost inference → also generates `skill_analysis` and `personalized_lessons`.

**Fallback:** If `model.pkl` is absent, rule-based logic on `overallScore` thresholds (≥70=low, ≥40=moderate, <40=high).

---

#### Module 5: AI Coach (`apps/ai_coach/`)

**Purpose:** Google Gemini integration — three endpoints.

**`gemini.py`:** Lazy singleton model initialisation. Tries `gemini-2.0-flash` → `gemini-2.0-flash-lite` → `gemini-flash-latest` → `gemini-2.0-flash-001`. Handles quota errors (429) by caching the first candidate and returning `None` on actual calls.

**`AIChatView`:** Builds learner context snapshot from DB → constructs persona prompt for "Cosmo" → calls Gemini → if None, calls `_smart_fallback()` (15+ keyword categories, full 26-letter phonics map, 5 random default responses).

**`AIParentReportView`:** Full learner data + pre-screening results → structured JSON prompt → Gemini returns `{narrative, strengths, areas_to_improve, next_steps, encouragement}` → JSON parse with regex cleanup.

**`AIHintView`:** `permission_classes = [AllowAny]` (pre-screening users not yet in DB) → per-skill question prompt → Gemini returns 1-2 sentence hint → 6 skill-specific fallbacks.

---

### 11.2 Frontend Modules

#### Module 6: App.jsx — Root State Machine

**Single-file orchestrator** for the entire frontend. Contains:
- All top-level `useState` declarations (15+ state variables)
- `doLogin()` — async login flow, fetches progress, gates pre-screening
- `handlePreScreeningComplete()` — saves results to backend (`preScreeningCompleted: true`, `preScreeningResults: {...}`)
- `persistProgress()` — optimistic update + async API sync
- `speakText()` — Web Speech API with 9-level voice priority list
- `renderLoginForm()`, `renderDashboard()`, `renderLaunchAnimation()`
- Sidebar with PIN-gated Parents Portal

#### Module 7: Dashboard (`src/components/Dashboard.jsx`)

Five visual zones:
1. **Identity Bar** — avatar, username, rank badge, day streak, language toggle
2. **XP Ring** — SVG donut ring showing planet progress (custom `XPRing` component)
3. **Side Panels** — Today's Quests (auto-completed) + Progress Vault (A–Z, 1–10 tiles)
4. **Navigation Portals** — Lessons, Games, Tests, Parents (PIN-gated)
5. **Learning Plan Banner** — `preScreeningResults.recommendations` shown as clickable chips

#### Module 8: Lessons (`src/components/Lessons.jsx`)

Three-level navigation: Category grid → Item grid (locked/unlocked tiles) → Detail card (AlphabetTracing canvas). Personalised lessons sorted to the top with green "Recommended" badge. Completion triggers `logLessonCompleted()` + `logActivity()`.

#### Module 9: Games (`src/components/Games.jsx`)

Category grid → game component mount. On completion: `logGamePlayed()` + `logActivity()` + `persistProgress({gamesCompleted})`. Badge overlay on completed games.

#### Module 10: Tests (`src/components/Tests.jsx`)

Category grid → test component mount. On completion: `logTestResult()` + `persistProgress({testsCompleted, totalXP})`. Score badge on previously completed tests. Drives XP accumulation.

#### Module 11: PreScreeningTest (`src/components/PreScreeningTest.jsx`)

8 multiple-choice questions across 6 skill categories (alphabet, phonics, reading, numbers, memory, writing). Features:
- Progress bar (0–100%)
- Per-question AI Hint button (calls `/api/ai/hint/`)
- TTS on question text
- 1.5s delay before advancing (shows correct/wrong feedback)
- Results screen with skill bars, risk badge, recommended lessons
- `calculateResults()` computes per-skill percentages and overall score

#### Module 12: ParentsPortal (`src/components/ParentsPortal.jsx`)

Fetches live progress on mount (`useEffect → refresh()`). Contains:
- 5 stat cards (XP, Lessons, Games, Tests, Streak)
- `AIReportCard` — "Generate AI Report" button → calls `/api/ai/parent-report/` → renders narrative, strengths, focus areas, next steps
- Pre-Screening Report (rule-based from `generateScreeningReport()`)
- 4 skill bars (reading, writing, auditory, memory) derived from test scores
- Test history table
- Activity timeline (last 20 events with relative timestamps)

#### Module 13: AICoach (`src/components/AICoach.jsx`)

Floating rocket FAB (bottom-right, z-index 3000). Features:
- Pulsing animation when closed
- Pink unread badge until opened
- 480px chat panel with blur backdrop
- Progress context strip (XP, streak, lessons)
- Quick-reply chips (4 options, shown on first message only)
- Typing indicator (`TypingDots` animation)
- Auto-scroll to latest message
- Enter key submission
- Disabled on Parents Portal view

---

## 12. Database Design

### 12.1 Entity Relationship Overview

```
┌──────────────────┐
│     Profile      │ (PK: UUID)
│──────────────────│
│ id (UUID, PK)    │◄──────────────────────────────────────────┐
│ username         │                                           │
│ language         │                                           │
│ total_xp         │                                           │
│ weekly_stars     │                                           │
│ streak_count     │                                           │
│ last_login_date  │                                           │
│ unlocked_alpha   │                                           │
│ unlocked_num     │                                           │
│ pre_screening_   │                          FK profile_id    │
│   completed      │                                           │
│ pre_screening_   │    ┌──────────────────────────────────┐   │
│   results (JSON) │    │         ActivityLog              │   │
│ created_at       │    │ id · profile_id(FK) · action     │   │
│ updated_at       │    │ detail · created_at              │───┘
└──────────────────┘    └──────────────────────────────────┘
         │
         │ FK (all tables below)
         │
   ┌─────┴──────────────────────────────────────────────────┐
   │                                                         │
┌──▼───────────────┐  ┌──────────────────┐  ┌─────────────┐
│   TestResult     │  │ LessonCompleted  │  │ GamePlayed  │
│ id·profile_id    │  │ id·profile_id    │  │ id·profile  │
│ test_id·score    │  │ lesson_id        │  │ game_id     │
│ max_score        │  │ completed_at     │  │ score       │
│ completed_at     │  └──────────────────┘  │ played_at   │
└──────────────────┘                        └─────────────┘
         │
┌────────▼─────────┐
│    DailyTask     │
│ id·profile_id    │
│ task_key         │
│ completed(bool)  │
│ reset_date       │
│ UNIQUE(profile,  │
│  task_key,date)  │
└──────────────────┘
```

### 12.2 Entity Descriptions

| Entity | Primary Key | Description |
|---|---|---|
| `Profile` | UUID | Core learner record. UUID matches Django `User.id`. Stores all scalar progress. `pre_screening_results` JSONField stores full screening object. |
| `ActivityLog` | Auto int | Append-only event log. Actions: `login`, `task_complete`, `lesson_complete`, `game_complete`, `test_complete`, `alphabet_unlocked`, `number_unlocked`, `tracing_complete`. |
| `TestResult` | Auto int | Individual test attempts. Multiple rows per test allowed; `build_full_progress()` deduplicates to latest score per `test_id`. |
| `LessonCompleted` | Auto int | Records each lesson completion event. Deduplicated to distinct `lesson_id` list in API response. |
| `GamePlayed` | Auto int | Records each game play. `score` is optional (nullable). |
| `DailyTask` | Auto int | One row per (profile, task_key, reset_date). `unique_together` constraint prevents duplicates. Completion adds XP and weekly_stars to profile. |

### 12.3 Migrations

| Migration | File | Change |
|---|---|---|
| 0001_initial | `profiles/migrations/0001_initial.py` | Initial Profile table |
| 0002 | `profiles/migrations/0002_profile_pre_screening_completed.py` | Add `pre_screening_completed` BooleanField |
| 0003 | `profiles/migrations/0003_profile_pre_screening_results.py` | Add `pre_screening_results` JSONField |
| 0001_initial | `activities/migrations/0001_initial.py` | All 5 activity tables |

---

## 13. API Design

### 13.1 Authentication Endpoints

#### POST `/api/auth/register/`
**Auth:** None (AllowAny)

**Request:**
```json
{ "username": "mike", "password": "secret123" }
```

**Response 201:**
```json
{
  "token": "<HS256 JWT>",
  "user": { "id": 1, "username": "mike", "email": "mike@dyslearn.local" },
  "profile": { "id": "<uuid>", "username": "mike", "language": "en", "total_xp": 0 }
}
```

**Errors:** `400` username exists, `500` DB error

---

#### POST `/api/auth/login/`
**Auth:** None (AllowAny)

**Request:**
```json
{ "username": "mike", "password": "secret123" }
```

**Response 200:** Same shape as register.

**Errors:** `400` missing fields, `401` invalid credentials

---

### 13.2 Progress Endpoints

#### GET `/api/progress/`
**Auth:** Bearer JWT (required)

**Response 200:**
```json
{
  "dailyTasks": [{"id": 1, "title": "Play 1 Alphabet Game", "completed": false, "starsReward": 3}],
  "lastTaskResetDate": "2026-07-17",
  "streak": {"count": 3, "lastLoginDate": "2026-07-17"},
  "totalXP": 250,
  "weeklyStars": 5,
  "unlockedAlpha": 4,
  "unlockedNum": 2,
  "language": "en",
  "preScreeningCompleted": true,
  "preScreeningResults": {"scores": {...}, "riskLevel": "Low", "overallScore": 75, "recommendations": ["phonics"]},
  "lessonsCompleted": ["alphabets", "phonics"],
  "gamesCompleted": ["memory"],
  "testsCompleted": [{"id": "alphabet", "score": 80, "date": "2026-07-17"}],
  "sessionLog": [{"action": "lesson_complete", "detail": "phonics", "date": "..."}]
}
```

---

#### PUT `/api/progress/`
**Auth:** Bearer JWT (required)

**Request (partial patch — any combination of fields):**
```json
{
  "totalXP": 300,
  "preScreeningCompleted": true,
  "preScreeningResults": { "scores": {...}, "riskLevel": "Moderate", "overallScore": 55, "recommendations": [...] },
  "language": "ta",
  "streak": {"count": 4, "lastLoginDate": "2026-07-17"}
}
```

**Response 200:** Full progress object (same as GET)

---

### 13.3 Activity Endpoints

All require Bearer JWT. All return `{"status": "ok"}`.

| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/activities/test/` | `{test_id, score, max_score}` |
| POST | `/api/activities/game/` | `{game_id, score}` |
| POST | `/api/activities/lesson/` | `{lesson_id}` |
| POST | `/api/activities/log/` | `{action, detail}` |
| POST | `/api/activities/task/` | `{task_key, completed, stars_reward}` |

---

### 13.4 ML Endpoints

#### GET `/api/ml/predict/`
**Auth:** Bearer JWT

**Response:**
```json
{
  "risk_level": "low",
  "confidence": 0.87,
  "recommendation": "Excellent progress! Continue with reading practice.",
  "source": "xgb_model"
}
```

---

#### POST `/api/ml/pre_screening/`
**Auth:** Bearer JWT

**Request:**
```json
{
  "screening_results": {
    "scores": {"alphabet": 100, "phonics": 50, "reading": 75, "numbers": 100, "memory": 100, "writing": 100},
    "overallScore": 88,
    "riskLevel": "Low"
  }
}
```

**Response:**
```json
{
  "risk_level": "low",
  "confidence": 0.91,
  "recommendation": "Excellent foundation detected!",
  "skill_analysis": [{"skill": "Phonics", "score": 50, "status": "Developing", "feedback": "..."}],
  "personalized_lessons": ["phonics", "simplewords", "alphabets", "numbers"],
  "source": "xgb_model"
}
```

---

### 13.5 AI Endpoints

#### POST `/api/ai/chat/`
**Auth:** Bearer JWT

**Request:** `{"message": "What is phonics?"}`

**Response:**
```json
{
  "reply": "Phonics is how letters make sounds! 🔊 ...",
  "source": "gemini"
}
```

`source` is `"gemini"` or `"fallback"`.

---

#### POST `/api/ai/parent-report/`
**Auth:** Bearer JWT

**Request:** `{"screening_results": {...}}`

**Response:**
```json
{
  "narrative": "Mike has been making steady progress...",
  "strengths": ["Strong letter recognition", "Consistent daily engagement"],
  "areas_to_improve": ["Phonics sound blending"],
  "next_steps": ["15 minutes daily", "Celebrate XP milestones"],
  "encouragement": "Every session builds a stronger foundation! 🌟",
  "source": "gemini"
}
```

---

#### POST `/api/ai/hint/`
**Auth:** None (AllowAny — pre-screening users)

**Request:** `{"question": "Which letter makes the sound buh?", "skill": "phonics", "content": "B"}`

**Response:** `{"hint": "Let's think about the first sound you hear when you say 'ball'... 🔊", "source": "gemini"}`

---

## 14. AI/ML Analysis

### 14.1 AI System 1 — XGBoost Dyslexia Risk Classifier

**Model type:** Multi-class gradient boosted tree classifier
**Training script:** `backend/ml_pipeline/train.py`
**Data generator:** `backend/ml_pipeline/data_gen.py`
**Saved model:** `backend/backend/ml_model/model.pkl`

#### Training Configuration
```python
XGBClassifier(
    objective='multi:softprob',  # probability output per class
    num_class=3,                 # 0=Low, 1=Moderate, 2=High
    n_estimators=100,
    learning_rate=0.1,
    max_depth=4,
    random_state=42
)
```

#### Feature Vector (10 features)

| Feature | Source | Description |
|---|---|---|
| `phonics_score` | TestResult DB | Latest phonics test score (0–100) |
| `reading_score` | TestResult DB | Latest reading test score (0–100) |
| `alphabet_score` | TestResult DB | Latest alphabet test score (0–100) |
| `sightwords_score` | TestResult DB | Latest sightwords test score (0–100) |
| `wordbuilding_score` | TestResult DB | Latest word building test score (0–100) |
| `game_completion_rate` | GamePlayed DB | games_played / 6.0, capped at 1.0 |
| `streak_count` | Profile | Current day streak |
| `session_count_7d` | ActivityLog | Total activity log entries (simplified) |
| `avg_session_gap_days` | Hardcoded | Fixed at 1.0 (simplification) |
| `unlocked_alpha_pct` | Profile | unlocked_alpha_count / 26.0 |

#### Training Data Generation (`data_gen.py`)

1,500 synthetic samples generated with seeded randomness:
- **35% High/Moderate risk:** Low test scores (µ=40–55), low game completion (µ=0.4), low streak (µ=2)
- **65% Low risk:** High test scores (µ=75–90), high game completion (µ=0.8), high streak (µ=10)
- Gaussian noise added to blur decision boundaries

**Class distribution:**
- Class 0 (Low): ~52% of samples
- Class 1 (Moderate): ~27% of samples
- Class 2 (High): ~21% of samples

#### Inference Pipeline
```
User DB data → feature vector (dict) → pd.DataFrame([features])
→ model.predict_proba(df)[0]   # shape: [p_low, p_moderate, p_high]
→ argmax() → predicted_class
→ prediction_probs[predicted_class] → confidence float
→ risk_map[predicted_class] → "low" / "moderate" / "high"
```

---

### 14.2 AI System 2 — Google Gemini 2.0 Flash (LLM)

**SDK:** `google-generativeai==0.8.3`
**Model:** `gemini-2.0-flash` (auto-detected from candidate list)
**Temperature:** 0.7
**Context window:** Not limited beyond `max_output_tokens`

#### Prompt Engineering — Cosmo Chat Tutor

```
System persona: "Cosmo" — friendly AI tutor for a dyslexia learning app
Injected context: {username, total_xp, streak_count, test_scores}
Constraints:
  - 2-4 sentences max
  - Simple vocabulary
  - Never identify as AI/model
  - End with encouragement
  - Redirect off-topic questions gently
```

#### Prompt Engineering — Parent Report

Structured JSON output prompt. Instructs Gemini to return ONLY valid JSON with 5 keys. Post-processing strips markdown code fences with regex `r'```(?:json)?'` before `json.loads()`.

#### Prompt Engineering — AI Hint

```
Context: question text + content shown + skill category
Constraint: do NOT reveal the answer
Style: "think aloud" coaching (e.g., "Let's think about the first sound...")
Length: 1-2 sentences only
```

#### Fallback Architecture

```
call_gemini(prompt) returns None
        │
        ▼
_smart_fallback(message, username, xp, streak, scores, learner)
        │
        ├── 15 keyword category groups (greetings, progress, phonics, letters...)
        ├── Full 26-letter phonics map with sounds + example words
        ├── Progress-aware branching (checks lessons_done, games_done, xp)
        └── 5 randomly-rotated default responses (random.choice())
```

#### Gemini Model Auto-Detection

```python
_MODEL_CANDIDATES = [
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-flash-latest',
    'gemini-2.0-flash-001',
]
# Tries each with a 5-token probe call
# On 429 quota error: caches first candidate, returns None on actual calls
# On model-not-found: tries next candidate
```

---

### 14.3 AI Pipeline Comparison

| Aspect | XGBoost | Gemini |
|---|---|---|
| Type | Discriminative ML | Generative LLM |
| Input | Numerical feature vector | Natural language prompt |
| Output | Class probability distribution | Natural language text (or JSON) |
| Latency | <10ms | 1–5 seconds |
| Cost | Free (local inference) | Free tier (1,500 req/day) |
| Fallback | Rule-based threshold logic | `_smart_fallback()` keyword matching |
| Personalisation | Per-user feature vector | Per-user prompt context injection |
| Training | Required (train.py) | Pre-trained (no fine-tuning) |

---

## 15. Feature Analysis

### 15.1 Pre-Screening Assessment

**Purpose:** Baseline skill evaluation shown once per user on first registration.

**Workflow:**
1. 8 MCQ questions across 6 skill categories
2. `calculateResults()` computes per-skill percentage scores
3. Overall score → risk level (≥70=Low, 40–70=Moderate, <40=High)
4. `generatePersonalizedLessons(results)` produces ordered lesson IDs
5. `handlePreScreeningComplete()` saves `{preScreeningCompleted: true, preScreeningResults: {...}}` to backend
6. Results stored in `Profile.pre_screening_results` JSONField — survives logout

**Edge cases:**
- If no skill has <70% → balanced curriculum returned
- Pre-screening skipped on all subsequent logins (`preScreeningCompleted = True`)

---

### 15.2 Gamified Dashboard

**Zones:**
1. Identity Bar (avatar, username, rank, streak, language toggle)
2. XP Ring (SVG donut, `strokeDashoffset` animation)
3. Today's Quests (auto-completed by activity type, not manual toggle)
4. Progress Vault (A–Z and 1–10 tiles, locked/unlocked state)
5. Navigation Portals (Lessons, Games, Tests, Parents)
6. **Learning Plan Banner** — only shown if `preScreeningCompleted && recommendations.length > 0`

**Planet Level Logic:**
- Level 1: 0–4 completed quests
- Level 2: 5–14 completed quests
- Level 3: 15–24 completed quests

**Rank Progression:**
- ⭐ Star Cadet: 0–5 completions
- 🚀 Galaxy Explorer: 6–15 completions
- 🌌 Cosmic Master: 16+ completions

---

### 15.3 Text-to-Speech (TTS)

**Implementation:** `window.speechSynthesis` (Web Speech API)

**Voice Priority (9 levels):**
1. Microsoft Edge Neural — Neerja (Indian English Female, best quality)
2. Microsoft Edge Neural — Prabhat (Indian English Male)
3. Any en-IN Online/Natural voice
4. Google Indian English Female
5. Microsoft Heera
6. Any en-IN voice
7. Microsoft Ravi
8. Google UK English Female
9. Windows Zira (US, last resort)

**Controls:** Normal speed (rate=0.85) / Slow speed (rate=0.6), pitch=1.3. Replay button on every screen.

---

### 15.4 Bilingual UI (EN / Tamil)

**Coverage:** 130+ translation keys covering every UI string.
**Implementation:** `t(language, key)` function with English fallback for missing Tamil keys.
**Scope:** UI chrome only — lesson and test content stays in English (that is what is being taught).
**Font:** Noto Sans Tamil loaded via Google Fonts.

---

## 16. Algorithms Used

### Algorithm 1: XGBoost Multi-Class Classification
- **Input:** 10-feature numerical vector
- **Steps:** Gradient boosting with `multi:softprob` objective; 100 estimators; `predict_proba()` → argmax
- **Output:** Risk class (0/1/2) + confidence float
- **Complexity:** Training O(n·d·T), Inference O(d·T) where n=samples, d=features, T=estimators

### Algorithm 2: Rule-Based Lesson Personalisation
- **Input:** Skill score dict + risk level
- **Steps:** Filter weaknesses (<70%) → sort ascending → map to lesson IDs → append core lessons → deduplicate
- **Output:** Ordered lesson ID array
- **Complexity:** O(k log k) where k = number of skill categories

### Algorithm 3: Streak Computation
- **Input:** `{lastLoginDate, count}`
- **Steps:** Compare to today/yesterday string → increment or reset
- **Output:** Updated `{count, lastLoginDate}`
- **Complexity:** O(1)

### Algorithm 4: Gemini Prompt Injection
- **Input:** Learner context dict + user message
- **Steps:** String interpolation → API call → text strip → return or fallback
- **Output:** Child-safe natural language reply

### Algorithm 5: Keyword-Based Smart Fallback
- **Input:** Message string + learner context
- **Steps:** Lowercase → check 15 keyword groups → letter map → random default
- **Output:** Context-aware reply string

### Algorithm 6: Daily Task Auto-Completion
- **Input:** Progress object + activity type ('game'/'lesson'/'xp')
- **Steps:** Map activity type to task ID → set `completed: true` if not already done
- **Output:** Updated progress with completed tasks

### Algorithm 7: Weekly Stars Reset
- **Input:** Progress object with `weeklyStarsResetDate`
- **Steps:** Compute Monday of current week → compare to stored date → reset if different
- **Output:** Updated progress (weeklyStars=0 if new week)

---

## 17. Security Analysis

### 17.1 Authentication Security

| Aspect | Implementation | Risk |
|---|---|---|
| JWT algorithm | HS256 with Django `SECRET_KEY` | Secure if SECRET_KEY is strong and secret |
| Token expiry | 7 days | Long-lived — acceptable for a children's app |
| Token storage | `localStorage` | XSS-vulnerable; acceptable for low-risk educational app |
| Logout | Removes 3 keys from `localStorage` | Secure |
| SupabaseJWT | `verify_signature: False` | **Security risk** — any JWT with `sub` will authenticate. Must be disabled in production. |

### 17.2 Input Validation

- Django's `authenticate()` handles credential validation
- `DjangoJWTAuthentication` returns `None` on any decode error (no exception leakage)
- Activities API does not validate `test_id`/`game_id` format — no whitelist

### 17.3 CORS

```python
CORS_ALLOWED_ORIGINS = [origins from CORS_ALLOWED_ORIGINS env var]
CORS_ALLOW_CREDENTIALS = True
```

Currently configured for `http://localhost:5173` only — correct for development.

### 17.4 Environment Variables

- `GEMINI_API_KEY` stored in `backend/.env` (excluded from git via `.gitignore`)
- `DJANGO_SECRET_KEY` generated and stored in `.env`
- `DEBUG=True` by default — **must** be set to `False` in production

### 17.5 Potential Vulnerabilities

1. `ALLOWED_HOSTS = ['*']` in production — must be restricted
2. `SupabaseJWTAuthentication` skips signature verification — must be disabled or removed
3. `DEBUG=True` exposes stack traces — must be False in production
4. `localStorage` JWT storage — acceptable for this use case, but `httpOnly` cookies are more secure
5. No rate limiting on auth endpoints — brute force possible

---

## 18. Performance Analysis

### 18.1 Frontend Performance

| Area | Approach | Notes |
|---|---|---|
| Optimistic updates | `persistProgress()` updates state before API responds | Near-zero perceived latency |
| Component routing | Conditional rendering, no React Router | Fast view switching, no network requests |
| CSS animations | CSS keyframes (not JS) | GPU-accelerated |
| HMR | Vite 8 native ESM | Sub-100ms hot reload in dev |

### 18.2 Backend Performance

| Area | Approach | Notes |
|---|---|---|
| XGBoost inference | In-process pickle load + predict_proba | <10ms per request |
| Progress aggregation | 5 DB queries in `build_full_progress()` | All indexed on `profile_id` FK |
| Gemini calls | Async HTTP via google-generativeai SDK | 1–5 second latency |
| Django caching | Not implemented | Opportunity for improvement |

### 18.3 Potential Bottlenecks

1. `build_full_progress()` executes 6 DB queries per GET — can be optimised with `select_related` + `prefetch_related`
2. Gemini API calls are synchronous in Django views — should use `async` views or Celery task queue for production
3. XGBoost model is reloaded from disk on every prediction request — should be cached as a module-level singleton
4. `ALLOWED_HOSTS = ['*']` and `DEBUG=True` would cause issues under load in production

### 18.4 Scalability

The current architecture scales vertically to a single server. For horizontal scaling:
- Move SQLite to PostgreSQL (already migration-ready via `dj-database-url`)
- Cache `model.pkl` in memory (module-level variable)
- Use Redis for session/cache
- Move Gemini calls to async task queue

---

## 19. Screens Explained

### Screen 1: Login / Register

Dark space background with animated star field. DysLearn branding top-center. Form with username + password (show/hide toggle). Toggle between Login and Register modes. TTS button on every label. Error message on failed auth. On success: rocket launch animation (2.5 seconds) → Dashboard.

### Screen 2: Pre-Screening Test (first-time users only)

Full-screen dark card. Progress bar (0–100%). Question category label (ALL CAPS, accent colour). Question text with TTS button. Large content display (letter / word / pattern). **"Get AI Hint 🤖"** button — calls Gemini, shows yellow hint bubble, speaks it aloud. 4 answer buttons — green checkmark or red X with 1.5s feedback delay. Result screen: overall score, risk badge, skill bars, recommended lessons list. "Continue to Learning Portal" button.

### Screen 3: Dashboard

Sidebar (hamburger-triggered on mobile). Identity bar: avatar, username, rank, streak, language toggle. XP ring (SVG donut). Today's Quests panel. Progress Vault (A–Z and 1–10 tiles). Navigation portal cards (Lessons, Games, Tests, Parents). **Learning Plan Banner** (green tinted, shows personalised recommendations as clickable chips).

### Screen 4: Lessons Hub

Category grid with 9 lesson cards. Completed lessons get ⭐ overlay. Personalised (recommended) lessons sorted to top with green "Recommended" badge. Click → sub-lesson grid (for Alphabets/Numbers: locked/unlocked tiles) or direct lesson component mount.

### Screen 5: Alphabet Tracing

Large letter display with guide lines. Interactive canvas for mouse/touch tracing. Real-time coverage detection (40% = pass). Accuracy percentage display. Next/Finish button.

### Screen 6: Games Hub

6 game cards with emoji icons and glow effects. Completed games show 🏅 badge. Click → game component mounts.

### Screen 7: Tests Hub

7 test cards with XP earned and badge count strip at top. Completed tests show ⭐ score overlay. Click → test component mounts.

### Screen 8: Parents Portal (PIN-gated)

Light background (white/light grey). 5 stat cards (XP, Lessons, Games, Tests, Streak). **AI Report Card** — "Generate AI Report" button → Gemini narrative → renders strengths, focus areas, next steps. Pre-Screening Report (if completed) — skill analysis bars, risk badge, recommended lessons. 4 skill progress bars. Test history table. Activity timeline (last 20 events with relative timestamps). Refresh button.

### Screen 9: Cosmo AI Coach (floating on all screens except Parents Portal)

Rocket FAB (bottom-right, pulsing animation). Click → 480×340 chat panel slides up. Header with "Cosmo AI" label and "Powered by Gemini" badge. XP/streak/lesson context strip. Chat bubbles (user: indigo gradient, Cosmo: dark glass). Quick-reply chips (first message only). Textarea with Enter-to-send. Typing indicator (3 bouncing dots).

---

## 20. Results & Advantages

### Results

- Complete full-stack AI-powered application deployed locally with zero external infrastructure cost
- XGBoost model trained and serialised — predicts dyslexia risk in <10ms
- Gemini AI integrated across 3 distinct UX touchpoints (chat, reports, hints)
- Bilingual support (English + Tamil) with 130+ translation keys
- 22 lesson modules/games/tests implemented
- Pre-screening results permanently stored per user — survive logout
- All AI features degrade gracefully to rule-based fallbacks

### Advantages

| Advantage | Description |
|---|---|
| **Free AI** | Gemini free tier (1,500 req/day) — no cost for demos |
| **Zero infrastructure** | SQLite + local servers — runs on any laptop |
| **Graceful degradation** | App works fully without Gemini API key |
| **Personalisation** | XGBoost + lesson generator creates unique curriculum per child |
| **Accessibility** | Dyslexia-friendly fonts, TTS on every element, adjustable speed |
| **Bilingual** | Tamil UI for Tamil-speaking families |
| **Parent engagement** | PIN-gated analytics + AI narrative reports |
| **Persistent progress** | All activity stored in DB — survives browser clears |

---

## 21. Limitations

| Limitation | Detail |
|---|---|
| Synthetic training data | XGBoost trained on 1,500 synthetic samples — not validated on real dyslexic children |
| Gemini quota | Free tier: 1,500 req/day — exhaustible in high-usage scenarios |
| No offline support | Requires internet for Gemini API; Django server must be running locally |
| localStorage JWT | Vulnerable to XSS attacks; not suitable for sensitive production data |
| `verify_signature: False` | SupabaseJWTAuthentication is insecure — must be disabled in production |
| Single-language content | Lessons teach English only — Tamil-speaking children still learn in English |
| No real validation | Clinical efficacy not measured; learning outcomes not tracked longitudinally |
| No parent authentication | Parent portal PIN stored in `localStorage` — not server-authenticated |

---

## 22. Future Enhancements

| Priority | Enhancement | Description |
|---|---|---|
| High | Real clinical data training | Retrain XGBoost on data from actual dyslexic children with professional assessment labels |
| High | Production deployment | Supabase PostgreSQL + Render/Railway hosting + environment hardening |
| High | Parent account system | Separate parent login with server-side authentication — not localStorage PIN |
| Medium | Adaptive difficulty | Games and tests that adjust difficulty based on real-time performance |
| Medium | Voice input | Speech recognition for spelling and reading-aloud exercises |
| Medium | Gemini fine-tuning | Fine-tune on dyslexia-specific educational content for more expert responses |
| Medium | Progress analytics | Longitudinal progress graphs, trend detection, regression alerts |
| Medium | PWA / offline | Service worker caching for offline lesson access |
| Low | More languages | Hindi, Sinhala, Malay bilingual support |
| Low | Teacher portal | Class management, bulk student analytics, intervention flagging |
| Low | Game difficulty levels | Easy/Medium/Hard modes per game |
| Low | Gamification expansion | Achievements, leaderboards, collectible planet skins |

---

## 23. Conclusion

Dys-Learn demonstrates a practical, empathetic application of AI in special education. By combining an XGBoost classifier for early dyslexia risk detection with Google Gemini for personalised tutoring and parent communication — all within an accessibility-first, gamified platform — the project shows that modern AI tools can be applied thoughtfully to some of society's most important challenges.

The architecture is deliberately pragmatic: a Django REST backend with SQLite for zero-config local development, a React frontend with vanilla CSS for full design control, and two AI systems with complete graceful degradation. Every AI feature works without its AI component — the app never breaks for a child because an API quota was exceeded.

The bilingual (English + Tamil) implementation acknowledges the real-world context of its target users in South India, where children may be more comfortable receiving instructions in Tamil while learning English literacy. The PIN-gated Parents Portal with AI-generated narrative reports bridges the communication gap between the app and parents who may not interpret raw test scores.

From an engineering perspective, the most significant innovation is the dual-AI architecture: a deterministic, fast, locally-running XGBoost model for structured prediction, complemented by a cloud-based generative LLM for unstructured, conversational interactions. These two AI paradigms are complementary and together cover the full spectrum of intelligent behaviour required by the platform.

---

## 24. References

1. Chen, T., & Guestrin, C. (2016). XGBoost: A Scalable Tree Boosting System. *KDD 2016*. https://dl.acm.org/doi/10.1145/2939672.2939785
2. Google DeepMind. (2024). Gemini: A Family of Highly Capable Multimodal Models. https://gemini.google.com
3. Django Software Foundation. (2024). Django Documentation v5.0. https://docs.djangoproject.com/en/5.0/
4. Meta Open Source. (2024). React Documentation v19. https://react.dev
5. Vite. (2024). Vite Documentation v8. https://vitejs.dev
6. British Dyslexia Association. Understanding Dyslexia. https://www.bdadyslexia.org.uk
7. International Dyslexia Association. (2002). Definition of Dyslexia. https://dyslexiaida.org
8. Scikit-learn Developers. (2024). Scikit-learn: Machine Learning in Python. https://scikit-learn.org
9. PyJWT Documentation. https://pyjwt.readthedocs.io
10. MDN Web Docs. Web Speech API. https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
11. Google Fonts. Nunito. https://fonts.google.com/specimen/Nunito
12. Google Fonts. Noto Sans Tamil. https://fonts.google.com/noto/specimen/Noto+Sans+Tamil
13. WhiteNoise Documentation. http://whitenoise.evans.io
14. Django REST Framework. https://www.django-rest-framework.org
15. Lucide Icons. https://lucide.dev

---

## 25. Project Metrics

| Metric | Value |
|---|---|
| Total source files | ~60+ |
| Backend apps | 6 (authentication, profiles, activities, ml_service, ai_coach, dashboard) |
| Frontend components | 22 (7 top-level + 9 lessons + 6 games + 7 tests - some combined) |
| Frontend services | 5 (api, authService, aiService, storage, lessonGenerator) |
| REST API endpoints | 15 |
| AI endpoints | 3 |
| Database tables | 6 (Profile + 5 activity tables) |
| Database migrations | 4 |
| Translation keys (EN+TA) | 130+ per language |
| ML features | 10 |
| ML training samples | 1,500 (synthetic) |
| ML classes | 3 (Low, Moderate, High) |
| Lesson modules | 9 |
| Mini-games | 6 |
| Formal tests | 7 |
| Pre-screening questions | 8 |
| Skill categories assessed | 6 |
| Languages supported | 2 (English, Tamil) |
| TTS voice priorities | 9 |
| Gemini prompt templates | 3 |
| AI fallback categories | 15+ (smart fallback) |
| Approximate LOC (backend) | ~1,500 |
| Approximate LOC (frontend) | ~4,000 |
| **Total approximate LOC** | **~5,500** |

---

*Report generated from complete forensic analysis of the DT-Dyslexia codebase.*
*Project: Dys-Learn | Programme: DTI (Design Thinking & Innovation) | Submission: AI Summit*
*All conclusions reference source files in the codebase.*
