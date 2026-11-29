# Day 12 — Vue 3 & TypeScript: TaskFlow Again

**Track 2 · Day 12** · TaskFlow **v0.5 (Vue)** · Code: [`Code/Day 12- Vue Js/taskflow`](../Code/Day%2012-%20Vue%20Js/taskflow) · Book: Chapter 14, *The Vue twin*

> Days 07–11 built TaskFlow in React. Today you build the **same app** in Vue. You already know the ideas (components, props down, events up, state, effects). The point of the day is to see them in a second notation, so you stop confusing *the idea* with *the framework*.

## What you build

A Vue 3 + TypeScript TaskFlow with typed components, search and filters, create/edit in one form, and saved tasks — everything the React app had at Module 05, with no router and no server yet.

## Lessons

| # | Lesson | By the end you can |
|---|---|---|
| 01 | What is Vue? | Explain declarative + reactive, and map React words to Vue words. |
| 02 | Create & clean | `npm create vite@latest taskflow -- --template vue-ts`, run it, delete the starter files. |
| 03 | Template syntax | Use `{{ }}`, `:bind`, `@event`, `v-if`, `v-for` (with `:key`). |
| 04 | Components & layout | Build `AppHeader`, `AppSidebar`, `TaskCard`; use them from `App.vue`. |
| 05 | TypeScript basics | Type a `Task`, a `TaskStatus` union and `TaskFormValues` in `src/types.ts`. |
| 06 | Props & emits | `defineProps<…>()`, `withDefaults`, `defineEmits<{ toggle: [id: number] }>()`. |
| 07 | Slots | Build `TaskSection` with a default slot and a named `header` slot. |
| 08 | State: `ref`, `reactive`, `computed` | Add, toggle and delete tasks; derive counts instead of storing them. |
| 09 | Forms: `v-model` | One `TaskForm` for create **and** edit, validated with a `computed`. |
| 10 | `watch`, `watchEffect`, lifecycle | Update `document.title`, listen for Escape and `/`, focus the search box. |
| 11 | Composables | Extract `useLocalStorage` and `useTasks`; `App.vue` only renders. |

## Setup

```bash
npm create vite@latest taskflow -- --template vue-ts
cd taskflow
npm install
npm run dev          # http://localhost:5173
```

Node 22.12+ is required by current Vite. `npm run build` runs `vue-tsc` first, so **type errors in templates fail the build**.

## Files you create

```text
src/
├── components/   AppHeader.vue, AppSidebar.vue, TaskCard.vue, TaskForm.vue, TaskSection.vue
├── composables/  useLocalStorage.ts, useTasks.ts
├── utils/        collections.ts (findById, removeById), format.ts (statusLabel, formatDueDate)
├── types.ts
├── App.vue  main.ts  style.css
```

## React ↔ Vue cheat sheet

| React | Vue |
|---|---|
| `useState` | `ref()` — `.value` in script, unwrapped in the template |
| derived value | `computed(() => …)` — cached |
| `useEffect` + dependency array | `watch(source, cb)` or `watchEffect(cb)` — dependencies tracked automatically |
| `useEffect(…, [])` + cleanup | `onMounted` + `onUnmounted` |
| `useRef` to a DOM node | `useTemplateRef('name')` |
| props + `interface` | `defineProps<{…}>()` |
| callback props (`onDelete`) | `defineEmits` → `emit('delete', id)` |
| `children` | `<slot />` |
| `value` + `onChange` | `v-model` |
| custom hook | composable (`useX()`) |

## Key ideas

- **Reactive** means Vue *tracks* what a template or `computed` reads and updates exactly that. You may mutate (`task.status = 'done'`); React would need a new object.
- A **`ref` needs `.value` in `<script>`**, never in `<template>`. Forgetting it is the #1 Vue bug.
- **Props are read-only.** The child **emits**; the parent decides.
- **`v-for` needs `:key`** from data (`task.id`), never the index — same reason as React.
- Destructuring a `reactive` object (`const { x } = state`) **loses reactivity**. Keep the object or use `toRefs`.
- `@click.stop` stops the card's own click from firing when you press a button inside it.
- Composables share *logic*, not *data*: every `useTasks()` call creates its own tasks. To share one list, declare it outside the function or use a store (Pinia).

## Checkpoint v0.5

- [ ] `npm run build` passes (`vue-tsc` + Vite) with no errors
- [ ] Add, edit, toggle and delete work; the open count updates by itself
- [ ] Search and status filter combine; "no tasks" appears when nothing matches
- [ ] Reload the page: tasks are still there (`localStorage`)
- [ ] Escape cancels an edit; `/` focuses the search box
- [ ] `document.title` shows how many tasks are left

## Where to find the code

[`Code/Day 12- Vue Js/taskflow`](../Code/Day%2012-%20Vue%20Js/taskflow) — compare your `src/` with it. Slides: `vue-typescript-taskflow.pptx`.

## Assignment

See [ASSIGNMENT.md](./ASSIGNMENT.md).
