<div align="center">

# 🌾 AI Farming Intelligence System
### RT-SCAS — Real-Time Smart Crop Advisory System

<br/>

![Version](https://img.shields.io/badge/version-1.0.0-00e676?style=for-the-badge&logo=github)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)
![Status](https://img.shields.io/badge/status-active-brightgreen?style=for-the-badge)

<br/>

> **Predict • Protect • Grow**
>
> A next-generation, AI-powered agri-tech web application designed for Indian farmers — combining real-time weather intelligence, crop advisory, soil diagnostics, pest detection, and a multilingual voice assistant in one unified glassmorphism interface.

<br/>

</div>

---

## 📸 Preview

| Dashboard | Soil Health | Voice Assistant |
|:---------:|:-----------:|:---------------:|
| Hero banner with 4-card smart grid, live weather, emergency alerts | Circular health ring + NPK Recharts | Glowing mic orb + multilingual chat |

---

## ✨ Features

### 🏠 Smart Dashboard
- **Hero Banner** — Gradient header with AI Farming branding, live pulse indicator, and date
- **4-Card Smart Overview** — Crop Status / Weather / Risk Level / Irrigation — responsive grid (4→2→1 col)
- **Live Weather Card** — Real-time GPS-based temperature, humidity, wind, rainfall, UV index
- **Soil Moisture & UV Index** — Animated progress bars with smart advice
- **Emergency Board** — Pulsing alert cards with severity colours (🟢 safe / 🟡 warning / 🔴 critical)
- **5-Day Forecast** — Horizontal scrollable glassmorphism forecast cards
- **Quick Actions** — One-tap links to all core features

### 🌾 Crop Advisory
- AI-driven crop recommendation engine
- Supports 22+ crops across all Indian seasons
- Weather-integrated dynamic risk scoring
- Soil-type aware suggestions

### 🌊 CRiT Engine — Crop Risk Timeline
- **Horizontal animated timeline** with 5 stages: 🌱 Growth → 🐛 Pest Risk → 🌧 Rain Risk → 💧 Fertilizer → 🌾 Harvest
- Color-coded risk nodes (Green / Yellow / Red)
- Tooltip panels with actionable advice per stage
- Mobile: converts to vertical scroll layout

### 🧬 Soil Fingerprint — Health Dashboard
- **Animated circular SVG health ring** (0–100 score)
- **Recharts NPK bar chart** — Nitrogen, Phosphorus, Potassium levels
- **Soil Score History** — 6-month trend bar chart
- Smart insight chips — nutrient deficiency warnings
- One-tap soil rescan simulation

### 🚨 Pest Detection & Threat Hub
- Weather-correlated pest risk prediction
- Threat level badges (High / Medium / Low)
- Recommended organic & chemical interventions

### 💧 Irrigation Planner
- Smart watering schedule based on soil moisture and weather
- Crop-specific irrigation requirements
- Water-saving recommendations

### 🤖 AI Voice Assistant
- **Glowing microphone orb** with expanding ripple animations
- Listening / speaking / idle states with visual feedback
- **Multilingual support** — English, Hindi, Tamil, Telugu, Kannada, Bengali
- Quick question shortcuts for common farming queries
- Text input fallback for low-connectivity environments

### 🚨 Emergency SOS System
- Global SOS FAB button — broadcasts emergency to nearby farmers & agri-officers
- Animated red pulse effect
- Confirmation modal with spring animation

---

## 🎨 Design System

| Property | Value |
|---|---|
| **Design Language** | Dark Glassmorphism |
| **Background** | `#060f08` (deep forest black) |
| **Primary Accent** | `#00e676` (vivid emerald green) |
| **Glass Blur** | `backdrop-filter: blur(20px)` |
| **Font — Headings** | Outfit (Google Fonts) |
| **Font — Body** | Inter (Google Fonts) |
| **Typography Scale** | Fluid `clamp()` — mobile to 4K |
| **Card Radius** | `20px` (2xl rounded corners) |
| **Animations** | Framer Motion + CSS keyframes |

### 🎞️ Animations
- **Page Transitions** — Framer Motion `AnimatePresence` with slide + fade
- **Card Stagger** — Sequential `fadeInUp` with 80ms delay per card
- **Weather Emoji** — Gentle floating `translateY` loop
- **Voice Orb** — Idle glow pulse + listening ring expansion
- **Soil Ring** — Animated `strokeDashoffset` SVG stroke
- **Background** — Two floating radial gradient orbs (20s loop)
- **Emergency** — Border pulse + danger ring on critical alerts
- **Skeleton Loader** — Shimmer loading state

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + Vite 8 |
| **Routing** | React Router DOM v7 |
| **Animations** | Framer Motion v12 |
| **Charts** | Recharts v3 |
| **Icons** | React Icons v5 + Lucide React |
| **Notifications** | React Hot Toast |
| **HTTP Client** | Axios |
| **Styling** | Vanilla CSS (Design System) |
| **Bundler** | Vite |
| **Linting** | ESLint 9 |

---

## 📁 Project Structure

```
Smart Crop Advisory System/
├── public/
├── src/
│   ├── components/
│   │   └── layout/
│   │       ├── BottomNav.jsx        # Frosted glass bottom navigation
│   │       └── BottomNav.css
│   ├── data/
│   │   └── translations.js          # Multilingual strings (6 languages)
│   ├── hooks/                       # Custom React hooks
│   ├── pages/
│   │   ├── Dashboard.jsx            # Main dashboard (hero + cards + weather)
│   │   ├── CropAdvisory.jsx         # AI crop recommendation engine
│   │   ├── CritEngine.jsx           # Crop Risk Timeline (animated)
│   │   ├── IrrigationPlanner.jsx    # Smart irrigation scheduler
│   │   ├── PestDetection.jsx        # Pest & threat detection hub
│   │   ├── SoilFingerprint.jsx      # Soil health + NPK charts
│   │   └── VoiceAssistant.jsx       # Multilingual AI voice assistant
│   ├── services/
│   │   ├── aiEngine.js              # AI recommendation logic
│   │   ├── speechService.js         # Web Speech API integration
│   │   └── weatherService.js        # Weather API + GPS integration
│   ├── store/
│   │   └── appStore.jsx             # Global React context store
│   ├── App.jsx                      # Root — routes + page transitions
│   ├── App.css                      # App shell + SOS modal styles
│   ├── index.css                    # Global design system tokens
│   └── main.jsx                     # Entry point
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js `>= 18.x`
- npm `>= 9.x`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/rt-scas.git
cd rt-scas

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:5173/** in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|---|---|
| `< 360px` (small mobile) | 1-col smart cards, 2-col weather stats |
| `360px – 480px` (mobile) | 2-col smart cards, full-width cards |
| `480px+` (tablet / desktop) | 4-col smart cards, wider glass cards |
| `2560px+` (4K) | Expanded page width, larger blur, bigger spacing |

---

## 🌍 Multilingual Support

The Voice Assistant supports **6 Indian languages**:

| Language | Code | Flag |
|---|---|---|
| English | `en` | 🇬🇧 |
| Hindi | `hi` | 🇮🇳 |
| Tamil | `ta` | 🇮🇳 |
| Telugu | `te` | 🇮🇳 |
| Kannada | `kn` | 🇮🇳 |
| Bengali | `bn` | 🇮🇳 |

---

## 🔧 Key Scripts

```bash
npm run dev       # Start Vite dev server (hot reload)
npm run build     # Build for production
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

---

## 🧠 AI Engine Overview

The `aiEngine.js` service provides:
- **Crop Recommendation** — Matches soil type, season, and weather conditions to optimal crops from a database of 22+ Indian crops
- **Pest Risk Scoring** — Calculates risk level based on temperature, humidity, and season
- **Irrigation Advisory** — Computes watering schedule from soil moisture, crop type, and rainfall probability
- **Harvest Timing** — Predicts optimal harvest windows via the CRiT engine

---

## 📡 Weather Service

The `weatherService.js` integrates:
- **Browser Geolocation API** — Automatic GPS-based location
- **Open-Meteo API** — Free, open-source weather (no API key required)
- **Fallback** — Delhi weather data if GPS is unavailable
- **Data enriched with** — Soil moisture estimate, UV index, farming suitability rating, 5-day forecast

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repo
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Harinath S**
- Built with ❤️ for Indian farmers
- Powered by React, Framer Motion & Open-Meteo

---

<div align="center">

**🌾 RT-SCAS — Empowering Farmers with AI Intelligence 🌾**

*Predict • Protect • Grow*

</div>
