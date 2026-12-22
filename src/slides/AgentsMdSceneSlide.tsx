import { SlideDefinition } from '../types/slides';
import { SceneStage } from '../components/SceneStage';
import { T } from '../context/LanguageContext';
import { buildPlay, CARD_LEFT, CtxPlay, type PlayCard, type PlayTurn } from '../components/ctxPlay';

/**
 * What an AGENTS.md actually IS, right after the slide about what to put in it — in the
 * context-sheet language of the coding-agent and MCP scenes (components/ctxPlay.tsx): the file
 * sits on disk as a card in the top-left corner, in your ink — you wrote it. The harness drops
 * the system prompt and its own line, reads the file and pastes it onto the sheet; you type a
 * task; the model reads the whole sheet — your project rules included — and starts working.
 * The model never sees a file — only that text. Ported from the WAWTech deck.
 */

/** The sections the previous slide recommends (AGENTS.md headings: English in both languages). */
const SECTIONS = ['Vision', 'Folder structure', 'Build / deploy commands', 'Architecture', 'Principles'];

/** The line the harness puts above the file. */
const PASTE_LINE = 'Here is important context about the project you are working on:';

const CARDS: PlayCard[] = [{ name: 'AGENTS.md', via: '~/src/my-shop', icon: 'file', ink: 'user', box: CARD_LEFT }];

const PASTE: PlayTurn[] = [
  { who: 'harness', label: '', text: 'You are a coding agent. Tools: Read, Edit, Bash.' },
  { who: 'harness', label: '', text: PASTE_LINE },
  {
    who: 'harness',
    label: '',
    text: SECTIONS.map((name) => `## ${name}`).join(' '),
    from: 0,
    ask: 'read AGENTS.md',
    carry: 'AGENTS.md',
  },
  { who: 'user', label: 'User:', text: 'fix the VAT bug in cart.ts' },
  { who: 'model', label: 'Assistant:', text: '<|tool_call|> Read(cart.ts) <|end_call|>', call: 'Read(cart.ts)' },
];

const PLAY = buildPlay(PASTE);

export const AgentsMdSceneSlide: SlideDefinition = {
  id: 'agents-md-scene',
  title: (
    <>
      {/* UA: own translation */}
      <span className="text-dim">&gt;</span> <T uk="як модель бачить AGENTS.md?" en="how the model sees AGENTS.md" />
    </>
  ),
  content: () => (
    <SceneStage width={1700} height={870}>
      <CtxPlay scene={PASTE} cards={CARDS} play={PLAY} />
    </SceneStage>
  ),
  notes:
    'It is not magic. It plays by itself, about fifteen seconds. The harness drops the system prompt '
    + 'and a line of its own — «here is important context» — then reads AGENTS.md off disk, top left, '
    + 'and pastes it in. You type the task. The model reads the whole sheet, your rules included, and '
    + 'starts working. It never sees a file; by the time it reads anything, your project rules are '
    + 'already in its text.',
};
