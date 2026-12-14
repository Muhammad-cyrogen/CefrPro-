# CefrPro — AI CEFR & IELTS Exam Preparation Platform

Production-ready, full-stack AI-powered CEFR (Multilevel A2–C1) & IELTS (Academic / General) exam preparation platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Supabase**, and **Google Gemini (`gemini-2.5-flash`)**, optimized for **Vercel** deployment.

## Key Features
- **Custom Slate-Navy Theme System:** Toggleable Dark Mode (`#06141B`, `#11212D`, `#253745`) & Light Mode (`#CCD0CF`, `#FFFFFF`) with high-readability typography and full mobile responsiveness.
- **Simple Auth:** Fast login/registration via First Name, Last Name, Username, Password, and optional Telegram username (with Student & Admin roles).
- **1-Click AI Test Generator + Shared Test Bank:** Generates Reading, Listening, and Grammar & Vocabulary tests (`MCQ`, `True/False/Not Given`, `Gap Fill`) with a 3/day anti-spam limit, shared DB caching, and automatic demo fallback when API keys are not yet configured.
- **Distraction-Free Split-Screen Exam UI:** Live `tabular-nums` timer, `A-/A+` reading font scaler, passage highlighting, audio player with real-exam 1-time mode, question flagging, question reporting, and bottom numbered navigator.
- **Smart Review & AI Evidence Highlighting:** Clicking any question smoothly scrolls and highlights the verbatim `evidence_quote` (`#FEF08A`) inside the passage, with English + Uzbek explanations.
- **Weighted Leaderboard & Admin Panel:** Fair level multipliers (`A2 1.0x`, `B1 1.5x`, `B2 2.0x`, `C1/IELTS 3.0x`), time filters, student weakness analytics, user management, and reported-questions moderation.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase & Gemini keys (the app also runs immediately in built-in demo mode without keys).
3. Run `supabase/schema.sql` in your Supabase SQL Editor.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Vercel Deployment
Push to GitHub, import into Vercel, add the environment variables from `.env.example`, and deploy.
