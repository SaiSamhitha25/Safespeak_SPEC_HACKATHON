# SafeSpeak

> **Anonymous · Multilingual · Safe** — A human-centered platform for anonymous, multilingual peer health support.

---

## What is SafeSpeak?

People often hesitate to talk about sensitive issues — stress, anxiety, loneliness, exam pressure, body image — because they fear judgment or being recognized. SafeSpeak lets people:

- **Talk anonymously** — No name, email, or profile picture required
- **Connect with someone** going through a similar concern
- **Choose what they need right now** — Someone to listen, Advice & suggestions, or Just talk
- **Communicate in their preferred language** — English, Hindi, Telugu, Tamil
- **Get automatic Gemini AI translation** — preserving emotional tone, context, and mixed-language nuance
- **Have a safer conversation** — Gemini-powered safety & moderation quiet background layer

---

## Project Structure

```text
SafeSpeak/
├── index.html                  # Landing page
│
├── frontend/
│   ├── components/
│   │   ├── app-main.js         # App bootstrap
│   │   ├── app-state.js        # Shared state
│   │   ├── chat.js             # Chat rendering & logic
│   │   ├── landing-demo.js     # Hero animated bidirectional demo
│   │   ├── onboarding.js       # Onboarding flow (4 steps)
│   │   ├── safety.js           # Client safety interface
│   │   ├── scroll-reveal.js    # Scroll animations
│   │   └── translator.js       # Translation interface
│   │
│   ├── pages/
│   │   └── app.html            # Onboarding + Chat page
│   │
│   ├── assets/
│   └── styles/
│       ├── main.css            # Warm Ivory / Burgundy design system
│       ├── landing.css         # Landing page styles
│       └── app.css             # App (onboarding + chat) styles
│
├── backend/
│   ├── services/
│   │   ├── translationService.js # Gemini translation service
│   │   ├── safetyService.js      # Gemini crisis safety service
│   │   ├── moderationService.js  # Gemini bullying & medical moderation
│   │   ├── auth.service.js       # Anonymous Firebase Auth
│   │   └── matching.service.js   # Preference-aware matching queue
│   │
│   ├── api/
│   │   └── translate.api.js      # Express API routes
│   │
│   ├── config/
│   │   └── firebase-config.js    # Firebase initialization
│   │
│   └── server.js                 # Backend server
│
├── firebase/
│   └── rules/
│       └── database.rules.json   # Realtime DB security rules
│
├── .env.example                  # Environment variables template
├── .gitignore
└── README.md
```

---

## How to Run

1. **Copy environment variables**:
   ```bash
   cp .env.example .env
   # Add your GEMINI_API_KEY in .env
   ```

2. **Start the backend server**:
   ```bash
   node backend/server.js
   # Running on http://localhost:3000
   ```

---

## User Flow

```text
Landing Page
    │
    ▼  Click "Get Started"
Anonymous Entry → Language Selection → Concern Selection → What do you need right now?
                                                                      │
                                                                      ▼  Click "Find Someone"
                                                                 Matching Queue
                                                                      │
                                                                      ▼  Matched
                                                                 Human-to-Human Chat
                                                            (Gemini assisted in background)
```

---

## Conversation Preference Options

1. 🫂 **Someone to listen** — *I just want someone to hear me out.*
2. 💡 **Advice & suggestions** — *I'd like another perspective or some ideas.*
3. 💬 **Just talk** — *I don't know what I need — I just want to talk.*

---

## Gemini & Firebase API Architecture

- **Firebase**: Handles Anonymous Authentication, Cloud Firestore / Realtime DB, and real-time human-to-human messaging.
- **Gemini API**: Operates quietly as an unseen backend service layer:
  1. **Translation**: Preserves emotional tone and mixed-language nuance (Hinglish/Tamlish).
  2. **Safety**: Crisis/self-harm classification with crisis support helplines.
  3. **Moderation**: Bullying, abuse, and dangerous medical advice detection.
- **Graceful Fallback**: If Gemini API is offline or key is missing, fallback rules trigger gracefully so the UI never crashes.
