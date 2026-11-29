# Day 15 Assignment — Paging, Sorting, Limiting

**Starts from:** TaskFlow API v0.3 · **⏱ Budget:** 7–8 hours over 6 days · **Format:** [`tools/ASSIGNMENT-FORMAT.md`](../tools/ASSIGNMENT-FORMAT.md)

Problems 1–3 are pure modules in `day-15-problems/` (no Express); then Problem 4 plugs them into the API. `APPROACH.md` first, always.

---

## Warm-up — Predict, then run (30 min)

1. `app.get("/a", (req, res) => { res.json(1); res.json(2) })` — what does the client get? What does the server log?
2. `app.use(express.json())` is placed *after* `app.use("/api/tasks", router)`. What is `req.body` in a POST handler?
3. A middleware calls `res.status(401).json(...)` **and** `next()`. What goes wrong?
4. `GET /api/tasks/3?x=1` — `req.params`, `req.query`?
5. `router.get("/:id")` is declared **before** `router.get("/export")`. What does `/export` hit?
6. `res.status(204).json({ ok: true })` — what does the client receive?

---

## Problem 1 — Paginate

🟢 **Easy** · clamping, edge cases

### Description
`listTasks` slices pages with `Number(page) || 1`. Write the careful version.

### Signature
```js
export function paginate(items, page, limit)
// → { items, total, page, pages }
```

### Rules
- `limit`: a number between 1 and **100**; default **10** when missing, `0` or not a number.
- `pages = max(1, ceil(total / limit))`.
- `page`: rounded **down** to a whole number, at least 1, **at most `pages`** (a page past the end returns the last page); anything not a number → 1.
- `total` is the length **before** paging.

### Examples (`items = [1,2,3,4,5,6,7]`)
| `page`, `limit` | Result |
|---|---|
| `1, 3` | `{ items:[1,2,3], total:7, page:1, pages:3 }` |
| `3, 3` | `{ items:[7], total:7, page:3, pages:3 }` |
| `9, 3` | `{ items:[7], page:3, pages:3, total:7 }` ← **trap**: past the end |
| `0, 3` | page `1` |
| `"abc", 3` | page `1` |
| `2, undefined` | all 7 items, `page:1`, `pages:1` (limit 10) |
| `1, 500` | all 7 items (limit capped at 100) |
| `1, 0` | all 7 items |
| `2.7, 3` | `{ items:[4,5,6], page:2, pages:3, total:7 }` |
| `-1, 3` | page `1` |
| `[]` with `1, 5` | `{ items:[], total:0, page:1, pages:1 }` |

### Constraints
- Pure; does not mutate `items`.
- Prove every row with `assert.deepEqual`.

<details><summary>💡 Hint 1</summary>Clamp `limit` first — `pages` depends on it. Clamp `page` last.</details>

**✅ Deliverable:** `problem-1/paginate.js`, `check.js`, 1 screenshot.

---

## Problem 2 — Safe Sort

🟡 **Medium** · whitelists, comparators, stability

### Description
`a[sort] > b[sort]` lets anyone sort by *any* property (`?sort=password`) and mishandles missing values. Write a safe sort.

### Signature
```js
export function sortTasks(tasks, sort, order) // → new array
```

### Rules
- Allowed fields: `id`, `title`, `dueDate`, `status`. Anything else → sort by `id`.
- `order` is `"desc"` or anything else (= ascending).
- Strings compare **case-insensitively**; numbers numerically.
- Tasks with the field **missing** go **last in both directions**.
- Ties are always broken by **`id` ascending**, even in `desc`.
- The input array is **not** modified.

### Examples
Data: `1 "b task" due 2026-11-10 todo · 2 "A task" (no due) done · 3 "c task" due 2026-11-02 todo · 4 "a task" due 2026-11-10 done`

| `sort`, `order` | ids |
|---|---|
| `undefined, undefined` | `1,2,3,4` |
| `title, asc` | `2,4,1,3` ← `A task` and `a task` tie → by id |
| `title, desc` | `3,1,2,4` ← **trap**: the tied pair keeps ascending ids |
| `dueDate, asc` | `3,1,4,2` |
| `dueDate, desc` | `1,4,3,2` ← task 2 (no date) still last |
| `status, asc` | `2,4,1,3` |
| `password, up` | `1,2,3,4` |

### Constraints
- No `eval`, no dynamic property from the user without the whitelist check.
- Prove the input array is unchanged after sorting.

<details><summary>💡 Hint 1</summary>Handle "missing" **before** applying `dir`, otherwise `desc` flips it to the front.</details>

**✅ Deliverable:** `problem-2/sortTasks.js`, `check.js`, 1 screenshot.

---

## Problem 3 — Rate Limiter

🟡 **Medium** · closures, time, injected clock

### Description
Protect an endpoint from floods. Build a sliding-window limiter that you can test without waiting.

### Signature
```js
export function createLimiter({ limit, windowMs, now })
// → check(key) → { allowed: true, remaining } | { allowed: false, retryAfter }  // retryAfter in whole seconds
```

### Rules
- At most `limit` allowed calls per `key` within the last `windowMs` (a call at time `t` counts until `t + windowMs`, **exclusive**).
- Rejected calls are **not** recorded.
- `retryAfter` = whole seconds (rounded **up**) until the oldest counted call expires.
- Keys are independent.

### Example (`limit: 3, windowMs: 10000`)
| time | key | result |
|---|---|---|
| 0 | a | allowed, remaining 2 |
| 1000 | a | allowed, remaining 1 |
| 2000 | a | allowed, remaining 0 |
| 3000 | a | **rejected**, `retryAfter: 7` |
| 3000 | b | allowed, remaining 2 |
| 9999 | a | rejected, `retryAfter: 1` |
| 10000 | a | allowed, remaining 0 ← the call at `0` just expired |
| 10001 | a | rejected, `retryAfter: 1` |
| 11000 | a | allowed, remaining 0 |
| 12000 | a | allowed, remaining 0 |

(Verify the last three by hand: after 10000 the window holds `1000, 2000, 10000`; at 10001 that is 3 → rejected; at 11000 the call at 1000 expired.)

### Constraints
- `now()` is injected; no `Date.now()` inside.
- Memory: old timestamps must be dropped, or a busy key leaks forever.

<details><summary>💡 Hint 1</summary>Per key, keep an array of timestamps; filter to `> now - windowMs` on every check.</details>

**✅ Deliverable:** `problem-3/limiter.js`, `check.js`, 1 screenshot.

---

## Problem 4 — Extend the API: Project Stats + Limits

🟠 **Medium+** · extends the README's project

### Description
Use Problems 1–3 in the real API and add a stats endpoint.

### Behaviour
1. `GET /api/tasks` uses `paginate` and `sortTasks`; responses include `X-Total-Count` and `X-Page-Count`. `?sort=password` sorts by id.
2. `GET /api/projects/:id/stats` → `{ total, done, open, overdue, percentDone }`. `overdue` = not done **and** a due date before `today`. `percentDone` is a rounded integer, `0` for an empty project. Unknown project → `404`.
3. `POST /api/projects` creates a project (`name` required, 3+ chars; duplicates → `409`).
4. A rate limiter middleware (60 requests/minute per IP) answers `429` with a `Retry-After` header. `/health` is not limited.
5. Tests for each new behaviour; each uses a temp data directory.

### Example (project 1 has tasks `done`, `todo` due 2026-11-01, `todo` due 2026-11-20; today = `2026-11-10`)
```
GET /api/projects/1/stats  → { "total":3, "done":1, "open":2, "overdue":1, "percentDone":33 }
GET /api/projects/2/stats  → { "total":1, "done":0, "open":1, "overdue":0, "percentDone":0 }   (one task without a due date)
GET /api/projects/9/stats  → 404
```

### Constraints
- `today` is injectable (`app.locals.today` or a function) so the test is exact.
- Controllers stay thin: logic lives in the modules from Problems 1–3 and a `stats.js`.

<details><summary>💡 Hint 1</summary>`req.ip` is the key. Create the limiter **once**, outside the middleware function.</details>

**✅ Deliverable:** updated API + tests + a screenshot of `npm test` and one `curl -i` showing `429`.

---

## Ship it (45 min)

- `NOTES.md`: (1) Why must the limiter be created once? (2) Why `404` for an unknown project but `200` with an empty list for a project with no tasks? (3) Where would this logic move if you used a database? (4) What would break with two server processes?
- PR from `feature/day-15`; LinkedIn: *"Express in 7 lessons — what I learned about middleware."*

## Bonus (optional)

- **B1** — `ETag` + `304` for `GET /api/tasks/:id`.
- **B2** — `?fields=id,title` to trim the response.
- **B3** — `?q=` searches title **and** description.
- **B4** — Sliding-window → token-bucket limiter; compare burst behaviour.
