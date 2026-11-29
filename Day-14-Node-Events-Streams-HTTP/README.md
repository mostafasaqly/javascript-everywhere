# Day 14 — Packages, Events, Streams & Your First HTTP Server

**Track 3 · Day 14** · TaskFlow API **v0.2** · Code: [`Code/Day 13 14 15 16- Node Js Nest Js`](../Code/Day%2013%2014%2015%2016-%20Node%20Js%20Nest%20Js) (`events.js`, `listerners.js`, `export.js`, `server-old.js`, `store.test.js`) · Book: Chapter 15

> Yesterday's CLI works. Today it learns to **announce** what it does (events), **export** big data without eating memory (streams), **serve** tasks over HTTP with no framework (so you feel what Express will remove), and **test** itself.

## What you build

```bash
$ node src/cli.js add Event demo
[event] created #7
$ node src/cli.js export tasks.csv
Exported to tasks.csv
$ curl http://localhost:3000/tasks/2
{"id":2,"title":"Build the task list", …}
$ npm test
# pass 3   # fail 0
```

## Lessons

| # | Lesson | By the end you can |
|---|---|---|
| 01 | npm packages | `npm install chalk`, read `package.json`/lockfile, add `.gitignore`. |
| 02 | Events | `EventEmitter`: `store.js` emits `task:created`; `listerners.js` reacts. |
| 03 | Streams | `Readable.from` + `pipeline` + `createWriteStream` → `tasks.csv`. |
| 04 | First HTTP server | `http.createServer`; `GET /tasks` as JSON; 404 for the rest. |
| 05 | Routing & JSON by hand | Split the URL; read a request body; answer `201`/`404`/`400`. |
| 06 | Config & scripts | `.env`, `config.js`, `npm run dev` (`--watch --env-file`). |
| 07 | Tests with `node:test` | Test the store against a **temp** data file. |

## Setup

```bash
npm install chalk
echo "node_modules\n.env\n*.csv" > .gitignore
```

`package.json` scripts:

```json
"start": "node --env-file=.env src/server.js",
"dev":   "node --watch --env-file=.env src/server.js",
"test":  "node --test"
```

`.env` (never committed): `PORT=3000`, `DATA_FILE=data/tasks.json`.

## Files added

```text
src/events.js        export const taskEvents = new EventEmitter()
src/listerners.js    taskEvents.on('task:created', …), on('task:removed', …)
src/export.js        exportCsv(tasks, file) using pipeline
src/server-old.js    the raw node:http server (kept as a "before" picture)
src/config.js        { port, dataFile } from process.env
src/store.test.js    node:test, temp data file
```

## Key ideas

- **Events decouple.** The store doesn't know who listens; add an email listener later without touching it.
- **Streams move data in chunks.** `pipeline` connects them and cleans up on error. Memory stays flat for any file size.
- **A raw HTTP server is just `(req, res)`.** You must write headers, status, JSON and routing yourself — that is the cost Express removes tomorrow.
- **Always send `Content-Type: application/json`** when you send JSON.
- **Tests must not touch real data.** Point `DATA_FILE` at a temp folder before importing the store.
- **`.env` holds per-machine values.** Read it in one `config.js`.

## Checkpoint v0.2

- [ ] `add` prints `[event] created #N`; `remove` prints `[event] removed #N`
- [ ] `export tasks.csv` writes a header + one line per task; titles with commas stay in **one** cell
- [ ] `GET /tasks` returns JSON; `GET /tasks/2` one task; `GET /tasks/99` a 404 JSON
- [ ] `POST /tasks` returns **201** and the new task
- [ ] `npm test` passes and leaves `data/tasks.json` untouched
- [ ] The `export` case in `cli.js` is fixed (see Day 13's known bug)

## Assignment

See [ASSIGNMENT.md](./ASSIGNMENT.md).
