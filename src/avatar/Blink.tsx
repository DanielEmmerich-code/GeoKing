import { useEffect, useState } from 'react';
import { AppState, StyleSheet } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import type { AvatarConfig } from './avatar';
import { eyeShadows, swatches } from './palette';
import { eyeShape, isEyeOpen } from './Eyes';

const blink = [
  { frame: 'half', duration: 40 },
  { frame: 'closed', duration: 75 },
  { frame: 'half', duration: 60 },
] as const;
type Frame = 'open' | typeof blink[number]['frame'];

export function Blink({ skin, expression }: Pick<AvatarConfig, 'skin' | 'expression'>) {
  const [frame, setFrame] = useState<Frame>('open');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    let timer: ReturnType<typeof setTimeout>;
    function advance(index = 0) {
      const step = blink[index];
      if (step) {
        setFrame(step.frame);
        timer = setTimeout(() => advance(index + 1), step.duration);
      } else {
        setFrame('open');
      }
    }

    function reset(state: typeof AppState.currentState) {
      clearInterval(interval);
      clearTimeout(timer);
      setFrame('open');
      if (state === 'active') interval = setInterval(advance, 7000);
    }
    reset(AppState.currentState ?? 'active');
    const subscription = AppState.addEventListener('change', reset);
    return () => {
      subscription.remove();
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  if (frame === 'open') return null;
  const closed = frame === 'closed';
  return (
    <Svg pointerEvents="none" aria-hidden width="100%" height="100%" viewBox="0 0 336 336"
      style={StyleSheet.absoluteFill}>
      {['translate(0 0)', 'translate(336 0) scale(-1 1)'].map((transform, index) =>
        !isEyeOpen(eyeShape(expression, index ? 1 : 0)) ? null : (
        <G key={transform} transform={transform}>
          {eyeShape(expression, index ? 1 : 0) === 'wide' && (
            <Path fill={swatches.skin[skin]} d={closed ? 'M119 126H154V154H119Z' : 'M119 126H154V141H119Z'} />
          )}
          <Path fill={eyeShadows[skin]} d="M118 137H122V134H127V131H146V134H150V137H154V144H118Z" />
          <Path fill={swatches.skin[skin]} d={closed
            ? 'M118 139H126V136H146V139H154V152H118Z'
            : 'M120 139H126V136H146V139H152V142H120Z'} />
          <Path fill="#160E36" d={closed
            ? 'M120 140H126V143H147V140H152V145H148V148H125V145H120Z'
            : 'M120 138H126V140H148V138H152V143H148V144H125V143H120Z'} />
        </G>
      ))}
    </Svg>
  );
}
