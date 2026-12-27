import Svg, { Path } from 'react-native-svg';
import { companions, type CompanionId } from './catalog';

// Each sprite uses the same ink, highlights and cheeks, plus three local shades.
const sprites = {
  fox: {
    colors: ['#FF923E', '#B8462A', '#FFD479'],
    rows: [
      '  ##          ##  ',
      '  #a#        #a#  ',
      '  #ac#      #ca#  ',
      '  #awc######cwa#  ',
      '  #apwaaccaawpa#  ',
      '  #bwaaaaaaaawb#  ',
      '  #aaaaaccaaaaa#  ',
      ' #aacaaaaaaaacaa# ',
      ' #aa##aaaaaa##aa# ',
      '#waaw#aaaaaa#waaw#',
      '#www##aa##aa##www#',
      ' #wppww####wwppw# ',
      '  #wwwws##swwww#  ',
      '   ##wwwwwwww##   ',
      '   #ab######ba#   ',
      '   #aa#wwww#aa#   ',
      '   #bb#swws#bb#   ',
      '    ##########    ',
    ],
  },
  penguin: {
    colors: ['#48669C', '#26365D', '#FFAE46'],
    rows: [
      '       ##         ',
      '      #aa# ##     ',
      '     ##aa##a#     ',
      '    #aaaaaaaa#    ',
      '   #aawwaaawwa#   ',
      '  #aawwwaawwwaa#  ',
      '  #awwwwwwwwwwa#  ',
      '  #aw##wwww##wa#  ',
      '  #aww#wwww#wwa#  ',
      '  #bw##wccw##wb#  ',
      '  #bwppccccppwb#  ',
      ' #abwwwwccwwwwba# ',
      ' #abwwwwwwwwwwba# ',
      '#ab#swwwwwwwws#ba#',
      ' ##bsswwwwwwssb## ',
      '   #bbssssssbb#   ',
      '  #cccc####cccc#  ',
      '  #cccc#  #cccc#  ',
      '   ####    ####   ',
    ],
  },
  frog: {
    colors: ['#61D285', '#258C73', '#C7F481'],
    rows: [
      '   ####    ####   ',
      '  #acca#  #acca#  ',
      ' #awwwwa##awwwwa# ',
      ' #aw##waaaaw##wa# ',
      ' #aww#aaaccaw#wa# ',
      ' #aw##waaaaw##wa# ',
      ' #aaaaaaaaaaaaaa# ',
      '#aappaa#aa#aappaa#',
      '#aaaaaa####aaaaaa#',
      ' #acccccccccccca# ',
      '  #bbccccccccbb#  ',
      '   #aabbbbbbaa#   ',
      '  #caabwwwwbaac#  ',
      ' #aaba#wwww#abaa# ',
      ' #ab#a#ssss#a#ba# ',
      ' #baaabbbbbbaaab# ',
      '  ######  ######  ',
    ],
  },
  panda: {
    colors: ['#44455E', '#23263F', '#8AD889'],
    rows: [
      '   ###      ###   ',
      '  #aaa#    #aaa#  ',
      ' #aabb######bbaa# ',
      ' #ab#wwwwwwww#ba# ',
      '  ##wwwwwwwwww##  ',
      '  #wwwwwwwwwwww#  ',
      ' #wwwbaawwaabwww# ',
      ' #wwb#wawwaw#bww# ',
      ' #wwb##awwa##bww# ',
      ' #wsabbw##wbbasw# ',
      ' #wppwww##wwwppw# ',
      '  #swwwwwwwwwws#  ',
      '   ##ssssssss## c ',
      '   #a########a#cc ',
      '  #aaaawwwwaaa#c  ',
      '  #baa#wwww#aa#c  ',
      '  #bbb#ssss#bbc#  ',
      '   ##########c#   ',
    ],
  },
  parrot: {
    colors: ['#F74F53', '#368BDE', '#FFCC4C'],
    rows: [
      '        ####      ',
      '      ##aaaa##    ',
      '     #aaaaaaaa#   ',
      '    #aaawwwaaaa#  ',
      '    #aawwwwwaaa#  ',
      '   ##aww##wwaaa#  ',
      '  #cc#ww#wawwaa#  ',
      ' #ccc#ww##wwaaa#  ',
      ' #ccc#swwwwaaaa#  ',
      ' #c###aaaaaaaab#  ',
      '  #  #aaaaccccbb# ',
      '     #aaaacccbbb# ',
      '    #caaaabbbbbbb#',
      '    #ccaaabbbbbbb#',
      '     #ccaaabbbb#b#',
      '      #aaaabbb# # ',
      '     #cc##cc#bb#  ',
      '     ###  ###bb#  ',
      '             #b#  ',
      '              ##  ',
    ],
  },
  cat: {
    colors: ['#FFAF38', '#ED5253', '#FFE383'],
    rows: [
      '  ##          ##  ',
      '  #w#        #w#  ',
      '  #wp#      #pw#  ',
      '  #wpp######ppw#  ',
      '  #wpaacccaaapw#  ',
      '  #waaawwwwaaaw#  ',
      ' #wwwwwwwwwwwwww# ',
      ' #www##wwww##www# ',
      ' #www#wawwaw#www# ',
      ' #wsw##wppw##wsw# ',
      ' #wppwwwaawwwppw# ',
      '  #wwwwwwwwwwww#  ',
      ' ##ssbbbbbbbbss#  ',
      '#ww##bb#cc#bb#w#  ',
      '#ss#ww#acca#ww#   ',
      '#ww#ww#caac#ww#   ',
      ' #wswws#cc#sww#   ',
      '  #sssww##wwss#   ',
      '   ###########    ',
    ],
  },
} as const;

// Merge pixels by palette index so each animal needs only a handful of SVG paths.
function makePaths(id: CompanionId) {
  const { rows, colors: [a, b, c] } = sprites[id];
  const palette = { '#': '#15182E', w: '#FFF8EA', s: '#D5DBEC', p: '#FF918E', a, b, c };
  return Object.entries(palette).map(([key, fill]) => {
    let d = '';
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== key) continue;
        const start = x;
        while (row[x + 1] === key) x++;
        d += `M${start} ${y}h${x - start + 1}v1H${start}Z`;
      }
    });
    return { d, fill };
  });
}
const paths = new Map((Object.keys(sprites) as CompanionId[]).map(id => [id, makePaths(id)]));

export function Companion({ id, size }: { id: CompanionId; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-1 0 20 20" accessibilityLabel={companions[id].name}>
      {paths.get(id)?.map(({ d, fill }) => <Path key={fill} d={d} fill={fill} />)}
    </Svg>
  );
}
