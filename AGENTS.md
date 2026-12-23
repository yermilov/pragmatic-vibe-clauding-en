# AGENTS.md

## Vision

**Pragmatic Vibe Clauding** — the English version of a talk deck (originally
`pragmatic-vibe-clauding-ua`), a terminal-themed React site with Claude Code-style command
navigation. Hosted on GitHub Pages at https://yermilov.github.io/pragmatic-vibe-clauding-en

It is one talk, delivered live from this site — not a reusable slide framework or template; the
deck's code serves this talk only, and the Ukrainian original lives in its own repo.

## Skills — read these before touching the deck

The deck follows the **presentation-dev** plugin. Load the one that matches the task:

| Task | Skill |
|---|---|
| repo, stack, assets, deploy, publishing | `presentation-dev:presentation-stack` |
| tokens, type scale, colour, lint, light theme | `presentation-dev:deck-design-system` |
| choosing a layout, density caps, overflow | `presentation-dev:slide-layouts` |
| `SlideDefinition`, reveals, navigation, timer, PDF export | `presentation-dev:deck-engine` |
| what goes on a slide, bullets, notes, factual claims | `presentation-dev:slide-content` |
| images, video, diagrams | `presentation-dev:deck-visuals` |
| UA ↔ EN parity | `presentation-dev:deck-translation` |

Project-local skills in `.claude/skills/`: `design-system` (this deck's tokens and primitives —
read it when styling) and `generate-image` (slide images + saved prompts in `src/prompts/`).

## Commands

```bash
bun install      # before the first `bun run dev`; its `prepare` script also wires the pre-commit hook
bun run dev      # http://localhost:5173/pragmatic-vibe-clauding-en/
bun run check    # deck-lint + async-slide gate + typecheck — what the pre-commit hook runs
bun run build    # lint:deck → check:async-slides → tsc → vite build
bun run frames [filter]   # which #slide-N steps each slide occupies, e.g. `bun run frames mcp`
bun run pdf      # 1920×1080 PDF of every slide at max reveal → dist/pragmatic-vibe-clauding-en.pdf
                 # LANG_DECK=uk bun run pdf → dist/pragmatic-vibe-clauding-en-uk.pdf
                 # every build, so every `pdf` run too, empties dist/ first: copy a PDF out of
                 # dist/ before you export the other language or build again
```

**Deploying = pushing to `main`.** `.github/workflows/deploy.yml` builds and publishes the public
Pages site on every push to `main`, so a push is a release. Never run `bun run deploy`: it is a
leftover `gh-pages` branch push, and Pages here is served from the Actions workflow, not that branch.

## Where things go

- `src/slides/index.ts` — the `slides` array **is the running order** of the talk.
- `src/slides/exportContract.ts` — an async slide (fetch etc.) is listed here, sets
  `asyncSettle: true` and calls `exportRegistry.markSlideSettled` when its content is final; the
  build checks all three, and without them the PDF exporter captures the slide before it settles.
- `src/styles/slide-layouts.css` — per-slide CSS, one block per slide; `src/styles/scenes.css` —
  the explanation scenes; shared CSS patterns (`.split`, `.level-item`, …) in `src/design-system/`;
  slide primitives (`SlideItem`, `LevelItem`, `Reveal`, `revealWindow`) in
  `src/components/SlideElements.tsx`.
- `src/assets/` — media a later slide needs (preloaded while the title is up); `public/` — the rest.
- `video/` — a separate Remotion project (own `package.json`, Vite never sees it):
  `docs/remotion-videos.md` has the render recipe.

## Adding a slide

1. Create `src/slides/MySlide.tsx` exporting a `SlideDefinition`. Copy the shape of
   `src/slides/LaunchSlide.tsx`: paired `BULLETS_UK` / `BULLETS_EN` arrays, the title through
   `<T uk="…" en="…" />`, `content: ({ revealStage, lang })` rendering
   `revealWindow(tr(lang, BULLETS_UK, BULLETS_EN), revealStage, 4)` (the third argument is how many
   bullets stay on screen; it defaults to all of them), `maxRevealStages` from the EN array, and
   `notes`.
2. Import it in `src/slides/index.ts` and place it in the `slides` array.

## Rules

Font sizes, raw colours and the async-slide contract are enforced by `bun run check` (deck-lint +
async gate); the `design-system` skill explains the tokens. What no check catches:

- **Never shrink type to fit** — split the slide or use a sliding window
  (`revealWindow(items, shown, size)`) — because the deck has exactly four sizes (96/80/32/24) and
  must stay readable from the back of the room.
- **A reveal never moves what is on screen**: lay everything out from stage 0 and hide what is not
  yet revealed (`hidden` / `<Reveal show>`) instead of unmounting it — because a jump mid-talk reads
  as a glitch to the audience.
- **Titled slides**: content lives in `.slide-body`, which has an explicit height; size media with
  `max-height: 100%`, never `calc(var(--vh-full) - <px>)` — because a pixel offset breaks on every
  other screen size.
- **No `<style>` tags or static inline styling in slides** — per-slide CSS goes in
  `src/styles/slide-layouts.css`, so every slide's layout sits in one file beside the shared
  patterns it builds on. An inline `style` is only for a value computed per item or per stage
  (a width or transform driven by `revealStage`).
- **Import every asset; never hardcode a path.** `public/` files: `import img from '/x.png?url'`;
  `src/assets/` files: relative import — because a literal `src="/x.png"` 404s on Pages (base path).
- **Animated content is MP4, not GIF** (`ffmpeg -i in.gif -vf "fps=15,scale=trunc(iw/2)*2:trunc(ih/2)*2"
  -c:v libx264 -pix_fmt yuv420p -crf 28 out.mp4`, played as
  `<video autoPlay loop muted playsInline src={v} />`) — because a GIF is ~15× larger.
  `loading="lazy"` on images after the first slide.

## `#slide-N` is a step, not a slide index

Every reveal is a step and detours are inlined (`src/utils/traversal.ts`; a detour target may
itself detour, and several detours leaving one stage play back to back in the order listed).
Adding a slide or a reveal shifts every later step id — say so when reporting a structural change.
The input-box commands and keys live in `src/components/Presentation.tsx` (language, theme),
`src/components/TerminalInput.tsx` and `src/hooks/useSlideNavigation.ts`; the talk length
is `TALK_SECONDS` in `src/components/Timer.tsx`.

## Two languages (UA ↔ EN)

English is the home language, Ukrainian the alternate (`src/context/LanguageContext.tsx`:
`tr(lang, uk, en)`, `<T uk="…" en="…" />`, `?lang=uk|en`).

- Bullet arrays come in pairs, `X_UK` / `X_EN`, **same length, same order** — because reveal counts
  are derived from the EN array. A new or edited bullet changes both.
- Ukrainian copy comes from the original `pragmatic-vibe-clauding-ua` deck (or `dou-days-2026`);
  strings marked `// UA: own translation` were translated here and are worth a read by Yarik.
- Stays English in both: what is typed to or shown by a tool (prompts, commands, code, the system
  prompt), product names, the terminal chrome (placeholder, `context left until auto-compact`),
  speaker notes, and text on the explanation-scene sheets.
- Verify a changed slide in BOTH languages — Ukrainian runs longer; fix overflow by rephrasing
  shorter, never by shrinking type.

## Verifying a change

`bun run check`, then `bun run dev`, open the slide in Chrome (`?lang=uk` too), step through
**every** reveal and screenshot the last one. Overflow is measured across 1920×1080, 1728×850,
1280×720, 1024×768 and landscape phones (915×412, 844×390, 667×375). The explanation scenes
(`SceneStage`) are drawn at a fixed size, so check their smallest text on a phone-sized window.

## Explanation scenes

The animated diagrams (next-token, coding-agent, effort, mcp-scene, agents-md-scene,
skill-discovery, skill-read-ref, skill-run-script; kit in `src/components/ctxScene.tsx` and
`ctxPlay.tsx`) share one visual language: user blue, harness green, model orange, MCP server cyan;
the sheet in the middle is the context. In the running order keep `coding-agent` → `models` →
`effort`, because the last beat of `models` introduces `effort`, which reuses the `coding-agent`
picture.

## Offline mode

The production build registers a service worker (`scripts/sw.template.js`, filled into
`dist/sw.js` by `vite.config.ts`); `bun run dev` does not. Its `CACHE` name is this deck's: every
deck shares the `yermilov.github.io` origin, so a copy of `sw.template.js` in another deck needs its
own `CACHE` name or the two delete each other's files.

## Git

Solo project — commit straight to `main`, messages `Add/Update/Fix/Remove …`, AI co-author
footer. The pre-commit hook runs `bun run check` and refuses ANY unstaged change to a tracked
file (and untracked files under `src/` or `scripts/`), so stage or stash everything first. Pushes
need the personal `yermilov` GitHub account. On a 403, first see which credential helpers answer
for github.com, generic and URL-scoped, in order
(`git config --show-origin --get-regexp '^credential(\..*)?\.helper$'`): `gh auth switch --user
yermilov` changes the push only when gh's helper is the one used, not a keychain entry; switch `gh`
back to the previously active account afterwards.
Every push to `main` goes live on the public site (Commands, above).

## Troubleshooting

- **`bun install` hangs at "Resolving…"** — check whether the lockfile points at a private
  registry: `grep -n "artifactory" bun.lock`. Only if that finds lines, regenerate it with
  `rm -rf bun.lock bun.lockb node_modules && bun install`, using the bun version CI
  pins in `.github/workflows/deploy.yml` — CI installs with `--frozen-lockfile`.
- **`pngquant-bin` postinstall fails on macOS** — it only affects build-time image compression:
  `bun install --ignore-scripts`, then `git config core.hooksPath .githooks` (the skipped
  `prepare` step) to keep the pre-commit hook.
