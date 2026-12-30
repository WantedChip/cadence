# Cadence

Keyboard-friendly Kanban task board with drag-and-drop columns, color-coded priority labels, due dates, custom tags, and instant search filtering. All board state is persisted client-side in `localStorage`.

## Prerequisites

- Node.js 22+
- npm

## Development

```bash
npm install
npm run dev
```

The dev server starts on [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — build production assets to `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — run TypeScript type checking (`tsc --noEmit`)
- `npm run clean` — remove `dist/`

## Deploy to Cloudflare

This project is configured for Cloudflare Workers Static Assets via [`wrangler.jsonc`](wrangler.jsonc).

```bash
wrangler deploy
```
