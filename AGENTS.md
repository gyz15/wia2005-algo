# AGENTS.md — AlgoViz

## Commands
```bash
pnpm dev              # Vite dev server
pnpm build            # tsc -b && vite build (typecheck + bundle)
pnpm lint             # eslint .
pnpm test             # vitest run (all tests)
pnpm test -- [glob]   # single file/pattern, e.g. pnpm test -- sorting
```
**Build order matters:** `build` runs `tsc -b` first — type errors block the bundle.

## Architecture
```
src/
  App.tsx                     # HashRouter + 2 routes
  shared/
    components/layout/        # AppShell (sidebar state) / Sidebar / TopNav / AlgoHeader
    components/ui/            # shadcn/ui (new-york style)
    components/player/        # PlaybackControls / InputForm / PseudoPanel
    components/canvas/        # drawBar, drawText, useCanvas hook
    stores/                   # usePlayback, useAlgorithm (Zustand)
    types/                    # AnimationStep<T>, AlgorithmModule, InputField, …
    utils/topics.ts           # 12 categories, only sorting has algorithms
  features/sorting/
    SortingPage.tsx           # Left: viz+controls, Right: input+pseudo
    components/SortingVisualizer.tsx
    algos/                    # 6 generators: bubble, insertion, selection, merge, quick, heap
    algos/__tests__/sorting.test.ts  # 42 tests
  lib/utils.ts                # cn() helper
```

## Key gotchas

### Tailwind v4
- No `tailwind.config.*` — all config lives in `src/index.css` via `@theme inline { ... }`
- Uses `@import "tailwindcss"` not `@tailwind` directives
- `@apply` works but `@utility` cannot be nested (see `tw-animate-css` removal)

### TypeScript 6.0
- `erasableSyntaxOnly: true` — no enums, no namespaces, no parameter properties. Only type annotations.
- `verbatimModuleSyntax: true` — use `import type` for type-only imports, or they'll be elided.

### Routing
- **HashRouter only** — GitHub Pages can't handle BrowserRouter. All links are `/#/path`.
- Only 2 routes: `/` (LandingPage redirects to first algo) and `/sorting/:algoId`.

### Algorithm contract
- Algorithms are `function*` generators yielding `AnimationStep<TState>` objects.
- `setGenerator` eagerly drains the full generator into `steps[]` for seek (backward/forward).
- Each step yields a **fresh copy** of data (spread array) — not mutated references.
- `InputForm` auto-unwraps single-field inputs: if schema has 1 field, passes value directly to `execute()`.
- `SortingVisualizer.extractArray()` handles both `number[]` and `{ array: number[] }` shapes.

### GitHub Pages deploy
- `vite.config.ts` has `base: './'` for relative asset paths.
- CI: pnpm v9, Node 22, triggers on push to `main`.

### Testing
- `vitest.config.ts` merges `vite.config.ts` — `@/*` alias works in tests.
- `src/test-setup.ts` adds jest-dom matchers (`toBeInTheDocument`, etc.).
- `globals: true` — no need to import `describe`/`it`/`expect`.

### Components
- shadcn config writes UI components to `src/shared/components/ui` (relative paths, not `@/`).
- `tw-animate-css` was removed from `index.css` — it caused `@utility cannot be nested` build error with Tailwind v4.
