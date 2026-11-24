// Central SFX table (sound-design §4.6). Each `from` = action frame − source energy-peak frames
// (peaks from public/audio/sfx/audio-manifest.json analysis, 30fps). All Freesound CC0 previews.
import { SHOTS, SEARCH_PRE, LOCKUP_ANIM } from './timeline';

export type Cue = { from: number; dur: number; src: string; volume: number; trim?: number; note: string };
const s = (f: string) => `audio/sfx/${f}`;
const WHOOSH = s('fs-71852.mp3'); // digital whoosh soft, peak 0.435s = 13f
const RISER = s('fs-859482.mp3'); // cinematic riser subtle, peak 2.285s = 69f
const KEY = s('fs-348239.mp3'); // single mechanical key, peak 0.015s = 0f
const CLICK = s('fs-678248.mp3'); // mouse click, active 0.38–0.52s, peak 0.485s
const SPARKLE = s('fs-880771.mp3'); // sparkle burst, peak 0.105s = 3f
const WOOSH = s('fs-683096.mp3'); // airy woosh, peak 0.955s = 29f

const O = SHOTS.open.from;
const L = SHOTS.ledger.from;
const C = SHOTS.card.from;
const S = SHOTS.search.from + SEARCH_PRE; // search scene local-time origin
const K = SHOTS.lockup.from;
const lockAt = (t: number) => K + Math.round(t * (LOCKUP_ANIM - 1));

export const SFX: Cue[] = [
  { from: O + 1, dur: 28, src: WHOOSH, volume: 0.3, note: 'soft air under the wordmark letterpress (peak ≈ f14)' },
  { from: O + 97 - 13, dur: 28, src: WHOOSH, volume: 0.45, note: 'brand lockup lifts away → ledger' },
  { from: L + 128 - 69, dur: 80, src: RISER, volume: 0.45, note: 'crane rise, swell peaks as the ledger settles' },
  { from: L + 134 - 3, dur: 45, src: SPARKLE, volume: 1.0, note: 'Rahim Store row flips Due → Paid' },
  { from: C + 4 - 29, dur: 48, src: WOOSH, volume: 0.8, note: 'title card words press in' },
  ...[0, 1, 2, 3, 4].map((i) => ({
    from: S + 10 + i * 3, dur: 8, src: KEY, volume: [0.42, 0.34, 0.4, 0.32, 0.38][i], note: `keystroke ${i + 1} of "rahim"`,
  })),
  { from: S + 42 - 13, dur: 28, src: WHOOSH, volume: 0.4, note: 'non-matching cards clear, Rahim Store slides up' },
  { from: S + 58 - 4, dur: 10, src: CLICK, volume: 0.45, trim: 11, note: 'click on the result card' },
  { from: lockAt(0.28) - 29, dur: 52, src: WOOSH, volume: 0.9, note: 'ring collapses & brakes into the mark' },
  { from: lockAt(0.72) - 3, dur: 60, src: SPARKLE, volume: 1.0, note: 'tagline lands' },
];

// BGM ducking windows (~-6 dB) so the two payoff sparkles read over the music
export const DUCKS: [number, number][] = [
  [L + 128, L + 160],
  [lockAt(0.72) - 6, lockAt(0.72) + 30],
];
