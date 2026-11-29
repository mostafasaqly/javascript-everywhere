# Day 13 Assignment — Command Line Craft

**Starts from:** TaskFlow API v0.1 · **⏱ Budget:** 7–8 hours over 6 days · **Format:** [`tools/ASSIGNMENT-FORMAT.md`](../tools/ASSIGNMENT-FORMAT.md)

Problems 1–3 are pure Node modules in `day-13-problems/`, one folder each; run every example with `node`. Write `APPROACH.md` (2–5 lines) before each.

---

## Warm-up — Predict, then run (30 min)

1. `node a.js x "y z" 3` with `console.log(process.argv.length)`.
2. `console.log(Number("abc"), Number(""), Number("12px"))`
3. `await readFile("nope.json", "utf8")` inside `try`. What is `error.code`? Which line of `store.js` depends on it?
4. A script ends with `console.error("bad"); process.exit(0)`. Does a CI step fail?
5. `import fs from "fs"` and `import fs from "node:fs"` — any difference at runtime?
6. `process.exit(1)` is called right after an un-awaited `writeFile(...)`. What can happen to the file?

---

## Problem 1 — Argument Parser

🟢 **Easy** · arrays, strings, edge cases

### Description
Turn the words after `node cli.js` into a structured object.

### Signature
```js
export function parseArgs(argv, { booleans = [] } = {})
// → { command: string | null, args: string[], flags: Record<string, string | true> }
```

### Rules
- The first word is the **command**, unless it starts with `--` (then `command` is `null`).
- `--key=value` and `--key value` both set a flag. `--key` alone (last word, or followed by another flag) sets `true`.
- Names in `booleans` **never take a value** — the next word stays a positional argument.
- A bare `--` ends flag parsing: everything after it is positional, even if it starts with `--`.

### Examples
| `argv`, `options` | Result |
|---|---|
| `["add","Buy","milk"]` | `{ command:"add", args:["Buy","milk"], flags:{} }` |
| `["list","--status","done"]` | `{ command:"list", args:[], flags:{ status:"done" } }` |
| `["list","--status=todo","--json"]`, booleans `["json","urgent"]` | `{ command:"list", args:[], flags:{ status:"todo", json:true } }` |
| `["add","--urgent","Pay","rent"]`, booleans `["json","urgent"]` | `{ command:"add", args:["Pay","rent"], flags:{ urgent:true } }` |
| same argv, **no** booleans | `{ command:"add", args:["rent"], flags:{ urgent:"Pay" } }` ← **trap** |
| `["add","--","--weird","title"]` | `{ command:"add", args:["--weird","title"], flags:{} }` |
| `[]` | `{ command:null, args:[], flags:{} }` |
| `["--json"]` | `{ command:null, args:[], flags:{ json:true } }` |
| `["list","--status="]` | `{ command:"list", args:[], flags:{ status:"" } }` |
| `["list","--status"]` | `{ command:"list", args:[], flags:{ status:true } }` |

### Constraints
- No packages, and do **not** use `util.parseArgs` (compare with it afterwards — that is Bonus 1).
- Pure function: no `process.argv` inside it.

<details><summary>💡 Hint 1</summary>A `for` loop with an index lets you skip the next word when you consume it as a value.</details>
<details><summary>💡 Hint 2</summary>Split `--key=value` at the **first** `=` only; values may contain `=`.</details>

**✅ Deliverable:** `problem-1/parseArgs.js` + `check.js` with all ten rows as `assert.deepEqual`, 1 screenshot.

---

## Problem 2 — Task Table

🟡 **Medium** · string formatting, derived widths

### Description
`list` should print an aligned table instead of lines of different lengths.

### Signature
```js
export function formatTable(tasks) // → string (rows joined with "\n", no trailing newline)
```

### Rules
- Columns: `id` (right-aligned), `status` (left-aligned), `title` (as is).
- Two spaces between columns. The header row is `id`, `status`, `title`; below it a row of dashes the width of each column (`title` gets exactly 5).
- `id` column width = `max(2, longest id)`; `status` width = `max(6, longest status)`.
- The title cell is prefixed with `[x] ` for done tasks and `[ ] ` otherwise.

### Example
Input: `[{id:1,title:"Design login",status:"in-progress"},{id:12,title:"Docs",status:"done"}]` — shown with `·` for spaces:
```
id··status·······title
--··-----------··-----
·1··in-progress··[·]·Design·login
12··done·········[x]·Docs
```
Also: an empty list returns just the two header rows. A status longer than the header makes the column wider (trap: the dashes row must widen too).

### Constraints
- `padStart` / `padEnd`; no packages.
- Widths are computed from the data, never hard-coded.

<details><summary>💡 Hint 1</summary>Compute the widths first, then build every row with the same helper — header and dashes included.</details>

**✅ Deliverable:** `problem-2/formatTable.js` + `check.js` (the example, an empty list, a 3-digit id), 1 screenshot.

---

## Problem 3 — Safe JSON Store

🟡 **Medium** · `fs/promises`, error codes, atomic writes

### Description
`store.js` has two weaknesses: a crash while writing can leave half a file, and *any* read error becomes "no tasks". Write a safer store.

### Signature
```js
export async function readJson(file, fallback)   // → parsed value
export async function writeJsonAtomic(file, value) // → void
```

### Behaviour
| Situation | `readJson` |
|---|---|
| File doesn't exist (`ENOENT`) | returns `fallback` |
| File exists, valid JSON | returns the parsed value |
| File exists, **broken JSON** | **throws** an `Error` whose message contains the file name |
| Permission denied (`EACCES`) | throws (the original error) |

`writeJsonAtomic` creates the folder if needed, writes `file + ".tmp"`, then **renames** it onto `file`.

### Examples (run each in `check.js`, using `os.tmpdir()`)
1. `readJson("<tmp>/missing.json", [])` → `[]`
2. After `writeJsonAtomic(f, [{id:1}])`, `readJson(f, [])` → `[{id:1}]`, and `f + ".tmp"` does **not** exist.
3. Write `{broken` into a file → `readJson` rejects; message mentions the file name. ← **trap**: returning `fallback` here would silently erase data on the next write.
4. `writeJsonAtomic("<tmp>/a/b/c.json", 1)` works although `a/b` doesn't exist.

### Constraints
- Only handle `ENOENT` as "missing". Re-throw everything else.
- No `writeFileSync`.

<details><summary>💡 Hint 1</summary>`error.code === "ENOENT"` — and a `SyntaxError` from `JSON.parse` has no `code`.</details>
<details><summary>💡 Hint 2</summary>`rename` on the same filesystem is atomic; that is the whole trick.</details>

**✅ Deliverable:** `problem-3/store.js` + `check.js`, 1 screenshot.

---

## Problem 4 — Extend the CLI: `list` Filters, `edit`, Exit Codes

🟠 **Medium+** · extends the README's project

### Description
Wire Problems 1–3 into `cli.js` and add commands.

### Behaviour
| Command | Result |
|---|---|
| `list` | the aligned table (Problem 2), all tasks |
| `list --status done` | only done tasks; `--status banana` prints `Unknown status: banana` and exits **2** |
| `list --json` | the tasks as JSON on stdout, nothing else (so it can be piped) |
| `add --urgent "Pay rent"` | creates a task whose title starts with `! ` |
| `edit 3 --title "New title"` | changes the title; unknown id → `Task 3 not found`, exit **1** |
| `done`/`remove` with no id or `abc` | `Usage: …`, exit **2** (never `NaN` in the output) |
| `node src/cli.js` (no command) / unknown command | usage text, exit **2** |

### Constraints
- **Exit codes:** `0` success, `1` not found, `2` bad usage. Prove with a small shell/`node` script that prints `$?` for each row.
- All user errors go to **stderr**; data goes to **stdout**.
- Parsing, formatting and file access come from Problems 1–3 — no copies.

<details><summary>💡 Hint 1</summary>Make `cli.js` thin: `const { command, args, flags } = parseArgs(process.argv.slice(2), { booleans: ["json", "urgent"] })`, then a `switch`.</details>

**✅ Deliverable:** updated `cli.js` + `exit-codes.md` (the table with real results) + 1 screenshot.

---

## Ship it (45 min)

- `NOTES.md`: (1) Why is `ENOENT` handled but `SyntaxError` not? (2) What does `process.argv[0]` contain and why `slice(2)`? (3) Why is stderr separate from stdout? (4) Which problem needed the most rewriting?
- One PR from `feature/day-13`.
- One LinkedIn post: *"I built a CLI in Node with zero packages."*

## Bonus (optional)

- **B1** — Replace your parser with `node:util` `parseArgs` and list the cases where it differs.
- **B2** — `--sort title|id` and `--limit n` for `list`.
- **B3** — A `--help` for each command, generated from a table of commands.
- **B4** — Tab-completion script for your CLI.
