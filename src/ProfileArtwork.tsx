import { Image } from 'expo-image';
import { useId, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { BadgeId, Tier } from './badges';
import { Icon } from './Icon';

export function CardGradient({ from, to, radius }: { from: string; to: string; radius: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor={from} />
          <Stop offset="1" stopColor={to} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" rx={radius} fill={`url(#${id})`} />
    </Svg>
  );
}

export const medals = {
  streak: {
    title: 'Flammen', unit: 'Tage in Folge', color: '#FF9E73',
    hint: 'Öffne GeoKing an aufeinanderfolgenden Tagen. Deine beste Serie bleibt erhalten.',
    icon: require('../assets/design/profile/streak.svg'),
  },
  quiz: {
    title: 'Quizprofi', unit: 'Quizrunden', color: '#93C6FF',
    hint: 'Schließe Quizrunden ab. Auch Wiederholungen zählen.',
    icon: require('../assets/design/profile/cup.svg'),
  },
  perfect: {
    title: 'Fehlerfrei', unit: 'Perfekte Runden', color: '#76DFBE',
    hint: 'Erkenne in einer Runde jede Flagge beim ersten Versuch.',
    icon: require('../assets/design/profile/check.svg'),
  },
  missions: {
    title: 'Aufsteiger', unit: 'Missionen', color: '#B8AAFF',
    hint: 'Schließe verschiedene Missionen ab. Jede Mission zählt einmal.',
    icon: require('../assets/design/profile/crown.svg'),
  },
  explorer: {
    title: 'Entdecker', unit: 'Kontinente', color: '#6CDCDD',
    hint: 'Schließe auf verschiedenen Kontinenten jeweils mindestens eine Mission ab.',
    icon: null,
  },
  xp: {
    title: 'XP-Profi', unit: 'XP', color: '#FFD377',
    hint: 'Sammle XP auf allen Lernpfaden. Jeder verdiente Punkt zählt.',
    icon: null,
  },
} satisfies Record<BadgeId, { title: string; unit: string; color: string; hint: string; icon: number | null }>;

export const metals = {
  bronze: { label: 'Bronze', light: '#FFE0B6', mid: '#F6AE77', dark: '#AD562E', base: '#64361F' },
  silver: { label: 'Silber', light: '#F7FCFF', mid: '#CCDEF3', dark: '#778DAC', base: '#36435D' },
  gold: { label: 'Gold', light: '#FFF6BE', mid: '#FFD152', dark: '#CA871B', base: '#81500D' },
  locked: { label: 'Gesperrt', light: '#B2BDD2', mid: '#76839B', dark: '#3F4A64', base: '#222A3C' },
};

export function BadgeIcon({ kind, size, color }: { kind: BadgeId; size: number; color: string }) {
  const { icon } = medals[kind];
  return icon === null
    ? <Icon name={kind === 'xp' ? 'bolt' : 'globe'} size={size} color={color} />
    : <Image source={icon} tintColor={color} style={{ width: size, height: size }} />;
}

export function Medal({ kind, tier, size = 64 }: { kind: BadgeId; tier: Tier | null; size?: number }) {
  const metal = metals[tier ?? 'locked'];
  return (
    <MedalFrame size={size} metal={metal}>
      <BadgeIcon kind={kind} size={size * 0.49} color={metal.light} />
    </MedalFrame>
  );
}

// Keep the metal, bevel and enamel as vector layers around the Figma symbol.
export function MedalFrame({ size, metal, children }: {
  size: number; metal: Omit<typeof metals.bronze, 'label'>; children: ReactNode;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { light, mid, dark, base } = metal;
  return (
    <View aria-hidden style={[styles.medal, { width: size }]}>
      <Svg width="100%" height="100%" viewBox="0 0 71 71" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id + 'rim'} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={light} />
            <Stop offset=".29" stopColor={mid} />
            <Stop offset=".66" stopColor={dark} />
            <Stop offset="1" stopColor={mid} />
          </LinearGradient>
          <LinearGradient id={id + 'bevel'} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={dark} />
            <Stop offset="1" stopColor={light} />
          </LinearGradient>
          <LinearGradient id={id + 'center'} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={dark} />
            <Stop offset="1" stopColor={base} />
          </LinearGradient>
        </Defs>
        <Circle cx="35.5" cy="35.5" r="35.5" fill={`url(#${id}rim)`} />
        <Circle cx="35.5" cy="35.5" r="31.66" fill={`url(#${id}bevel)`} stroke={base} strokeOpacity={0.56} />
        <Circle cx="35.5" cy="35.5" r="27.41" fill={`url(#${id}center)`} stroke={light} strokeWidth={1.28} strokeOpacity={0.72} />
        <Circle cx="35.5" cy="35.5" r="24.07" fill="none" stroke={light} strokeOpacity={0.19} />
      </Svg>
      <View>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  medal: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
});
