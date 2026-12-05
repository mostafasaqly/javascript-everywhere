# Day 17 — SQL & PostgreSQL, Session 1: SQL Fundamentals

**Track 3 · Day 17** · TaskFlow DB **v0.1** · Code: [`Code/Day 17 - Postgresql`](../Code/Day%2017%20-%20Postgresql) (`sql/01_hello.sql` … `sql/07_aggregates.sql`, `Notes.txt`) · Slides: [`sql-postgresql-taskflow-db.pptx`](../sql-postgresql-taskflow-db.pptx) (Session 1, slides 3–33) · Book: Chapter 17

> Since Day 13, TaskFlow has kept its tasks in a JSON file, and every filter, sort and count has been JavaScript you wrote by hand. Today the data moves into a real database. You create it, fill it, and ask it questions in SQL, the language every database client speaks, from `psql` to your Node API.

## What you build

```bash
$ psql taskflow -f sql/07_aggregates.sql
   status    | tasks
-------------+-------
 done        |     2
 in-progress |     3
 todo        |     1
```

## Lessons

| # | Lesson | By the end you can | File |
|---|---|---|---|
| 01 | Your first database | `createdb taskflow`, connect with `psql`, run a file with `-f` | `01_hello.sql` |
| 02 | Tables & data types | `CREATE TABLE` with `integer`, `text`, `date`, `timestamptz`; `PRIMARY KEY`, `NOT NULL`, `DEFAULT` | `02_tables.sql` |
| 03 | Insert rows | `INSERT … VALUES` (many rows at once) and `RETURNING` | `03_seed.sql` |
| 04 | SELECT & WHERE | `=`, `<>`, `AND`/`OR`, `IS NULL`, `ILIKE`, `IN` | `04_select.sql` |
| 05 | Sorting & paging | `ORDER BY … NULLS LAST`, `LIMIT`, `OFFSET`, `DISTINCT` | `05_order_limit.sql` |
| 06 | UPDATE & DELETE | Change and remove rows safely, always with `WHERE` | `06_update_delete.sql` |
| 07 | Aggregates & GROUP BY | `count`, `min`, `max`, `GROUP BY`, `FILTER (WHERE …)` | `07_aggregates.sql` |

## Setup

1. Install PostgreSQL 16 or later from <https://www.postgresql.org/download/>. **Remember the password** you choose for `postgres`.
2. Check it: `psql --version`.
3. Point the tools at your server (PowerShell, in VS Code's terminal). Use the port the installer chose: `5432` by default, `5433` if you already had a version installed.

   ```powershell
   $env:PGHOST = "localhost"
   $env:PGPORT = "5433"
   $env:PGUSER = "postgres"
   ```

4. So you are not asked for the password every time, add one line to `%APPDATA%\postgresql\pgpass.conf`:

   ```text
   localhost:5433:*:postgres:YOUR_PASSWORD
   ```

5. Create the database: `createdb taskflow` (it prints nothing when it works).
6. Optional: the VS Code extension **PostgreSQL** (`ms-ossdata.vscode-pgsql`).

## Files

```text
sql/01_hello.sql           SELECT 'Hello, TaskFlow!'; current_database()
sql/02_tables.sql          DROP TABLE IF EXISTS + CREATE TABLE tasks (6 columns)
sql/03_seed.sql            six tasks, RETURNING id, title
sql/04_select.sql          WHERE, IS NOT NULL, ILIKE
sql/05_order_limit.sql     ORDER BY … NULLS LAST, LIMIT/OFFSET, DISTINCT
sql/06_update_delete.sql   UPDATE … RETURNING, DELETE … RETURNING
sql/07_aggregates.sql      count, GROUP BY, min/max, FILTER
```

Run each file with `psql taskflow -f sql/NN_name.sql`. Run `02` and `03` again whenever you want to start over.

## Key ideas

- **A database is a set of tables.** A table is like a spreadsheet tab, a row is one task, a column is one field.
- **Every column has a type and rules.** `NOT NULL` means "required", `DEFAULT` fills in what you leave out, `GENERATED ALWAYS AS IDENTITY` counts the ids for you.
- **`NULL` means "no value", not zero and not empty.** `NULL = NULL` is not true; it is `NULL`. Test it with `IS NULL` / `IS NOT NULL`.
- **Written order is not run order.** You write `SELECT … FROM … WHERE`; the database runs `FROM`, then `WHERE`, then `SELECT`.
- **SQL does what your API's query string did.** `ORDER BY title DESC` is `?sort=title&order=desc`; `LIMIT 2 OFFSET 2` is `?page=2&limit=2`.
- **Sorting without a tie-breaker is a coin toss.** Add `, id` to every `ORDER BY` that feeds a page.
- **Always write `WHERE` on `UPDATE` and `DELETE`.** First run a `SELECT` with the same `WHERE`, check the rows, then change them. `RETURNING` shows what changed.
- **Let the database count.** `count(*) … GROUP BY status` replaces a `reduce` loop; `FILTER (WHERE …)` counts some rows without a second query.

## Checkpoint v0.1

- [ ] `createdb taskflow` worked and `psql taskflow` connects
- [ ] The `tasks` table has 6 columns (check with `\d tasks`)
- [ ] `SELECT … WHERE` returns the rows you expect, including `ILIKE '%login%'`
- [ ] Every `UPDATE` and `DELETE` you wrote has a `WHERE`
- [ ] After `06_update_delete.sql`, `GROUP BY status` shows done 2, in-progress 3, todo 1
- [ ] You can explain `NULL` in one sentence

Next session: relationships, JOINs and constraints (TaskFlow DB v1.0).

## Assignment

See [ASSIGNMENT.md](./ASSIGNMENT.md).
