# Day 16 Assignment — Say No Properly

**Starts from:** TaskFlow API v1.0 · **⏱ Budget:** 7–8 hours over 6 days · **Format:** [`tools/ASSIGNMENT-FORMAT.md`](../tools/ASSIGNMENT-FORMAT.md)

Problems 1–3 are pure modules in `day-16-problems/`; Problem 4 puts them into the API. `APPROACH.md` before each.

---

## Warm-up — Predict, then run (30 min)

1. `jwt.sign({ name: "a" }, "s1")` then `jwt.verify(token, "s2")` — what happens?
2. You change one character of a token's **payload** and verify with the right secret. Result?
3. A JWT's payload contains `"role":"user"`. Can the client read it? Edit it?
4. `errorHandler` has three parameters `(error, req, res)` instead of four. What does Express do with it?
5. `router.post("/", validateTask(), requireAuth, createTask)` — what does an unauthenticated user with a bad body receive: `400` or `401`? Which order is better, and why?
6. `cors({ origin: "*" })` — does it stop `curl` from calling the API?

---

## Problem 1 — The Validator

🟢 **Easy** · pure validation

### Description
Turn `validateTask` into a pure function you can test without Express.

### Signature
```js
export function validateTask(body, { partial = false } = {}) // → string[] (empty = valid)
```

### Rules
- `title`: a string with at least 3 characters **after trimming**. Required unless `partial` and the key is absent.
- `status` (if present): `todo`, `in-progress` or `done`.
- `projectId` (if present): a whole number.
- `dueDate` (if present): a **real** calendar date `YYYY-MM-DD`.
- `body` may be `undefined` or not an object. Messages, in rule order, exactly as below.

### Examples
| `body`, options | Result |
|---|---|
| `{ title: "Hello" }` | `[]` |
| `{ title: "ab" }` | `["title must have at least 3 characters"]` |
| `undefined` | `["title must have at least 3 characters"]` |
| `{}`, partial | `[]` |
| `{ title: " a " }`, partial | `["title must have at least 3 characters"]` ← **trap**: present means validated |
| `{ title: "Hello", status: "Done", projectId: "1" }` | `["status must be todo, in-progress or done", "projectId must be a whole number"]` |
| `{ title: "Hello", dueDate: "2026-02-30" }` | `["dueDate must be a real date (YYYY-MM-DD)"]` ← **trap** |
| `{ title: "Hello", dueDate: "2026-02-28" }` | `[]` |
| `{ title: 123, status: "x" }` | `["title must have at least 3 characters", "status must be todo, in-progress or done"]` |
| `{ projectId: 1.5 }`, partial | `["projectId must be a whole number"]` |

### Constraints
- Collect **all** messages (no early return).
- Never throws, whatever `body` is.
- Prove all ten rows.

<details><summary>💡 Hint 1</summary>A real date round-trips: parse `YYYY-MM-DD` as UTC, format it back, compare with the input.</details>

**✅ Deliverable:** `problem-1/validateTask.js`, `check.js`, 1 screenshot.

---

## Problem 2 — Authorization Header

🟡 **Medium** · strict parsing

### Description
`requireAuth` splits the header and hopes. Write the strict parser.

### Signature
```js
export function parseBearer(header) // → { token } | { error: "Missing token" | "Malformed header" }
```

### Rules
- `undefined` or `""` → `Missing token`.
- Valid: exactly two parts separated by **one** space; the first is exactly `Bearer` (case-sensitive); the second is non-empty.
- Anything else → `Malformed header`.

### Examples
| Header | Result |
|---|---|
| `undefined`, `""` | `{ error: "Missing token" }` |
| `"Bearer abc.def"` | `{ token: "abc.def" }` |
| `"bearer abc"` | `{ error: "Malformed header" }` ← **trap** (case) |
| `"Bearer"` | `{ error: "Malformed header" }` |
| `"Bearer a b"` | `{ error: "Malformed header" }` |
| `"Basic abc"` | `{ error: "Malformed header" }` |
| `"Bearer  abc"` (two spaces) | `{ error: "Malformed header" }` |

### Constraints
- Pure; no `jsonwebtoken` import here. Then write `verifyToken(token, secret)` that wraps `jwt.verify` and returns the payload or throws `HttpError(401, "Invalid or expired token")` — and test it with a token signed by another secret and with an expired one (`expiresIn: "1s"`, wait 2 s).

<details><summary>💡 Hint 1</summary>`header.split(" ")` — what does it return for `"Bearer  abc"`?</details>

**✅ Deliverable:** `problem-2/auth.js`, `check.js` (the table + the two token cases), 1 screenshot.

---

## Problem 3 — Error Responses

🟡 **Medium** · safety rules

### Description
Make the policy "log everything, reveal nothing" a function.

### Signature
```js
export function toErrorResponse(error, isProd) // → { status, body: { error: string } }
```

### Rules
- If `error.status` is an **integer** from 400 to 599 and `< 500`: use it, with `error.message`.
- Anything else — no `status`, a string status, a status outside 400–599, **or a 5xx** — is a server problem: status as given if it is a valid 5xx, else `500`.
- For every 5xx: in production the message is exactly `Something went wrong`; otherwise the real message.
- `error` may be `null`, a string, or an object without `message`. Never throw.

### Examples
| `error`, `isProd` | Result |
|---|---|
| `{ status: 404, message: "Task not found" }`, true | `{ status:404, body:{ error:"Task not found" } }` |
| `new Error("db down")`, true | `{ status:500, body:{ error:"Something went wrong" } }` |
| `new Error("db down")`, false | `{ status:500, body:{ error:"db down" } }` |
| `{ status: 999, message: "x" }`, true | `{ status:500, body:{ error:"Something went wrong" } }` |
| `{ status: 503, message: "busy" }`, true | `{ status:503, body:{ error:"Something went wrong" } }` ← **trap**: a 5xx message is hidden too |
| `{ status: "400", message: "x" }`, true | `{ status:500, … }` |
| `null`, true | `{ status:500, body:{ error:"Something went wrong" } }` |

### Constraints
- Use it inside `errorHandler`; the handler keeps `console.error` for every 5xx.
- A `Content-Type: application/json` test proves `notFound` and a thrown `HttpError` share one shape.

<details><summary>💡 Hint 1</summary>`Number.isInteger(error?.status)` handles `null`, strings and `undefined` in one go.</details>

**✅ Deliverable:** `problem-3/toErrorResponse.js`, `check.js`, 1 screenshot.

---

## Problem 4 — Extend the API: Real Accounts

🟠 **Medium+** · extends the README's project

### Description
Replace the hard-coded user with registration and **hashed** passwords, and make tasks belong to users.

### Behaviour
1. `POST /api/auth/register` `{ name, password }` — name 3–30 chars, password at least 10 chars. Stores `{ name, salt, hash }` in `data/users.json` using `crypto.scrypt` (a different random salt per user). `201` with `{ name }`; a taken name → `409`; invalid → `400` with the messages.
2. `POST /api/auth/login` verifies with `crypto.timingSafeEqual`. Wrong name and wrong password give the **identical** `401` body.
3. Tasks get an `ownerName`. `POST` sets it from the **token**, never from the body; a body containing `ownerName` is ignored. `GET /api/tasks` returns only the caller's tasks when a valid token is sent, none when not.
4. `PATCH`/`DELETE` on another user's task → `404` (not `403`).
5. Login is limited to 5 attempts per minute per IP (Day 15's limiter) → `429` + `Retry-After`.
6. `data/users.json` is in `.gitignore`; no password or hash appears in any response or log.

### Walk-through
| Step | Request | Expected |
|---|---|---|
| 1 | register `ana` / 10+ chars | `201 {"name":"ana"}` |
| 2 | register `ana` again | `409` |
| 3 | login `ana` wrong password | `401 {"error":"Wrong name or password"}` |
| 4 | login `nobody` | **same** `401` body as step 3 |
| 5 | `ana` creates a task | `201`, `ownerName:"ana"` |
| 6 | `ben` (second user) `PATCH`es it | `404` |
| 7 | `ben` creates a task with body `ownerName:"ana"` | stored as `ben` |
| 8 | six wrong logins in one minute | the sixth → `429` |

### Constraints
- No plaintext password in storage, logs, or responses — prove it with `grep` over the data folder.
- Tests cover all eight rows.

<details><summary>💡 Hint 1</summary>`promisify(crypto.scrypt)(password, salt, 64)` gives a `Buffer`; store salt and hash as hex.</details>
<details><summary>💡 Hint 2</summary>`timingSafeEqual` needs equal-length buffers; compare lengths first or hash both.</details>

**✅ Deliverable:** updated API + tests + screenshots of `npm test` and the `grep` proof.

---

## Ship it (45 min)

- `NOTES.md`: (1) Why `404` and not `403` for someone else's task? (2) Why the same message for two different login failures? (3) What does the JWT secret protect, and what happens if it leaks? (4) What would you still need before deploying this?
- PR from `feature/day-16`; LinkedIn: *"My first secured REST API — the 5 things I'd check on any API."*

## Bonus (optional)

- **B1** — Replace hand validation with a Zod schema; compare the two.
- **B2** — Refresh tokens with rotation.
- **B3** — `helmet()` and a body-size limit; show the difference in headers.
- **B4** — A `/api/auth/me` endpoint and a React `AuthProvider` that calls it on start.
