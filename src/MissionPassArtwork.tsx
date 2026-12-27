import { Image } from 'expo-image';
import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Rect, Stop } from 'react-native-svg';
import { fonts, palettes } from './journey/theme';
import { MedalFrame } from './ProfileArtwork';

const bronze = { light: '#FFF0B7', mid: '#FFCC86', dark: '#A95321', base: '#603719' };
const navyStops = [[0, '#2C3550'], [0.35, '#181F2F'], [1, '#1C263C']] as const;
const goldStops = [
  [0, '#FFE298'], [0.22, '#F5BE55'], [0.45, '#FFE9A7'],
  [0.55, '#FFF1BE'], [0.8, '#F4BD55'], [1, '#FFDD85'],
] as const;

export function PassBackground({ gold }: { gold: boolean }) {
  const id = 'pass' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2={gold ? '88%' : '0%'} y2="100%">
          {(gold ? goldStops : navyStops).map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" rx={22} fill={`url(#${id})`} strokeWidth={gold ? 4 : 2}
        stroke={gold ? '#FFEDAA' : '#FFFFFF17'} />
    </Svg>
  );
}

export function Perforation({ gold }: { gold: boolean }) {
  return (
    <View aria-hidden style={styles.perforation}>
      <Svg width="100%" height={1}>
        <Line x1={0} x2="100%" y1={0.5} y2={0.5} stroke={gold ? '#75420873' : '#B1BED457'} strokeDasharray="5 5" />
      </Svg>
      <View style={[styles.notch, { left: -10 }]} />
      <View style={[styles.notch, { right: -10 }]} />
    </View>
  );
}

type StampProps = { index: number; color: string; complete: boolean; gold: boolean; compact: boolean };

export function Stamp({ index, color, complete, gold, compact }: StampProps) {
  const size = compact ? 54 : 68;
  return (
    <View aria-hidden style={[styles.stamp, {
      width: size, height: size, borderColor: complete ? color : color + '80',
      backgroundColor: color + (complete ? '24' : '0D'),
    }]}>
      <View style={[styles.ring, { borderColor: color + '75' }]}>
        {complete ? (
          <Image source={require('../assets/design/pass/check.svg')} tintColor={gold ? color : undefined}
            style={styles.check} />
        ) : (
          <Text maxFontSizeMultiplier={1.2} style={[styles.number, { color }]}>{String(index + 1).padStart(2, '0')}</Text>
        )}
      </View>
    </View>
  );
}

export function PassTrophy() {
  return (
    <MedalFrame size={54} metal={bronze}>
      <Image source={require('../assets/design/pass/cup.svg')} style={styles.cup} />
    </MedalFrame>
  );
}

const styles = StyleSheet.create({
  perforation: { height: 1, marginBottom: -1, justifyContent: 'center', paddingHorizontal: 16 },
  notch: { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: palettes.dark.background },
  stamp: { marginTop: 4, padding: 3, borderWidth: 2, borderRadius: 34 },
  ring: { flex: 1, borderRadius: 29, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.mono, fontSize: 23, lineHeight: 34 },
  check: { width: 40, height: 40 },
  cup: { width: 26.46, height: 26.46 },
});
