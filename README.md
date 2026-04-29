# FTT-Agent (Figma-to-Tracking) v0.2.0

FTT-Agent is an AI-powered, **100% free & open source** tool that automatically generates standardized event tracking documentation directly from Figma designs. It bridges the gap between Design and Data/Engineering teams by analyzing Figma layers and providing production-ready tracking specifications — in seconds, not hours.

## 🚀 Key Features

### Core Detection & Generation
- **Automated Detection** — Heuristic analysis of Figma layers identifies interactive elements (buttons, inputs, toggles, cards, modals, etc.) with confidence scoring.
- **Smart Naming** — Generates standardized `Object Action` event names automatically (e.g., `Submit Button Clicked`).
- **Contextual Properties** — Suggests relevant event properties based on screen context (payment, auth, onboarding, search…) and element type.
- **Priority Scoring** — Automatically assigns P0/P1/P2 priority based on element importance and prototype interactions.
- **Demo Mode** — Test the entire workflow instantly with high-fidelity pre-loaded data.

### Audit & Edit (v0.2.0)
- **Search** — Real-time search across event names and element names.
- **Bulk Actions** — Select multiple events → bulk set priority (P0/P1/P2) or bulk delete.
- **Inline Editing** — Click any event name to rename it inline.
- **Screen & Priority Filters** — Filter the audit table by screen or priority level.
- **Visual Screenshot Map** *(New)* — See events overlaid as color-coded markers on the Figma frame layout.

### Export (v0.2.0 — 6 Formats)
| Format | Use Case |
|--------|----------|
| 📝 **Markdown** | Confluence & Notion ready documentation |
| 📊 **CSV (Summary)** | Google Sheets — one row per event |
| 📊 **CSV (Detailed)** | Normalized form — one row per property |
| 🗂 **JSON Schema** | Universal tracking taxonomy |
| ⚡ **JSON (Amplitude)** | Amplitude Data governance compatible |
| 🔀 **JSON (Segment)** | Segment Protocols tracking plan |

### Code Snippets *(New in v0.2.0)*
Generate production-ready SDK implementation code for **5 platforms** — no AI/LLM needed:
- ⚡ Amplitude Browser SDK 2.x
- 🔮 Mixpanel Browser SDK
- 🔀 Segment Analytics.js 2.x
- 📈 Google Analytics 4 (gtag.js)
- 🦔 PostHog JS SDK
- 🛠 Generic / Custom wrapper

### Naming Convention Engine *(New in v0.2.0)*
- **6 presets**: Default, Amplitude, Mixpanel, Segment, GA4, Custom
- **5 formats**: `Object Action`, `snake_case`, `camelCase`, `SCREAMING_SNAKE`, `screen_object_action`
- Optional screen prefix and custom prefix support
- Real-time validation warnings
- Persisted in localStorage

### Local History *(New in v0.2.0)*
- Tracking plans auto-saved to localStorage on every analysis
- Restore any of the last 10 snapshots
- Snapshot diff view (added / removed / modified events)

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language**: TypeScript 5
- **Styling**: Vanilla CSS — Custom Design System (Glassmorphism, Dark Mode)
- **Figma Integration**: [Figma REST API v1](https://www.figma.com/developers/api)
- **Storage**: Browser `localStorage` (no backend required)

---

## 💡 Why FTT-Agent?

| | Manual (Spreadsheet) | Seal Data | Glazed | Avo | **FTT-Agent** |
|---|---|---|---|---|---|
| Auto-Detect Elements | ❌ | ❌ | ⚠️ partial | ❌ | ✅ |
| Smart Naming | ❌ | ❌ | ✅ | ✅ | ✅ |
| Code Generation | ❌ | ❌ | ✅ | ✅ | ✅ |
| Multi-Format Export | ❌ | CSV only | ❌ | JSON | ✅ 6 formats |
| Visual Event Map | ❌ | ✅ | ✅ | ✅ | ✅ |
| Price | $0 | $30–60/mo | $29/mo | Enterprise | **$0 forever** |
| Open Source | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 🏁 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- A Figma [Personal Access Token (PAT)](https://help.figma.com/hc/en-us/articles/8085703771159-Manage-personal-access-tokens) *(optional if using Demo Mode)*

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/ftt-agent.git
cd ftt-agent

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 How to Use

1. **Input** — Paste a Figma URL (File, Frame, or Prototype) and your Personal Access Token.
2. **Analyze** — Click "Analyze" or use **"Try with Demo Data"** to see it in action instantly.
3. **Audit** — Review detected events in the table:
   - 🔍 **Search** by event or element name
   - ✅ **Bulk select** → set priority or delete
   - ✏️ **Click event name** to rename inline
   - ▸ **Expand row** to view/verify suggested properties
   - 🗺 **Map View** tab to see events on the frame layout
4. **Configure** — Use **⚙️ Naming** to set your team's naming convention (Amplitude, GA4, custom…)
5. **History** — Use **🕘 History** to restore any previous analysis
6. **Export** — Choose from 6 export formats and download or copy

---

## 🔒 Security & Privacy

- All processing happens **client-side** — your Figma token is only stored in `sessionStorage` and never sent to any server other than `api.figma.com`.
- Tracking plan history is saved to `localStorage` — stays on your machine.
- No telemetry, no accounts, no cloud.

---

## 📋 Changelog

See [CHANGELOG.md](./CHANGELOG.md) for full version history.

---

Built with ❤️ for Product Managers and Data Engineers.
