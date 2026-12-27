import { IBMPlexMono_700Bold } from '@expo-google-fonts/ibm-plex-mono/700Bold';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import type { PathId } from '../flags';
import { colors } from '../theme';
import { africaArt, asiaArt, europeArt, northAmericaArt, oceaniaArt, southAmericaArt, type JourneyArt } from './artwork';

export const journeyFonts = {
  JourneyDisplay: SpaceGrotesk_700Bold,
  JourneyMedium: Inter_500Medium,
  JourneySemiBold: Inter_600SemiBold,
  JourneyStatus: Inter_700Bold,
  JourneyMono: IBMPlexMono_700Bold,
};

export const fonts = {
  display: 'JourneyDisplay', status: 'JourneyStatus', mono: 'JourneyMono',
  medium: 'JourneyMedium', semiBold: 'JourneySemiBold',
};

export const palettes = {
  light: {
    background: colors.background, text: colors.text, muted: colors.muted,
    surface: colors.surface, divider: colors.divider, trail: '#C9D4E8',
    card: colors.surface, cardBorder: colors.divider, count: colors.text, track: colors.primarySoft,
    lock: '#E3E9F4', lockRing: '#C1CDE1', done: colors.success, doneRing: colors.surface,
  },
  dark: {
    background: '#101522', text: '#F6F8FF', muted: '#B1BED4',
    surface: '#181F2F', divider: '#30394E', trail: '#73839E',
    lock: '#273147', lockRing: '#596883', done: '#173633', doneRing: '#76DFBE',
    card: '#202A3D', cardBorder: '#E3EDFF1F', count: '#DEE5F3', track: '#C3CFE33B',
  },
};

type Mode = keyof typeof palettes;
export const statusColors = { flame: '#FF9E73', level: '#B8AAFF', coins: '#FFD275', hearts: '#FF8091' };
type PathDesign = {
  accent: string;
  banner: string;
  art: JourneyArt;
  titleSize?: number;
};
export type JourneyTheme = PathDesign & typeof palettes[Mode];

export const darkDesigns: Record<PathId, PathDesign> = {
  europe: { accent: '#FFBB90', banner: '#393856', art: europeArt },
  asia: { accent: '#FFAFCC', banner: '#412E46', art: asiaArt },
  africa: { accent: '#FFCA76', banner: '#45332C', art: africaArt },
  northAmerica: { accent: '#93C6FF', banner: '#283C56', art: northAmericaArt, titleSize: 25 },
  southAmerica: { accent: '#86DFB5', banner: '#1D3E3D', art: southAmericaArt, titleSize: 26 },
  oceania: { accent: '#76DFDF', banner: '#1B3B4E', art: oceaniaArt },
};

export function pathTheme(id: PathId, mode: Mode) {
  return { ...palettes[mode], ...darkDesigns[id] };
}
