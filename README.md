# 🌤️ Aetheria - Premium Weather Analytics Dashboard

A next-generation, visually stunning real-time weather analytics dashboard built with React, Vite, and Vanilla CSS. Aetheria provides high-fidelity meteorological telemetry, interactive radar charts, voice-activated controls, and map coordinate exploration, packaged in a sleek dark glassmorphism design.

---

## ✨ Features

- **🌐 Dual-Mode Telemetry System**:
  - **Open-Meteo Integration (Default)**: Fetch global real-time weather, 24-hour hourly progressions, and 7-day extended forecasts instantly. No registration or API keys required.
  - **OpenWeatherMap Integration (Premium)**: Enter your OpenWeatherMap API Key in the settings panel to activate advanced data overlays.
  - **High-Fidelity Mock Fallback**: Smoothly transitions to a local realistic weather simulation if API limits are hit, keeping the app completely functional.
- **🎙️ Voice Assistant Weather Search**: Tap the mic button and search globally using voice recognition commands (e.g., *"Show weather in Seattle"* or *"What's the weather like in Tokyo?"*).
- **🗺️ Interactive Radar Map**: A fully integrated Leaflet map displaying custom glowing coordinate markers. Click anywhere on the map to instantly query local atmospheric metrics. Toggles for Cloud, Precipitation, Temperature, and Wind layers (unlocked with OpenWeatherMap API Key).
- **📊 Meteorological Trend Analytics**: Visual charts powered by Recharts illustrating temperature curves, precipitation likelihood, wind speed, and humidity over 24-hour cycles.
- **📱 iOS-Style Temperature Range Bars**: High-end range bar graphics mapping daily minimum/maximum spreads relative to the weekly temperature span.
- **💾 Monitored Stations Sidebar**: Save and bookmark your favorite coordinates to LocalStorage to quickly toggle between them.
- **❄️ Dynamic Weather Effects**: Beautiful particle engine generating real-time rain showers, drifting snow, pulsing sunrays, and thunderstorm lightning effects matching the active weather pattern.

---

## 🛠️ Tech Stack

* **Frontend Library**: [React 19](https://react.dev/)
* **Bundler & Dev Server**: [Vite 8](https://vite.dev/)
* **Data Visualization**: [Recharts 3](https://recharts.org/)
* **Geocoding & Maps**: [Leaflet 1.9](https://leafletjs.com/)
* **Icons**: [Lucide React](https://lucide.dev/)
* **Styling**: Vanilla CSS custom property framework with hardware-accelerated animations.

---

## 📁 Project Directory Structure

```
website/
├── public/                  # Favicon & assets
├── src/
│   ├── assets/              # Static SVG and image assets
│   ├── components/          # Reusable dashboard widgets
│   │   ├── DailyForecast.jsx
│   │   ├── HourlyForecast.jsx
│   │   ├── VoiceSearch.jsx
│   │   ├── WeatherCard.jsx
│   │   └── WeatherMap.jsx
│   ├── services/            # API integration & mock generators
│   │   └── weatherService.js
│   ├── App.jsx              # Main layout & state coordinator
│   ├── index.css            # Brand styles, glassmorphism tokens, and keyframes
│   └── main.jsx             # React DOM root entry
├── index.html               # Main template page
├── package.json             # Project dependencies
└── vite.config.js           # Vite dev/build configuration
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18.0.0 or higher recommended).

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/arunoffx-ux/aetheria.git
   cd aetheria
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally
To launch the development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser to view the application.

### Building for Production
To bundle and optimize the application files for production deployment:
```bash
npm run build
```
The compiled files will be saved in the `dist/` directory.

To preview the production bundle locally:
```bash
npm run preview
```

---

## ⚙️ API Configuration

Aetheria uses a secure settings menu to enter custom credentials:
1. Click the **Gear (⚙️) Icon** in the top navigation bar.
2. Enter your **OpenWeatherMap API Key** (`appid`).
3. Once validated, additional weather overlay maps (Clouds, Temp, Wind, Rain) will unlock on the Interactive Radar.

*Note: Your API Key is stored safely in your browser's local storage and is never sent to third-party tracking servers.*

---

## 📝 License
Distributed under the MIT License. See `LICENSE` for more information.
