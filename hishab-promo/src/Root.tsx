import React from 'react';
import { Composition } from 'remotion';
import { Main, mainSchema, TOTAL } from './Main';

export const Root: React.FC = () => (
  <Composition id="HishabPromo" component={Main} schema={mainSchema} defaultProps={{ bgm: true }}
    durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);
