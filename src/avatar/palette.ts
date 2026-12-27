import { skinMix, type AvatarConfig, type BasePortrait } from './avatar';

function complexion(colors: Record<BasePortrait['skin'], string>) {
  const tones = {} as Record<AvatarConfig['skin'], string>;
  for (const id of Object.keys(skinMix) as AvatarConfig['skin'][]) {
    const [base, blend, opacity] = skinMix[id];
    tones[id] = '#' + [1, 3, 5].map(i => {
      const first = parseInt(colors[base].slice(i, i + 2), 16);
      const second = parseInt(colors[blend].slice(i, i + 2), 16);
      return Math.round(first + (second - first) * opacity).toString(16).padStart(2, '0');
    }).join('');
  }
  return tones;
}

export const eyeShadows = complexion({ sand: '#D7815B', amber: '#C15A31', umber: '#7C2E21' });

type ColorField = 'skin' | 'eyes' | 'frameColor' | 'beardColor';

export const swatches = {
  skin: complexion({ sand: '#F6A86C', amber: '#DF7E3F', umber: '#91432A' }),
  eyes: { dark: '#281832', brown: '#A85B30', hazel: '#D5A637', green: '#36AF82', blue: '#459CFF', violet: '#A378F9',
    espresso: '#623739', amber: '#E2842D', olive: '#909736', forest: '#236142', teal: '#147679',
    aqua: '#47D9D0', ice: '#A8E5FF', ocean: '#2544AA', slate: '#637C9C', silver: '#B8BAC8' },
  frameColor: { ink: '#19152C', umber: '#803F30', gold: '#FFBD48', red: '#E43750', blue: '#326ADF', white: '#F3EFE8',
    graphite: '#4D5065', silver: '#A4AEC3', copper: '#BA663B', peach: '#F8B5AA', wine: '#7B1941',
    pink: '#FF73B2', lilac: '#AE89FC', navy: '#193568', jade: '#127258', mint: '#55E3C9' },
  beardColor: { dark: '#251933', brown: '#673120', ginger: '#BF5327', blond: '#E6AC53', grey: '#828297', white: '#EBE4D9',
    ash: '#514048', coffee: '#46232C', chestnut: '#8E4929', auburn: '#81292D', copper: '#E6763D',
    honey: '#C38836', wheat: '#F4CB8D', pearl: '#FFECBE', graphite: '#484759', silver: '#B9BECF' },
} satisfies { [K in ColorField]: Record<AvatarConfig[K], string> };

export const portraitBackground = '#E5E9F0';
