---
name: forge-code-standards
description: Forge's coding standard. Use before writing, changing or reviewing any code in this repo (desktop app, cloud, website), and when splitting or refactoring a file. Covers separation of concerns, the custom hooks pattern, one component per file, folder layout, file size limits, naming, comments and tests.
---

# Forge code standards

Clean code matters here more than speed. Every change leaves the code at least as clean as it found it. When a file you touch breaks a rule below, fix that part as you go.

## 0. Three layers: Data, Logic, Presentation (DLP)

Every piece of code belongs to exactly one layer, and lives in that layer's files:

| Layer | Renderer | Main process / cloud |
| --- | --- | --- |
| **Data** | `queries/*.ts` (TanStack Query around `window.forge`), `stores/*.ts` (Zustand) | storage modules: files, DB, KV, network, child processes |
| **Logic** | `hooks/use*.ts` (state, effects, handlers) and `lib/*.ts` (pure functions) | pure modules: rules, calculations, parsing, layout |
| **Presentation** | components (`.tsx`): JSX only, wired to hooks | IPC handlers / routes: validate, call logic, return |

Dependencies point one way: Presentation uses Logic, Logic uses Data. Never the other way, and Presentation never reaches Data directly.

**Abstract, don't rewrite.** When you separate layers, move the existing code into the right file as it is: same statements, same names, same comments. Change only what moving requires (imports, parameters a hook now takes, the object it returns). Rewriting logic while moving it hides behaviour changes and is not allowed in a refactor.

## 1. One concern per file

A file does one kind of job. Never mix these in one file:

| Kind | What it holds | What it never holds |
| --- | --- | --- |
| **Component** (`.tsx`) | JSX, and wiring props to hooks | `useEffect` logic, IPC calls, data shaping, business rules |
| **Hook** (`useX.ts`) | State, effects, queries, event handlers, returned as one object | JSX |
| **Logic** (`.ts`) | Pure functions: calculations, parsing, formatting, layout | React, IPC, `window`, side effects |
| **Query** (`queries/*.ts`) | TanStack Query hooks around one `window.forge` area | UI state |
| **Store** (`stores/*.ts`) | Zustand state shared across the app | Feature logic |

## 2. The custom hooks pattern (renderer)

- A component file holds one component and nothing else: no helper functions, no constants, no React hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useQuery`…). Even a one-line open/closed toggle goes in a hook (`useToggle`, or the component's own `use<Component>` hook). The only hooks a component calls are custom ones.
- Constants (labels, option lists, limits) live in the feature's `lib/constants.ts` (or `lib/<topic>.ts`).
- Components never import `queries/` or `stores/`; their hooks do.

- A component calls hooks and renders. Its body is hook calls, a few derived values, then JSX.
- Each concern gets its own hook: `useBoardView` (pan and zoom), `useFrameSelection`, `useCutPaste`, `usePageActions`. Not one giant `useEverything`.
- A hook returns a named object (`{ view, zoomAt, fit }`), never a long tuple.
- A hook takes what it needs as arguments. It doesn't reach into another component's internals.
- Hooks that talk to the main process go through `queries/` or a feature hook. Components never call `window.forge` directly.
- Keyboard and window listeners live in hooks (`useKeyboardShortcuts`, `useWindowEvent`), never inline in a component.
- Pure decisions inside a hook (what to move, where to place, which label) are functions in a logic file. The hook calls them. Logic files are what we unit test.

## 3. One component per file

- One exported component per `.tsx` file, named like the file (`PageList.tsx` exports `PageList`).
- A small private piece (under ~25 lines, used only there) may stay. Anything bigger, or reused, gets its own file.
- Shared UI primitives live in `components/ui/` (shadcn-style, on Forge's tokens). Feature-specific pieces live in their feature folder.

## 4. Folder layout

```
renderer/src/features/<feature>/
  <Feature>View.tsx          the feature's top component: composes the others
  components/<Piece>.tsx     one component each
  hooks/use<Thing>.ts        one concern each
  lib/<topic>.ts             pure logic (+ <topic>.test.ts beside it)
  types.ts                   types shared inside the feature
```

Main process (`main/`):

- `ipc/*-handlers.ts` stay thin: validate the arguments with zod, call a service, return. No logic.
- `services/<area>/` split by concern: storage (reading and writing files), domain logic (pure, tested), watchers, servers. A service file over ~400 lines is doing too much.

Cloud and website follow the same idea: route or handler files wire things together, logic lives in its own module.

## 5. Size limits (guides, not excuses)

- Component: ~150 lines. File: ~300 lines. Function: ~50 lines.
- Over the limit means "split by concern", not "split at line 150". Each new file must make sense on its own.

## 6. Naming

- Components `PascalCase.tsx`, hooks `useCamelCase.ts`, logic `kebab-case.ts`.
- Names say what something is for in plain words: `moveFramesToPage`, not `handleMove2`.
- Booleans read as questions: `isStyleFrame`, `hasChanges`.

## 7. Comments

- Match the code around you: short plain-language comments that say why, not what.
- Every exported function, hook and component gets a one-line doc comment saying what it's for.
- No commented-out code. No TODOs without a reason.

## 8. Types

- No `any`. Shared shapes live in `@shared/models` (crossing IPC) or the feature's `types.ts`.
- Explicit return types on exported functions (lint enforces it).

## 9. Tests

- Pure logic: unit tests beside it (`lib/<topic>.test.ts`).
- Main services: unit tests with a temp folder (see `services/artifacts/*.test.ts`).
- User-facing flows: a Playwright test in `tests/e2e/`.
- A refactor never changes behaviour. Run `pnpm typecheck`, `pnpm lint` and `pnpm test` before and after; all must pass.

## 10. Before you finish

1. Each file you touched does one job.
2. No component holds effects, IPC calls or business logic.
3. New logic has a test.
4. Typecheck, lint and tests pass.
5. Never build into `out/` while a dev app is running from the same folder.
