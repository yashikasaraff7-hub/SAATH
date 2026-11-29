# SAATH — AI-Powered Mental Wellness & Support Platform

SAATH is a full-stack mental wellness and emotional support platform built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB.

## Core Features

- **Landing Experience**: Modern wellness aesthetic with hero, feature overview, SAATH AI preview, mood chart preview, testimonials, and interactive FAQ.
- **Authentication & Security**: JWT-based authentication, `bcryptjs` password hashing, rate limiting, Helmet security headers, and strict user-scoped authorization.
- **Personalized Dashboard**: Daily greeting, today's mood, streak tracking, wellbeing score, 7-day Recharts trend, suggested activity, and recent activity feed.
- **Mood Tracker & Analytics**: 8 emotional states, 1–10 intensity slider, emotion tags, notes, full CRUD, and mood distribution analytics.
- **Private Journal**: Create, edit, delete, search, and filter private entries by category, mood, and date.
- **SAATH AI Companion**: Real backend AI provider integration (`gemini`, `openai`, `groq`, or `openrouter`) with conversation history, non-clinical disclaimer, and crisis detection safety layer.
- **Wellbeing Activities**: Interactive breathing visualizer (`Inhale / Hold / Exhale` timer), meditation timer, 5-4-3-2-1 sensory grounding checklist, guided journal prompts, and 2-minute relaxation reset.
- **Resource Library**: Curated, searchable wellbeing guides across 6 categories with MongoDB-persisted bookmarks.
- **Privacy-First Community**: Anonymous nature pseudonyms, automatic PII/link moderation, supportive reactions, and reporting.
- **User Profile & Settings**: Avatar upload, bio, wellbeing goals, password update, and full account deletion.

## Project Structure

```
Saath/
├── package.json
├── backend/
│   ├── config/         # MongoDB connection & resource seeder
│   ├── controllers/    # Auth, User, Mood, Journal, Chat, Resource, Community
│   ├── middleware/     # JWT auth, rate limiters, centralized error handler
│   ├── models/         # Mongoose schemas (User, Mood, Journal, Chat, Resource, CommunityPost)
│   ├── routes/         # Express REST routers
│   ├── services/       # AI provider integration & wellbeing analytics
│   ├── utils/          # JWT helpers, crisis detector, community moderation
│   └── server.js
└── frontend/
    └── src/
        ├── assets/     # Brand SVG mark
        ├── components/ # Reusable UI, landing sections, modals
        ├── context/    # AuthContext, ToastContext
        ├── hooks/      # useDebounce
        ├── layouts/    # PublicLayout, AppLayout
        ├── pages/      # All public & protected pages
        ├── services/   # Axios API client & endpoint wrappers
        └── utils/      # Mood config & date formatters
```

## Setup & Running Locally

### 1. Prerequisites
- Node.js 20+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Edit `backend/.env` (created from `backend/.env.example`):
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/saath
JWT_SECRET=your_long_random_secret_string
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173

# AI Provider (gemini | openai | groq | openrouter)
AI_PROVIDER=gemini
AI_API_KEY=your_api_key_here
AI_MODEL=gemini-2.5-flash
```

### 4. Start Backend & Frontend
In terminal 1:
```bash
npm run dev:backend
```
In terminal 2:
```bash
npm run dev:frontend
```
Open `http://localhost:5173` in your browser.

## Production Build
```bash
npm run build
```
