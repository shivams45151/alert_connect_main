# Alert Connect

This project is a React frontend powered by Vite, with a Node.js backend and Supabase-compatible alert storage.

## What was added

- `server/index.ts` - Node Express backend exposing `/api/alerts` endpoints
- `src/lib/api.ts` - frontend API helpers for fetching and mutating alerts
- `src/hooks/useAlerts.ts` - React Query hooks for alert data and mutations
- `vite.config.ts` proxy configured so `/api/*` calls route to `http://127.0.0.1:4000`
- `server/schema.sql` - Supabase-compatible alert table schema

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the backend server:
   ```bash
   npm run server
   ```

3. Run the frontend in a second terminal:
   ```bash
   npm run dev
   ```

The frontend can call the backend at `/api/alerts` via the Vite proxy.

## Supabase setup

Set the following environment variables before starting the server:

- `SUPABASE_URL`
- `SUPABASE_KEY`

If those values are not provided, the backend will fall back to the in-memory mock alert data.

## Build

Build the frontend with:

```bash
npm run build
```
