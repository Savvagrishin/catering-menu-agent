# 📦 Catering Inventory Intelligence Agent

> **AI-Powered Multi-Agent System for Smart Catering Operations**
> Problem Statement by **iNextLabs** | **Code Without Barriers Hackathon**

---

## 📌 Overview

The **Inventory Intelligence Agent** is a real-time stock monitoring and AI-powered restocking system for catering operations. It tracks ingredient levels across your kitchen, flags critical shortages, and uses **Google Gemini 1.5 Flash** to generate detailed restocking plans, consumption forecasts, and budget estimates — all in seconds.

This is **Agent 2 of 10** in the CaterMind multi-agent catering system.

---

## ✨ Features

- 📊 **Live Inventory Dashboard** — Track all ingredients with real-time status (OK / LOW / OUT OF STOCK)
- 🚨 **AI-Powered Alerts** — Gemini analyses stock and flags critical items instantly
- 🛒 **Prioritised Restocking List** — Ranked shopping list with quantities, costs (₹), and supplier suggestions
- 📈 **Consumption Forecast** — Predicts how long stock will last based on usage patterns
- 🎯 **Event-Aware Analysis** — Input upcoming event context for smarter recommendations
- 💰 **Budget Estimation** — Total restocking cost to bring inventory to optimal levels
- 💡 **Optimisation Tips** — Reduce wastage and improve procurement cycles
- ➕ **Editable Inventory Grid** — Add, edit, or remove items directly in the table

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- A free **Google Gemini API key**

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/catering-inventory-agent.git
cd catering-inventory-agent
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Get Your Free Gemini API Key

1. Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **Create API Key**
4. Copy the key (starts with `AIzaSy...`)

> **Free Tier Limits:** 15 requests/min · 1 million tokens/day · No credit card required

### 4. Configure Environment

```bash
cp .env.example .env
```

Add your key to `.env`:

```env
VITE_GEMINI_API_KEY=AIzaSy_your_actual_key_here
```

> The API key can also be entered directly in the UI.

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 18** | Frontend framework |
| **Vite** | Build tool & dev server |
| **Google Gemini 1.5 Flash** | AI inventory analysis engine |
| **Gemini REST API** | Direct API integration (no SDK needed) |
| **CSS Variables** | Industrial terminal design system |

---

## 📁 Project Structure

```
catering-inventory-agent/
├── src/
│   ├── App.jsx          # Inventory table, stats, Gemini integration
│   ├── main.jsx         # React entry point
│   └── index.css        # Terminal-style design system
├── index.html           # HTML template (Space Mono + Sora fonts)
├── package.json
├── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 🎯 How to Use

1. **Enter your Gemini API key** in the API Configuration section
2. **Review the pre-loaded inventory** — 10 sample catering ingredients are loaded by default
3. **Edit quantities** to match your actual stock levels
4. **Add new items** using the `+ ADD ITEM` button
5. **Optionally add event context** (e.g. "Wedding for 200 guests this Saturday")
6. **Click `RUN INVENTORY ANALYSIS`**
7. **Get a full AI report** with alerts, restocking list, forecasts, and budget

---

## 📊 Status Indicators

| Status | Meaning |
|--------|---------|
| 🟢 `OK` | Stock is above threshold |
| 🟡 `LOW` | Stock is below threshold — reorder soon |
| 🔴 `OUT OF STOCK` | Zero quantity — immediate action required |

---

## 🌐 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
# Drag & drop the dist/ folder at app.netlify.com/drop
```

---

## 🧩 Part of CaterMind Multi-Agent System

| # | Agent | Function |
|---|-------|----------|
| 1 | Catering Order Agent | Order planning & menu generation |
| **2** | **Inventory Intelligence Agent** ← *You are here* | Stock monitoring & restocking |
| 3 | Dynamic Menu Architect Agent | Menu generation from live stock |
| 4 | Project Tracker Agent | Task & progress management |
| 5 | Risk Radar Agent | Risk & deadline forecasting |
| 6 | Email Drafting Agent | Professional email composition |
| 7 | Research Intelligence Agent | Topic research & summarization |
| 8 | Code Review Agent | Code analysis & debugging |
| 9 | Mindfulness Journal Agent | Journaling & mood tracking |
| 10 | Habit Coach Agent | Habit building & streak tracking |

---

## 🔐 Security Notes

- Never commit your `.env` file — it's excluded via `.gitignore`
- The API key in the UI is stored only in React state (memory only)
- For production, use a backend proxy to hide the API key

---

## 📄 License

MIT License — free to use, modify, and distribute.
