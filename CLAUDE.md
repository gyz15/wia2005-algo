# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev              # Vite dev server (HMR)
pnpm build            # tsc -b && vite build (typecheck + bundle)
pnpm lint             # eslint .
pnpm test             # vitest run (all tests)
pnpm test -- sorting  # single file/pattern via vitest glob
pnpm test:watch        # vitest (watch mode, no --run)
```

`build` runs `tsc -b` first — type errors block the bundle. `pnpm preview` serves the built output.

## Architecture

```
src/
  App.tsx                     # HashRouter + 4 routes under AppShell layout, wrapped in <TooltipProvider>
  main.tsx                    # React 19 StrictMode entry
  shared/
    components/layout/        # AppShell / Sidebar / TopNav / AlgoHeader
    components/ui/            # shadcn/ui (new-york style) — button, card, collapsible, command, dialog, input, popover, scroll-area, select, separator, sheet, slider, tooltip
    components/player/        # PlaybackControls / InputForm / PseudoPanel / usePlaybackTimer
    components/canvas/        # useCanvas hook + drawBar/drawText primitives (ResizeObserver-based, devicePixelRatio scaling for HiDPI)
    stores/                   # usePlayback, useAlgorithm (Zustand)
    types/                    # TopicId, Topic, AlgorithmMeta, InfoPageMeta, AlgorithmModule<TState>, AnimationStep<TState>, InputField, Highlight, Annotation
    utils/topics.ts           # 12 topic categories; "sorting" has 6 algorithms, "complexity" has 5 info pages, rest are placeholder
    utils/theme.ts            # Canvas color scheme (light/dark), called at module load time
  features/sorting/
    SortingPage.tsx           # Left: canvas viz + playback, Right: input + pseudocode panel
    components/SortingVisualizer.tsx  # Reads from usePlayback store, draws bars on <canvas>
    algos/                    # 6 sorting algorithm modules (bubble, insertion, selection, merge, quick, heap)
    algos/__tests__/sorting.test.ts   # 42 tests — plain sort functions, not the generators
  features/info/
    InfoPage.tsx              # Renders markdown content via react-markdown + remark-gfm
  routes/
    LandingPage.tsx           # Redirects to first sorting algo
    TopicPage.tsx             # Topic detail — lists algorithms + learning material cards
  content/                    # Markdown files imported as raw strings via `?raw` suffix
    index.ts                  # contentMap: ContentId → { title, content }
  lib/utils.ts                # cn() — clsx + tailwind-merge

index.html                    # Vite entry HTML
```

## Tech Stack

- **React 19** with **React Router 7** (HashRouter — needed for GitHub Pages)
- **Tailwind v4** — no `tailwind.config.*`, all config in `src/index.css` via `@theme inline { ... }`
  - Uses `@tailwindcss/vite` plugin in `vite.config.ts`
  - Uses `@tailwindcss/typography` plugin for prose/markdown styling
  - Dark mode via `@custom-variant dark (&:is(.dark *))`
  - Fonts: `Inter` (sans), `JetBrains Mono` (mono)
  - `tw-animate-css` removed due to Tailwind v4 `@utility` nesting conflict
- **TypeScript 6.0** — `erasableSyntaxOnly: true` (no enums, no namespaces), `verbatimModuleSyntax: true` (use `import type` for type-only imports)
- **Zustand 5** for state management (`usePlayback` and `useAlgorithm` stores)
- **Canvas 2D** for visualization (no D3 rendering — D3 packages are available but unused in viz)
- **Prism.js** for pseudocode syntax highlighting
- **cmdk** for command-palette search (cmd+k)
- **lucide-react** for icons
- **react-markdown** + **remark-gfm** for rendering markdown content in InfoPage
- **recharts** and **d3-force/hierarchy/scale** — declared but not yet used in viz (reserved for future graph/tree visualizations)
- **Vitest 4** + `@testing-library/react` — jsdom environment, `globals: true` (no need to import `describe`/`it`/`expect`)

## Routing

- **HashRouter only** — all paths are `/#/...`.
- Routes: `/` → LandingPage, `/:topicId` → TopicPage, `/sorting/:algoId` → SortingPage, `/:topicId/:contentId` → InfoPage.
- `vite.config.ts` has `base: './'` for relative asset paths (required for GitHub Pages deploy).

## Algorithm Contract (critical)

Algorithms implement `AlgorithmModule<TInput, TState>`:

```ts
interface AlgorithmModule<TInput, TState> {
  meta: AlgorithmMeta;                           // id, name, description, complexity { time, space }
  category: TopicId;                             // e.g. 'sorting'
  inputSchema: { fields: InputField[] };         // Defines input fields for InputForm
  generateInput: () => TInput;                   // Generates default random input
  execute: (input: TInput) => Generator<AnimationStep<TState>>;  // THE CORE — a function* generator
  pseudoCode: string[];                          // Lines of pseudocode (Python-style)
  parseInput?: (raw: string) => TInput;          // Optional: parse raw string input
}
```

Key rules:
- `execute()` is a **`function*` generator** yielding `AnimationStep<TState>` objects.
- `Step.data` must be a **fresh copy** (e.g. `[...arr]`) — not a mutated reference.
- `Step.pseudoLine` (0-indexed) highlights the corresponding line in `pseudoCode[]`.
- `Step.highlights` marks array indices with colors from `getCanvasTheme()`, with optional `label` for legend display.
- `Step.description` (required) is shown as overlay text at the bottom of the canvas.
- `Step.annotation` (optional) renders floating annotation text at a given `{x, y}` position.
- `setGenerator` eagerly drains the full generator into `steps[]` for seek (backward/forward) — dirty generators are fine.
- `InputForm` auto-unwraps single-field schemas: if `inputSchema.fields.length === 1`, passes `input[field.key]` directly instead of the wrapper object.
- `SortingVisualizer.extractArray()` handles both `number[]` and `{ array: number[] }` shapes.

## Adding an Algorithm

1. Create `src/features/sorting/algos/mySort.ts` exporting a `*function` algorithm matching `AlgorithmModule`.
2. Re-export from `src/features/sorting/algos/index.ts`.
3. Add metadata to `src/shared/utils/topics.ts` under the appropriate topic's `algorithms` array.
4. Add an `algoMap` entry in `src/features/sorting/SortingPage.tsx`.

## Adding Learning Content

1. Drop a `.md` file in `src/content/`.
2. Import it with `?raw` suffix in `src/content/index.ts` and add to `contentMap`.
3. Add an `infoPage` entry to the topic in `src/shared/utils/topics.ts`.

## State Management (Zustand)

Two stores, both in `src/shared/stores/index.ts`:

**`usePlayback`** — animation playback state: `steps[]`, `currentStep`, `isPlaying`, `speed`. Methods: `setGenerator(gen, total)`, `play()`, `pause()`, `nextStep()`, `prevStep()`, `goToStep(n)`, `setSpeed(ms)`, `reset()`. `usePlaybackTimer` hook drives auto-advance via `setInterval` keyed off `isPlaying` + `speed`.

**`useAlgorithm`** — which algorithm + input are active. `setActiveAlgorithm(algo, input)` triggers re-render in SortingPage. `setInput(input)` updates input without changing algorithm.

## InfoPage & Content System

Info pages are markdown-based learning content rendered by `InfoPage.tsx`:
- Content imported via `?raw` suffix from `src/content/` and mapped in `src/content/index.ts`
- Each topic can have `infoPages: InfoPageMeta[]` with `{ id, title, description, path }`
- Routes match `/:topicId/:contentId` and look up content in `contentMap`
- `TopicPage.tsx` displays info-page cards and algorithm cards in a two-section layout
- `Sidebar.tsx` shows info-page links alongside algorithm links per topic

## Responsive Panel Pattern

`SortingPage.tsx` uses a right-side panel (input + pseudocode):
- Visible on `lg:` screens as a 72-unit sidebar next to the canvas
- Hidden on smaller screens, toggled via `PanelRightOpen`/`PanelRightClose` button as a fixed overlay

## Testing

- `vitest.config.ts` merges `vite.config.ts` → `@/*` alias resolves in tests.
- `src/test-setup.ts` adds jest-dom matchers via `@testing-library/jest-dom/vitest`.
- `globals: true` in vitest config — `describe`, `it`, `expect` available without imports.

## GitHub Pages Deploy

- CI triggers on push to `main` (`.github/workflows/`).
- Uses pnpm v9, Node 22.
- `vite.config.ts` `base: './'` ensures relative asset paths.

## Related Documentation

- `AGENTS.md` — Compressed instructions for Claude Code agents (duplicates key CLAUDE.md content)
- `SYLLABUS.md` — 12-lecture "Algorithm Design and Analysis" course syllabus (populated from lecture PDFs via markitdown)
- `opencode.json` — OpenCode AI configuration (superpowers plugin)
- `src/assets/notes/` — Original lecture PDFs + converted markdown copies
