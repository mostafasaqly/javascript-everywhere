# Day 16 — REST API Features: Validation, Errors, CORS, JWT, Tests

**Track 3 · Day 16** · TaskFlow API **v1.0** · Code: [`Code/Day 13 14 15 16- Node Js Nest Js`](../Code/Day%2013%2014%2015%2016-%20Node%20Js%20Nest%20Js) (`middleware/validate.js`, `errorHandler.js`, `auth.js`, `errors.js`, `routes/auth.js`, `test/api.test.js`) · Book: Chapters 16 and 18

> Day 15's API does what it is told, even when it is told nonsense. Today it learns to refuse: bad input gets a `400`, unknown things get a `404`, strangers get a `401`, and every failure has the same shape. Then it is safe enough for the React front end.

## What you build

```bash
$ curl -i -X POST localhost:3000/api/tasks -d '{"title":"No token"}' -H "Content-Type: application/json"
HTTP/1.1 401 Unauthorized
{"error":"Missing token"}

$ curl -X POST … -H "Authorization: Bearer $TOKEN" -d '{"title":"a"}'
{"errors":["title must have at least 3 characters"]}

$ npm test
# pass 8   # fail 0
```

## Lessons

| # | Lesson | By the end you can |
|---|---|---|
| 01 | Validation | `validateTask({ partial })` middleware: `400` + list of problems. |
| 02 | Error handling | `HttpError`, `notFound`, `errorHandler`; `500`s never leak details. |
| 03 | Query parameters | Filter, search, sort and paginate with `X-Total-Count`. |
| 04 | CORS & environment | `cors({ origin, exposedHeaders })`; `.env` values in `config.js`. |
| 05 | JWT login | `POST /api/auth/login` returns a signed token that expires. |
| 06 | Protect routes | `requireAuth`: public reads, protected writes. |
| 07 | Tests & hardening | Test 401/400/404/201 with a temp data dir; `x-powered-by` off. |

## Setup

```bash
npm install cors jsonwebtoken
```

`.env` (never committed):

```bash
PORT=3000
DATA_FILE=data/tasks.json
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=a-long-random-string-not-this-one
```

## Files

```text
src/errors.js                     class HttpError(status, message)
src/middleware/validate.js
src/middleware/errorHandler.js    notFound + errorHandler (registered LAST in app.js)
src/middleware/auth.js            requireAuth
src/routes/auth.js                POST /api/auth/login
src/config.js                     + corsOrigin, jwtSecret
test/api.test.js
```

## Key ideas

- **Never trust input.** The front end can be skipped with `curl`.
- **Validate, then act.** Order on a route: `requireAuth` → `validateTask()` → controller.
- **One place for errors.** Controllers `throw new HttpError(404, …)`; `errorHandler` (4 parameters, registered last) sends the response. In Express 5, `async` errors reach it automatically.
- **`401` = "who are you?", `403` = "I know you, and no".** Missing/invalid token is `401`.
- **A JWT is signed, not secret.** Anyone can read the payload; nobody can change it. Keep it short-lived (`expiresIn`).
- **Same message for "no such user" and "wrong password".**
- **CORS is a browser rule.** Allow one origin; expose `X-Total-Count`.
- **A hard-coded user list and default secret are a teaching stub** (`taskflow123`, `'dev-secret'`). Never deploy them. Chapter 18 replaces them with hashed passwords and a database.

## Checkpoint v1.0

- [ ] `POST /api/tasks` without a token → `401`; with a token and a short title → `400`
- [ ] Unknown route and unknown id → `404` JSON, no stack trace anywhere
- [ ] `PATCH` accepts a partial body, but a present `title` is still validated
- [ ] The React app signs in against `/api/auth/login` and sends `Authorization: Bearer …`
- [ ] The browser can read `X-Total-Count` (CORS `exposedHeaders`)
- [ ] `npm test` passes

## Assignment

See [ASSIGNMENT.md](./ASSIGNMENT.md).
