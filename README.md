# FeedFlow - Instagram Feed Personalization Platform

FeedFlow is a lightweight, mobile-first web prototype and automation backend designed to help users recapture control over their Instagram recommendation feed. By defining explicit content interests, users train a background automation agent that likes preferred content, scroll-bypasses neutral content, and flags/reports negative content.

---

## 📱 Features

1. **Intro & Onboarding Experience**:
   - High-fidelity linear gradient slides explaining the feed personalization steps.
   - Saves profile state to prevent repeating onboarding.

2. **Preference Setup & Weights**:
   - Beautiful chip selection interface for defining **Boosted Interests** (e.g. Technology, AI, Startups, Fitness) and **Reduced Topics** (e.g. Gossip, Politics, Memes, Ads).
   - Allows users to change filter categories dynamically from the settings panel.

3. **Instagram Connection Portal**:
   - Connection status panel showing `Connected`, `Disconnected`, or `Sync in progress`.
   - **Simulation Mode (Recommended for testing)**: Runs a safe virtual feed simulator that interacts with realistic mock posts under active topics to train the algorithm and output live activity console logs.
   - **Browser Automation Mode (Real)**: Mounts backend Puppeteer logic to headlessly log in to Instagram, navigate tag lists, and perform likes/scrolls on live elements.

4. **Command Dashboard & Live Console**:
   - Personalization status switch (ON / OFF).
   - Key stats: Total actions logged, sync timestamp, and compliance scores.
   - **Live Terminal Console**: A custom dark console that streams activity logs from the backend database in real-time.

5. **Growth Analytics**:
   - Visual trend line charts showing feed personalization score growth (e.g. 50% up to 95%).
   - Interaction breakdowns showing positive interactions (+) vs skipped/reported filters (-) per category.

6. **System Speed Presets**:
   - Adjust crawler tick rates: **Slow (30s)**, **Normal (15s)**, or **Rapid (5s)** (choose *Rapid* to instantly watch logs stream on the dashboard!).

---

## 🛠️ Tech Stack
- **Frontend App**: React Native (TypeScript) + Expo Router (Expo SDK 56)
- **Backend Server**: Node.js + Express
- **Database**: SQLite3 (using Promise wrappers)
- **Styling**: Vanilla React Native StyleSheet + Expo Linear Gradient

---

## 📁 Repository Structure
```
FeedFlow/
├── server/                    # Node.js Express Backend
│   ├── feedflow.db            # SQLite database file (gitignored)
│   ├── server.js              # Server entry point (Port 3005)
│   ├── routes.js              # REST API endpoints
│   ├── db.js                  # SQLite connection and default user/seed seeding
│   ├── automation.js          # Puppeteer & Simulator loop scheduling workers
│   └── package.json           # Backend npm dependencies
│
└── app/                       # React Native Expo Mobile Web App
    ├── app.json               # Expo config (Slug, Icons)
    ├── package.json           # Expo dependencies
    ├── tsconfig.json          # TypeScript paths mapping
    └── src/
        ├── constants/
        │   └── api.ts         # Handles local API routing
        └── app/
            ├── _layout.tsx    # Root layout context
            ├── index.tsx      # Welcome deck slides
            ├── onboarding.tsx # Preference questionnaire setup
            └── (tabs)/
                ├── _layout.tsx # Bottom tab navigation layout
                ├── index.tsx  # Dashboard redirect
                ├── dashboard.tsx # Live monospace terminal & status toggles
                ├── preferences.tsx # Interactive filter chips
                ├── connection.tsx # Bind Instagram handle & selector modes
                ├── analytics.tsx # Custom CSS personalization sparklines
                └── settings.tsx # Preset speed controls & database reset
```

---

## 🚀 Local Installation & Execution

Ensure you have [Node.js (v18+)](https://nodejs.org/) installed.

### 1. Launch the Backend Server
1. Navigate to the `server` directory and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Start the Express server:
   ```bash
   node server.js
   ```
   *The server will host on port `3005` and automatically seed initial database parameters.*
3. Verify at: `http://localhost:3005/status`

### 2. Launch the Mobile Web Client
1. In a new terminal, navigate to the `app` directory and install dependencies:
   ```bash
   cd ../app
   npm install
   ```
2. Start the Expo development packager:
   ```bash
   npm run web
   ```
3. Open the hosted client in your browser: **`http://localhost:8081`**

### 3. Verify Functions
1. Click through the slide deck onboarding, enter your email/username, and select preferred topics.
2. In the **Connection** tab, enter a mock username, select **Simulation Mode**, and click **Connect**.
3. In the **Dashboard** tab, toggle **Personalization Agent to ON**.
4. Change the speed sync rate to **Rapid (5s)** in the settings tab, and return to the dashboard to watch personalization logs stream in live!
