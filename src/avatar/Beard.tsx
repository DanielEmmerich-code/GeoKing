import { G, Path } from 'react-native-svg';
import type { AvatarConfig } from './avatar';
import { swatches } from './palette';

// Each row runs from the left cheek to the centre of the chin in 3 px steps.
// 1 = outline, 2 = shadow, 3 = base, 4 = light, 5 = highlight.
const whiskers = [
  '                 11 ',
  '              112332',
  '            12345432',
  '          1235433211',
  '         23443211   ',
  '       1233211      ',
  '      13221         ',
  '      11            ',
];
const chin = [
  '                 222',
  '                1343',
  '               12334',
  '              123423',
  '              124332',
  '              123234',
  '               12234',
  '               12323',
  '                1223',
  '                 122',
  '                  11',
];
const goatee = [
  '         12         ',
  '         132        ',
  '         1342      2',
  '          1342   233',
  '          1234212343',
  '          1233433432',
  '           124323234',
  '           123432344',
  '            12234323',
  '            12323432',
  '             1223243',
  '              122332',
  '               11223',
  '                 112',
  '                   1',
];
const short = [
  ' 12',
  ' 13',
  ' 132',
  ' 123',
  ' 123 2',
  ' 123',
  ' 1232 3',
  ' 1234',
  ' 12333 2',
  ' 122343',
  '  123234 3',
  '  1234332',
  '   123234 2',
  '   1223434         2',
  '    1223234 3    2 3',
  '     12323432  3 343',
  '      12234343434433',
  '       1223234332343',
  '        122323234343',
  '         12223232323',
  '          1122223232',
  '            11222222',
  '              111222',
  '                 111',
];
const full = [
  ' 12',
  ' 132',
  ' 123',
  ' 1242',
  ' 1233',
  ' 12343',
  ' 123342',
  ' 1234432',
  ' 12354332',
  ' 122344322',
  ' 123234342',
  ' 1343233432',
  ' 1234323343',
  ' 12334323432',
  ' 122343432342',
  '  132334432332',
  '  1232345432342  233',
  '  123323343234323443',
  '   12343234323434432',
  '   12234323432343223',
  '    1232343343232344',
  '    1233234332343454',
  '     122323432343432',
  '      12323234323432',
  '       1223232343234',
  '        122232324323',
  '         11222323232',
  '           122232223',
  '            11222322',
  '              112222',
  '                1112',
  '                   1',
];

// Combine pixels by shade once, instead of rendering a component per pixel.
function paths(rows: string[], top: number) {
  const shades = ['', '', '', '', ''];
  rows.forEach((row, y) => {
    for (const match of row.matchAll(/([1-5])\1*/g)) {
      const width = 3 * match[0].length;
      shades[Number(match[1]) - 1] += `M${108 + 3 * match.index} ${top + 3 * y}h${width}v3h-${width}Z`;
    }
  });
  return shades;
}

const pathsForLip = paths(whiskers, 177);
const pencil = paths([
  '                2221',
  '             2343332',
  '           243211111',
  '         2321',
  '        21',
], 180);
const chevron = paths([
  '                1222',
  '            12234323',
  '          1234543432',
  '         13453432322',
  '        134332221111',
  '        13221',
  '        21',
], 177);
const handlebar = paths([
  '   11           1221',
  '  132         123432',
  '  124        1345432',
  '  1234     123453211',
  '   12344333434321',
  '    12233343221',
  '      1122211',
], 177);
const patch = paths(chin.slice(0, 5).concat(['               12232', '                 112']), 207);
const tuft = [
  '                  22',
  '                2332',
  '               13432',
  '             1212343',
  '            12334232',
  '           123432343',
  '          1234322343',
  '          1233232343',
];
const point = [
  '           122323234',
  '            12234323',
  '             1232343',
  '              122343',
  '               12323',
  '                1223',
  '                 122',
  '                  11',
];
const jaw = [
  '   12',
  '    132',
  '     1332',
  '      12332        2',
  '        12332    233',
  '         12334323443',
  '           123434332',
  '             1223243',
  '               11223',
  '                 111',
];

function join(a: string[], b: string[]) {
  return a.map((path, i) => path + b[i]);
}

const styles = {
  stache: pathsForLip,
  chin: paths(chin, 210),
  goatee: paths([...whiskers, ...goatee], 177),
  short: paths(short, 168),
  full: join(paths(full, 159), pathsForLip),
  pencil, chevron, handlebar, patch,
  chops: paths([...full.slice(0, 14), '  1234343432', '   12233432', '    122322', '      112'], 159),
  anchor: join(pencil, paths(jaw, 210)),
  strap: paths([...short.slice(0, 13), ...jaw], 168),
  ducktail: join(chevron, paths([...full.slice(0, 25), ...point], 159)),
  imperial: join(handlebar, paths([...tuft, ...point], 207)),
  fork: join(pathsForLip, paths([...full.slice(0, 24),
    '       1223234343321', '        12323434321', '         1234323321', '         123323432',
    '          12343221', '           123321', '            1221', '             11',
  ], 159)),
};

const tones = {
  dark: ['#100C27', '#1B1129', '#49304B', '#69445A'],
  brown: ['#251029', '#421924', '#924825', '#BC6839'],
  ginger: ['#441629', '#85321D', '#EC7A30', '#FFAB52'],
  blond: ['#633325', '#AF692F', '#FFCF6A', '#FFF0AF'],
  grey: ['#26213A', '#534E66', '#ADACC3', '#D6D7EE'],
  white: ['#544960', '#B4A5AC', '#FFF9EC', '#FFFFFF'],
  ash: ['#201629', '#392636', '#796060', '#B09689'],
  coffee: ['#210E25', '#351521', '#6A3834', '#915344'],
  chestnut: ['#33132B', '#63281E', '#BA6934', '#EEA350'],
  auburn: ['#310E24', '#541427', '#A54636', '#DF6944'],
  copper: ['#5C2031', '#A54127', '#FA9C53', '#FFD680'],
  honey: ['#582324', '#985128', '#E6AC4B', '#FFE185'],
  wheat: ['#703A29', '#C68954', '#FFE4A9', '#FFF6D6'],
  pearl: ['#967056', '#D6AF87', '#FFFAD4', '#FFFFFF'],
  graphite: ['#171328', '#2D2C40', '#62657F', '#A2A5BF'],
  silver: ['#363449', '#7F8094', '#DDE0EE', '#FFFFFF'],
};

export function Beard({ beard, beardColor }: Pick<AvatarConfig, 'beard' | 'beardColor'>) {
  if (beard === 'none') return null;
  const [outline, shadow, light, highlight] = tones[beardColor];
  const colors = [outline, shadow, swatches.beardColor[beardColor], light, highlight];
  const draw = styles[beard].map((d, i) => d.length > 0 && (
    <Path key={i} d={d} fill={colors[i]} stroke={colors[i]} strokeWidth={0.65} />
  ));
  return (
    <G opacity={beard === 'short' ? 0.72 : 1}>
      {draw}
      <G transform="translate(336 0) scale(-1 1)">{draw}</G>
    </G>
  );
}
