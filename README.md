# TillMate (React + Vite + Express)
Browser (React) -> Express server -> Loyverse API. The token stays on the server.

Setup: Node 20.6+, copy `.env.example` to `.env` with your token, `npm install`.
- Development: `npm run dev` (server on :3000, Vite on http://localhost:5173)
- Production: `npm start` (builds, then serves everything on http://localhost:3000)
- `npm run typecheck` checks the types.

Structure
- src/server: unchanged API layer (app.ts, loyverse.ts, http.ts, routes/)
- src/web/core: api.ts, hooks.ts, store.tsx, toast.tsx, ui.tsx, format.ts, ResourceTable.tsx
- src/web/backoffice: nav.ts, Layout.tsx, Pages.tsx, Items.tsx, Reports.tsx, reportDefs.ts, Employees.tsx
- src/web/pos: Layout.tsx, Sales.tsx, Receipts.tsx, Shift.tsx, PosItems.tsx, Settings.tsx
- src/web/App.tsx (routes), main.tsx

Charge creates a real Loyverse receipt. Test with a dummy item.
