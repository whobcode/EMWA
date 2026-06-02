# Expense Manager Web App (EMWA)

Track expenses with automatic AI categorization, backed by Cloudflare D1 and Workers AI.
TypeScript + Hono Worker; static UI served from the assets binding; doughnut chart of spend by category.

## Features
- Add/list/delete expenses stored in Cloudflare D1
- AI auto-categorization of each expense (Llama 3.1 on Workers AI), or pick a category manually
- "✨ suggest" button to preview the AI category before saving
- Spend total + by-category breakdown chart (Chart.js)

## Setup
```bash
npm install
npm run setup     # creates the D1 database, writes its id into wrangler.jsonc, applies schema.sql
npm run dev
```

## Deploy
```bash
npm run deploy
```

## API
- `GET    /api/expenses`            list
- `POST   /api/expenses`            { description, amount, category?, spent_on? } (AI-categorized if no category)
- `DELETE /api/expenses/:id`        delete
- `GET    /api/summary`             totals by category
- `POST   /api/categorize`          { description } → suggested category

## Stack
Cloudflare Workers · Hono · D1 · Workers AI · Chart.js
