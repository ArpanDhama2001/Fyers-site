# AGENTS.md — Fyers Web

## Project Overview

Full-stack Fyers trading app with a **React + Vite** frontend and a **Node.js + Express + MongoDB** backend, orchestrated with Docker Compose.

- **Frontend:** React 19, Vite 6, Tailwind CSS 4, ESLint 9 (flat config)
- **Backend:** Express 4, Mongoose 8, node-cron
- **Frontend module system:** ES modules (`import`/`export`)
- **Backend module system:** CommonJS (`require`/`module.exports`)
- **No TypeScript** is used in this project.

---

## Build & Development Commands

### Run everything (Docker Compose)
```bash
# From project root
docker compose up -d --build          # Start all services in background
docker compose down                   # Stop all services
docker compose up -d --build          # Rebuild and restart
```

### Frontend only (`/frontend/`)
```bash
npm run dev                           # Start Vite dev server on :5173
npm run build                       # Production build to `dist/`
npm run lint                        # Run ESLint (flat config, no --ext)
npm run preview                     # Preview production build locally
```

### Backend only (`/backend/`)
```bash
npm run dev                         # Start with `node --watch src/index.js`
node src/index.js                   # Run without file watch
```

---

## Testing

**No testing framework is currently installed.** There are no `*.test.*`, `*.spec.*`, or `jest`/`vitest` files in the project. Neither `package.json` contains test scripts or dependencies.

If adding tests later, prefer **Vitest** (already in the Vite ecosystem). Add a test script to `frontend/package.json`:
```json
"test": "vitest run",
"test:watch": "vitest",
"test:ui": "vitest --ui"
```
Run a single test file:
```bash
npx vitest run src/components/MyComponent.test.jsx
```

For the backend, use **Jest** or **Mocha** with `supertest` for HTTP assertions. Add a `test` script to `backend/package.json`:
```json
"test": "jest"
```
Run a single test file:
```bash
npx jest src/controllers/accessToken.test.js
```

---

## Code Style Guidelines

### Frontend (React / Vite)

- **Imports:** ES modules only. Use named imports for React hooks (`import { useEffect, useState } from "react"`). Use relative paths for local files (`import MarketData from "./components/MarketData"`). Avoid barrel file imports in the frontend (backend uses them heavily).
- **Components:** PascalCase filenames (`SetAccessToken.jsx`, `MarketData.jsx`). Default exports for page/components. Named exports for utilities.
- **Utilities:** camelCase filenames (`tokenManager.js`, `remainingTime.js`). Named exports (`export const foo = ...`).
- **Formatting:** Use semicolons. Use 2-space indentation. Double quotes for strings. JSX uses inline Tailwind classes heavily — keep them readable and grouped logically.
- **Error handling:** Use `try/catch` for async operations. Prefer `console.error` for dev errors. Avoid `alert()` for production flows; use UI state instead. Propagate errors upward with `throw err` in API wrappers so callers can handle them.
- **State & effects:** Use `useCallback` for memoized fetch functions. Use `useEffect` with dependency arrays. Guard effects with early returns when dependencies are missing (`if (!props.accessToken) return;`).
- **Vite config:** The frontend builds to `dist/` with `base: "/fyers-client"`.

### Backend (Express / Node.js)

- **Imports:** CommonJS only (`const express = require("express")`). Every folder has an `index.js` barrel file that aggregates exports.
- **Filenames:** camelCase for logic files (`optionsData.js`, `accessToken.js`). kebab-case is acceptable for route/controller files (`info-controller.js`).
- **Naming:** camelCase for variables and functions (`saveTokens`, `getDelayedData`). PascalCase for exported aggregates in barrel files (`OptionsData`, `TokensRepo`).
- **Formatting:** Semicolons required. 2-space indentation. Double quotes for strings.
- **Error handling:** Controllers wrap logic in `try/catch` and return early for validation failures (`return res.status(400).json(...)`). Controllers return structured JSON with HTTP status codes. Use `http-status-codes` package where available. Repositories throw custom errors with `error.status` and `error.message`.
- **Cron jobs:** Silently skip expected "no data" errors. Log unexpected errors with `console.error`. Always check preconditions before running scheduled tasks (e.g., verify a token exists before calling an external API).
- **External APIs:** All Fyers API calls live in `src/api/`. Keep API wrappers thin and throw errors back to the caller. Business logic belongs in `src/repository/` or `src/controllers/`.

### General

- **No Prettier** is configured. Follow the existing 2-space / semicolon / double-quote style manually.
- **No strict type system** — use JSDoc comments for function signatures in the backend where helpful.
- **Environment variables:** Backend uses `dotenv` with `path.resolve(__dirname, "../../.env")`. Frontend uses hardcoded config in `src/utils/enums.js`.
- **Hardcoded secrets:** App ID, secret keys, and access tokens are stored in `frontend/src/utils/enums.js` and `backend/src/utils/enums.js`. Do not add new secrets to source files; use `.env` files and the existing config modules instead.

---

## Docker & Logging

Services run in detached mode. Logs are written to files instead of the terminal:
```bash
tail -f logs/backend/backend.log
tail -f logs/frontend/frontend.log
cat logs/mongo/mongo.log
```
View service logs via Docker:
```bash
docker logs -f fyers-backend
docker logs -f fyers-frontend
```
MongoDB data is persisted to `backend/mongo-data/` via a bind mount. Do not commit `mongo-data/` or `logs/` to Git. Both directories are ignored in `.gitignore`.

---

## Architecture Notes

- **Backend layers:** `routes/` → `controllers/` → `api/` (external) or `repository/` (DB) → `models/` (Mongoose schemas).
- **Frontend layers:** `src/components/` → `src/api/` (services) → `src/utils/` (helpers).
- **Mongoose:** Models use PascalCase filenames (`tokens.js`, `optionsData.js`) and export Mongoose models. The repository layer handles all DB interactions; controllers do not import models directly.
- **Cron schedules:** `* 9-15 * * 1-5` runs periodic data collection every minute during market hours. `0 */5 * * *` refreshes the access token. Both are in `backend/src/index.js`.
- **CORS:** Enabled globally on the Express app with `app.use(cors())` for frontend communication.
- **Frontend entry:** `index.html` → `src/main.jsx` → `src/App.jsx`. Vite config is in `frontend/vite.config.js` with React plugin and Tailwind plugin.
- **Backend entry:** `src/index.js` sets up Express, connects MongoDB, registers cron jobs, and mounts `apiRoutes` under `/api`.

---

## Environment Variables

- Backend `.env` is at `/backend/.env` and loaded via `dotenv` in `src/config/server-config.js`.
- Frontend config is hardcoded in `src/utils/enums.js` (app ID, redirect URL, API endpoints).
- Do **not** add new secrets to source files. Use the backend `.env` for server-side secrets and the existing enums module for frontend config.
- The `.env` file is already ignored in `.gitignore`.

---

## Git & Commits

- **Do not commit:** `node_modules/`, `dist/`, `logs/`, `mongo-data/`, `.env` files.
- Use conventional commit messages if possible: `feat:`, `fix:`, `refactor:`, `docs:`.
- Keep changes minimal and focused on one concern per commit.
