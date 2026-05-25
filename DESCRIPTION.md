# RT-SCAS — Project Description

---

## Short Description (1 line — for GitHub repo tagline)
> AI-powered real-time crop advisory system for Indian farmers with weather intelligence, soil diagnostics, pest detection, and a multilingual voice assistant.

---

## Medium Description (3–4 lines — for portfolio / LinkedIn / resume)

**RT-SCAS (Real-Time Smart Crop Advisory System)** is a production-grade, mobile-first agri-tech web application built with React 19, Framer Motion, and Recharts. It delivers GPS-based live weather intelligence, AI-driven crop and irrigation recommendations, a risk-coded crop timeline (CRiT), soil NPK health diagnostics, and a multilingual voice assistant supporting 6 Indian languages — all wrapped in a next-generation dark glassmorphism UI.

---

## Full Description (for project reports / presentations)

### Overview
The **AI Farming Intelligence System (RT-SCAS)** is a full-stack-ready, React-based web application engineered to empower Indian farmers with data-driven agricultural intelligence. It bridges the gap between rural farming practices and modern AI by delivering real-time, location-aware insights directly on mobile devices — even in low-bandwidth environments.

### Problem Statement
Indian farmers face critical challenges: unpredictable weather, crop disease outbreaks, inefficient irrigation, soil nutrient depletion, and lack of access to expert agricultural advice. RT-SCAS addresses all of these through a unified, offline-first-capable progressive web interface.

### Core Modules

1. **Smart Dashboard** — Real-time weather (temperature, humidity, UV, soil moisture), emergency alert board, 5-day forecast, and quick-action navigation.

2. **Crop Advisory Engine** — AI recommendation engine supporting 22+ Indian crops. Analyses soil type, season, current weather, and historical patterns to suggest optimal crops and planting strategies.

3. **CRiT Engine (Crop Risk Timeline)** — An animated horizontal timeline showing risk across 5 crop growth stages (Planting → Pest Risk → Rain Risk → Fertilization → Harvest), with colour-coded alerts (Green / Yellow / Red) and actionable tooltips.

4. **Soil Fingerprint Dashboard** — Digital soil identity card featuring a circular SVG health score ring (0–100), Recharts NPK bar charts, 6-month score history, and smart nutrient deficiency alerts.

5. **Pest & Threat Detection** — Weather-correlated pest risk scoring with identification of active threats and recommended interventions.

6. **Irrigation Planner** — Smart watering schedules based on live soil moisture, crop type, rainfall forecast, and field size.

7. **Multilingual AI Voice Assistant** — Voice and text-based query system supporting English, Hindi, Tamil, Telugu, Kannada, and Bengali, powered by the Web Speech API with contextual agricultural responses.

8. **Emergency SOS System** — One-tap broadcast to nearby farmers and local Agriculture Officers in case of a farming emergency.

### Technical Highlights
- **React 19** with Vite 8 for instant HMR and optimised production builds
- **Framer Motion v12** — page transitions, staggered card animations, spring-physics modals
- **Recharts v3** — NPK nutrient charts and soil history visualisations
- **Open-Meteo API** — Free, open-source weather data (no API key required)
- **Browser Geolocation API** — Automatic GPS location detection
- **Web Speech API** — Native browser voice recognition and synthesis
- **Vanilla CSS Design System** — Fluid 4K typography, glassmorphism tokens, 8+ custom animations
- **Mobile-first responsive** — Optimised for low-end Android devices

### Design Philosophy
The UI follows a **dark glassmorphism** design language — `backdrop-filter: blur(20px)` glass cards, vivid emerald green accents (`#00e676`), smooth gradient backgrounds with animated orbs, and premium micro-animations that make the interface feel alive without sacrificing performance on low-end devices.

---

## Keywords / Tags
`React` `Vite` `Framer Motion` `Recharts` `Agri-Tech` `Smart Farming` `AI` `Weather API` `Voice Assistant` `Glassmorphism` `Mobile-First` `India` `Crop Advisory` `Soil Health` `IoT` `PWA-Ready`
