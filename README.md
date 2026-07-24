# Support Ticket Management System

Core full-stack app: Express + MongoDB API and a Next.js web UI for creating, listing, updating, commenting on, searching, and transitioning support tickets.

## Prerequisites

Install these before you start:

- **Node.js** 20+ (LTS recommended) and **npm**
- **Docker** and **Docker Compose**, or a local MongoDB on port **27017**

No cloud accounts or API keys are required for Core.

## Repository layout

```
apps/api   # Express API (plain JavaScript) — owns MongoDB access
apps/web   # Next.js UI (TypeScript + Tailwind)
database/  # Seed script and related DB artifacts
```

The assignment template shows root `src/` and `tests/` folders. This repo uses **`apps/api` and `apps/web` instead** because Core is a full-stack monorepo: the API and the Next app are separate packages with their own dependencies, scripts, and (for the API) tests. That still matches the intent of a clear frontend/backend split; each app keeps its own `src/` (and the API has `apps/api/tests/`).

## Environment setup

### API (`apps/api`)

```bash
cp apps/api/.env.example apps/api/.env
```

Defaults:

| Variable       | Purpose                                      | Example                                      |
|----------------|----------------------------------------------|----------------------------------------------|
| `PORT`         | API listen port                              | `4000`                                       |
| `MONGODB_URI`  | Mongo connection string                     | `mongodb://127.0.0.1:27017/support-tickets`  |
| `CORS_ORIGIN`  | Allowed browser origin (Next.js dev server)  | `http://localhost:3000`                      |

### Web (`apps/web`)

```bash
cp apps/web/.env.example apps/web/.env.local
```

| Variable               | Purpose                         | Example                   |
|------------------------|---------------------------------|---------------------------|
| `NEXT_PUBLIC_API_URL`  | API base URL used by the web app | `http://localhost:4000`  |

Do not commit real `.env` / `.env.local` files. Only `.env.example` files belong in the repo.

## Start MongoDB

Any MongoDB listening on **27017** works with the default `MONGODB_URI`. Two common options:

### Option A — Docker Compose (recommended)

From the repo root:

```bash
docker compose up -d
```

This starts MongoDB 7 on port **27017** with a named volume (`mongo_data`) so data survives container restarts.

Check it is up:

```bash
docker compose ps
```

Stop (keeps the volume):

```bash
docker compose down
```

### Option B — Local MongoDB

If you already have MongoDB installed locally and running on port **27017**, you can skip Compose. Point `MONGODB_URI` at it (the `.env.example` default already does):

```text
mongodb://127.0.0.1:27017/support-tickets
```
## Install dependencies

```bash
cd apps/api && npm install
cd ../web && npm install
```

## Seed sample data

With Mongo running and `apps/api/.env` in place:

```bash
cd apps/api
npm run seed
```

This upserts seeded users, sample tickets (all statuses/priorities), and some comments. Safe to run more than once.

## Run the apps

Use two terminals.

**API** (http://localhost:4000):

```bash
cd apps/api
npm run dev
```

(`npm start` also works without file watching.)

**Web** (http://localhost:3000):

```bash
cd apps/web
npm run dev
```

Open http://localhost:3000. The UI talks to the API via `NEXT_PUBLIC_API_URL`.

Quick API health check:

```bash
curl http://localhost:4000/health
```

## Run tests

API status-transition integration tests (in-memory Mongo; does not need Compose):

```bash
cd apps/api
npm test
```

These cover the full 5×5 status matrix against the production allow-list, plus malformed status (`400`) and unknown ticket id (`404`).

## Typical first-time path

```bash
# 1. Mongo
docker compose up -d

# 2. Env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 3. Install
cd apps/api && npm install
cd ../web && npm install

# 4. Seed
cd ../api && npm run seed

# 5. Run — two terminals (each `npm run dev` blocks)

# Terminal 1 — API (http://localhost:4000)
cd apps/api
npm run dev

# Terminal 2 — Web (http://localhost:3000)
cd apps/web
npm run dev
```

Then open http://localhost:3000.
