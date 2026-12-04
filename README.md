# Shongi Web — Next.js Senior Care PWA

A warm, accessible **Progressive Web App (PWA)** built from scratch with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. Designed for older adults and their families, with a calm, spacious dashboard on tablets/desktops and a clean mobile experience.

## Highlights
- **Senior-Friendly Visual Design**: Warm cream (`#FAF6F0`), soft peach (`#FCECE0`), and deep forest sage (`#385A47`) palette paired with editorial serif headings (`Fraunces`) and clear humanist sans-serif (`Plus Jakarta Sans` + `Noto Sans Bengali`).
- **Responsive Experience**:
  - **Mobile (`< 768px`)**: 5-tab bottom navigation (`Home`, `Health`, `Connect`, `Services`, `Profile`), large `48px+` tap targets, and clean single-column cards.
  - **Tablet & Desktop (`>= 768px`)**: Calm sidebar dashboard with quick comfort controls (`A+`, `EN/বাংলা`, Emergency SOS, AI Companion) and multi-column bento cards.
- **Progressive Web App (PWA)**:
  - Web App Manifest (`src/app/manifest.ts`) with app icons (`192x192`, `512x512`, maskable, Apple touch icon) and quick shortcuts.
  - Service Worker (`public/sw.js`) for offline shell caching and instant installability.
- **Accessibility & Bilingual Support**:
  - Instant **English / বাংলা** switching.
  - Persistent **Larger Text**, **Higher Contrast**, and **Less Motion** comfort modes.
  - Web Speech API **"Read my day aloud"** and AI Companion voice playback.
- **Dummy Data + Local Persistence**:
  - All state (`src/lib/store.tsx` + `src/lib/mock-data.ts`) persists in `localStorage` so you can interact with medications, weekly adherence, wellness score, water/steps, contacts, calls, messages, community groups, food diary, memory pairs, and AI companion immediately — cleanly structured to swap in a real backend API later.

## Routes
- `/` — Home Dashboard (Greeting, Daily Wellness Check-in, 3×2 Quick Actions, Upcoming, Read Aloud)
- `/welcome` — Onboarding / Welcome Screen + Feature Pillars
- `/health` — Health Overview (Wellness Score Ring, Steps/Heart Rate/Sleep/Water), Insights, Medications, Weekly Adherence, Today's Tip
- `/connect` — Family & Friends circles, Upcoming Call, Community Groups, Interactive Messages
- `/services` — AI Companion, Memory Pairs Game, Food Diary (with Shwapno 16469 hotline), Pharmacy Handoff (Arogga / Lazz Pharma), Prescription Scan Preview, Resources
- `/profile` — Account, Reading & Comfort Accessibility, Language, PWA Install, Emergency Contact

## Run Locally
```powershell
cd C:\Users\HP\Desktop\shongi-web
npm.cmd run dev
```
Open [http://localhost:3000](http://localhost:3000) (or `/welcome` to preview the onboarding screen).
