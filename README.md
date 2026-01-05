# Expense Manager Web App

**Category**: Web Frontend

A modern web-based expense tracking application with AI-powered categorization and spending insights.

## Features (Planned)
- Add/edit/delete expenses with categories
- AI-powered automatic expense categorization
- Natural language expense entry ("$50 at Starbucks yesterday")
- Spending pattern analysis and predictions
- Budget recommendations based on habits
- Export to CSV/PDF
- Multi-currency support

## Tech Stack
- React 18 + TypeScript + Vite
- Tailwind CSS for styling
- Cloudflare Workers AI for categorization
- D1/KV for data storage
- Recharts for spending visualizations

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
EMWA/
├── src/
│   ├── components/     # React components
│   ├── hooks/          # Custom hooks
│   ├── types/          # TypeScript types
│   └── services/       # API services
├── public/
└── package.json
```

## License

MIT
