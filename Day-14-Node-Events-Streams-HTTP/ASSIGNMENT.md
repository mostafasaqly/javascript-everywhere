# Day 14 Assignment — Streams, Routes and Honest CSV

**Starts from:** TaskFlow API v0.2 · **⏱ Budget:** 7–8 hours over 6 days · **Format:** [`tools/ASSIGNMENT-FORMAT.md`](../tools/ASSIGNMENT-FORMAT.md)

Problems 1–3 are standalone modules in `day-14-problems/`; run them with `node`. Write `APPROACH.md` before each.

---

## Warm-up — Predict, then run (30 min)

1. `const e = new EventEmitter(); e.emit("x"); console.log("done")` — what prints? What if there was an `"error"` event with no listener?
2. `emitter.on("a", () => console.log(1)); emitter.on("a", () => console.log(2)); emitter.emit("a")` — order?
3. `"a,b\nc".split("\n")` and `"a\n".split("\n")` — lengths?
4. A request body arrives in 3 chunks. `for await (const chunk of req)` gives `Buffer`s. What does `text += chunk` do to a multi-byte character split between chunks?
5. `res.end(JSON.stringify(x))` without `writeHead` — what is the `Content-Type`?
6. `new URL("/tasks?x=1", "http://a").pathname` — value?

---

## Problem 1 — Honest CSV

🟢 **Easy** · strings, escaping

### Description
`export.js` writes `${id},${title},${status}`. A title like `Say "hi", world` breaks the file. Write the real thing.

### Signature
```js
export function toCsv(rows) // rows: { id, title, status }[]  →  string
```

### Rules
- First line `id,title,status`, then one line per row, **every line ends with `\n`**.
- A cell containing `,` `"` newline or carriage return is wrapped in `"…"`, with each inner `"` doubled.
- `null`/`undefined` cells are empty.

### Examples
```js
toCsv([
  { id: 1, title: 'Say "hi", world', status: "todo" },
  { id: 2, title: "a\nb", status: "done" },
  { id: 3, title: "plain", status: "todo" },
])
// "id,title,status\n1,\"Say \"\"hi\"\", world\",todo\n2,\"a\nb\",done\n3,plain,todo\n"
```
Also: `toCsv([])` → `"id,title,status\n"`. A title that is exactly `"` becomes `""""` ← **trap**.

### Constraints
- No packages. Prove with a round trip: write your CSV to a file and open it in a spreadsheet — screenshot the correct cells.

<details><summary>💡 Hint 1</summary>Escape first (`"` → `""`), then wrap — never the other way round.</details>

**✅ Deliverable:** `problem-1/toCsv.js`, `check.js`, 1 screenshot of the spreadsheet.

---

## Problem 2 — Lines From Chunks

🟡 **Medium** · async generators, boundaries

### Description
A stream delivers text in arbitrary chunks. Lines can be cut in the middle. Write a generator that yields **whole lines**.

### Signature
```js
export async function* readLines(chunks) // chunks: AsyncIterable<string> | Iterable<string>
```

### Rules
- Lines end with `\n` or `\r\n`; the terminator is **not** part of the line.
- A final line without a terminator is still yielded.
- A trailing `\n` does **not** produce an extra empty line at the end. Empty lines *inside* the text are yielded as `""`.

### Examples
| Chunks | Lines yielded |
|---|---|
| `["a\nb", "c\nd\n"]` | `["a","bc","d"]` ← **trap**: `b` and `c` were one line |
| `["ab\r", "\ncd"]` | `["ab","cd"]` ← `\r\n` split across chunks |
| `["x\n\ny"]` | `["x","","y"]` |
| `["\n"]` | `[""]` |
| `[]` | `[]` |

### Constraints
- Keep only the **unfinished tail** in memory, not the whole input.
- Use it with `readline`-free code: `for await (const line of readLines(createReadStream(f, "utf8")))`.

<details><summary>💡 Hint 1</summary>Keep a `buffer`. After each chunk: split, keep the **last** piece as the new buffer, yield the rest.</details>

**✅ Deliverable:** `problem-2/readLines.js`, `check.js` (the five rows), 1 screenshot.

---

## Problem 3 — Route Matcher

🟡 **Medium** · parsing, precedence

### Description
`server-old.js` routes with `if` chains. Write a tiny table-driven router.

### Signature
```js
export function matchRoute(routes, method, path)
// routes: { method, path, handler }[]   path patterns like "/tasks/:id"
// → { handler, params } | { status: 404 } | { status: 405 }
```

### Rules
- Ignore the query string (`?…`) and empty segments (a trailing `/`).
- `:name` captures one segment, **URL-decoded**.
- When several routes match, the one with **more literal segments wins**, regardless of table order.
- Path matches but not the method → `405`; nothing matches → `404`.

### Examples (routes: `GET /tasks`→list, `POST /tasks`→create, `GET /tasks/:id`→get, `GET /tasks/export`→export, `DELETE /tasks/:id`→remove)
| Request | Result |
|---|---|
| `GET /tasks` | `{ handler:"list", params:{} }` |
| `GET /tasks/7` | `{ handler:"get", params:{id:"7"} }` |
| `GET /tasks/export` | `{ handler:"export", params:{} }` ← **trap**: not `get` with `id:"export"` |
| `DELETE /tasks/export` | `{ handler:"remove", params:{id:"export"} }` |
| `PUT /tasks/7` | `{ status: 405 }` |
| `DELETE /tasks` | `{ status: 405 }` |
| `GET /nope` | `{ status: 404 }` |
| `GET /tasks/?status=done` | `{ handler:"list", params:{} }` |
| `GET /tasks/a%20b` | `{ handler:"get", params:{id:"a b"} }` |

### Constraints
- Pure function; no `http` import. No regex-built-from-user-input surprises (escape literals).

<details><summary>💡 Hint 1</summary>Collect all **candidates** for the path first; then pick by method; then by number of literal segments.</details>

**✅ Deliverable:** `problem-3/matchRoute.js`, `check.js`, 1 screenshot.

---

## Problem 4 — Extend the Project: CSV Endpoint, Events, Tests

🟠 **Medium+** · extends the README's project

### Description
Use your three modules in the real project.

### Behaviour
1. `GET /tasks.csv` streams the CSV (Problem 1) with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="tasks.csv"`. It must use a stream (`pipeline`), not build one giant string for the response.
2. `GET /tasks?status=done` filters; unknown status → `400` with `{ "error": "…" }`.
3. The raw server uses `matchRoute`; a wrong method returns **405** with an `Allow` header listing the allowed methods for that path.
4. A listener counts events: `GET /stats` returns `{ created: n, removed: n }` since start, updated by `task:created` / `task:removed` events (not by counting in the controller).
5. Tests (`node --test`): at least six covering `/tasks`, `/tasks/:id`, 404, 405, CSV headers, and `/stats` after creating a task. Each test uses a temp `DATA_FILE`.

### Constraints
- `npm test` must not modify `data/tasks.json` (prove it with `git status`).
- No new packages except `chalk` from the lessons.

<details><summary>💡 Hint 1</summary>Import the server inside `before()` **after** setting `process.env.DATA_FILE`; `config.js` reads the environment when first loaded.</details>
<details><summary>💡 Hint 2</summary>`pipeline(Readable.from(rows), res)` ends the response for you.</details>

**✅ Deliverable:** the updated server + tests, a screenshot of `npm test`, a screenshot of `curl -i localhost:3000/tasks.csv`.

---

## Ship it (45 min)

- `NOTES.md`: (1) Why does a stream beat a giant string for 1 million rows? (2) What is the difference between an event and a function call? (3) Why does `405` need an `Allow` header? (4) What did Express need to hide for you?
- One PR from `feature/day-14`; one LinkedIn post: *"I wrote an HTTP server with no framework — here is what Express saves you."*

## Bonus (optional)

- **B1** — `POST /tasks` reads the body with a size limit (413 above 10 KB).
- **B2** — Graceful shutdown on `SIGINT` (finish in-flight requests).
- **B3** — Compress the CSV with `zlib.createGzip()` in the pipeline.
- **B4** — Import a CSV back with `readLines` (quoted cells included).
