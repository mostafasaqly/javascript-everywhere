# Day 13 — Node.js Basics & a Task CLI

**Track 3 · Day 13** · TaskFlow API **v0.1** · Code: [`Code/Day 13 14 15 16- Node Js Nest Js`](../Code/Day%2013%2014%2015%2016-%20Node%20Js%20Nest%20Js) · Book: Chapter 15

> The browser was one place JavaScript runs. Today you run it on your own computer with **Node.js**: read files, take arguments from the terminal, exit with a code. The result is the first piece of the TaskFlow back end: a command-line task manager.

## What you build

```bash
$ node src/cli.js list
[ ] #1 Design the login page
[x] #3 Write the docs
$ node src/cli.js add Learn Node.js
Added: [ ] #7 Learn Node.js
$ node src/cli.js done 7
Done: [x] #7 Learn Node.js
$ node src/cli.js remove 99
Task 99 not found            # exit code 1
```

## Lessons

| # | Lesson | By the end you can |
|---|---|---|
| 01 | Hello, Node.js | Explain engine + event loop + npm; run `node hello.js`. |
| 02 | Modules & npm | Use ES modules (`"type": "module"`); split code into `format.js`, `store.js`. |
| 03 | Built-in modules | Use `node:os`, `node:path`, `node:url`, `process` (argv, env, version). |
| 04 | Files & `async/await` | Read a JSON file with `readFile`; top-level `await` in ES modules. |
| 05 | Errors & saving data | Handle `ENOENT` (return `[]`), re-throw everything else; write files with `mkdir` + `writeFile`. |
| 06 | Command-line arguments | Read `process.argv.slice(2)`; build `list` and `add`. |
| 07 | Finish the CLI | Add `done` and `remove`; fail with `process.exit(1)`. |

## Setup

```bash
mkdir taskflow-api && cd taskflow-api
npm init -y          # then add "type": "module" to package.json
mkdir src data
```

`data/tasks.json` starts as a JSON array of tasks with `id`, `title`, `description`, `status`, `projectId`.

## Files you create

```text
src/
├── hello.js     first script
├── info.js      os / path / process explorer
├── format.js    formatTask(task) → "[x] #3 Write the docs"
├── store.js     readTasks, writeTasks, addTask, updateTask, removeTask
├── config.js    port, dataFile (from process.env, with defaults)
└── cli.js       list | add | done | remove | export
data/tasks.json
```

## Key ideas

- **Node = V8 + the event loop + libraries for the machine** (`fs`, `path`, `http`, `process`). No `window`, no `document`.
- **`process.argv`** is `[node path, script path, ...your words]`. Use `.slice(2)`.
- **Exit codes:** `0` means success, anything else means failure. Schedulers, CI and shell scripts read it (`echo $?`).
- **Handle expected errors only.** A missing data file is normal (`ENOENT` → `[]`); a broken JSON file is not (re-throw).
- **Never edit `package-lock.json` by hand; never commit `node_modules`.**
- Import built-ins with the **`node:`** prefix.

## Known bug in the sample code

`cli.js` `export` case reads `args[0] ?? tasks.exportCsv` — `tasks` is not defined there, and `exportCsv` (Day 14) takes `(tasks, file)`. Fix it in Day 14. A good first exercise: reproduce the crash with `node src/cli.js export` and read the stack trace.

## Checkpoint v0.1

- [ ] `node src/cli.js list` prints every task
- [ ] `add`, `done`, `remove` change `data/tasks.json`
- [ ] A missing `data/tasks.json` does not crash `list` (prints nothing)
- [ ] `node src/cli.js done 99` prints `Task 99 not found` and `echo $?` shows `1`
- [ ] `package.json` has `"type": "module"`; no `require()` anywhere

## Assignment

See [ASSIGNMENT.md](./ASSIGNMENT.md).
