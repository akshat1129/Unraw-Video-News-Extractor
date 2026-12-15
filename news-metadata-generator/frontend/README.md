# UNRAW Frontend

React + Vite + Tailwind CSS client for UNRAW. See the [main README](../../README.md) for the full project overview.

## Setup

```bash
cp .env.example .env    # set VITE_API_URL to the ngrok URL printed by the Colab backend
npm install
npm run dev             # http://localhost:5173
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Layout

- `src/App.jsx`: view state machine (idle → uploading → processing → complete → dashboard)
- `src/components/`: upload panel, upload/processing progress, video player, scene tables, history modal
- `src/utils/`: client-side PDF and JSON export
