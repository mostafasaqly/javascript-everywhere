# Day 12 Assignment — Think in Vue

**Starts from:** TaskFlow v0.5 (Vue) · **⏱ Budget:** 7–8 hours over 6 days · **Format:** [`tools/ASSIGNMENT-FORMAT.md`](../tools/ASSIGNMENT-FORMAT.md)

> The README's build is the *study*. This is the *thinking*: three small problems you solve in isolation, then one that grows the app. Write 2–5 lines in `APPROACH.md` **before** coding each problem.

Problems 1–3 live in one Vite project, `day-12-problems/`, one folder per problem. Problems 2 and 3 are Vue composables; test them with a plain `.ts` script that imports `vue` (`ref`, `computed` work outside components) and run it with `node`.

---

## Warm-up — Predict, then run (30 min)

Write your prediction for each in `predictions.md` *before* running it. For every miss, explain why in one sentence.

1. `const n = ref(1); const d = computed(() => n.value * 2); n.value = 5; console.log(d.value)`
2. `const state = reactive({ count: 1 }); const { count } = state; state.count = 9; console.log(count)`
3. `const a = ref([1, 2]); const b = a.value; a.value = [3]; console.log(b)`
4. A template has `{{ items.length && 'many' }}` and `items` is `[]`. What is rendered?
5. A card has `@click="select"` and its button has `@click="remove"` (no `.stop`). You click the button. What runs, in what order?
6. `watch(n, cb)` where `n = ref(0)`. You set `n.value = 0`. Does `cb` run?

---

## Problem 1 — Due Label

🟢 **Easy** · pure functions, dates, TypeScript

### Description
The card must say *when* a task is due, in words. Write the pure function behind it. It takes `today` as an argument so it can be tested exactly.

### Signature
```ts
export function dueLabel(dueDate: string | undefined, today: string): string
// both dates are "YYYY-MM-DD"
```

### Rules
- No `dueDate` → `"No due date"`
- Same day → `"Due today"`; next day → `"Due tomorrow"`
- Later → `"Due in N days"`
- Earlier → `"Overdue by 1 day"` / `"Overdue by N days"` (note the singular)

### Examples
| `dueDate` | `today` | Result |
|---|---|---|
| `undefined` | `2026-11-10` | `No due date` |
| `2026-11-10` | `2026-11-10` | `Due today` |
| `2026-11-11` | `2026-11-10` | `Due tomorrow` |
| `2026-11-15` | `2026-11-10` | `Due in 5 days` |
| `2026-11-09` | `2026-11-10` | `Overdue by 1 day` |
| `2026-11-05` | `2026-11-10` | `Overdue by 5 days` |
| `2026-03-01` | `2026-02-28` | `Due tomorrow` ← **trap**: month boundary |
| `2027-01-02` | `2026-12-30` | `Due in 3 days` ← **trap**: year boundary |
| `2026-02-28` | `2026-03-01` | `Overdue by 1 day` |

### Constraints
- Do **not** call `new Date()` with no argument. `today` is injected.
- Counting days by subtracting local-time `Date`s can be off by one when the clocks change. Your answer must not be.
- Prove it: run the nine examples from a `node` script and paste the output.

<details><summary>💡 Hint 1</summary>Compare **calendar days**, not time of day. What happens if you parse both strings the same way, at the same time of day?</details>
<details><summary>💡 Hint 2</summary>`Date.parse("2026-03-01T00:00:00Z")` is the same instant in every time zone. Divide the difference by 86 400 000.</details>

**✅ Deliverable:** `problem-1/dueLabel.ts`, `problem-1/check.ts` (the table above as asserts), 1 screenshot of the output.

---

## Problem 2 — History Composable

🟡 **Medium** · `ref`, `computed`, composables

### Description
Build `useHistory`: it holds one value and remembers its past, so the edit form can offer **Undo** and **Redo**.

### Signature
```ts
export function useHistory<T>(initial: T): {
  present: Ref<T>
  canUndo: ComputedRef<boolean>
  canRedo: ComputedRef<boolean>
  set(value: T): void
  undo(): void
  redo(): void
}
```

### Behaviour
- `set(v)` makes `v` the present, remembers the old present, and **clears the redo stack**.
- `set` with the value that is already present (`===`) does nothing.
- `undo()` / `redo()` do nothing when there is nothing to undo/redo — no error.

### Examples
Start with `useHistory("a")`:

| # | Action | `present` | `canUndo` | `canRedo` |
|---|---|---|---|---|
| 1 | `set("b")`, `set("c")` | `c` | true | false |
| 2 | `undo()` | `b` | true | true |
| 3 | `undo()` | `a` | false | true |
| 4 | `undo()` | `a` | false | true ← **trap**: undo at the start |
| 5 | `redo()` | `b` | true | true |
| 6 | `set("d")` | `d` | true | false ← redo history is gone |
| 7 | `set("d")` | `d` | true | false ← same value: no new entry |
| 8 | `redo()` | `d` | true | false |

### Constraints
- `canUndo` and `canRedo` are **`computed`**, not stored booleans.
- No `watch`. No `any`.
- Prove it: a script that performs the eight actions and prints the table.

<details><summary>💡 Hint 1</summary>Two stacks plus the present value. `set` pushes the present on the *past* stack.</details>
<details><summary>💡 Hint 2</summary>Where does the redo stack go on `set`? What does the table row 6 tell you?</details>

**✅ Deliverable:** `problem-2/useHistory.ts`, `problem-2/check.ts`, 1 screenshot.

---

## Problem 3 — Task Filters Composable

🟡 **Medium** · `computed`, sorting, stability

### Description
Move the search/filter/sort logic out of `App.vue` into a composable, so the page only renders.

### Signature
```ts
export function useTaskFilters(tasks: Ref<Task[]>): {
  search: Ref<string>
  status: Ref<TaskStatus | 'all'>
  sort: Ref<'title' | 'due'>
  visible: ComputedRef<Task[]>
}
```

### Rules
- The text matches the **title or description**, case-insensitive, ignoring spaces at both ends of the search text.
- `status` filters; `'all'` means no filter.
- `sort: 'title'` — alphabetical, **ignoring case**; ties by `id`.
- `sort: 'due'` — earliest first; tasks **without** a due date go last; ties by `id`.
- `visible` is a **new array**. It never reorders `tasks` itself.

### Examples
Data (`id · title · description · status · dueDate`):
```
1 · Write docs   · Explain the API   · done
2 · build list   · cards             · todo        · 2026-11-10
3 · Design login · write the form    · in-progress · 2026-11-06
4 · Build list v2 ·                  · todo
```
| Settings | `visible` ids |
|---|---|
| defaults (`title`, `all`, empty search) | `2,4,3,1` ← **trap**: `build list` before `Build list v2` before `Design`, and `Write` last |
| `sort = due` | `3,2,1,4` ← no-date tasks `1` and `4` last, by id |
| `search = "  WRITE "` (sort still `due`) | `3,1` ← matches `Write docs` *and* the description `write the form` |
| …and `status = done` | `1` |
| `search = ""`, `status = todo`, `sort = title` | `2,4` |
| then `tasks.value.push({ id: 5, title: "aardvark", … status: "todo" })` | `5,2,4` ← no manual refresh |

### Constraints
- `visible` is a `computed`; you may not use `watch` or write into `visible`.
- `[...].sort()` mutates. Prove `tasks.value` is unchanged after sorting.
- No `any`.

<details><summary>💡 Hint 1</summary>`localeCompare` with `{ sensitivity: "base" }` compares without case.</details>
<details><summary>💡 Hint 2</summary>Write the comparator as `(a, b) => primary(a, b) || a.id - b.id`.</details>

**✅ Deliverable:** `problem-3/useTaskFilters.ts`, `problem-3/check.ts`, 1 screenshot.

---

## Problem 4 — Extend TaskFlow: Projects & Undo Delete

🟠 **Medium+** · extends the README's app

### Description
Add **projects** to the Vue app, and let the user **undo the last delete**.

### Behaviour
1. The sidebar lists three projects. Clicking one filters the visible tasks to it; "All" clears the filter. The selected project is highlighted.
2. Each sidebar entry shows its **open** task count (tasks not done). The counts update on every change.
3. New tasks are created in the selected project (or project 1 if "All" is selected).
4. Deleting a task shows a bar *"Task deleted — Undo"* for 5 seconds. **Undo** puts the task back **at its old position** with its old `id`. A second delete replaces the bar (only the last delete is undoable).
5. Projects and the selection survive a reload.

### Walk-through (verify each step by hand)
| Step | Action | Expected |
|---|---|---|
| 1 | Select *Mobile* | only Mobile tasks; its count is highlighted |
| 2 | Add "Plan beta" | appears in the list; Mobile open count +1 |
| 3 | Delete the first task | task gone; undo bar shows |
| 4 | Click **Undo** | the task is first again; counts restored |
| 5 | Delete two tasks quickly, Undo | only the **second** one returns |
| 6 | Wait 5 s after a delete | the bar disappears; undo no longer possible |
| 7 | Reload | project selection kept |

### Constraints
- Project counts are `computed`; no stored counters.
- Use **Problem 2's `useHistory`** or your own composable for the undo — not a second copy of the task list.
- The 5-second timer is cleared on unmount (no leaks); prove it with a short note in `NOTES.md`.
- `npm run build` passes.

<details><summary>💡 Hint 1</summary>Store the deleted task **and its index**. Insert it back with `splice`.</details>
<details><summary>💡 Hint 2</summary>The timer is a `watch` or `watchEffect` with a cleanup, or `setTimeout` cleared in `onUnmounted`.</details>

**✅ Deliverable:** the updated app + 2 screenshots (sidebar with counts, the undo bar).

---

## Ship it (45 min)

- `NOTES.md` — four questions, two sentences each: (1) What is the one thing in Vue you'd still get wrong in React, and vice versa? (2) Why must `visible` be `computed` and not a `watch` that writes an array? (3) What would you change in Problem 3 to sort **on the server**? (4) Which of the four problems took longest, and why?
- One PR from `feature/day-12`; run `npm run build` before every commit.
- One LinkedIn post: *"I built the same app in React and Vue — here's what's the same."*

## Bonus (optional)

- **B1** — Port Problem 3's rules to **React** as a custom hook with `useMemo`; compare line counts.
- **B2** — Add a `<Teleport>`-based modal for editing a task.
- **B3** — Persist the filters in the URL query with `vue-router`.
- **B4** — Write `useHistory` so `set` with an *equal object* (`JSON.stringify`) is ignored too. What does that cost?
