#!/usr/bin/env bun
/** Prints which steps (#slide-N) each slide owns, in the order the talk plays them. A slide split
 *  by a detour shows up once per run. Read numbers off this instead of counting by hand:
 *    bun run frames            # the whole deck
 *    bun run frames mcp        # only slides whose id contains «mcp»
 *  Goes through Vite, because slides import images. */
import { createServer } from 'vite';

// a few slides read ?export off the URL at module load
(globalThis as { window?: unknown }).window ??= { location: { search: '' } };

const filter = process.argv[2] ?? '';
const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { slides } = await vite.ssrLoadModule('/src/slides/index.ts');
const { deckPath } = await vite.ssrLoadModule('/src/utils/traversal.ts');
const path: { index: number; revealStage: number }[] = deckPath(slides);

for (let from = 0; from < path.length; ) {
  let to = from;
  while (to + 1 < path.length && path[to + 1].index === path[from].index) to++;
  const id: string = slides[path[from].index].id;
  if (id.includes(filter)) {
    const range = from === to ? `${from + 1}` : `${from + 1}-${to + 1}`;
    console.log(`${range.padEnd(9)} ${id.padEnd(28)} reveals ${path[from].revealStage}..${path[to].revealStage}`);
  }
  from = to + 1;
}
await vite.close();
process.exit(0);
