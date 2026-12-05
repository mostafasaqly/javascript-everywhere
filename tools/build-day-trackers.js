#!/usr/bin/env node
/* =====================================================================
   Build the Day 12+ problem-style assignment trackers.

   Writes  app/dayNN-tracker.html     (cloned from app/day06-tracker.html)
           tools/codec-dayNN.js
           tools/decode-dayNN.js
           tools/checks-dayNN.json

   Format: tools/ASSIGNMENT-FORMAT.md — warm-up + 4 problems + ship it,
   23 required checks + 4 bonus, written as outcomes, never as steps.

   Usage:  node tools/build-day-trackers.js
   If you change a published day's checks, bump its salt in SALT_VERSION.
   Trackers are code-only (ENDPOINT = ""): the Apps Script limits `day`
   to 1..10 — raise it in tools/apps-script/Code.gs before wiring Day 11+.
   ===================================================================== */

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(p, "utf8").split("\r\n").join("\n");
const template = read(path.join(root, "app", "day06-tracker.html"));
const decodeTemplate = read(path.join(__dirname, "decode-day06.js"));

const SALT_VERSION = { 12: "v1", 13: "v1", 14: "v1", 15: "v1", 16: "v1", 17: "v1" };

const EXPORTS = ["", 'if (typeof module !== "undefined") {',
  "  module.exports = { encodeSubmission, decodeSubmission, sign, SALT };", "}", ""].join("\n");

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const md = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
const plain = s => s.replace(/<[^>]+>/g, "").replace(/`/g, "").replace(/\*/g, "");

/* One entry per day. `examples` is the number of rows/cases in the problem's
   Examples table; `rule` is the problem's key constraint, `quality` its
   second check. Keep these in step with the day's ASSIGNMENT.md. */
const DAYS = [
  {
    n: 12, folder: "Day-12-Vue-TypeScript-TaskFlow", name: "Vue 3 & TypeScript — Think in Vue",
    eyebrow: "Track 3 · Day 12 · Vue", branch: "feature/day-12", build: "<code>npm run build</code> (vue-tsc + Vite) passes",
    problems: [
      { title: "Due Label", lead: "A pure <code>dueLabel(dueDate, today)</code> in words.", examples: 9,
        rule: "<code>today</code> is injected — no <code>new Date()</code> without an argument", quality: "Month and year boundaries are not off by one" },
      { title: "History Composable", lead: "<code>useHistory</code> with undo and redo.", examples: 8,
        rule: "<code>canUndo</code> and <code>canRedo</code> are <code>computed</code>, with no <code>watch</code>", quality: "<code>set</code> with the same value adds no history, and <code>set</code> clears redo" },
      { title: "Task Filters Composable", lead: "<code>useTaskFilters</code> returns <code>visible</code>.", examples: 6,
        rule: "<code>visible</code> is a <code>computed</code> and the source array is never reordered", quality: "Missing due dates sort last and ties break by <code>id</code>" },
      { title: "Extend TaskFlow: Projects & Undo Delete", lead: "Project filter, open counts, undoable delete.", examples: 7,
        behaviours: ["Project filter and highlighted selection work", "Open counts per project update on every change", "New tasks go to the selected project", "Undo restores the task at its old position; only the last delete is undoable", "Selection survives a reload"],
        rule: "Counts are <code>computed</code> and the undo timer is cleared on unmount", quality: "<code>npm run build</code> passes" }
    ],
    bonus: ["B1 Ported Problem 3's rules to a React hook", "B2 Edit modal built with Teleport", "B3 Filters kept in the URL query", "B4 Deep-equal history entries are ignored"]
  },
  {
    n: 13, folder: "Day-13-Node-Basics-CLI", name: "Node.js Basics — Command Line Craft",
    eyebrow: "Track 3 · Day 13 · Node", branch: "feature/day-13", build: "<code>node src/cli.js</code> runs every command with no stack traces",
    problems: [
      { title: "Argument Parser", lead: "<code>parseArgs(argv, { booleans })</code> without packages.", examples: 10,
        rule: "No packages and no <code>util.parseArgs</code>", quality: "Pure function — no <code>process.argv</code> inside" },
      { title: "Task Table", lead: "<code>formatTable(tasks)</code> with computed widths.", examples: 4,
        rule: "Column widths come from the data, never hard-coded", quality: "An empty list and a 3-digit id both render correctly" },
      { title: "Safe JSON Store", lead: "<code>readJson</code> and <code>writeJsonAtomic</code>.", examples: 4,
        rule: "Only <code>ENOENT</code> means \"missing\" — broken JSON throws", quality: "Writes go to a <code>.tmp</code> file and are renamed" },
      { title: "Extend the CLI", lead: "Filters, <code>edit</code> and exit codes.", examples: 8,
        behaviours: ["<code>list --status</code> and <code>list --json</code> work", "<code>add --urgent</code> and <code>edit</code> work", "Bad usage prints Usage and exits 2; not found exits 1", "Errors go to stderr, data to stdout"],
        rule: "Exit codes proven in <code>exit-codes.md</code>", quality: "Parsing, formatting and file access reuse Problems 1–3" }
    ],
    bonus: ["B1 Compared with <code>util.parseArgs</code>", "B2 <code>--sort</code> and <code>--limit</code>", "B3 Per-command <code>--help</code>", "B4 Tab-completion script"]
  },
  {
    n: 14, folder: "Day-14-Node-Events-Streams-HTTP", name: "Events, Streams & HTTP — Honest CSV",
    eyebrow: "Track 3 · Day 14 · Node", branch: "feature/day-14", build: "<code>npm test</code> passes and leaves <code>data/tasks.json</code> untouched",
    problems: [
      { title: "Honest CSV", lead: "<code>toCsv(rows)</code> that survives commas, quotes and newlines.", examples: 3,
        rule: "Quotes are doubled, then the cell is wrapped — in that order", quality: "Opened in a spreadsheet, every cell is correct" },
      { title: "Lines From Chunks", lead: "<code>readLines</code> async generator.", examples: 5,
        rule: "Only the unfinished tail is kept in memory", quality: "A line split across chunks (and <code>\\r\\n</code> split) is whole" },
      { title: "Route Matcher", lead: "Table-driven <code>matchRoute</code> with precedence.", examples: 9,
        rule: "More literal segments win, regardless of table order", quality: "404 vs 405 are told apart; params are URL-decoded" },
      { title: "Extend the Project", lead: "CSV endpoint, 405 + Allow, event stats, tests.", examples: 5,
        behaviours: ["<code>GET /tasks.csv</code> streams with the right headers", "<code>?status=</code> filters; unknown status is 400", "Wrong method returns 405 with an <code>Allow</code> header", "<code>/stats</code> counts events, not controller calls"],
        rule: "Tests use a temp <code>DATA_FILE</code> (<code>git status</code> clean)", quality: "At least six tests pass" }
    ],
    bonus: ["B1 Body size limit (413)", "B2 Graceful shutdown on SIGINT", "B3 Gzip in the pipeline", "B4 CSV import with <code>readLines</code>"]
  },
  {
    n: 15, folder: "Day-15-Express-Basics", name: "Express — Paging, Sorting, Limiting",
    eyebrow: "Track 3 · Day 15 · Express", branch: "feature/day-15", build: "<code>npm test</code> passes",
    problems: [
      { title: "Paginate", lead: "<code>paginate(items, page, limit)</code> with clamping.", examples: 11,
        rule: "Pure and non-mutating", quality: "A page past the end returns the last page; limit is capped at 100" },
      { title: "Safe Sort", lead: "<code>sortTasks</code> with a whitelist.", examples: 7,
        rule: "Only whitelisted fields; unknown field sorts by <code>id</code>", quality: "Missing values last in both directions; ties by <code>id</code>; input unchanged" },
      { title: "Rate Limiter", lead: "<code>createLimiter</code> with an injected clock.", examples: 10,
        rule: "<code>now()</code> is injected — no <code>Date.now()</code> inside", quality: "Rejected calls are not recorded and old timestamps are dropped" },
      { title: "Extend the API", lead: "Paging, sorting, project stats, limiter.", examples: 3,
        behaviours: ["<code>GET /api/tasks</code> uses paginate and sort; headers set", "<code>GET /api/projects/:id/stats</code> is correct (overdue, percentDone)", "<code>POST /api/projects</code> validates; duplicate is 409", "429 with <code>Retry-After</code>; <code>/health</code> is not limited"],
        rule: "The limiter is created once, outside the middleware", quality: "Each new behaviour has a test with a temp data directory" }
    ],
    bonus: ["B1 ETag and 304", "B2 <code>?fields=</code>", "B3 <code>?q=</code> searches description too", "B4 Token-bucket limiter compared"]
  },
  {
    n: 16, folder: "Day-16-REST-API-Features", name: "REST API Features — Say No Properly",
    eyebrow: "Track 3 · Day 16 · Express", branch: "feature/day-16", build: "<code>npm test</code> passes",
    problems: [
      { title: "The Validator", lead: "Pure <code>validateTask(body, { partial })</code>.", examples: 10,
        rule: "Collects every message and never throws, whatever the body", quality: "A real-date check rejects <code>2026-02-30</code>" },
      { title: "Authorization Header", lead: "<code>parseBearer</code> and <code>verifyToken</code>.", examples: 7,
        rule: "Strict parsing: exactly <code>Bearer</code> + one space + token", quality: "A wrong-secret token and an expired token are both rejected" },
      { title: "Error Responses", lead: "<code>toErrorResponse(error, isProd)</code>.", examples: 7,
        rule: "A 5xx message is hidden in production", quality: "<code>null</code>, strings and bad statuses never throw" },
      { title: "Extend the API: Real Accounts", lead: "Register, hashed passwords, ownership.", examples: 8,
        behaviours: ["Register and login work; duplicates are 409", "Wrong name and wrong password return the identical 401", "<code>ownerName</code> comes from the token, never the body", "Another user's task is 404 for PATCH and DELETE", "Login is rate-limited (429 + Retry-After)"],
        rule: "No plaintext password anywhere — proven with <code>grep</code>", quality: "All eight walk-through rows have a test" }
    ],
    bonus: ["B1 Zod schema compared with hand validation", "B2 Refresh tokens with rotation", "B3 <code>helmet()</code> and a body limit", "B4 <code>/api/auth/me</code> and a React AuthProvider"]
  },
  {
    n: 17, folder: "Day-17-SQL-PostgreSQL-Fundamentals", name: "SQL Fundamentals — Ask the Database",
    eyebrow: "Track 3 · Day 17 · SQL", branch: "feature/day-17", build: "<code>reset.sql</code> runs twice in a row with no errors",
    problems: [
      { title: "The Right Rows", lead: "Eight questions, one <code>SELECT</code> each.", examples: 8,
        rule: "No hard-coded ids in any <code>WHERE</code>; Q4 skips blog, logo and Catalog", quality: "Q3 keeps tasks with no due date and Q5 is not fooled by <code>AND</code>/<code>OR</code>" },
      { title: "Pages of Tasks", lead: "<code>LIMIT</code>/<code>OFFSET</code> from <code>:page</code> and <code>:limit</code>.", examples: 9,
        rule: "<code>OFFSET</code> is computed from <code>:page</code> and <code>:limit</code>, never hard-coded", quality: "Ties break by <code>id</code>, no-date tasks are last both ways, and every id appears on exactly one page" },
      { title: "The Dashboard", lead: "One-row stats with an injected <code>today</code>.", examples: 6,
        rule: "One <code>SELECT</code> that reads the table once (<code>FILTER</code>, no subqueries)", quality: "<code>percent_done</code> rounds correctly (42, not 41) and an empty table gives 0" },
      { title: "Extend TaskFlow DB: Priorities & My Day", lead: "Priority, <code>updated_at</code>, My day, mark done, cleanup.", examples: 10,
        behaviours: ["<code>reset.sql</code> rebuilds 6 rows and 8 columns, twice in a row", "<code>priority</code> defaults to 2 and the starting priorities match by title", "My day lists 1, 4, 2 — priority before due date", "Mark done changes one row once; a repeat or a missing id is <code>UPDATE 0</code>", "Cleanup previews with the same <code>WHERE</code>, then deletes only task 3"],
        rule: "Every <code>UPDATE</code>/<code>DELETE</code> has a <code>WHERE</code> — proven with <code>grep</code>", quality: "All ten walk-through rows screenshotted" }
    ],
    bonus: ["B1 <code>estimate_hours</code> with <code>sum</code> and <code>avg</code>", "B2 100,000 rows with <code>generate_series</code>, timed in psql", "B3 <code>EXPLAIN</code> read and explained", "B4 CSV export with psql's copy compared with Day 14"]
  }
];

function buildTasks(d) {
  const model = [];
  const warm = d.problems.length; // unused, kept for clarity
  model.push({
    id: "t1", title: "Warm-up — predict, then run",
    lead: "Six short snippets. Write each prediction in <code>predictions.md</code> <em>before</em> you run it.",
    deliverable: "predictions.md",
    sections: [{
      sid: "1.1", title: "Predictions", note: "Honesty is the point: a wrong prediction you explain teaches more than a right one you guessed.",
      checks: [
        ["w_predicted", "Wrote all six predictions in <code>predictions.md</code> <em>before</em> running anything"],
        ["w_explained", "Ran them and explained every miss in one sentence"]
      ]
    }]
  });

  d.problems.forEach((p, i) => {
    const id = i + 2;
    const checks = [["p" + id + "_approach", "Wrote 2–5 lines in <code>APPROACH.md</code> <em>before</em> coding"]];
    if (p.behaviours) {
      p.behaviours.forEach((b, j) => checks.push([`p${id}_b${j + 1}`, b]));
    } else {
      checks.push([`p${id}_examples`, `All ${p.examples} examples produce the expected output (my check script prints them)`]);
    }
    checks.push([`p${id}_rule`, p.rule]);
    checks.push([`p${id}_quality`, p.quality]);
    model.push({
      id: "t" + id, title: `Problem ${i + 1} — ${p.title}`, lead: p.lead,
      deliverable: p.behaviours ? "Working feature + tests + screenshots" : "Module + check script + screenshot",
      sections: [{ sid: id + ".1", title: "Outcomes", note: "Tick a check only when you have seen it hold.", checks }]
    });
  });

  const sid = d.problems.length + 2;
  model.push({
    id: "t" + sid, title: "Ship it",
    lead: `Work on <code>${d.branch}</code>, make sure it passes, and send the repository.`,
    deliverable: "Repo + PR + post",
    sections: [
      {
        sid: sid + ".1", title: "Submission",
        checks: [
          ["s_notes", "<code>NOTES.md</code> answers all four questions in my own words"],
          ["s_pr", `Opened one PR from <code>${d.branch}</code> with the problems and screenshots`],
          ["s_green", d.build],
          ["s_post", "Published the LinkedIn post"]
        ],
        inputs: [
          { k: "repo_url", type: "url", label: "Repository link", hint: "— required", ph: "https://github.com/…" },
          { k: "pr_url", type: "url", label: "Pull request link", hint: "— required", ph: "https://github.com/…/pull/1" },
          { k: "post_url", type: "url", label: "LinkedIn post link", hint: "— required", ph: "https://linkedin.com/posts/…" }
        ]
      },
      {
        sid: "Bonus", title: "Optional — bonus problems", optional: true,
        note: "Same format as the problems. Skip them if you are out of time; they never block a submission.",
        checks: d.bonus.map((b, j) => ["b" + (j + 1), b])
      }
    ]
  });
  return model;
}

function labelsOf(tasks) {
  const req = [], opt = [];
  tasks.forEach((t, ti) => t.sections.forEach(s => (s.checks || []).forEach(([, label]) => {
    (s.optional ? opt : req).push(`T${ti + 1}.${s.sid} ${plain(label)}`);
  })));
  return { req, opt };
}

for (const d of DAYS) {
  const NN = String(d.n).padStart(2, "0");
  const tasks = buildTasks(d);
  const { req, opt } = labelsOf(tasks);
  const salt = `js-everywhere-day${NN}-${SALT_VERSION[d.n]}`;
  const prefix = "D" + d.n;

  let html = template;
  const swap = (from, to) => {
    if (!html.includes(from)) throw new Error(`template lost: ${from}`);
    html = html.split(from).join(to);
  };

  html = html.replace(/const TASKS = \[[\s\S]*?\n\];\n\nconst REQUIRED_INPUTS = \[[^\]]*\];/,
    () => "const TASKS = " + JSON.stringify(tasks, null, 2) + ";\n\nconst REQUIRED_INPUTS = " + JSON.stringify(["repo_url", "pr_url", "post_url"]) + ";");
  html = html.replace(/const ENDPOINT = "[^"]*";/, 'const ENDPOINT = "";');
  html = html.replace(/\/\* Which assignment this is[^*]*\*\/\nconst DAY = 6;/, `/* Day ${NN}: code-only until Code.gs allows day > 10. */\nconst DAY = ${d.n};`);

  swap("<title>Day 06 Submission Desk</title>", `<title>Day ${NN} Submission Desk</title>`);
  swap("Track 1 · Day 6 · Parts 1–9", d.eyebrow);
  swap("<h1>Day 06 — TypeScript, APIs + Task Manager</h1>", `<h1>Day ${NN} — ${esc(d.name)}</h1>`);
  swap("Work through the twenty-four tasks", `Work through the ${tasks.length} tasks`);
  swap("<h2>Day 06 Desk</h2>", `<h2>Day ${NN} Desk</h2>`);
  swap("0 of 24 tasks complete", `0 of ${tasks.length} tasks complete`);
  swap("Day 06 assignment — data model", `Day ${NN} assignment — data model`);
  swap("The Day 06 roster", `The Day ${NN} roster`);
  swap("Day 06 submission code", `Day ${NN} submission code`);
  swap("tools/decode-day06.js", `tools/decode-day${NN}.js`);
  swap("D6.<payload-b32>.<sig>", `${prefix}.<payload-b32>.<sig>`);
  swap('"js-everywhere-day06-v2"', `"${salt}"`);
  swap('return "D6." + payload', `return "${prefix}." + payload`);
  swap('parts[0] !== "D6"', `parts[0] !== "${prefix}"`);
  swap("Not a Day 06 code.", `Not a Day ${NN} code.`);
  swap('"js-everywhere-day06"', `"js-everywhere-day${NN}"`);
  swap("isn't on the Day 06 roster", `isn't on the Day ${NN} roster`);
  swap("[day06]", `[day${NN}]`);
  html = html.replace(/const FIELD_NAMES = \{[\s\S]*?\n    \};/,
    () => 'const FIELD_NAMES = {\n      repo_url: "repo link",\n      pr_url: "pull request link",\n      post_url: "LinkedIn link"\n    };');
  swap("state.inputs.t7_repo_url", "state.inputs.repo_url");
  swap("state.inputs.t8_post_url", "state.inputs.post_url");
  html = html.replace(/\/\* Bits -> base32 string[\s\S]*?\*\//, m => m.replace(/67 checks = 67 bits/, `${req.length + opt.length} checks = ${req.length + opt.length} bits`));

  fs.writeFileSync(path.join(root, "app", `day${NN}-tracker.html`), html);

  const codecBody = html.match(/\/\* =+\n\s+Day \d\d submission code[\s\S]*?\n\}\n(?=<\/script>)/)[0];
  fs.writeFileSync(path.join(__dirname, `codec-day${NN}.js`), codecBody + EXPORTS);

  const dec = decodeTemplate
    .replace(/Day 06/g, `Day ${NN}`).replace(/day06/g, `day${NN}`)
    .replace(/D6\./g, `${prefix}.`)
    .replace("Day 01–05 codes are rejected", "Other days' codes are rejected")
    .replace("const DAY = 6;", `const DAY = ${d.n};`)
    .replace('"  Day 0" + DAY', '"  Day " + String(DAY).padStart(2, "0")');
  fs.writeFileSync(path.join(__dirname, `decode-day${NN}.js`), dec);

  fs.writeFileSync(path.join(__dirname, `checks-day${NN}.json`), JSON.stringify({
    required: req.length, optional: opt.length, total: req.length + opt.length, labels: req.concat(opt)
  }, null, 2) + "\n");

  console.log(`day${NN}: ${tasks.length} tasks, ${req.length} required + ${opt.length} bonus checks`);
}
