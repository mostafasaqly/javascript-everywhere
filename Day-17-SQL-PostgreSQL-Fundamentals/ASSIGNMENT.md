# Day 17 Assignment — Ask the Database

**Starts from:** TaskFlow DB v0.1 · **⏱ Budget:** 7–8 hours over 6 days · **Format:** [`tools/ASSIGNMENT-FORMAT.md`](../tools/ASSIGNMENT-FORMAT.md)

Problems 1–3 run against a practice database, `taskflow_practice`, so your real `taskflow` stays clean. Problem 4 extends the `taskflow` database from the session. Write 2–5 lines in `APPROACH.md` before each problem.

```text
day-17-problems/
  seed.sql                  ← given below, do not change it
  problem-1/  q1.sql … q8.sql
  problem-2/  page_asc.sql  page_desc.sql  page_meta.sql
  problem-3/  dashboard.sql  by_priority.sql
```

### The practice data (given)

```bash
createdb taskflow_practice
psql taskflow_practice -f day-17-problems/seed.sql
```

```sql
-- day-17-problems/seed.sql
DROP TABLE IF EXISTS practice_tasks;

CREATE TABLE practice_tasks (
  id integer PRIMARY KEY,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'todo',
  priority integer NOT NULL DEFAULT 2,   -- 1 high, 2 normal, 3 low
  due_date date
);

INSERT INTO practice_tasks (id, title, status, priority, due_date) VALUES
  (1,  'Design the login page',  'in-progress', 1, '2026-11-06'),
  (2,  'Build the task list',    'todo',        2, '2026-11-10'),
  (3,  'Write the docs',         'done',        3, NULL),
  (4,  'Plan the sprint',        'todo',        1, NULL),
  (5,  'Build the login screen', 'in-progress', 2, '2026-11-10'),
  (6,  'Write the launch post',  'todo',        3, '2026-11-20'),
  (7,  'Fix the blog layout',    'todo',        2, '2026-11-03'),
  (8,  'Review LOGIN errors',    'done',        1, '2026-11-01'),
  (9,  'Update the logo',        'todo',        3, '2026-11-10'),
  (10, 'Set up CI',              'in-progress', 1, NULL),
  (11, 'Catalog old tickets',    'done',        2, '2026-11-15'),
  (12, 'Prepare the demo',       'todo',        2, '2026-11-25');
```

---

## Warm-up — Predict, then run (30 min)

Run these in `psql taskflow` right after `02_tables.sql` and `03_seed.sql` (before `06`). Write each prediction in `predictions.md` first.

1. `SELECT NULL = NULL;` — `true`, `false`, or something else?
2. `SELECT count(*), count(due_date) FROM tasks;` — two numbers. Are they the same?
3. `SELECT 'Login' = 'login', 'Login' ILIKE '%login%', 'Login' LIKE '%login%';`
4. `SELECT id FROM tasks WHERE due_date <> '2026-11-06';` — how many rows? (Five tasks are not due on that day.)
5. `SELECT 7 / 2, 7 / 2.0;`
6. `SELECT title FROM tasks ORDER BY due_date DESC LIMIT 1;` — which task is "latest"?

---

## Problem 1 — The Right Rows

🟢 **Easy** · `WHERE`, `AND`/`OR`, `NULL`, `ILIKE`, ranges

### Description
Eight questions a TaskFlow screen asks. Answer each one with a single `SELECT` on `practice_tasks`.

### Signature
```sql
-- problem-1/qN.sql : one SELECT, returns the id column, ORDER BY id
SELECT id FROM practice_tasks WHERE … ORDER BY id;
```

### Questions and expected ids
| # | Question | Expected `id`s |
|---|---|---|
| Q1 | Open tasks (anything not `done`) | `1, 2, 4, 5, 6, 7, 9, 10, 12` |
| Q2 | Open tasks due **before** 2026-11-10 | `1, 7` |
| Q3 | Tasks **not** due on 2026-11-10, counting tasks with no due date as "not due that day" | `1, 3, 4, 6, 7, 8, 10, 11, 12` ← **trap** |
| Q4 | Titles that mention "login" in any case | `1, 5, 8` |
| Q5 | Priority-1 tasks that are `todo` or `in-progress` | `1, 4, 10` ← **trap** |
| Q6 | Open tasks with no due date | `4, 10` |
| Q7 | Titles that start with "Build" or "Write" | `2, 3, 5, 6` |
| Q8 | Tasks due from 2026-11-01 to 2026-11-15, **both days included** | `1, 2, 5, 7, 8, 9, 11` |

### Constraints
- One statement per file; no hard-coded ids in any `WHERE`.
- Q4 must not match "blog", "logo" or "Catalog".
- Prove all eight: run every file and screenshot the ids.

<details><summary>💡 Hint 1</summary>Q3: <code>due_date &lt;&gt; '2026-11-10'</code> is <code>NULL</code> for a task with no date, and <code>WHERE</code> keeps only rows where the test is <code>true</code>.</details>
<details><summary>💡 Hint 2</summary>Q5: <code>AND</code> binds tighter than <code>OR</code>. Brackets, or <code>IN (…)</code>.</details>

**✅ Deliverable:** `problem-1/q1.sql` … `q8.sql`, 1 screenshot.

---

## Problem 2 — Pages of Tasks

🟡 **Medium** · `ORDER BY`, `NULLS LAST`, `LIMIT`/`OFFSET`, page maths

### Description
The SQL behind `GET /api/tasks?sort=due_date&page=P&limit=L`. The page and limit come in as `psql` variables, the way your API will pass them as parameters later.

### Signature
```bash
psql taskflow_practice -v page=2 -v limit=4 -f problem-2/page_asc.sql   # → id, title, due_date
psql taskflow_practice -v page=1 -v limit=3 -f problem-2/page_desc.sql  # → id, title, due_date
psql taskflow_practice -v limit=5 -f problem-2/page_meta.sql            # → total, pages
```
Inside the file you write `:page` and `:limit`.

### Rules
- `page_asc`: earliest due date first, tasks with no due date **last**, ties broken by `id`.
- `page_desc`: latest due date first, tasks with no due date still **last**, ties broken by `id`.
- Page 1 is the first page. A page past the end returns no rows (no error).
- `page_meta`: one row, `total` tasks and the number of `pages` for that limit.

### Examples (ids in result order)
| File, page, limit | Result |
|---|---|
| asc, 1, 4 | `8, 7, 1, 2` |
| asc, 2, 4 | `5, 9, 11, 6` ← **trap**: 2, 5 and 9 share a date |
| asc, 3, 4 | `12, 3, 4, 10` |
| asc, 4, 4 | *(no rows)* |
| asc, 3, 5 | `4, 10` |
| desc, 1, 3 | `12, 6, 11` ← **trap**: not `3, 4, 10` |
| desc, 2, 3 | `2, 5, 9` |
| meta, limit 5 | `total 12, pages 3` ← **trap**: not 2 |
| meta, limit 4 | `total 12, pages 3` |

### Constraints
- `OFFSET` is computed from `:page` and `:limit` in the query; nothing is hard-coded.
- Ask for every page at limit 4 and limit 5: each of the 12 ids appears exactly once.

<details><summary>💡 Hint 1</summary>Page <code>P</code> skips <code>(P - 1) * L</code> rows.</details>
<details><summary>💡 Hint 2</summary>In PostgreSQL, <code>DESC</code> puts <code>NULL</code>s first unless you say otherwise.</details>
<details><summary>💡 Hint 3</summary><code>12 / 5</code> is integer division. Make one side <code>numeric</code>, then round up with <code>ceil</code>.</details>

**✅ Deliverable:** three files, 1 screenshot of all nine rows.

---

## Problem 3 — The Dashboard

🟡 **Medium** · `count`, `FILTER`, `GROUP BY`, safe division

### Description
Your Day 15 project stats as one query. "Today" is passed in, never read from the clock, so the answers are exact.

### Signature
```bash
psql taskflow_practice -v today=2026-11-10 -f problem-3/dashboard.sql
# → one row: total | open | done | overdue | due_today | no_due_date | percent_done
psql taskflow_practice -f problem-3/by_priority.sql
# → priority | open | done   (one row per priority, ordered by priority)
```
Use `:'today'` in the file to get the quoted value.

### Rules
- `open` = not `done`. `overdue` = open **and** due before today. `due_today` = open **and** due today.
- `no_due_date` counts every task without a date, done or not.
- `percent_done` = done ÷ total × 100, rounded to a whole number; `0` when there are no tasks.

### Examples
| Situation | total | open | done | overdue | due_today | no_due_date | percent_done |
|---|---|---|---|---|---|---|---|
| today 2026-11-10 | 12 | 9 | 3 | 2 | 3 | 3 | 25 |
| today 2026-11-01 | 12 | 9 | 3 | 0 | 0 | 3 | 25 ← **trap**: task 8 is due, but done |
| today 2026-11-21 | 12 | 9 | 3 | 6 | 0 | 3 | 25 |
| today 2026-11-10, tasks 1 and 2 marked done (*) | 12 | 7 | 5 | 1 | 2 | 3 | 42 ← **trap**: not 41 |
| empty table (*) | 0 | 0 | 0 | 0 | 0 | 0 | 0 ← **trap**: no division error |

`by_priority.sql`:

```text
priority | open | done
       1 |    3 |    1
       2 |    4 |    1
       3 |    2 |    1
```

(*) Try a change without keeping it. Everything between `BEGIN` and `ROLLBACK` is undone (Session 2 explains why):

```bash
psql taskflow_practice -v today=2026-11-10 -c "BEGIN" -c "DELETE FROM practice_tasks" -f problem-3/dashboard.sql -c "ROLLBACK"
```

### Constraints
- `dashboard.sql` is **one** `SELECT` that reads the table **once**. No subqueries, no `UNION`.
- After every `ROLLBACK`, `SELECT count(*) FROM practice_tasks` is still 12.

<details><summary>💡 Hint 1</summary><code>count(*) FILTER (WHERE …)</code> once per column.</details>
<details><summary>💡 Hint 2</summary><code>100 * 5 / 12</code> is <code>41</code>; <code>100.0 * 5 / 12</code> is <code>41.67</code>.</details>
<details><summary>💡 Hint 3</summary><code>NULLIF(x, 0)</code> turns a zero divisor into <code>NULL</code>; <code>COALESCE(…, 0)</code> turns the <code>NULL</code> answer back into <code>0</code>.</details>

**✅ Deliverable:** two files, 1 screenshot per row.

---

## Problem 4 — Extend TaskFlow DB: Priorities & My Day

🟠 **Medium+** · extends the session's `taskflow` database

### Description
Give tasks a priority and a "last changed" time, add a safe "mark done" script and a "My day" list, and make the whole database rebuildable with one command.

### Files
```text
sql/day17/01_columns.sql      priority + updated_at
sql/day17/02_priorities.sql   set the starting priorities
sql/day17/03_my_day.sql       the top 3 open tasks
sql/day17/04_mark_done.sql    psql -v id=N
sql/day17/05_cleanup.sql      preview, then delete
sql/day17/reset.sql           rebuilds everything: 02_tables, 03_seed, 01_columns, 02_priorities
```

### Behaviour
1. `reset.sql` rebuilds the database from the session's `02_tables.sql` and `03_seed.sql` plus your two files. Running it **twice in a row** works without errors and gives the same 6 rows.
2. `priority`: a whole number, required, `2` when not given (1 high, 2 normal, 3 low). `updated_at`: a time zone timestamp, empty until a task changes.
3. Starting priorities: "Design the login page" and "Plan the sprint" are `1`, "Write the launch post" is `3`, the rest are `2`.
4. **My day:** the 3 open tasks to do first, ordered by priority, then due date (no date last), then `id`.
5. **Mark done** (`-v id=N`): sets `status` to `done` and `updated_at` to now, only if the task is not already done; returns `id, title, status`.
6. **Cleanup:** removes done tasks that have no due date. The file first `SELECT`s the rows with the **same** `WHERE`, then deletes them with `RETURNING`.

### Walk-through (run in order, starting with `reset.sql`)
| Step | Command | Expected |
|---|---|---|
| 1 | `reset.sql`, twice | No errors. `count(*)` = 6, `\d tasks` shows 8 columns |
| 2 | `SELECT id, priority FROM tasks ORDER BY id` | `1:1, 2:2, 3:2, 4:1, 5:2, 6:3` |
| 3 | `03_my_day.sql` | `1 Design the login page`, `4 Plan the sprint`, `2 Build the task list` ← **trap**: 4 has no date, but priority wins |
| 4 | `04_mark_done.sql -v id=2` | 1 row, `done`; `UPDATE 1` |
| 5 | `04_mark_done.sql -v id=2` again | `UPDATE 0`; `updated_at` unchanged ← **trap** |
| 6 | `04_mark_done.sql -v id=999` | `UPDATE 0`, no error |
| 7 | `03_my_day.sql` | `1`, `4`, `5 Build the login screen` |
| 8 | `05_cleanup.sql` | Preview and delete both show only `3 Write the docs`; task 2 is done but has a date, so it stays. `DELETE 1` |
| 9 | `SELECT status, count(*) … GROUP BY status ORDER BY status` | `done 1`, `in-progress 2`, `todo 2` |
| 10 | `INSERT INTO tasks (title) VALUES ('Write tests') RETURNING *` | `id 7`, `todo`, priority `2`, `updated_at` empty |

### Constraints
- Every `UPDATE` and `DELETE` has a `WHERE`. Prove it: `grep -n -i -E "update|delete" sql/day17/*.sql` and show each line has a `WHERE` on it or right after it.
- No ids are hard-coded in `02_priorities.sql`; match on titles.
- Screenshot each walk-through row.

<details><summary>💡 Hint 1</summary>Adding a column to a table that exists is <code>ALTER TABLE … ADD COLUMN …</code>. A <code>DEFAULT</code> fills the rows already there.</details>
<details><summary>💡 Hint 2</summary>In <code>psql</code>, <code>\ir file.sql</code> runs a file whose path is relative to the current file, not to your terminal's folder.</details>
<details><summary>💡 Hint 3</summary>Step 5: put the "not already done" test in the <code>WHERE</code>, not in your head.</details>

**✅ Deliverable:** the six files + screenshots of the walk-through and the `grep` proof.

---

## Ship it (45 min)

- `NOTES.md`: (1) Explain `NULL` in one sentence, and why `WHERE due_date = NULL` never finds anything. (2) Why does a paged query need a tie-breaker? Show what can go wrong without one. (3) What is your routine before running an `UPDATE` or `DELETE`? (4) Which of your Day 15 JavaScript functions (`paginate`, `sortTasks`, project stats) is now one SQL query, and what do you gain by moving it into the database?
- PR from `feature/day-17`; LinkedIn: *"My first database: the SQL behind a task list, a page and a dashboard."*

## Bonus (optional)

- **B1** — Add `estimate_hours numeric(4,1)` and show hours left per status with `sum` and `avg` (rounded to one decimal).
- **B2** — Seed 100,000 tasks with `generate_series`, then time Problem 2's page query with `\timing` on page 1 and page 9,999.
- **B3** — Run `EXPLAIN` on the dashboard and on Problem 1's Q4. Explain in three lines what "Seq Scan" means.
- **B4** — Export the tasks to CSV with `\copy … TO 'tasks.csv' CSV HEADER`, open it in a spreadsheet, and compare it with your Day 14 `toCsv`.
