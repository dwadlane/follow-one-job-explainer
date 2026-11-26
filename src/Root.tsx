import React from 'react';
import {Composition} from 'remotion';
import {FollowOneJob} from './Video';

export const FPS = 30;
export const DURATION = 1200; // 40 seconds

export const Root: React.FC = () => (
  <>
    <Composition id="FollowOneJobWide" component={FollowOneJob} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{tall: false}} />
    <Composition id="FollowOneJobTall" component={FollowOneJob} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{tall: true}} />
  </>
);
