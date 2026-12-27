import { StyleSheet } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import type { AvatarConfig } from './avatar';
import { swatches } from './palette';
import { Eyes } from './Eyes';
import { Beard } from './Beard';

// Coordinates match the 336 × 336 portrait. The original eyes and grin need no overlay.
const mouths = {
  smile: 'M143 187h6v4h7v3h24v-3h7v-4h6v7h-5v4h-8v3h-24v-3h-8v-4h-5Z',
  laugh: 'M140 183h6v3h44v-3h6v10h-4v7h-5v5h-7v4h-24v-4h-7v-5h-5v-7h-4Z',
  calm: 'M149 192h4v-2h30v2h4v4h-38Z',
  surprise: 'M161 183h14v4h5v15h-5v4h-14v-4h-5v-15h5Z',
  tongue: 'M142 186h5v4h42v-4h5v9h-5v4h-7v3h-28v-3h-7v-4h-5Z',
  sad: 'M145 201v-7h5v-4h8v-3h20v3h8v4h5v7h-5v-4h-8v-4h-20v4h-8v4Z',
  focused: 'M149 197v-5h6v-2h26v2h6v5h-6v-2h-26v2Z',
  skeptical: 'M147 190h6v3h16v-3h11v-4h8v-4h5v8h-7v4h-11v4h-25v-3h-3Z',
  wink: 'M142 186h5v4h12v2h15v-3h11v-4h6v8h-6v4h-8v4h-20v-3h-10v-4h-5Z',
  peaceful: 'M151 191h7v3h20v-3h7v5h-6v3h-22v-3h-6Z',
  amazed: 'M143 185h50v9h-5v6h-7v5h-26v-5h-7v-6h-5Z',
  worried: 'M146 198v-6h6v-4h8v3h13v-4h10v4h6v7h-5v-3h-8v3h-19v-3h-6v3Z',
  sleepy: 'M158 188h20v5h4v9h-4v5h-20v-5h-4v-9h4Z',
  smirk: 'M144 183h5v5h7v3h9v2h19v5h-23v-2h-10v-4h-7Z',
  angry: 'M146 190h6v-4h32v4h6v13h-6v-4h-32v4h-6Z',
  kiss: 'M157 185h8v3h7v-3h6v5h-4v6h5v5h-8v-3h-8v3h-7v-5h5v-6h-4Z',
  shy: 'M151 191h6v4h14v-2h8v-3h5v6h-7v3h-20v-2h-6Z',
  curious: 'M162 187h16v3h5v9h-5v3h-16v-3h-4v-9h4Z',
};

function CheekArt({ cheeks }: Pick<AvatarConfig, 'cheeks'>) {
  switch (cheeks) {
    case 'beauty': return <Path fill="#35142A" d="M204 171h5v5h-5Z" />;
    case 'bolt': return <Path fill="#FFD449" stroke="#923420" strokeWidth={2} d="M202 154h12l-9 10h8l-18 17 6-13h-8Z" />;
    case 'bandage': return (
      <G transform="translate(200 166) rotate(-23)">
        <Rect x={-16} y={-7} width={32} height={14} rx={4} fill="#F8CA96" stroke="#963F34" strokeWidth={2} />
        <Rect x={-6} y={-6} width={12} height={12} fill="#FFF1CE" />
        <Path fill="#B56B50" d="M-12 -2h3v3h-3ZM9 -2h3v3h-3Z" />
      </G>
    );
    case 'moon': return <Path fill="#FFE788" stroke="#974326" strokeWidth={1.5} d="M209 154h-11v4h-5v12h5v4h12v-4h5v-5h-6v2h-6v-3h-3v-6h9Z" />;
    case 'plain': case 'freckles': case 'blush': return null;
  }
  return ['translate(0 0)', 'translate(336 0) scale(-1 1)'].map(transform => (
    <G key={transform} transform={transform}>
      {cheeks === 'dimples' && <Path fill="#722E2F" opacity={0.75} d="M135 173h-6v4h-4v8h6v-7h4Z" />}
      {cheeks === 'stars' && <Path fill="#FFF58B" d="M128 153l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM141 153h4v4h-4ZM138 170h4v4h-4Z" />}
      {cheeks === 'hearts' && <Path fill="#E72654" stroke="#942248" strokeWidth={1.5} d="M121 158h7l4 4 4-4h7v8l-11 10-11-10Z" />}
      {cheeks === 'sport' && <Path fill="#251C3D" d="M119 156l24 5-2 7-24-5ZM121 167l15 3-1 4-15-3Z" />}
      {cheeks === 'rainbow' && ['#F03265', '#FFCC4D', '#35CFA0', '#485FCE'].map((fill, i) => (
        <Rect key={fill} x={121} y={156 + 4*i} width={22} height={4} fill={fill} />
      ))}
      {cheeks === 'kitty' && <Path stroke="#371733" strokeWidth={3} d="M139 162l-21-6M138 167h-23M140 172l-18 7" />}
    </G>
  ));
}

export function Face({ config }: { config: AvatarConfig }) {
  const { skin, expression, eyes, beard, cheeks } = config;
  if (eyes === 'dark' && expression === 'grin' && beard === 'none' && cheeks === 'plain') return null;
  return (
    <Svg pointerEvents="none" aria-hidden width="100%" height="100%" viewBox="0 0 336 336" style={StyleSheet.absoluteFill}>
      <Eyes expression={expression} skin={skin} eyes={eyes} />
      <CheekArt cheeks={cheeks} />
      {cheeks === 'freckles' && (
        <Path fill="#4B1625" opacity={0.75}
          d="M121 159h4v4h-4ZM130 166h5v4h-5ZM141 158h4v4h-4ZM149 164h3v3h-3ZM194 163h4v4h-4ZM203 158h5v4h-5ZM212 165h4v4h-4ZM184 158h3v3h-3Z" />
      )}
      {cheeks === 'blush' && (
        <Path d="M119 160h5v-4h16v4h5v9h-5v4h-16v-4h-5ZM191 160h5v-4h16v4h5v9h-5v4h-16v-4h-5Z"
          fill="#F64262" opacity={0.58} />
      )}
      {expression !== 'grin' && (
        <G>
          <Rect x={132} y={182} width={72} height={24} fill={swatches.skin[skin]} />
          <Path d={mouths[expression]} fill="#431937" />
          {(expression === 'angry' || expression === 'wink') && <Rect x={153} y={expression === 'angry' ? 190 : 193} width={30} height={5} fill="#FFF1DF" />}
          {(expression === 'laugh' || expression === 'amazed') && (
            <G>
              <Path d="M148 188h40v4h-5v2h-30v-2h-5Z" fill="#FFFAF5" />
              <Path d="M155 202h5v-3h16v3h5v3h-26Z" fill="#FA677B" />
            </G>
          )}
          {expression === 'tongue' && (
            <Path d="M159 196h21v12h-4v4h-13v-4h-4Z" stroke="#632039" strokeWidth={2} fill="#FF677B" />
          )}
        </G>
      )}
      <Beard beard={beard} beardColor={config.beardColor} />
    </Svg>
  );
}

const lenses = {
  round: 'M125 122H145V126H153V133H157V151H153V158H145V162H125V158H117V151H113V133H117V126H125Z',
  square: 'M113 126H154V130H158V152H154V157H115V153H110V130H113Z',
  cat: 'M106 122H127V125H149V129H157V150H152V156H121V151H116V141H111V132H106Z',
  slim: 'M112 132H157V148H153V152H116V148H112Z',
  shades: 'M109 126H152V129H158V147H154V154H147V159H119V155H114V148H109Z',
  aviator: 'M111 134Q111 126 124 126H146Q158 126 158 135L152 149Q143 164 127 160Q111 157 111 134Z',
  oval: 'M110 142a24 15 0 1 0 48 0a24 15 0 1 0-48 0',
  octagon: 'M122 122H146L158 134V150L146 162H122L110 150V134Z',
  browline: 'M110 128Q132 121 157 130V140Q157 158 135 158Q110 158 110 137Z',
  half: 'M111 140H157Q157 156 145 159H124Q111 156 111 140Z',
  heart: 'M134 165L110 140Q105 126 119 123Q129 121 134 132Q140 121 150 123Q163 126 158 140Z',
  mono: 'M114 142a21 21 0 1 0 42 0a21 21 0 1 0-42 0',
  visor: 'M106 127H168V152H156L150 158H119L106 150Z',
  goggles: 'M108 132L119 121H151L159 129V151L148 164H119L108 155Z',
  retro: 'M106 126H157V147L151 155H124L114 148Z',
};

// Keep frames above the blinking eyelids.
export function Glasses({ glasses, frameColor }: Pick<AvatarConfig, 'glasses' | 'frameColor'>) {
  if (glasses === 'none') return null;
  const color = swatches.frameColor[frameColor];
  const tinted = ['shades', 'aviator', 'visor', 'retro', 'goggles'].includes(glasses);
  const fine = ['aviator', 'oval', 'mono', 'octagon', 'half'].includes(glasses);
  return (
    <Svg pointerEvents="none" aria-hidden width="100%" height="100%" viewBox="0 0 336 336" style={StyleSheet.absoluteFill}>
      {glasses !== 'mono' && <Path d="M104 136h11M156 141h6v-3h12v3h6M221 136h11" stroke={color} strokeWidth={5} fill="none" />}
      {glasses === 'aviator' && <Path d="M150 127H186" stroke={color} strokeWidth={3} />}
      {glasses === 'mono' && <Path d="M216 151Q239 190 208 226" stroke={color} strokeWidth={3} strokeDasharray="4 2" fill="none" />}
      {['translate(0 0)', 'translate(336 0) scale(-1 1)'].map((transform, index) => glasses === 'mono' && !index ? null : (
        <G key={transform} transform={transform}>
          <Path d={lenses[glasses]} fill={tinted ? '#191734' : '#ADDEFF'}
            fillOpacity={tinted ? 0.9 : 0.1} stroke={color} strokeWidth={fine ? 3 : 5} />
          {tinted && <Path d="M118 131h15l-14 14ZM138 131h5l-18 18h-5Z" fill={glasses === 'visor' ? '#57DCEA' : '#7268A4'} />}
          {glasses === 'browline' && <Path d="M107 125L133 121L158 126V133L133 130L107 134Z" fill={color} />}
          {glasses === 'goggles' && <Path d="M112 135L122 126H149L154 131V149L146 159H121L112 153Z" stroke="#88E4EF" strokeWidth={3} fill="none" />}
          {glasses === 'retro' && <Rect x={112} y={129} width={6} height={3} fill="white" />}
        </G>
      ))}
      {glasses === 'visor' && <Path d="M156 127H180V152H156Z" fill="#272448" stroke="none" />}
    </Svg>
  );
}
