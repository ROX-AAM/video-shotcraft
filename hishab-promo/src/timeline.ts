// Single source of truth for shot timing.
import { BRAND_INK_OPEN_DURATION } from './scenes/Open';
import { LEDGER_DURATION } from './scenes/Ledger';
import { PAPER_TITLE_CARD_DURATION } from './scenes/TitleCard';
import { SEARCH_DURATION, PRE as SEARCH_PRE } from './scenes/Search';
import { LOCKUP_DURATION, LOCKUP_ANIM } from './scenes/Lockup';

const seq = <K extends string>(list: [K, number][]) => {
  let at = 0;
  const out = {} as Record<K, { from: number; dur: number }>;
  for (const [k, d] of list) {
    out[k] = { from: at, dur: d };
    at += d;
  }
  return { shots: out, total: at };
};

export const { shots: SHOTS, total: TOTAL } = seq([
  ['open', BRAND_INK_OPEN_DURATION],
  ['ledger', LEDGER_DURATION],
  ['card', PAPER_TITLE_CARD_DURATION],
  ['search', SEARCH_DURATION],
  ['lockup', LOCKUP_DURATION],
]);
export { SEARCH_PRE, LOCKUP_ANIM };
