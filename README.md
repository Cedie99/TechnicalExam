# Task Manager

A fullstack task management application built with **React + Vite** (frontend) and **Express + Node.js** (backend), with data persisted in **PostgreSQL** via Supabase and Prisma ORM.

## Features

- **Add tasks** with a title, optional description, priority level, and due date
- **Edit** task details (title, description, priority, due date) via a modal dialog
- **Toggle** tasks between Active and Inactive
- **Delete** tasks with a confirmation prompt
- **Search** tasks by title (debounced, 300 ms, case-insensitive)
- **Filter** by All / Active / Inactive — works in combination with search
- **Filter by Priority** — High / Medium / Low, combinable with status filter and search

## Tech Stack

| Layer      | Technology                              |
| ---------- | --------------------------------------- |
| Frontend   | React 18, Vite 5, TypeScript            |
| Backend    | Express 4, TypeScript, ts-node-dev      |
| Database   | PostgreSQL via Supabase + Prisma ORM    |
| Validation | Zod (server), HTML5 + custom (client)   |

## Project Structure

```
task-manager/
├── client/                   # React + Vite frontend
│   └── src/
│       ├── api/              # Typed API client (fetch wrapper)
│       ├── components/       # UI components
│       ├── hooks/            # useTasks — centralised state + data fetching
│       └── types/            # Shared TypeScript interfaces
└── server/                   # Express REST API
    ├── prisma/
    │   └── schema.prisma     # Database schema
    └── src/
        ├── controllers/      # Request / response handling
        ├── db/               # Prisma client singleton
        ├── middleware/        # Global error handler
        ├── routes/           # Route definitions
        ├── schemas/          # Zod validation schemas
        ├── services/         # Business logic + database queries
        └── types/            # Shared TypeScript interfaces
```

## API Reference

| Method   | Endpoint                  | Description                                   |
| -------- | ------------------------- | --------------------------------------------- |
| `GET`    | `/api/tasks`              | List tasks (supports search, status & priority filter) |
| `GET`    | `/api/tasks/stats`        | Task counts by status and priority            |
| `POST`   | `/api/tasks`              | Create a task                                 |
| `PUT`    | `/api/tasks/:id`          | Update title, description, priority, due date |
| `PATCH`  | `/api/tasks/:id/toggle`   | Toggle Active ↔ Inactive                      |
| `DELETE` | `/api/tasks/:id`          | Delete a task                                 |
| `GET`    | `/health`                 | Health check                                  |

**Query parameters for `GET /api/tasks`:**

| Param      | Values                            | Default |
| ---------- | --------------------------------- | ------- |
| `search`   | any string (matches task title)   | —       |
| `status`   | `all` \| `active` \| `inactive`   | `all`   |
| `priority` | `all` \| `high` \| `medium` \| `low` | `all` |

All responses follow a consistent envelope:

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "...", "details": ["field: message"] }
```

## Prerequisites

- **Node.js** v18 or later
- **npm** v9 or later
- **Git**
- A **Supabase** project (free tier is sufficient) — [supabase.com](https://supabase.com)

## Getting Started

### 1 — Clone the repository

```bash
git clone https://github.com/your-username/TechnicalExam.git
cd TechnicalExam
```

> Replace `your-username` with the actual GitHub username or organisation that owns the repo.

### 2 — Install dependencies

```bash
# From the project root
npm run install:all
```

This installs the root `concurrently` package, then all packages for both `server/` and `client/`. Running `npm install` inside `server/` also auto-runs `prisma generate` via the `postinstall` hook.

### 3 — Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **Project Settings → Database → Connection string → URI**
3. Copy the connection string — use the **Session mode** pooler URL on port `5432` for Prisma compatibility

### 4 — Configure environment variables

```bash
cp server/.env.example server/.env
```

Open `server/.env` and set your Supabase connection string:

```env
PORT=3001
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-[region].pooler.supabase.com:5432/postgres
```

### 5 — Push the schema to the database

```bash
cd server && npm run db:push
```

This applies the Prisma schema to your Supabase PostgreSQL database. Only needed once (or whenever the schema changes).

### 6 — Run in development

From the project root:

```bash
npm run dev
```

This starts both services concurrently:

| Service | URL                    |
| ------- | ---------------------- |
| API     | http://localhost:3001  |
| App     | http://localhost:5173  |

Vite proxies all `/api` requests to the Express server — no CORS configuration required during development.

### 7 — Run servers individually

```bash
# API server
cd server && npm run dev

# React dev server (separate terminal)
cd client && npm run dev
```

### 8 — Production build

```bash
npm run build
```

- Compiled server output → `server/dist/`
- Static client output → `client/dist/`

## Data Persistence

Data is stored in your Supabase PostgreSQL database. The schema is managed by Prisma — run `npm run db:push` inside `server/` to apply any schema changes.
