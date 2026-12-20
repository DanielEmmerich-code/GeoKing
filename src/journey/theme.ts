import { IBMPlexMono_700Bold } from '@expo-google-fonts/ibm-plex-mono/700Bold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import type { PathId } from '../flags';
import { colors, pathColors } from '../theme';
import { africaArt, asiaArt, europeArt, northAmericaArt, oceaniaArt, southAmericaArt, type JourneyArt } from './artwork';

export const journeyFonts = {
  JourneyDisplay: SpaceGrotesk_700Bold,
  JourneyStatus: Inter_700Bold,
  JourneyMono: IBMPlexMono_700Bold,
};

export const fonts = { display: 'JourneyDisplay', status: 'JourneyStatus', mono: 'JourneyMono' };

const palettes = {
  light: {
    background: colors.background, text: colors.text, muted: colors.muted,
    surface: colors.surface, divider: colors.divider, trail: '#C9D4E8',
    lock: '#E3E9F4', lockRing: '#C1CDE1', done: colors.success, doneRing: colors.surface,
  },
  dark: {
    background: '#11132E', text: '#FAF7FF', muted: '#B2B7E2',
    surface: '#1E2041', divider: '#343961', trail: '#8182C9',
    lock: '#22274C', lockRing: '#575C89', done: '#193B49', doneRing: '#61EACA',
  },
};

type Mode = keyof typeof palettes;
type PathDesign = {
  accent: string;
  banner: string;
  art: JourneyArt;
  titleSize?: number;
} & Partial<typeof palettes.dark>;
export type JourneyTheme = PathDesign & typeof palettes.dark;

// Only activate a redesigned path when both its artwork and its palette are available.
const designs: Record<Mode, Partial<Record<PathId, PathDesign>>> = {
  light: {},
  dark: {
    europe: { accent: '#FFB27F', banner: '#37356D', art: europeArt },
    asia: {
      background: '#20142B', surface: '#30203E', muted: '#DDC1DC',
      accent: '#FFA7C7', banner: '#5F2F54', trail: '#AA7EAB',
      lock: '#372443', lockRing: '#755679', art: asiaArt,
    },
    africa: {
      background: '#271B22', surface: '#36252A', muted: '#E2C7B4',
      accent: '#FFC268', banner: '#733926', trail: '#AE8271',
      lock: '#452D33', lockRing: '#805D57', art: africaArt,
    },
    northAmerica: {
      background: '#0E1A31', surface: '#182941', muted: '#BDCEEB',
      accent: '#86CBFF', banner: '#243F66', trail: '#638EB9',
      lock: '#1B3453', lockRing: '#466B99', art: northAmericaArt, titleSize: 25,
    },
    southAmerica: {
      background: '#0C2327', surface: '#133134', muted: '#B2D5CB',
      accent: '#7CE1AB', banner: '#195145', trail: '#62A895',
      lock: '#163C3C', lockRing: '#437672', art: southAmericaArt, titleSize: 26,
    },
    oceania: {
      background: '#0A2036', surface: '#112F47', muted: '#BCD8E4',
      accent: '#64E2DE', banner: '#16486A', trail: '#629DBA',
      lock: '#183954', lockRing: '#3A718F', art: oceaniaArt,
    },
  },
};

export function pathTheme(id: PathId, mode: Mode) {
  const design = designs[mode][id];
  if (design) return { ...palettes[mode], ...design, layout: 'journey' } as const;
  return { ...palettes.light, ...pathColors[id], layout: 'classic' } as const;
}
