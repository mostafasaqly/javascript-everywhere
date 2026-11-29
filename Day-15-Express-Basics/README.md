# Day 15 — Express.js: Routes, Middleware, Structure

**Track 3 · Day 15** · TaskFlow API **v0.3** · Code: [`Code/Day 13 14 15 16- Node Js Nest Js`](../Code/Day%2013%2014%2015%2016-%20Node%20Js%20Nest%20Js) (`src/app.js`, `routes/`, `controllers/`, `middleware/logger.js`) · Book: Chapter 15

> Yesterday's raw server worked, and every route cost a page of code. Express turns HTTP into small functions in a pipeline. Today you replace the hand-made server, split it into routes → controllers → store, and add the second resource, projects.

## What you build

```bash
$ npm run dev
API running on http://localhost:3000
$ curl localhost:3000/health
{"status":"ok"}
GET /api/tasks 200 4ms          # one log line per request
POST /api/tasks 201 6ms
```

## Lessons

| # | Lesson | By the end you can |
|---|---|---|
| 01 | Why Express? | Install Express; build `app.js` (the app) and `server.js` (listening). |
| 02 | Routes & parameters | `GET /api/tasks`, `GET /api/tasks/:id`; params are strings. |
| 03 | Middleware | Write `logger`; use `express.json()`; explain why `next()` and order matter. |
| 04 | Full CRUD | `POST` (201), `PATCH`, `DELETE` (204) with the right status codes. |
| 05 | Router modules | `Router()` in `routes/tasks.js`; mount once with `app.use('/api/tasks', …)`. |
| 06 | Controllers | `listTasks`, `getTask`, `createTask`, `patchTask`, `deleteTask` in `controllers/tasks.js`. |
| 07 | Projects | `GET /api/projects` and the nested `GET /api/projects/:id/tasks`. |

## Setup

```bash
npm install express
```

## Files

```text
src/
├── app.js                  express(), middleware, routers
├── server.js               app.listen(config.port)
├── middleware/logger.js
├── routes/tasks.js         one line per endpoint
├── routes/projects.js
├── controllers/tasks.js
├── controllers/projects.js
└── store.js                + readProjects()
data/projects.json
```

## The API

| Method & URL | Does | Success |
|---|---|---|
| `GET /health` | liveness | `200 {"status":"ok"}` |
| `GET /api/tasks` | list; `status`, `q`, `projectId`, `sort`, `order`, `page`, `limit` | `200` + `X-Total-Count` |
| `GET /api/tasks/:id` | one task | `200` / `404` |
| `POST /api/tasks` | create | `201` |
| `PATCH /api/tasks/:id` | change some fields | `200` / `404` |
| `DELETE /api/tasks/:id` | remove | `204` (no body) / `404` |
| `GET /api/projects` | list projects | `200` |
| `GET /api/projects/:id/tasks` | tasks of one project | `200` / `404` |

## Key ideas

- **Middleware is a chain.** `(req, res, next)`; forget `next()` and the request hangs. `express.json()` must come **before** the routes that read `req.body`.
- **`req.params` and `req.query` are strings.** `Number("abc")` is `NaN`, which matches nothing — validate it (Day 16).
- **A route file reads like a table of contents;** controllers decide; the store touches data.
- **Split `app` from `server`** so tests can `app.listen(0)` without a fixed port.
- **`201` + the new object** for create; **`204` + no body** for delete.
- **Headers the browser needs:** `X-Total-Count` must be listed in CORS `exposedHeaders` or JavaScript can't read it.

## Checkpoint v0.3

- [ ] `npm run dev` starts Express; saving a file restarts it
- [ ] All five task endpoints work with `curl`
- [ ] `/api/projects/1/tasks` returns that project's tasks; `/api/projects/9/tasks` is a 404
- [ ] Every request prints a log line
- [ ] Routes, controllers and store are separate files
- [ ] The React app (Day 11) can list tasks from `http://localhost:3000/api` once CORS is on

## Assignment

See [ASSIGNMENT.md](./ASSIGNMENT.md).
