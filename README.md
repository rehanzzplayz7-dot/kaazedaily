# Kaaze Pulse

**"Track your life. Improve every day."**

A premium dark-themed personal daily life tracker, journal, earnings tracker, sleep tracker, habit tracker, mood tracker, productivity tracker, and AI assistant mobile app.

## Screenshots & Design

- **Theme:** Dark liquid glass / glassmorphism design
- **Inspiration:** Telegram-style premium dark UI
- **Colors:** Deep black, dark navy, cyan/blue/purple accents
- **Effects:** Glass cards, blur, glow borders, smooth gradients

## Features

### Core Tracking
- 📝 Daily entries with comprehensive life tracking
- 💰 Earnings & expense tracking with source breakdown
- 😴 Sleep tracking with duration calculation
- 😊 Mood tracking (7 moods)
- 🏃 Exercise, gaming, and screen time tracking
- 📊 Statistics and analytics
- 📅 Calendar view with history search
- 🔥 Daily entry streak tracking
- 🎯 Daily goal tracking
- ⚡ Productivity rating

### AI Assistant (Kaaze AI)
- 🤖 Natural language entry creation
- 💭 Daily reflections and insights
- 📊 Weekly and monthly summaries
- 💰 Earnings analysis
- 😴 Sleep advice
- 📋 Tomorrow plan suggestions
- 📖 Rough text to clean diary conversion
- 🔌 Works offline with rule-based fallback

### Data Management
- 💾 Local storage (AsyncStorage)
- 📤 Export data as JSON
- 📥 Import backup data
- 🗑️ Clear all data option
- 📦 Sample data for testing

## Tech Stack

### Frontend (Mobile App)
- **React Native** with **Expo**
- **TypeScript**
- **AsyncStorage** for local data
- **React Navigation** (bottom tabs + stack)
- **Expo Linear Gradient** for effects
- **React Native Reanimated** for animations

### Backend (AI API)
- **Node.js** + **Express**
- **OpenAI API** integration
- Provider abstraction (OpenAI, compatible APIs, offline)
- Environment-based configuration
- Input validation and error handling

## Project Structure

```
kaaze-pulse/
├── App.tsx                     # Main app entry point
├── app.json                    # Expo configuration
├── package.json                # Frontend dependencies
├── tsconfig.json               # TypeScript config
├── babel.config.js             # Babel config
├── .env.example                # Frontend env template
├── README.md                   # This file
│
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── GlassCard.tsx       # Glassmorphism card
│   │   ├── GradientButton.tsx  # Gradient action button
│   │   ├── GlassInput.tsx      # Glass-themed input
│   │   ├── StatCard.tsx        # Stats display card
│   │   ├── MoodSelector.tsx    # Mood picker
│   │   ├── ChatBubble.tsx      # AI chat message bubble
│   │   ├── EmptyState.tsx      # Empty state display
│   │   └── index.ts            # Components export
│   │
│   ├── screens/                # App screens
│   │   ├── SplashScreen.tsx    # Animated splash
│   │   ├── HomeScreen.tsx      # Dashboard
│   │   ├── EntryScreen.tsx     # Add/Edit entry
│   │   ├── EarningsScreen.tsx  # Earnings tracker
│   │   ├── SleepScreen.tsx     # Sleep tracker
│   │   ├── CalendarScreen.tsx  # Calendar/history
│   │   ├── StatsScreen.tsx     # Statistics
│   │   ├── AIScreen.tsx        # AI chat assistant
│   │   └── SettingsScreen.tsx  # App settings
│   │
│   ├── navigation/             # Navigation config
│   │   └── AppNavigator.tsx    # Tab + Stack navigator
│   │
│   ├── storage/                # Local storage layer
│   │   └── index.ts            # AsyncStorage CRUD
│   │
│   ├── services/               # Business logic
│   │   └── ai/
│   │       ├── index.ts        # AI service router
│   │       ├── offlineAI.ts    # Offline rule-based AI
│   │       └── apiService.ts   # Backend API client
│   │
│   ├── utils/                  # Utilities
│   │   ├── theme.ts            # Theme/colors/styles
│   │   └── helpers.ts          # Helper functions
│   │
│   ├── types/                  # TypeScript types
│   │   └── index.ts            # All type definitions
│   │
│   └── assets/                 # Static assets
│
└── backend/                    # AI Backend Server
    ├── index.js                # Express server entry
    ├── package.json            # Backend dependencies
    ├── .env.example            # Backend env template
    ├── routes/
    │   └── ai.js               # AI API endpoints
    └── services/
        ├── aiProvider.js       # AI provider abstraction
        └── prompts.js          # System prompts
```

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- Expo CLI: `npm install -g expo-cli`
- Android device or emulator (for mobile testing)
- Expo Go app on your phone (for quick testing)

### 1. Install Frontend Dependencies

```bash
cd kaaze-pulse
npm install
```

### 2. Start the Mobile App

```bash
# Start Expo development server
npx expo start

# Or specifically for Android
npx expo start --android
```

Scan the QR code with Expo Go app on your Android phone.

### 3. Setup Backend (for AI features)

```bash
cd backend
npm install

# Copy environment file
cp .env.example .env

# Edit .env and add your OpenAI API key
# nano .env

# Start the server
npm start
```

### 4. Configure AI in the App

1. Open Settings in the app
2. Go to AI Settings
3. Set AI Provider to "OpenAI"
4. Set Backend URL to your server address (e.g., `http://YOUR_IP:3001`)
5. Test by opening AI chat

### Running on Android

**Option 1: Expo Go (Quickest)**
```bash
npx expo start
# Scan QR code with Expo Go app
```

**Option 2: Build APK**
```bash
# Install EAS CLI
npm install -g eas-cli

# Build APK
eas build --platform android --profile preview
```

**Option 3: Android Emulator**
```bash
npx expo start --android
# Requires Android Studio with emulator set up
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| POST | `/api/ai/chat` | General AI chat |
| POST | `/api/ai/extract-entry` | Extract entry from text |
| POST | `/api/ai/reflection` | Daily reflection |
| POST | `/api/ai/weekly-summary` | Weekly summary |
| POST | `/api/ai/monthly-summary` | Monthly summary |
| POST | `/api/ai/analyze-earnings` | Earnings analysis |
| POST | `/api/ai/analyze-sleep` | Sleep analysis |

## AI Providers

The app supports multiple AI providers through an abstraction layer:

1. **OpenAI/ChatGPT** - Default cloud AI
2. **OpenAI-Compatible** - Any API with OpenAI-compatible format (custom base URL)
3. **Offline Fallback** - Rule-based AI that works without internet

## Offline AI Rules

When no API is available, the app uses rule-based reflections:
- Sleep analysis (low/good/high based on hours)
- Earnings comparison with previous day
- Expense warnings
- Productivity feedback
- Gaming time alerts
- Mood-based encouragement
- Streak notifications

## Configuration

### Environment Variables (Backend)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3001 |
| `OPENAI_API_KEY` | Your OpenAI API key | - |
| `OPENAI_BASE_URL` | Custom API base URL | https://api.openai.com/v1 |
| `AI_MODEL` | AI model to use | gpt-3.5-turbo |
| `MAX_TOKENS` | Max response tokens | 1000 |
| `CORS_ORIGIN` | CORS allowed origins | * |

## Data Privacy

- All personal data is stored **locally on your device**
- No data is sent to servers unless you use AI features
- AI requests only send necessary context (not all data)
- API keys are stored server-side only (never in the mobile app)
- No login/account required

## License

MIT License - Free to use, modify, and distribute.

---

**Built with ❤️ by Kaaze Pulse Team**
