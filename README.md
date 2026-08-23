# SafeSpeak

> **Anonymous · Multilingual · Safe** — A human-centered platform for anonymous, multilingual peer health support built with **Next.js**, **React**, and **TypeScript**.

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
safespeak/
├── app/
│   ├── layout.tsx                # Root layout with fonts, metadata, global styles
│   ├── page.tsx                  # Landing page (Hero, Demo, How it works, Why, Privacy, Footer)
│   ├── app/
│   │   └── page.tsx              # Onboarding & Live Chat application
│   ├── api/
│   │   ├── match/
│   │   │   ├── events/route.ts   # SSE real-time matching queue
│   │   │   └── cancel/route.ts   # Cancel matching endpoint
│   │   ├── chat/
│   │   │   ├── stream/route.ts   # SSE real-time chat room stream
│   │   │   └── send/route.ts     # Send chat message to room
│   │   ├── demo/
│   │   │   └── chat/route.ts     # Gemini SafeSpeak Demo Companion
│   │   ├── translate/route.ts    # Gemini bidirectional translation
│   │   ├── safety/route.ts       # Gemini crisis safety detection
│   │   └── moderate/route.ts     # Gemini bullying & medical advice moderation
│   └── globals.css               # Design system tokens, utilities, and animations
│
├── components/
│   ├── landing/
│   │   ├── Navbar.tsx            # Navigation with scroll blur
│   │   ├── Hero.tsx              # Hero section
│   │   ├── BidirectionalDemo.tsx # Animated two-way translation interactive demo
│   │   ├── HowItWorks.tsx        # 3-step workflow
│   │   ├── WhySafeSpeak.tsx      # Core values
│   │   ├── PrivacySection.tsx    # Identity privacy card
│   │   ├── BottomCTA.tsx         # Bottom call to action
│   │   └── Footer.tsx            # Navigation, contact, medical disclaimer
│   ├── app/
│   │   ├── AppHeader.tsx         # App logo bar with dynamic step indicator
│   │   ├── ProgressDots.tsx      # 4-step progress dots
│   │   ├── StepEntry.tsx         # Screen 0: Anonymous entry
│   │   ├── StepLanguage.tsx      # Screen 1: Language selection (EN, HI, TE, TA)
│   │   ├── StepConcern.tsx       # Screen 2: Topic selection (Exam, Anxiety, etc.)
│   │   ├── StepNeed.tsx          # Screen 3: Preference (Listen, Advice, Talk)
│   │   ├── StepMatching.tsx      # Screen 4: Real-time ripple animation & 7s fallback
│   │   ├── ChatScreen.tsx        # Real-time chat with translation toggles & status
│   │   ├── SafetyBanner.tsx      # Non-alarmist crisis/moderation banner with helplines
│   │   └── LeaveModal.tsx        # Leave room confirmation dialog
│   └── ui/
│       ├── Toast.tsx             # Toast notification system
│       └── ScrollReveal.tsx      # Viewport intersection observer for scroll reveal
│
├── lib/
│   ├── services/
│   │   ├── matchingService.ts    # In-memory queue & active rooms store
│   │   ├── translationService.ts # Gemini emotion-preserving translation + fallback
│   │   ├── safetyService.ts      # Gemini crisis classification + helpline info
│   │   ├── moderationService.ts  # Gemini harassment & medical advice moderation
│   │   └── demoCompanionService.ts # Gemini demo companion assistant
│   ├── constants.ts              # Language codes, concerns, sample translations, hotlines
│   └── types.ts                  # TypeScript types for state, chat, APIs
│
├── hooks/
│   ├── useOnboarding.ts          # State machine for the 4 onboarding steps
│   ├── useMatching.ts            # SSE matching queue hook
│   └── useChat.ts                # Real-time chat & demo companion hook
│
├── public/                       # Static assets (hero-illustration, images)
├── package.json                  # Next.js, React, TypeScript dependencies
├── tsconfig.json                 # TypeScript compiler configuration
└── next.config.mjs               # Next.js configuration
```

---

## How to Run

1. **Copy environment variables**:
   ```bash
   cp .env.example .env
   # Add your GEMINI_API_KEY in .env
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   # Running on http://localhost:3000
   ```

4. **Build and start production server**:
   ```bash
   npm run build
   npm start
   ```

---

## User Flow

```text
Landing Page (/)
    │
    ▼  Click "Get Started"
Anonymous Entry → Language Selection → Concern Selection → What do you need right now?
                                                                      │
                                                                      ▼  Click "Find Someone"
                                                                 Matching Queue (/api/match/events)
                                                                      │
                                                                      ▼  Matched (or 7s Demo Fallback)
                                                                 Human-to-Human Chat
                                                            (Gemini assisted in background)
```

---

## Conversation Preference Options

1. 🫂 **Someone to listen** — *I just want someone to hear me out.*
2. 💡 **Advice & suggestions** — *I'd like another perspective or some ideas.*
3. 💬 **Just talk** — *I don't know what I need — I just want to talk.*

---

## Gemini & Real-Time Architecture

- **Next.js App Router & SSE**: Real-time Server-Sent Events for the matching queue and live human-to-human rooms.
- **Gemini API**: Operates quietly as a background service layer:
  1. **Translation**: Preserves emotional tone and mixed-language nuance (Hinglish/Tamlish).
  2. **Safety**: Crisis/self-harm classification with crisis support helplines.
  3. **Moderation**: Bullying, abuse, and dangerous medical advice detection.
- **Graceful Fallback**: If Gemini API is offline or key is missing, fallback rules trigger gracefully so the UI never crashes.
