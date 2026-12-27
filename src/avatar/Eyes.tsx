import { G, Path, Rect } from 'react-native-svg';
import type { AvatarConfig } from './avatar';
import { eyeShadows, swatches } from './palette';

const brows = {
  soft: 'M118 126v-5h6v-4h10v-2h13v3h8v5h-13v-2h-13v2h-6v3Z',
  high: 'M119 121v-6h5v-4h8v-3h14v3h7v4h3v5h-6v-3h-7v-2h-12v3h-7v3Z',
  straight: 'M118 126v-4h9v-3h27v6h-26v1Z',
  worried: 'M118 129v-5h11v-3h11v-4h8v-5h7v8h-5v4h-8v3h-12v2Z',
  angled: 'M119 117h9v3h9v3h9v3h10v7h-10v-3h-9v-3h-9v-3h-6v-3h-3Z',
};

const shapes = {
  closed: 'M120 138h5v3h6v2h11v-2h6v-3h4v6h-5v3h-6v2h-11v-2h-6v-3h-4Z',
  happy: 'M120 144v-6h5v-4h6v-2h13v3h5v3h3v6h-5v-3h-6v-2h-11v3h-5v2Z',
  open: 'M120 144v-6h4v-4h6v-3h14v3h5v3h3v8h-4v4h-22v-3h-6Z',
  wide: 'M120 145v-10h4v-5h6v-3h14v3h5v5h4v11h-4v5h-6v2h-13v-3h-6v-5Z',
  narrow: 'M120 143v-5h5v-3h21v2h6v8h-5v3h-21v-3h-6Z',
  sad: 'M120 147v-6h5v-4h8v-3h10v-4h7v5h3v10h-4v4h-22v-2Z',
  fierce: 'M119 141v-9h9v2h9v2h9v3h6v6h-5v4h-20v-3h-5v-5Z',
};

type Look = [keyof typeof brows, keyof typeof shapes];
const looks: Record<Exclude<AvatarConfig['expression'], 'grin'>, [Look, Look]> = {
  smile: [['soft', 'open'], ['soft', 'open']],
  laugh: [['high', 'happy'], ['high', 'happy']],
  calm: [['straight', 'narrow'], ['straight', 'narrow']],
  surprise: [['high', 'wide'], ['high', 'wide']],
  tongue: [['soft', 'happy'], ['high', 'open']],
  sad: [['worried', 'sad'], ['worried', 'sad']],
  focused: [['angled', 'fierce'], ['angled', 'fierce']],
  skeptical: [['high', 'open'], ['straight', 'narrow']],
  wink: [['high', 'open'], ['soft', 'happy']],
  peaceful: [['soft', 'closed'], ['soft', 'closed']],
  amazed: [['high', 'wide'], ['high', 'wide']],
  worried: [['worried', 'wide'], ['worried', 'wide']],
  sleepy: [['straight', 'closed'], ['straight', 'closed']],
  smirk: [['angled', 'narrow'], ['high', 'open']],
  angry: [['angled', 'fierce'], ['angled', 'fierce']],
  kiss: [['high', 'happy'], ['soft', 'closed']],
  shy: [['worried', 'open'], ['worried', 'open']],
  curious: [['straight', 'open'], ['high', 'wide']],
};

export function eyeShape(expression: AvatarConfig['expression'], side: 0 | 1) {
  return expression === 'grin' ? null : looks[expression][side][1];
}

export function isEyeOpen(shape: ReturnType<typeof eyeShape>) {
  return shape !== 'happy' && shape !== 'closed';
}

export function Eyes({ expression, skin, eyes }: Pick<AvatarConfig, 'expression' | 'skin' | 'eyes'>) {
  return ([0, 1] as const).map(side => {
    const [brow, shape] = expression === 'grin' ? [null, null] : looks[expression][side];
    const wide = shape === 'wide';
    const narrow = shape === 'narrow' || shape === 'fierce';
    const glance: Partial<Record<AvatarConfig['expression'], number>> = { skeptical: 5, shy: -4, curious: 3, smirk: -3 };
    const x = (side ? 198 : 138) + (glance[expression] ?? 0);
    const y = narrow ? 143 : shape === 'sad' || expression === 'shy' ? 144 : expression === 'curious' ? 139 : 141;
    return (
      <G key={side}>
        {brow && shape && (
          <G transform={side ? 'translate(336 0) scale(-1 1)' : undefined}>
            <Path fill={swatches.skin[skin]} d="M115 119H120V114H139V110H156V114H159V147H155V152H119V145H115Z" />
            <Path fill={eyeShadows[skin]} opacity={0.65} d="M118 120H150V116H158V141H154V137H149V133H125V137H118Z" />
            <Path d={brows[brow]} fill="#25142C" />
            <Path d={shapes[shape]} fill="#170F31" />
            {isEyeOpen(shape) && (
              <Path d={wide ? 'M124 145v-9h4v-4h17v4h4v11h-5v4h-16v-3h-4Z'
                : narrow ? 'M125 140h12v2h11v5h-20v-2h-3Z'
                : 'M125 142h5v-3h9v-2h8v3h2v7h-21v-2h-3Z'} fill="#FFEBE5" />
            )}
            {shape === 'happy' && <Path d="M123 149h9v3h-9ZM127 152h8v2h-8Z" fill={eyeShadows[skin]} />}
          </G>
        )}
        {isEyeOpen(shape) && (shape || eyes !== 'dark') && (
          <G transform={`translate(${x} ${y}) scale(${wide ? 0.84 : 1} ${narrow ? 0.68 : 1})`}>
            <Path d="M-7 -6H7V4H4V7H-4V4H-7Z" fill={swatches.eyes[eyes]} />
            <Rect x={-3} y={-6} width={6} height={9} fill="#100B31" />
            {expression === 'amazed'
              ? <Path fill="#FFF6C2" d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" />
              : <Rect x={-5} y={-5} width={4} height={4} fill="white" />}
            <Rect x={2} y={3} width={3} height={2} fill="white" opacity={0.65} />
          </G>
        )}
      </G>
    );
  });
}
