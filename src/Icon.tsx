import Svg, { Path } from 'react-native-svg';
import { colors } from './theme';

const paths = {
  shop: 'M4 8h16l1 13H3L4 8Zm4 2V7a4 4 0 0 1 8 0v3',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2C6 7 6 17 12 22 18 17 18 7 12 2Z',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  duel: 'M15 17 3 5V2l3 1 11 12m-4 4 6-6m-3 3 5 5m-1 1 2-2M14 7l4-4 3-1v3l-5 5M10 14l-3 3m-2-4 6 6m-3-3-5 5m-1-1 2 2',
  edit: 'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM15 5l4 4',
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  tasks: 'M8 5H5a1 1 0 0 0-1 1v15h16V6a1 1 0 0 0-1-1h-3M8 3h8v4H8ZM8 14l3 3 5-6',
  trophy: 'M6 3h12v5c0 10-12 10-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10',
  down: 'M6 9l6 6 6-6',
  flag: 'M5 22V4c6-5 9 4 16 0v11c-7 4-10-5-16 0',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
  mail: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 7l10 7L22 7',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM12 14.5v2',
  eye: 'M1.5 12q10.5-16 21 0-10.5 16-21 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  eyeOff: 'M3 3l18 18M9 5a12 12 0 0 1 13 7 17 17 0 0 1-3 4M6 6a17 17 0 0 0-4 6q6 10 15 6M10 10a3 3 0 0 0 4 4',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  close: 'M5 5l14 14M19 5 5 19',
  check: 'M4 12l5 5L20 6',
  shirt: 'M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a4 4 0 0 1-8 0Z',
  face: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8.5 9v1m7-1v1M8 14q4 5 8 0',
  comb: 'M2 9l6-6q2-2 4 0l10 10a2 2 0 0 1-3 3l-2-2-5 5M5 12l5-5m-2.5 7.5 5-5M10 17l5-5',
  cap: 'M3 14v-2a8 8 0 0 1 16 0v2M3 14h16l3 3q0 2-4 2h-4l-6-3H3ZM11 4q-3 3-3 10m2-11h2',
  glasses: 'M2 11h7v4a3.5 3.5 0 0 1-7 0ZM15 11h7v4a3.5 3.5 0 0 1-7 0ZM9 13q3-3 6 0M2 11l2-5h2m16 5-2-5h-2',
  beard: 'M3 5q2 6 5 4l4-1 4 1q3 2 5-4v7q0 6-9 10-9-4-9-10ZM9 13q3-2 6 0m-5 3h4',
};

type IconProps = { name: keyof typeof paths; color?: string; size?: number };

export function Icon({ name, color = colors.muted, size = 21 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden={true}>
      <Path
        d={paths[name]}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
