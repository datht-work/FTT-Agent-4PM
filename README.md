# FTT-Agent (Figma-to-Tracking)

FTT-Agent is an AI-powered tool designed to automate the generation of standardized event tracking documentation directly from Figma designs. It bridges the gap between Design and Data/Engineering teams by analyzing Figma layers and providing production-ready tracking specifications.

## 🚀 Key Features

- **Automated Detection**: Heuristic analysis of Figma layers to identify interactive elements (buttons, inputs, toggles, etc.).
- **Smart Naming**: Generates standardized, readable `Object Action` event names automatically (e.g., `Submit Clicked`).
- **Contextual Properties**: Suggests relevant event properties based on the element type and screen context.
- **Audit & Edit**: A powerful interface to review, modify, and prioritize detected events before export.
- **Markdown Export**: Generates "Single Source of Truth" documentation compatible with Confluence and Notion.
- **Demo Mode**: Test the entire workflow instantly with high-fidelity pre-loaded data.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: Vanilla CSS with a Custom Design System (Glassmorphism, Dark Mode)
- **Figma Integration**: [Figma REST API](https://www.figma.com/developers/api)

## 💡 Value Proposition: Why FTT-Agent?

Creating a tracking plan is historically one of the most tedious tasks for Product Managers and Data Analysts. Here is how FTT-Agent compares:

### 1. The Manual Way (Spreadsheets)
- **Process**: Clicking through every Figma screen, manually typing event names, and guessing properties in Google Sheets.
- **Cost**: Your sanity + Hours of manual labor per feature.
- **Result**: High human error, typos, and inconsistent naming conventions.

### 2. Existing Market Tools
- **[Seal Data](https://getseal.co/)**: A Figma plugin. While good, the free tier limits you to 10 events/page. Pro plans cost **$30 - $60/month**.
- **[Avo](https://www.avo.app/) / Glazed**: Powerful but heavily enterprise-focused. Team plans can easily cost hundreds of dollars monthly and have a steep learning curve.
- **Result**: You pay premium subscription fees for tools that still require significant manual mapping and input.

### 3. FTT-Agent (This Tool)
- **Process**: Paste a Figma URL. The AI heuristic engine scans layers and generates a complete, standardized event taxonomy in seconds.
- **Cost**: **$0 (100% Free & Open Source)**. Run it locally.
- **Result**: Instantaneous, unlimited, and privacy-friendly.

## 🏁 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- A Figma [Personal Access Token (PAT)](https://help.figma.com/hc/en-us/articles/8085703771159-Manage-personal-access-tokens) (optional if using Demo Mode)

### Installation

1. Clone the repository (or navigate to the project directory)
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📸 Screenshots

> **Note**: Add your actual product screenshots to the `public/screenshots/` folder to display them here.

### 1. Configuration & Input
![Input Screen](/screenshots/input-screen.png)
*Paste your Figma link and Token to get started instantly.*

### 2. Auto-Detection & Analysis
![Analyzing View](/screenshots/analyzing-view.png)
*FTT-Agent heuristically detects interactive elements and context.*

### 3. Audit & Export
![Audit Table](/screenshots/audit-table.png)
*Review detected properties, rename events, and export to Markdown.*

## 📖 How to Use

1. **Input**: Paste a Figma URL (File, Frame, or Prototype) and your Personal Access Token.
2. **Analyze**: Click "Analyze" or use the **"Try with Demo Data"** button to see it in action.
3. **Audit**: Review the detected events in the table. 
   - **Edit**: Click an event name to rename it.
   - **Expand**: View and verify suggested properties.
   - **Prioritize**: Set P0/P1/P2 levels.
4. **Export**: Click "Export Markdown" to generate and download your documentation.

## 🔒 Security

All processing happens on the client side. Your Figma Personal Access Token is only stored in the browser's `sessionStorage` and is never sent to any external server other than Figma's official API.

---

Built with ❤️ for Product Managers and Data Engineers.
