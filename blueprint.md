# InterviewPrep AI — Complete Project Blueprint

> **Last Updated:** April 22, 2026  
> **Team:** Vaibhav, Ritik & Rohit  
> **Version:** 2.0 (with ElevenLabs TTS Integration)

---

## 1. Project Overview

**InterviewPrep AI** is a full-stack, AI-powered interview preparation web application that simulates realistic technical interviews. Users interact with AI-driven interviewer personas — each specialized in a different software engineering domain — to practice answering technical questions in a conversational, character.ai-style interface.

### What Makes This Project Unique
- **Role-Based AI Personas** — Each interviewer has a unique personality, tone, and structured interview progression (4 difficulty levels).
- **Multi-Threaded Conversations** — Users can maintain multiple independent chat sessions per persona, just like ChatGPT.
- **Premium Text-to-Speech** — AI responses are read aloud using ElevenLabs' neural voice engine (Brian voice, Multilingual v2 model).
- **Voice-to-Text Input** — Users can speak their answers using the browser's native Speech Recognition API (optimized for Indian English).
- **Persistent Chat History** — All conversations are stored in MongoDB and retrievable across sessions.

---

## 2. Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | 16.0.8 | React framework with App Router, API routes, server-side rendering |
| **React** | 19.2.1 | UI component library |
| **TypeScript** | ^5 | Static type checking |
| **Tailwind CSS** | ^4 | Utility-first CSS framework |
| **Lucide React** | ^0.561.0 | Modern icon library (Send, Play, Mic, Volume, etc.) |
| **React Icons** | ^5.5.0 | Additional icon library |
| **clsx + tailwind-merge** | ^2.1.1 / ^3.4.0 | Conditional CSS class utility |
| **Inter (Google Font)** | — | Primary typeface via `next/font/google` |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Next.js API Routes** | 16.0.8 | Server-side REST endpoints (runs on Node.js) |
| **Groq SDK** | ^0.37.0 | LLM API client for chat completions |
| **Mongoose** | ^8.20.2 | MongoDB ODM for data modeling and queries |
| **google-tts-api** | ^2.0.2 | Legacy TTS package (replaced by ElevenLabs in v2.0) |

### AI & Voice Services
| Service | Details |
|---|---|
| **Groq Cloud** | LLM inference — `llama-3.3-70b-versatile` model, 500 max tokens, temperature 0.8 |
| **ElevenLabs** | Premium neural TTS — Voice ID `nPczCjzI2devNBz1zQrb` (Brian), `eleven_multilingual_v2` model |
| **Web Speech API** | Browser-native speech recognition, language `en-IN` (Indian English) |

### Database
| Service | Details |
|---|---|
| **MongoDB Atlas** | Cloud-hosted NoSQL database (Cluster0) |
| **Connection** | Cached singleton via global variable to prevent connection leaks during hot reload |

### DevOps & Tooling
| Tool | Purpose |
|---|---|
| **ESLint** | Code linting with `eslint-config-next` (core-web-vitals + typescript) |
| **PostCSS** | CSS processing via `@tailwindcss/postcss` plugin |
| **Git** | Version control |
| **Firebase Studio** | Cloud IDE and development environment |

---

## 3. Environment Variables

The application requires the following variables in `.env.local`:

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | API key for Groq Cloud LLM inference |
| `MONGODB_URI` | MongoDB Atlas connection string (URL-encoded password) |
| `ELEVENLABS_API_KEY` | API key for ElevenLabs Text-to-Speech service |

---

## 4. Project Directory Structure

```
persona-chat-mvp/
├── app/                          # Next.js App Router (core application)
│   ├── layout.tsx                # Root layout — Inter font, metadata, suppressHydrationWarning
│   ├── page.tsx                  # Main page — centralized state management (Client Component)
│   ├── globals.css               # Global styles — CSS variables, custom scrollbar
│   ├── favicon.ico               # App favicon
│   └── api/                      # Backend API routes
│       ├── chat/route.ts         # POST — AI chat completion + DB persistence
│       ├── threads/route.ts      # GET/POST — Thread CRUD operations
│       ├── history/route.ts      # GET — Fetch messages by threadId
│       └── tts/route.ts          # POST — ElevenLabs TTS proxy (returns audio/mpeg)
│
├── components/                   # Reusable React UI components
│   ├── Sidebar.tsx               # Persona selector + thread history panel
│   ├── ChatArea.tsx              # Chat messages, input, TTS controls, auto-play
│   └── VoiceInput.tsx            # Microphone button with Speech Recognition
│
├── lib/                          # Shared utilities and configuration
│   ├── db.ts                     # MongoDB cached connection singleton
│   ├── groq.ts                   # Groq SDK client initialization
│   ├── personas.ts               # Persona definitions (id, name, role, image)
│   ├── utils.ts                  # cn() utility for merging Tailwind classes
│   └── models/                   # Mongoose schemas
│       ├── Message.ts            # Message schema (role, content, persona, threadId)
│       └── Thread.ts             # Thread schema (persona, title, userId, createdAt)
│
├── public/                       # Static assets
│   └── characters/               # AI persona avatar images (PNG)
│       ├── Junior Frontend Developer.png
│       ├── Junior Python Developer.png
│       ├── Full Stack Developer.png
│       └── DevOps Engineer.png
│
├── .env.local                    # Environment variables (GROQ, MONGODB, ELEVENLABS)
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript config (ES2017, bundler resolution, @/* paths)
├── tailwind.config.ts            # Tailwind CSS content paths
├── postcss.config.mjs            # PostCSS plugin configuration
├── eslint.config.mjs             # ESLint config (core-web-vitals + typescript)
├── next.config.ts                # Next.js configuration
├── blueprint.md                  # This file — project documentation
└── GEMINI.md                     # AI agent development guidelines
```

---

## 5. Application Architecture

### 5.1 High-Level Data Flow

```
┌──────────────────────────────────────────────────────────┐
│                    BROWSER (CLIENT)                       │
│                                                          │
│  ┌─────────┐   ┌──────────┐   ┌───────────────┐        │
│  │ Sidebar  │   │ ChatArea │   │  VoiceInput   │        │
│  │          │   │          │   │ (SpeechRecog.) │        │
│  └────┬─────┘   └────┬─────┘   └──────┬────────┘        │
│       │              │                │                   │
│       └──────────────┴────────────────┘                   │
│                      │                                    │
│              app/page.tsx (State Hub)                     │
└──────────────────────┬───────────────────────────────────┘
                       │ HTTP (fetch)
                       ▼
┌──────────────────────────────────────────────────────────┐
│                 NEXT.JS API ROUTES                        │
│                                                          │
│  /api/chat      → Groq LLM + MongoDB save               │
│  /api/threads   → Thread CRUD                            │
│  /api/history   → Message retrieval                      │
│  /api/tts       → ElevenLabs proxy                       │
└──────────┬──────────────────────────────┬────────────────┘
           │                              │
           ▼                              ▼
    ┌─────────────┐              ┌─────────────────┐
    │ MongoDB     │              │  External APIs   │
    │ Atlas       │              │  - Groq Cloud    │
    │ (Cluster0)  │              │  - ElevenLabs    │
    └─────────────┘              └─────────────────┘
```

### 5.2 Component Architecture

```
app/layout.tsx (Server Component)
  └── app/page.tsx (Client Component — "use client")
       ├── Sidebar.tsx (Persona list + Thread history)
       └── ChatArea.tsx (Client Component — "use client")
            └── VoiceInput.tsx (Client Component — "use client")
```

**State flows top-down from `page.tsx`:**
- `page.tsx` owns: `selectedPersona`, `threads`, `activeThreadId`, `messages`, `isSidebarCollapsed`
- `Sidebar` receives: personas, threads, selection handlers
- `ChatArea` receives: selected persona, active thread, messages, message setter
- `VoiceInput` receives: callback to append transcribed text

---

## 6. Feature Documentation

### 6.1 AI Interviewer Personas

The application includes **4 specialized interviewer personas**, each defined in `lib/personas.ts`:

| Persona | Role | Domain Focus |
|---|---|---|
| **Junior Frontend Developer** | React & UI Specialist | HTML, CSS, JS, React, browser fundamentals |
| **Junior Python Developer** | Backend & Data Specialist | Python fundamentals, Flask/Django/FastAPI, algorithms |
| **Full Stack Developer** | End-to-End Application Engineer | Frontend-backend integration, APIs, system design |
| **DevOps Engineer** | Infrastructure & CI/CD Expert | Docker, Kubernetes, AWS/GCP, CI/CD, monitoring |

Each persona has a custom avatar image stored in `public/characters/`.

### 6.2 AI Personality Engine (System Prompts)

Each persona has a detailed system prompt defined in `app/api/chat/route.ts` (`PERSONA_PROMPTS` object) that controls:

- **Tone** — Professional/friendly (Frontend), Analytical/supportive (Python), Experienced/practical (Full Stack), Calm/scenario-driven (DevOps)
- **Conversation Rules** — One question at a time, 2–4 sentence responses, acknowledge previous answers, use natural transitions
- **4-Level Interview Structure** — Each persona has 4 difficulty levels:
  - **Level 1** — Fundamentals
  - **Level 2** — Practical application
  - **Level 3** — Problem-solving / real-world reasoning
  - **Level 4** — Architecture / trade-offs / scalability
- **Level Progression Rules** — Minimum 5 questions per level, ask candidate before advancing, only proceed with consent
- **Signature Style** — Each persona probes with follow-up questions ("Why?", "Trade-offs?", "How would this scale?")

**LLM Configuration:**
- Model: `llama-3.3-70b-versatile` (via Groq Cloud)
- Max Tokens: 500
- Temperature: 0.8 (higher for more personality)
- Context Window: Last 6 messages from the thread are included for conversational continuity

### 6.3 Multi-Threaded Conversations

Users can create and manage **multiple independent conversation threads** per persona (similar to ChatGPT):

- **Thread creation** — Automatic on first persona selection; manual via "+" button in sidebar
- **Thread switching** — Click any thread in the sidebar history to load its messages
- **Thread titles** — Default "New Conversation" (auto-generated titles planned)
- **Persistence** — All threads and messages stored in MongoDB, survives page refresh

**Data flow for thread management:**
1. User selects persona → `fetchThreads(personaName)` called
2. If threads exist → first thread selected automatically
3. If no threads → new thread created via POST `/api/threads`
4. Thread selection → `fetchHistory(threadId)` loads messages

### 6.4 Text-to-Speech (TTS) — ElevenLabs Integration

The application uses **ElevenLabs' premium neural TTS** to read AI responses aloud with a natural, human-like voice.

**Architecture:**
- Frontend (`ChatArea.tsx`) sends text to `/api/tts` via POST
- Backend proxy (`app/api/tts/route.ts`) forwards to ElevenLabs API
- Raw `audio/mpeg` stream returned as a Blob
- Browser creates `Audio` object from Blob URL for playback

**Voice Configuration:**
- **Voice:** Brian (Voice ID: `nPczCjzI2devNBz1zQrb`) — supports multilingual/Hindi accents
- **Model:** `eleven_multilingual_v2`
- **Settings:** stability 0.5, similarity_boost 0.5

**UI Features:**
- **AutoPlay Toggle** — Global toggle in chat header (enabled by default); when AI responds, audio plays automatically
- **Per-Message Play/Stop** — Each AI message bubble has Play ▶ / Stop ■ buttons above it (inspired by character.ai)
- **Visual Feedback** — Playing message shows blue-highlighted control
- **Audio Cleanup** — Blob URLs are revoked after playback (2-second delay for Chrome compatibility)
- **Thread-Safe** — Audio stops automatically when switching threads or unmounting

**Why ElevenLabs over Browser SpeechSynthesis:**
- Premium, natural-sounding neural voices vs. robotic system voices
- Consistent voice across all browsers and devices
- Multilingual support with Indian English accent handling
- Professional quality suitable for college project presentation

### 6.5 Voice-to-Text Input (Speech Recognition)

The `VoiceInput.tsx` component enables users to **speak their answers** instead of typing.

**Technical Implementation:**
- Uses browser-native `SpeechRecognition` / `webkitSpeechRecognition` API
- Language set to `en-IN` (Indian English) for better accent recognition
- Non-continuous mode: records one utterance at a time
- No interim results — only final transcription is used

**UI/UX:**
- Microphone icon in the input area
- **Recording state:** Pulsing red animation with `MicOff` icon, red ring glow
- **Idle state:** Slate-colored `Mic` icon with hover effect
- Transcribed text is **appended** to the input field (not replaced) so users can review/edit before sending
- Graceful error handling: silently ignores `no-speech` timeout errors

### 6.6 Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Enter` | Send message |
| `Shift + Enter` | New line in text area |
| `Cmd/Ctrl + M` | Toggle microphone on/off |

**Implementation:** 
- Enter/Shift+Enter handled via `onKeyDown` on the input element
- Cmd+M uses a global `window.addEventListener('keydown')` that programmatically clicks the mic button by ID

### 6.7 UI Design System

**Theme: Light, Clean, Professional**

| Element | Style |
|---|---|
| **Background** | `#f8fafc` (Slate 50) — CSS variable `--background` |
| **Text** | `#0f172a` (Slate 900) — CSS variable `--foreground` |
| **Primary Accent** | Blue-600 (`bg-blue-600`) |
| **Font** | Inter (Google Fonts) via `next/font/google` |
| **Scrollbar** | Custom webkit scrollbar: Slate 300 thumb, transparent track |
| **Body** | `overflow: hidden` to prevent page-level scroll |

**Layout:**
- **Two-panel layout** — Fixed-width sidebar (288px / `w-72`) + flexible main chat area
- **Full viewport height** — `h-screen` with `flex` layout
- **Sidebar** — Slate-50 background, white header, persona list + thread history + footer credits
- **Chat Header** — 112px height, persona avatar + name + "AI" badge + AutoPlay toggle
- **Message Bubbles:**
  - AI: White background, slate border, rounded with `rounded-tl-none`, left-aligned
  - User: Blue-600 background, white text, rounded with `rounded-tr-none`, right-aligned
- **Input Area** — Centered, max-width 896px, slate-50 background, blue focus border

**Animations:**
- Loading indicator: 3 bouncing dots with staggered delays
- Voice recording: Pulsing red animation with ring effect
- Smooth scroll to latest message via `scrollIntoView({ behavior: "smooth" })`
- Transition effects on sidebar selection, button hovers, thread switching

---

## 7. Backend API Reference

### 7.1 `POST /api/chat`
**Purpose:** Process a user message, generate AI response, and save both to database.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `message` | string | Yes | User's message text |
| `persona` | string | Yes | Persona name (must match `PERSONA_PROMPTS` key) |
| `threadId` | string | Yes | MongoDB ObjectId of the active thread |

**Process:**
1. Validate required fields
2. Fetch last 6 messages from thread for context
3. Call Groq API with system prompt + context + user message
4. Save user message to MongoDB
5. Save AI response to MongoDB
6. Return `{ response: string }`

**Error Handling:** Database save failures are logged but don't block the AI response.

### 7.2 `GET /api/threads`
**Purpose:** Retrieve all threads for a specific persona.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `persona` | query string | Yes | Persona name to filter by |

**Returns:** Array of Thread objects sorted by `createdAt` descending.

### 7.3 `POST /api/threads`
**Purpose:** Create a new conversation thread.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `persona` | string | Yes | Persona name to associate with |

**Returns:** The newly created Thread object (status 201).

### 7.4 `GET /api/history`
**Purpose:** Fetch all messages for a specific thread.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `threadId` | query string | Yes | MongoDB ObjectId of the thread |

**Returns:** Array of Message objects sorted by `createdAt` ascending.

### 7.5 `POST /api/tts`
**Purpose:** Server-side proxy for ElevenLabs Text-to-Speech API.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `text` | string | Yes | Text to convert to speech |

**Returns:** Raw `audio/mpeg` binary stream with `Content-Type: audio/mpeg` header.

**Why a proxy?** The ElevenLabs API key must stay server-side for security. The Next.js API route acts as a secure intermediary.

---

## 8. Database Schema

### 8.1 Thread Collection
```typescript
{
  _id: ObjectId,           // Auto-generated MongoDB ID
  persona: String,         // Required — persona name (e.g., "Full Stack Developer")
  title: String,           // Default: "New Conversation"
  userId: String,          // Optional — for future auth integration
  createdAt: Date          // Default: Date.now
}
```

### 8.2 Message Collection
```typescript
{
  _id: ObjectId,           // Auto-generated MongoDB ID
  role: String,            // Required — enum: "user" | "assistant" | "system"
  content: String,         // Required — message text
  persona: String,         // Required — persona name
  threadId: ObjectId,      // Reference to Thread._id (optional for legacy data)
  createdAt: Date          // Default: Date.now
}
```

**Model Registration Pattern:** Both models use `mongoose.models.X || mongoose.model('X', Schema)` to prevent `OverwriteModelError` during Next.js hot module reloading.

---

## 9. Key Design Decisions & Trade-offs

| Decision | Rationale |
|---|---|
| **Client Component for `page.tsx`** | Centralized state management requires `useState`/`useEffect`; Server Components can't use hooks |
| **`key={activeThreadId}` on ChatArea** | Forces full re-render on thread switch — prevents stale state from previous thread |
| **Cached DB connection via global** | Prevents MongoDB connection pool exhaustion during Next.js hot reload in development |
| **6-message context window** | Balances conversational memory with API speed and token costs |
| **ElevenLabs backend proxy** | Keeps API key server-side; returns raw audio stream to minimize client complexity |
| **Blob URL with delayed cleanup** | Chrome's audio pipeline briefly holds refs after `onended` — 2-second delay prevents premature revocation |
| **`suppressHydrationWarning`** | Prevents React hydration mismatch errors caused by browser extensions injecting attributes |
| **`en-IN` speech recognition** | Optimized for Indian English accents — primary user demographic |
| **Temperature 0.8** | Higher than default for more natural, personality-driven interview conversations |

---

## 10. How to Run the Project

### Prerequisites
- Node.js (v18+)
- npm
- MongoDB Atlas account (or local MongoDB)
- Groq API key (free tier available at console.groq.com)
- ElevenLabs API key (free tier available at elevenlabs.io)

### Setup Steps
```bash
# 1. Clone the repository
git clone <repo-url>
cd persona-chat-mvp

# 2. Install dependencies
npm install

# 3. Create .env.local with your keys
# GROQ_API_KEY=your_groq_key
# MONGODB_URI=your_mongodb_connection_string
# ELEVENLABS_API_KEY=your_elevenlabs_key

# 4. Run the development server
npm run dev

# 5. Open http://localhost:3000
```

### Available Scripts
| Script | Command | Purpose |
|---|---|---|
| `dev` | `next dev` | Start development server with hot reload |
| `build` | `next build` | Create production build |
| `start` | `next start` | Start production server |
| `lint` | `eslint` | Run ESLint code quality checks |

---

## 11. Version History

### v1.0 — Persona Chat MVP (December 2025)
- Initial project setup with Next.js App Router + TypeScript + Tailwind CSS
- Basic persona chat with famous Indian personalities (Modi, Gandhi, SRK, Tata)
- Single-thread conversations per persona
- MongoDB integration for chat persistence
- Groq LLM integration with personality-driven system prompts

### v1.5 — Multi-Thread & Voice (December 2025)
- **Multi-threaded conversations** — Thread model, thread CRUD API, sidebar thread history
- **Voice-to-Text** — VoiceInput component with Web Speech API (`en-IN`)
- **Keyboard shortcuts** — Enter to send, Cmd+M for mic toggle
- **State management refactor** — Centralized state in `page.tsx`
- **Auto-scroll** — Smooth scroll to latest message

### v2.0 — Interview Prep Conversion + Premium TTS (March–April 2026)
- **Complete persona overhaul** — Replaced famous personalities with 4 technical interviewer roles
- **Custom system prompts** — 4-level interview structure with progression rules
- **New avatar images** — AI-generated professional character images for each interviewer
- **Light UI theme** — Full redesign with clean, professional slate/blue color scheme
- **ElevenLabs TTS integration** — Premium neural voice (Brian, Multilingual v2)
- **AutoPlay toggle** — Global audio auto-play control in chat header
- **Per-message Play/Stop** — Individual audio controls on each AI message (character.ai style)
- **TTS backend proxy** — Secure server-side `/api/tts` route for ElevenLabs API

---

## 12. Credits

| Name | Role |
|---|---|
| **Vaibhav** | Lead Developer |
| **Ritik** | Team Member |
| **Rohit** | Team Member |

**Built with:** Next.js, React, TypeScript, Tailwind CSS, Groq Cloud (LLaMA 3.3 70B), ElevenLabs, MongoDB Atlas, Firebase Studio
