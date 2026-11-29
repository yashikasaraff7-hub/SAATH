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
- MongoDB running locally, or a MongoDB Atlas cluster

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env`, then set your values. For a local MongoDB server, use:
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

For MongoDB Atlas, replace `MONGODB_URI` with the connection string from your Atlas cluster, for example:
```env
MONGODB_URI=mongodb+srv://DB_USERNAME:DB_PASSWORD@cluster0.example.mongodb.net/saath?retryWrites=true&w=majority
```
Create a database user and allow your machine's IP address in Atlas Network Access. Replace the username, password, and cluster host with your Atlas values. If the password contains reserved URL characters, percent-encode them. Keep the real connection string in `backend/.env`; never commit it.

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

## Deploy the Full App

The Vercel frontend needs a separately deployed backend API. Deploy the backend with the included `render.yaml` Blueprint, then set these environment variables for the Render service:

- `MONGODB_URI`: your MongoDB Atlas connection string.
- `CORS_ORIGIN`: your Vercel site origin, for example `https://saath-frontend-uljq.vercel.app` (no trailing slash).

Render generates `JWT_SECRET` from the Blueprint. Keep the Atlas connection string in Render's environment settings and do not commit it.

In the Vercel project settings, set `VITE_API_URL` to the deployed Render service URL ending in `/api`, for example `https://saath-api.onrender.com/api`. Set it for the Production environment and redeploy the frontend because Vite embeds this value at build time. The API health check should then be available at `<Render service URL>/api/health`.

For local development, keep `VITE_API_URL=/api`; Vite proxies API requests to `http://localhost:5001`.
