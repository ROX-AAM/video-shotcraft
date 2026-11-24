// hishab demo promo — single source of truth for timing (SHOTS). Subtitles/SFX derive from it.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { z } from 'zod';
import { HB } from './brand';
import { BrandInkOpen } from './scenes/Open';
import { Ledger } from './scenes/Ledger';
import { PaperTitleCard } from './scenes/TitleCard';
import { Search } from './scenes/Search';
import { Lockup } from './scenes/Lockup';
import { SHOTS, TOTAL } from './timeline';
import { FlashCut } from './fx/FlashCut';
import { SFX, DUCKS } from './sfx';

export { SHOTS, TOTAL };

export const mainSchema = z.object({ bgm: z.boolean() });

const BgmTrack: React.FC = () => {
  // per-frame volume: 0.5s fade-in, 1.2s fade-out, ~-6 dB ducks under the payoff sparkles
  const volAt = (f: number) => {
    const base = interpolate(f, [0, 15, TOTAL - 36, TOTAL - 1], [0, 0.32, 0.32, 0], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });
    const duck = DUCKS.reduce((m, [a, b]) => Math.min(m, interpolate(f, [a - 6, a, b, b + 8], [1, 0.5, 0.5, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    })), 1);
    return base * duck;
  };
  return <Audio src={staticFile('audio/bgm/house-vibez.mp3')} volume={volAt} />;
};

export const Main: React.FC<z.infer<typeof mainSchema>> = ({ bgm }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: HB.paper }}>
      <Sequence from={SHOTS.open.from} durationInFrames={SHOTS.open.dur}><BrandInkOpen /></Sequence>
      <Sequence from={SHOTS.ledger.from} durationInFrames={SHOTS.ledger.dur}><Ledger /></Sequence>
      <Sequence from={SHOTS.card.from} durationInFrames={SHOTS.card.dur}><PaperTitleCard /></Sequence>
      <Sequence from={SHOTS.search.from} durationInFrames={SHOTS.search.dur}><Search /></Sequence>
      <Sequence from={SHOTS.lockup.from} durationInFrames={SHOTS.lockup.dur}><Lockup /></Sequence>
      {/* bright flash straddling the search → lockup hard cut (5f each side) */}
      <Sequence from={SHOTS.lockup.from - 5} durationInFrames={10}><FlashCut duration={10} /></Sequence>
      {bgm ? <BgmTrack /> : null}
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur}>
          <Audio src={staticFile(s.src)} volume={s.volume} startFrom={s.trim ?? 0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
