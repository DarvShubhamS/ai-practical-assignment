# Database setup notes

Local Mongo for the Support Ticket Core app. Full first-time runbook: root `README.md`. This file stays next to the seed script.

## MongoDB options

### Docker Compose (recommended)

From repo root:

```bash
docker compose up -d
docker compose ps
```

- Image: `mongo:7`
- Port: **27017**
- Volume: `mongo_data` — data survives `docker compose down` (use `docker compose down -v` only if you intend to wipe)

Stop without deleting data:

```bash
docker compose down
```

### Local MongoDB

Any Mongo listening on `27017` works. Point `MONGODB_URI` at it (default in `apps/api/.env.example` already does).

## Connection string

In `apps/api/.env` (copy from `.env.example`):

```text
MONGODB_URI=mongodb://127.0.0.1:27017/support-tickets
```

Never commit real `.env` files. Only `.env.example` belongs in git.

## Seed

Idempotent seed at `database/seed.js`. From `apps/api`:

```bash
npm run seed
```

What it does:

- Upserts **4 users** by email
- Upserts **~12 tickets** by title (all statuses and priorities; some unassigned)
- Upserts sample **comments** by `(ticketId, message)`

Safe to re-run — should not create duplicates for those natural keys. It **will** reset seeded ticket fields (including status) to the seed values for matching titles, so don’t rely on seed titles for long-lived manual demo edits.

## Schema / migrations

No migration runner. Mongoose schemas in `apps/api/src/models/` define collections. Indexes:

- User: unique `email`
- Ticket: `status`
- Comment: `ticketId`

Keyword search uses case-insensitive regex on `title` / `description` (no text index) — fine at seed scale.

## Persistence check

1. Seed or create tickets via the UI/API  
2. Stop API (`Ctrl+C`); optionally `docker compose down` (keep volume)  
3. Start Mongo + API again  
4. Prior tickets/comments should still be present  

Documented Compose volume is what makes restart survival work for local Core.
