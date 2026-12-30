# FileSure — Company Story

A responsive React dashboard that turns a fictional Indian company's synthetic annual filing records into a year-by-year business story.

## Important data note
The company, CIN, events and financial figures are fictional. This project is not connected to the Ministry of Corporate Affairs and must not be presented as an actual MCA record. The demo deliberately includes a conflicting FY 2023–24 profit summary to demonstrate transparent data-quality handling.

## Run locally
1. Install Node.js LTS: https://nodejs.org/
2. Open this folder in VS Code.
3. In the terminal run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL printed by Vite (usually http://localhost:5173).

## Build
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this folder to a public GitHub repository.
2. Sign in to Vercel and import the repository.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Deploy and test the public URL in a private/incognito browser window.

## Features
- Company overview and key metrics
- Revenue and profit trend chart
- Year-by-year filing timeline
- Data quality checks for missing values, profit reconciliation and conflicting summary/detail values
- JSON download of the original synthetic dataset
- Responsive desktop and mobile layout

## Data validation approach
The app preserves the source figures and flags a conflicting summary profit instead of silently overwriting it. The detailed statement value is used for the chart, with the discrepancy explained on the page. Filing-date gaps are described as observations, not legal conclusions.

## Before submission
- Test all sections on mobile and desktop.
- Test JSON download and inspect its contents.
- Test an empty/invalid input case if you add a file-upload feature.
- Export your actual, complete AI conversations as Markdown into `ai-chats/`. Do not fabricate or rewrite chat history.
- Record your own screen + face + voice demo. Explain the actual decisions and one genuine AI mistake/fix from your development process.
- Do not claim this synthetic dataset is official MCA data.
